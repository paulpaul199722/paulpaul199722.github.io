/* global Cesium */
(() => {
  "use strict";

  const DEFAULT_TILESET_URL = "https://xmas3d.wolagaje.com/tileset.json";
  const LOCAL_DEV_TILESET_URL = "http://127.0.0.1:8788/tileset.json";
  const ESRI_DARK_URL =
    "https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
  const ESRI_SAT_URL =
    "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

  // Empirically verified against Open3Dhk .b3dm glTF vertices (18,759 Victoria Harbour
  // sea-level vertices at +2.300m & 13 street ground samples across 6 tiles): Open3Dhk
  // maps HKPD directly into WGS84 ellipsoidal height with delta = +0.25m (+/-0.25m).
  const DEFAULT_HKPD_TO_WGS84_OFFSET_M = 0.25;
  const DEFAULT_WALK_RIBBON_LIFT_M = 2.0;
  const MTR_ALTITUDE_M = 14.0;
  const METERS_PER_LAT = 111320;

  function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function shortestAngleDelta(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 540) % 360) - 180;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function metersOffsetLatLng(lat, lng, eastM, northM) {
    const mPerLng = METERS_PER_LAT * Math.cos((lat * Math.PI) / 180);
    return [lat + northM / METERS_PER_LAT, lng + eastM / mPerLng];
  }

  function horizontalDistanceM(a, b) {
    const midLatRad = (((a[0] + b[0]) * 0.5) * Math.PI) / 180;
    const dNorth = (b[0] - a[0]) * METERS_PER_LAT;
    const dEast = (b[1] - a[1]) * METERS_PER_LAT * Math.cos(midLatRad);
    return Math.hypot(dEast, dNorth);
  }

  function bearingDegBetween(from, to, fallback = 0) {
    const midLatRad = (((from[0] + to[0]) * 0.5) * Math.PI) / 180;
    const dEast = (to[1] - from[1]) * METERS_PER_LAT * Math.cos(midLatRad);
    const dNorth = (to[0] - from[0]) * METERS_PER_LAT;
    if (Math.hypot(dEast, dNorth) < 0.05) return fallback;
    return normalizeAngle((Math.atan2(dEast, dNorth) * 180) / Math.PI);
  }

  function hasWebGLSupport() {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") || canvas.getContext("webgl"))
      );
    } catch (_) {
      return false;
    }
  }

  function detectMobileTier() {
    const coarse =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    return window.innerWidth < 960 || coarse;
  }

  function deriveTilesetBase(tilesetUrl) {
    try {
      const url = new URL(tilesetUrl, window.location.href);
      const pathname = url.pathname;
      const slash = pathname.lastIndexOf("/");
      url.pathname = slash >= 0 ? pathname.slice(0, slash) : "";
      url.search = "";
      url.hash = "";
      return url.toString().replace(/\/+$/, "");
    } catch (_) {
      return String(tilesetUrl).replace(/\/[^/]*$/, "");
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : 0;
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  async function probeUrlReachable(url, timeoutMs) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : 0;
    try {
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
        signal: controller ? controller.signal : undefined,
      });
      return res.ok;
    } catch (_) {
      return false;
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  function parseStatusCounts(data) {
    if (!data || typeof data !== "object") return null;

    let total = Number(
      data.targetCount ??
        data.totalTiles ??
        data.total ??
        data.expectedTiles ??
        data.tilesTotal ??
        (Array.isArray(data.tiles) ? data.tiles.length : NaN)
    );

    let ready = Number(
      data.readyCount ??
        (Array.isArray(data.readyTiles) ? data.readyTiles.length : data.readyTiles) ??
        data.completedTiles ??
        data.downloadedTiles ??
        data.done ??
        data.ready ??
        data.completed ??
        data.tilesReady ??
        NaN
    );

    if (!Number.isFinite(ready) && Array.isArray(data.tiles)) {
      ready = data.tiles.filter(
        (t) =>
          t === true ||
          t?.ready === true ||
          t?.downloaded === true ||
          t?.status === "ready" ||
          t?.status === "done" ||
          t?.status === "complete"
      ).length;
    }

    if (!Number.isFinite(total) || total <= 0) {
      if (Number.isFinite(ready) && ready > 0) total = ready;
      else return null;
    }
    if (!Number.isFinite(ready) || ready < 0) ready = 0;

    return {
      ready: Math.min(Math.round(ready), Math.round(total)),
      total: Math.round(total),
      state: typeof data.status === "string" ? data.status.toLowerCase() : "",
    };
  }

  function createNightTilesetShader() {
    return new Cesium.CustomShader({
      mode: Cesium.CustomShaderMode.MODIFY_MATERIAL,
      lightingModel: Cesium.LightingModel.UNLIT,
      uniforms: {
        u_nightMix: {
          type: Cesium.UniformType.FLOAT,
          value: 1.0,
        },
        u_frostMix: {
          type: Cesium.UniformType.FLOAT,
          value: 0.0,
        },
      },
      fragmentShaderText: `
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
          vec3 dayColor = material.diffuse;
          float luma = dot(dayColor, vec3(0.299, 0.587, 0.114));
          // Harmonious midnight-blue Christmas Eve grade that preserves Hong Kong facade detail
          vec3 coolBase = mix(vec3(luma), dayColor, 0.74) * vec3(0.56, 0.69, 0.88);
          float hiMask = smoothstep(0.48, 0.92, luma);
          vec3 nightColor = coolBase + vec3(0.15, 0.105, 0.045) * hiMask;
          // Crisp silver-blue frost lift for Lee Tung Ave 21:00 snow climax
          vec3 frostColor = nightColor * vec3(0.92, 1.08, 1.24) + vec3(0.02, 0.045, 0.08);
          vec3 graded = mix(nightColor, frostColor, u_frostMix);
          material.diffuse = mix(dayColor, graded, u_nightMix);
        }
      `,
    });
  }

  class XmasCesiumEngine {
    constructor(options) {
      this.container = options.container;
      this.markersLayerEl = options.markersLayerEl;
      this.popupLayerEl = options.popupLayerEl;
      this.statusEl = options.statusEl;
      this.places = options.places;
      this.treeCoords = options.treeCoords;
      this.routeLegs = options.routeLegs;
      this.prefersReducedMotion = Boolean(options.prefersReducedMotion);
      this.onCameraChange = options.onCameraChange || (() => {});
      this.onUserInteract = options.onUserInteract || (() => {});
      this.onCanvasClick = options.onCanvasClick || (() => {});

      this.isMobile = detectMobileTier();
      this.hkpdToWgs84OffsetM = DEFAULT_HKPD_TO_WGS84_OFFSET_M;
      this.walkRibbonLiftM = DEFAULT_WALK_RIBBON_LIFT_M;
      this.basemapMode = "night";
      this.snowMoodActive = false;
      this.customShaderEnabled = true;

      this.viewer = null;
      this.nightLayer = null;
      this.satLayer = null;
      this.tileset = null;
      this.tilesetShader = null;
      this.tilesetUrl = DEFAULT_TILESET_URL;
      this.statusUrl = "";
      this.statusData = null;
      this.tilesetLoaded = false;
      this.tilesetOffline = false;
      this.disposed = false;

      // Route & landmark entity registries
      this.legEntities = new Map();
      this.highlightedLegIds = [];
      this.trailCartesians = [];
      this.trailEntity = null;
      this.landmarkEntities = [];
      this.canopyEntities = [];
      this.canopyHaloEntity = null;
      this.moverCoreEntity = null;
      this.moverHaloEntity = null;
      this.moverActive = false;
      this.moverPosCartesian = Cesium.Cartesian3.fromDegrees(
        this.places.airside.coords[1],
        this.places.airside.coords[0],
        30
      );
      this.moverHeadingDeg = 214;
      this.moverPulseStartMs = performance.now();

      // Overlay marker & popup registries
      this.projectedMarkers = new Map();
      this.climaxRippleHost = null;
      this.climaxRippleWorld = null;
      this.activePopup = null;
      this.scratchWin = new Cesium.Cartesian2();
      this.scratchDiff = new Cesium.Cartesian3();
      this.occluder = null;
      this._lastReportedHeading = -999;
      this._lastZoomBucket = "";

      // Camera motion & orbit state
      this.isOrbiting = false;
      this.orbitRafId = 0;
      this.orbitLastTs = 0;
      this.orbitTarget = null;
      this.orbitHeadingDeg = 200;
      this.orbitRangeM = 84;
      this.orbitHeightM = 46;
      this.orbitPitchDeg = -27;
      this.chaseState = {
        initialized: false,
        lat: this.places.airside.coords[0],
        lng: this.places.airside.coords[1],
        alt: 45,
        headingDeg: 214,
        pitchDeg: -28,
      };
      this.pointerDownPos = null;

      // Precompute cumulative arc-length metrics for smooth look-ahead heading
      this.legMetrics = new Map();
      this._precomputeLegMetrics();
    }

    init() {
      if (typeof Cesium === "undefined" || !hasWebGLSupport()) {
        return false;
      }

      try {
        Cesium.Ion.defaultAccessToken = "";

        const hiddenCredits = document.createElement("div");
        hiddenCredits.style.display = "none";
        hiddenCredits.setAttribute("aria-hidden", "true");

        this.viewer = new Cesium.Viewer(this.container, {
          baseLayer: false,
          terrainProvider: undefined,
          animation: false,
          timeline: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          baseLayerPicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
          shouldAnimate: false,
          skyBox: false,
          skyAtmosphere: new Cesium.SkyAtmosphere(),
          creditContainer: hiddenCredits,
          useBrowserRecommendedResolution: false,
          contextOptions: {
            webgl: {
              alpha: false,
              antialias: !this.isMobile,
              powerPreference: "high-performance",
              preserveDrawingBuffer: false,
            },
          },
        });
      } catch (_) {
        this.viewer = null;
        return false;
      }

      const scene = this.viewer.scene;
      this._applyResolutionScale();

      // Fix sun clock at Hong Kong midday (12:30 HKT) so any lit 3D entities stay softly illuminated
      // even when the user opens the page at night.
      this.viewer.clock.currentTime = Cesium.JulianDate.fromIso8601("2026-12-24T04:30:00Z");
      this.viewer.clock.shouldAnimate = false;

      scene.backgroundColor = Cesium.Color.fromCssColorString("#08121e");
      scene.globe.baseColor = Cesium.Color.fromCssColorString("#08121e");
      scene.globe.enableLighting = false;
      scene.globe.depthTestAgainstTerrain = false;
      scene.globe.showGroundAtmosphere = true;
      scene.highDynamicRange = false;
      scene.fog.enabled = true;
      scene.fog.density = 0.00024;
      scene.fog.minimumBrightness = 0.06;
      this.occluder = new Cesium.EllipsoidalOccluder(
        Cesium.Ellipsoid.WGS84,
        scene.camera.positionWC
      );

      if (scene.postProcessStages && scene.postProcessStages.fxaa) {
        scene.postProcessStages.fxaa.enabled = !this.isMobile;
      }

      // Constrain camera interaction to Hong Kong comfortable range
      const controller = scene.screenSpaceCameraController;
      controller.minimumZoomDistance = 14;
      controller.maximumZoomDistance = 18000;
      // Let Cesium keep the chase camera outside loaded Open3Dhk geometry.
      // This is especially important in the Central/Wan Chai canyon blocks,
      // where a fixed 15–40m tracking offset can otherwise enter a facade.
      controller.enableCollisionDetection = true;

      // Mount watermark-free Esri imagery layers
      const darkProvider = new Cesium.UrlTemplateImageryProvider({
        url: ESRI_DARK_URL,
        maximumLevel: 16,
        credit: "Esri",
      });
      const satProvider = new Cesium.UrlTemplateImageryProvider({
        url: ESRI_SAT_URL,
        maximumLevel: 18,
        credit: "Esri",
      });

      this.nightLayer = this.viewer.imageryLayers.addImageryProvider(darkProvider);
      this.nightLayer.brightness = 0.86;
      this.nightLayer.contrast = 1.12;
      this.nightLayer.hue = -0.1;
      this.nightLayer.saturation = 1.15;
      this.nightLayer.show = true;

      this.satLayer = this.viewer.imageryLayers.addImageryProvider(satProvider);
      this.satLayer.brightness = 0.98;
      this.satLayer.contrast = 1.04;
      this.satLayer.saturation = 1.02;
      this.satLayer.show = false;

      // Build 3D routes, landmarks, flight beacon, and interactive listeners
      this._buildRoutes();
      this._buildLandmarks();
      this._buildFlightBeacon();
      this._bindCanvasEvents();

      this.viewer.scene.postRender.addEventListener(() => {
        if (!this.disposed) this._onPostRender();
      });

      this._applyAtmosphere();
      this._exposeGlobalHandle();
      this.loadOpen3DhkTileset();

      return true;
    }

    _applyResolutionScale() {
      if (!this.viewer) return;
      this.isMobile = detectMobileTier();
      const dpr = window.devicePixelRatio || 1;
      this.viewer.resolutionScale = Math.min(dpr, this.isMobile ? 1.25 : 1.75);
    }

    resize() {
      if (!this.viewer || this.disposed) return;
      this._applyResolutionScale();
      this.viewer.resize();
    }

    hkpdToWgs84(hkpdZ) {
      const z = Number.isFinite(Number(hkpdZ)) ? Number(hkpdZ) : 0;
      return z + this.hkpdToWgs84OffsetM;
    }

    getPlaceGroundWgs84(placeId) {
      const place = this.places[placeId];
      const hkpd = place && Number.isFinite(place.elevationHkpd) ? place.elevationHkpd : 4.5;
      return this.hkpdToWgs84(hkpd);
    }

    routePointToWgs84Alt(coord, mode) {
      if (mode === "mtr") {
        return MTR_ALTITUDE_M;
      }
      const hkpd = Number.isFinite(Number(coord[2])) ? Number(coord[2]) : 5.0;
      return this.hkpdToWgs84(hkpd) + this.walkRibbonLiftM;
    }

    _precomputeLegMetrics() {
      this.legMetrics.clear();
      for (const leg of this.routeLegs) {
        const coords = leg.coords || [];
        const cumDist = [0];
        let total = 0;
        for (let i = 0; i < coords.length - 1; i++) {
          total += horizontalDistanceM(coords[i], coords[i + 1]);
          cumDist.push(total);
        }
        this.legMetrics.set(leg.id, { coords, cumDist, total });
      }
    }

    sampleLegAtProgress(legId, t, fallbackHeading = 214) {
      const metric = this.legMetrics.get(legId);
      if (!metric || !metric.coords.length) {
        return {
          pos: [this.places.airside.coords[0], this.places.airside.coords[1], 6],
          heading: fallbackHeading,
          trailCoords: [],
        };
      }

      const { coords, cumDist, total } = metric;
      const clampedT = clamp(t, 0, 1);
      const leg = this.routeLegs.find((item) => item.id === legId);
      const mode = leg ? leg.mode : "walk";

      const sampleAtDist = (distM) => {
        if (coords.length === 1 || total <= 0.001) {
          return [coords[0][0], coords[0][1], Number(coords[0][2] ?? 5)];
        }
        const target = clamp(distM, 0, total);
        let lo = 0;
        let hi = cumDist.length - 1;
        while (lo < hi - 1) {
          const mid = (lo + hi) >> 1;
          if (cumDist[mid] <= target) lo = mid;
          else hi = mid;
        }
        const segLen = cumDist[lo + 1] - cumDist[lo];
        const frac = segLen > 0 ? (target - cumDist[lo]) / segLen : 0;
        const a = coords[lo];
        const b = coords[lo + 1];
        const za = Number(a[2] ?? 5);
        const zb = Number(b[2] ?? 5);
        return [
          a[0] + (b[0] - a[0]) * frac,
          a[1] + (b[1] - a[1]) * frac,
          za + (zb - za) * frac,
        ];
      };

      const curDist = clampedT * total;
      const pos = sampleAtDist(curDist);

      // Centered look-ahead chord window keeps pedestrian heading butter-smooth around sidewalk corners
      const aheadWindowM = mode === "mtr" ? 200 : 34;
      const behindWindowM = mode === "mtr" ? 45 : 10;
      const behindDist = Math.max(0, curDist - behindWindowM);
      const aheadDist = Math.min(total, curDist + aheadWindowM);
      const fromPt = aheadDist - behindDist < 8 ? sampleAtDist(Math.max(0, aheadDist - 18)) : sampleAtDist(behindDist);
      const toPt = sampleAtDist(aheadDist);
      const heading = bearingDegBetween(fromPt, toPt, fallbackHeading);

      // Progressive trail coordinates for this leg up to curDist
      const trailCoords = [coords[0]];
      for (let i = 1; i < coords.length; i++) {
        if (cumDist[i] < curDist) {
          trailCoords.push(coords[i]);
        } else {
          break;
        }
      }
      trailCoords.push(pos);

      return { pos, heading, trailCoords };
    }

    _updateStatusBadge(text) {
      if (this.statusEl) {
        this.statusEl.textContent = text;
      }
    }

    async _resolveTilesetUrl() {
      const params = new URLSearchParams(window.location.search);
      const override = params.get("tileset");
      if (override) {
        if (override === "off" || override === "none") return "";
        return override;
      }

      const host = window.location.hostname;
      if (host === "127.0.0.1" || host === "localhost") {
        const localOk = await probeUrlReachable(LOCAL_DEV_TILESET_URL, 1600);
        if (localOk) return LOCAL_DEV_TILESET_URL;
      }

      return DEFAULT_TILESET_URL;
    }

    async loadOpen3DhkTileset(explicitUrl = null) {
      if (!this.viewer || this.disposed) return;

      this.tilesetLoaded = false;
      this.tilesetOffline = false;
      this.statusData = null;
      this._updateStatusBadge("OPEN3DHK 實景 3D · 連線中");

      const resolvedUrl = explicitUrl !== null ? explicitUrl : await this._resolveTilesetUrl();
      this.tilesetUrl = resolvedUrl || DEFAULT_TILESET_URL;

      if (!resolvedUrl) {
        this.tilesetOffline = true;
        this._updateStatusBadge("實景網格離線 · 衛星底圖模式");
        return;
      }

      const base = deriveTilesetBase(resolvedUrl);
      this.statusUrl = `${base}/status.json`;

      // Non-blocking best-effort status.json fetch (4s timeout)
      const statusPromise = fetchJsonWithTimeout(this.statusUrl, 4000).then((data) => {
        if (this.disposed || !data) return;
        this.statusData = data;
        if (!this.tilesetOffline) {
          this._renderStatusFromData();
        }
      });

      // Remove existing tileset if reloading
      if (this.tileset) {
        try {
          this.viewer.scene.primitives.remove(this.tileset);
        } catch (_) {}
        this.tileset = null;
      }

      if (!this.tilesetShader) {
        this.tilesetShader = createNightTilesetShader();
      }
      this._syncTilesetShaderUniforms();

      const tilesetOpts = this.isMobile
        ? {
            maximumScreenSpaceError: 16,
            cacheBytes: 160 * 1024 * 1024,
            maximumCacheOverflowBytes: 96 * 1024 * 1024,
            dynamicScreenSpaceError: true,
            dynamicScreenSpaceErrorDensity: 0.002,
            dynamicScreenSpaceErrorFactor: 3.5,
            skipLevelOfDetail: true,
            baseScreenSpaceError: 1024,
            skipScreenSpaceErrorFactor: 16,
            skipLevels: 1,
            immediatelyLoadDesiredLevelOfDetail: false,
            loadSiblings: false,
            cullRequestsWhileMoving: true,
            cullRequestsWhileMovingMultiplier: 40.0,
            cullWithChildrenBounds: true,
            progressiveResolutionHeightFraction: 0.4,
            enableCollision: true,
            customShader: this.customShaderEnabled ? this.tilesetShader : undefined,
          }
        : {
            maximumScreenSpaceError: 10,
            cacheBytes: 512 * 1024 * 1024,
            maximumCacheOverflowBytes: 256 * 1024 * 1024,
            dynamicScreenSpaceError: true,
            dynamicScreenSpaceErrorDensity: 0.00278,
            dynamicScreenSpaceErrorFactor: 4.0,
            skipLevelOfDetail: true,
            baseScreenSpaceError: 1024,
            skipScreenSpaceErrorFactor: 16,
            skipLevels: 1,
            cullRequestsWhileMoving: true,
            cullRequestsWhileMovingMultiplier: 60.0,
            cullWithChildrenBounds: true,
            progressiveResolutionHeightFraction: 0.5,
            enableCollision: true,
            customShader: this.customShaderEnabled ? this.tilesetShader : undefined,
          };

      try {
        const tileset = await Cesium.Cesium3DTileset.fromUrl(resolvedUrl, tilesetOpts);
        if (this.disposed || !this.viewer) {
          tileset.destroy();
          return;
        }
        this.tileset = this.viewer.scene.primitives.add(tileset);
        this.tilesetLoaded = true;
        this.tilesetOffline = false;

        // Swallow individual missing child tile failures silently
        if (this.tileset.tileFailed) {
          this.tileset.tileFailed.addEventListener(() => {});
        }
        if (this.tileset.allTilesLoaded) {
          this.tileset.allTilesLoaded.addEventListener(() => {
            if (!this.disposed && !this.tilesetOffline) {
              this._renderStatusFromData();
            }
          });
        }

        await statusPromise;
        this._renderStatusFromData();
      } catch (_) {
        this.tilesetLoaded = false;
        this.tilesetOffline = true;
        this._updateStatusBadge("實景網格離線 · 衛星底圖模式");
      }
    }

    _renderStatusFromData() {
      const counts = parseStatusCounts(this.statusData);
      if (counts) {
        if (counts.ready >= counts.total && counts.total > 0) {
          this._updateStatusBadge(`OPEN3DHK 實景 3D · ${counts.ready}/${counts.total} 圖幅`);
        } else {
          this._updateStatusBadge(`OPEN3DHK 實景 3D · 載入中 ${counts.ready}/${counts.total}`);
        }
        return;
      }
      if (this.tilesetLoaded) {
        this._updateStatusBadge("OPEN3DHK 實景 3D · 實時串流");
      }
    }

    _syncTilesetShaderUniforms() {
      if (!this.tilesetShader) return;
      const nightMix = this.basemapMode === "night" ? 1.0 : 0.0;
      const frostMix = this.snowMoodActive && this.basemapMode === "night" ? 1.0 : 0.0;
      try {
        this.tilesetShader.setUniform("u_nightMix", nightMix);
        this.tilesetShader.setUniform("u_frostMix", frostMix);
      } catch (_) {}
    }

    setCustomShaderEnabled(enabled) {
      this.customShaderEnabled = Boolean(enabled);
      if (this.tileset) {
        this.tileset.customShader = this.customShaderEnabled ? this.tilesetShader : undefined;
      }
    }

    _applyAtmosphere() {
      if (!this.viewer) return;
      const scene = this.viewer.scene;
      const isNight = this.basemapMode === "night";

      if (isNight) {
        scene.backgroundColor = Cesium.Color.fromCssColorString(
          this.snowMoodActive ? "#0b1829" : "#08121e"
        );
        scene.fog.density = this.snowMoodActive ? 0.00028 : 0.00024;
        if (scene.skyAtmosphere) {
          scene.skyAtmosphere.hueShift = this.snowMoodActive ? -0.02 : -0.06;
          scene.skyAtmosphere.saturationShift = -0.25;
          scene.skyAtmosphere.brightnessShift = this.snowMoodActive ? -0.45 : -0.58;
        }
      } else {
        scene.backgroundColor = Cesium.Color.fromCssColorString("#14263d");
        scene.fog.density = 0.00014;
        if (scene.skyAtmosphere) {
          scene.skyAtmosphere.hueShift = 0.0;
          scene.skyAtmosphere.saturationShift = -0.05;
          scene.skyAtmosphere.brightnessShift = -0.14;
        }
      }

      this._syncTilesetShaderUniforms();
    }

    setBasemapMode(mode) {
      this.basemapMode = mode === "satellite" ? "satellite" : "night";
      if (this.nightLayer) this.nightLayer.show = this.basemapMode === "night";
      if (this.satLayer) this.satLayer.show = this.basemapMode === "satellite";
      this._applyAtmosphere();
    }

    setSnowMood(active) {
      this.snowMoodActive = Boolean(active);
      this._applyAtmosphere();
      this._updateCanopyMaterials();
      this._updateTrailMaterial();
      this._updateMoverMood();
    }

    _makeRouteMaterial(mode, isHighlighted, isDimmed) {
      if (mode === "mtr") {
        const hex = isHighlighted ? "#c8f4fa" : "#72c8d4";
        const alpha = isHighlighted ? 0.98 : isDimmed ? 0.24 : 0.9;
        return new Cesium.PolylineGlowMaterialProperty({
          glowPower: isHighlighted ? 0.34 : 0.26,
          color: Cesium.Color.fromCssColorString(hex).withAlpha(alpha),
        });
      }
      const hex = isHighlighted ? "#fff2cd" : "#e6c585";
      const alpha = isHighlighted ? 0.98 : isDimmed ? 0.24 : 0.94;
      return new Cesium.PolylineGlowMaterialProperty({
        glowPower: isHighlighted ? 0.34 : 0.26,
        color: Cesium.Color.fromCssColorString(hex).withAlpha(alpha),
      });
    }

    _makeRouteDepthFailMaterial(mode, isHighlighted, isDimmed) {
      if (mode === "mtr") {
        const hex = isHighlighted ? "#a4e8f2" : "#72c8d4";
        const alpha = isHighlighted ? 0.56 : isDimmed ? 0.1 : 0.38;
        return new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.2,
          color: Cesium.Color.fromCssColorString(hex).withAlpha(alpha),
        });
      }
      const hex = isHighlighted ? "#f5dfb0" : "#e6c585";
      const alpha = isHighlighted ? 0.58 : isDimmed ? 0.1 : 0.42;
      return new Cesium.PolylineGlowMaterialProperty({
        glowPower: 0.2,
        color: Cesium.Color.fromCssColorString(hex).withAlpha(alpha),
      });
    }

    _buildLegPositions(leg) {
      return (leg.coords || []).map((coord) =>
        Cesium.Cartesian3.fromDegrees(
          coord[1],
          coord[0],
          this.routePointToWgs84Alt(coord, leg.mode)
        )
      );
    }

    _buildRoutes() {
      if (!this.viewer) return;
      for (const entry of this.legEntities.values()) {
        this.viewer.entities.remove(entry.entity);
      }
      this.legEntities.clear();

      const baseWalkW = this.isMobile ? 6 : 7;
      const baseMtrW = this.isMobile ? 7 : 8;

      for (const leg of this.routeLegs) {
        const positions = this._buildLegPositions(leg);
        if (positions.length < 2) continue;

        const entity = this.viewer.entities.add({
          name: `route-leg-${leg.id}`,
          polyline: {
            positions,
            width: leg.mode === "mtr" ? baseMtrW : baseWalkW,
            arcType: Cesium.ArcType.NONE,
            material: this._makeRouteMaterial(leg.mode, false, false),
            depthFailMaterial: this._makeRouteDepthFailMaterial(leg.mode, false, false),
          },
        });
        this.legEntities.set(leg.id, { entity, leg });
      }

      if (this.trailEntity) {
        this.viewer.entities.remove(this.trailEntity);
      }
      this.trailEntity = this.viewer.entities.add({
        name: "route-flight-trail",
        show: false,
        polyline: {
          positions: new Cesium.CallbackProperty(() => this.trailCartesians, false),
          width: this.isMobile ? 9 : 11,
          arcType: Cesium.ArcType.NONE,
          material: this._makeTrailMaterial(),
          depthFailMaterial: new Cesium.PolylineGlowMaterialProperty({
            glowPower: 0.24,
            color: Cesium.Color.fromCssColorString("#f5dfb0").withAlpha(0.55),
          }),
        },
      });

      if (this.highlightedLegIds.length > 0) {
        this.highlightLegs(this.highlightedLegIds);
      }
    }

    _makeTrailMaterial() {
      const hex = this.snowMoodActive ? "#d9ecfa" : "#fff2cc";
      return new Cesium.PolylineGlowMaterialProperty({
        glowPower: 0.36,
        color: Cesium.Color.fromCssColorString(hex).withAlpha(0.98),
      });
    }

    _updateTrailMaterial() {
      if (!this.trailEntity || !this.trailEntity.polyline) return;
      this.trailEntity.polyline.material = this._makeTrailMaterial();
      const depthHex = this.snowMoodActive ? "#b8e1ff" : "#f5dfb0";
      this.trailEntity.polyline.depthFailMaterial = new Cesium.PolylineGlowMaterialProperty({
        glowPower: 0.24,
        color: Cesium.Color.fromCssColorString(depthHex).withAlpha(0.55),
      });
    }

    highlightLegs(legIds) {
      this.highlightedLegIds = Array.isArray(legIds) ? [...legIds] : [];
      const hasFocus = this.highlightedLegIds.length > 0;
      const focusSet = new Set(this.highlightedLegIds);
      const baseWalkW = this.isMobile ? 6 : 7;
      const baseMtrW = this.isMobile ? 7 : 8;

      for (const [id, entry] of this.legEntities.entries()) {
        const isHi = hasFocus && focusSet.has(id);
        const isDim = hasFocus && !isHi;
        const poly = entry.entity.polyline;
        poly.width = isHi
          ? (entry.leg.mode === "mtr" ? baseMtrW + 3 : baseWalkW + 3)
          : entry.leg.mode === "mtr"
            ? baseMtrW
            : baseWalkW;
        poly.material = this._makeRouteMaterial(entry.leg.mode, isHi, isDim);
        poly.depthFailMaterial = this._makeRouteDepthFailMaterial(entry.leg.mode, isHi, isDim);
      }
    }

    updateTrail(trailSegments) {
      if (!this.trailEntity) return;
      if (!Array.isArray(trailSegments) || trailSegments.length < 2) {
        this.trailCartesians = [];
        this.trailEntity.show = false;
        return;
      }

      const cartesians = [];
      for (const seg of trailSegments) {
        const alt = this.routePointToWgs84Alt(seg.coord, seg.mode) + 0.9;
        cartesians.push(Cesium.Cartesian3.fromDegrees(seg.coord[1], seg.coord[0], alt));
      }
      this.trailCartesians = cartesians;
      this.trailEntity.show = cartesians.length >= 2;
    }

    _buildLandmarks() {
      if (!this.viewer) return;

      for (const entity of this.landmarkEntities) {
        this.viewer.entities.remove(entity);
      }
      this.landmarkEntities = [];
      this.canopyEntities = [];
      this.canopyHaloEntity = null;

      const addLandmark = (spec) => {
        const e = this.viewer.entities.add(spec);
        this.landmarkEntities.push(e);
        return e;
      };

      // A. Statue Square 22m Christmas Tree
      const [tLat, tLng] = this.treeCoords;
      const treeGroundZ = this.getPlaceGroundWgs84("statuesquare");

      // Warm golden ground glow halo
      addLandmark({
        name: "statue-square-tree-halo",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 0.35),
        ellipse: {
          semiMajorAxis: 18.0,
          semiMinorAxis: 18.0,
          height: treeGroundZ + 0.35,
          material: Cesium.Color.fromCssColorString("#f5dfb0").withAlpha(0.22),
          outline: true,
          outlineColor: Cesium.Color.fromCssColorString("#e6c585").withAlpha(0.45),
        },
      });

      // Stepped midnight-slate & brass plaza plinth
      addLandmark({
        name: "statue-square-tree-plinth-base",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 0.8),
        cylinder: {
          length: 1.6,
          topRadius: 9.8,
          bottomRadius: 10.6,
          slices: 20,
          material: Cesium.Color.fromCssColorString("#193b58"),
        },
      });
      addLandmark({
        name: "statue-square-tree-plinth-brass",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 2.1),
        cylinder: {
          length: 1.0,
          topRadius: 8.6,
          bottomRadius: 8.9,
          slices: 20,
          material: Cesium.Color.fromCssColorString("#e6c585"),
        },
      });

      // Cedar trunk
      addLandmark({
        name: "statue-square-tree-trunk",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 4.0),
        cylinder: {
          length: 3.2,
          topRadius: 1.4,
          bottomRadius: 1.8,
          slices: 12,
          material: Cesium.Color.fromCssColorString("#5c3a25"),
        },
      });

      // 8 evergreen pine tiers rising to 22m with alternating champagne fairy-light garland rings
      const tierCount = 8;
      const pinePalette = [
        "#154032",
        "#194d3b",
        "#1e5a45",
        "#236850",
        "#29765a",
        "#308566",
        "#389673",
        "#42a882",
      ];
      for (let i = 0; i < tierCount; i++) {
        const frac = i / tierCount;
        const bottomR = 8.4 * (1 - frac * 0.82);
        const topR = Math.max(0.35, bottomR * 0.24);
        const tierLen = 3.5;
        const centerZ = treeGroundZ + 5.6 + i * 2.15;

        addLandmark({
          name: `statue-square-tree-tier-${i}`,
          position: Cesium.Cartesian3.fromDegrees(tLng, tLat, centerZ),
          cylinder: {
            length: tierLen,
            topRadius: topR,
            bottomRadius: bottomR,
            slices: 16,
            material: Cesium.Color.fromCssColorString(pinePalette[i]),
          },
        });

        if (i % 2 === 0 && i < tierCount - 1) {
          addLandmark({
            name: `statue-square-tree-garland-${i}`,
            position: Cesium.Cartesian3.fromDegrees(tLng, tLat, centerZ - 1.05),
            cylinder: {
              length: 0.34,
              topRadius: bottomR * 0.88,
              bottomRadius: bottomR * 0.92,
              slices: 20,
              material: Cesium.Color.fromCssColorString("#ffeec2").withAlpha(0.92),
            },
          });
        }
      }

      // Radiant golden star finial + warm aura halo at 23.2m
      addLandmark({
        name: "statue-square-tree-star",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 23.2),
        ellipsoid: {
          radii: new Cesium.Cartesian3(1.45, 1.45, 2.05),
          material: Cesium.Color.fromCssColorString("#fff5cf"),
        },
      });
      addLandmark({
        name: "statue-square-tree-star-halo",
        position: Cesium.Cartesian3.fromDegrees(tLng, tLat, treeGroundZ + 23.2),
        ellipsoid: {
          radii: new Cesium.Cartesian3(3.4, 3.4, 3.4),
          material: Cesium.Color.fromCssColorString("#f5dfb0").withAlpha(0.28),
        },
      });

      // B. Lee Tung Avenue Floating Golden / Frost Lantern Canopy
      const [ltLat, ltLng] = this.places.leetung.coords;
      const ltGroundZ = this.getPlaceGroundWgs84("leetung");
      const aveBearingRad = (162 * Math.PI) / 180;
      const sinB = Math.sin(aveBearingRad);
      const cosB = Math.cos(aveBearingRad);

      this.canopyHaloEntity = addLandmark({
        name: "leetung-canopy-halo",
        position: Cesium.Cartesian3.fromDegrees(ltLng, ltLat, ltGroundZ + 0.6),
        ellipse: {
          semiMajorAxis: 22.0,
          semiMinorAxis: 22.0,
          height: ltGroundZ + 0.6,
          material: Cesium.Color.fromCssColorString("#e6c585").withAlpha(0.22),
        },
      });

      const canopyOrientation = Cesium.Transforms.headingPitchRollQuaternion(
        Cesium.Cartesian3.fromDegrees(ltLng, ltLat, ltGroundZ + 15.5),
        new Cesium.HeadingPitchRoll(aveBearingRad, 0, 0)
      );

      // 7 glowing lantern arch ribs spanning the avenue canyon
      for (let i = -3; i <= 3; i++) {
        const alongM = i * 14.0;
        const [archLat, archLng] = metersOffsetLatLng(ltLat, ltLng, alongM * sinB, alongM * cosB);
        const archEntity = addLandmark({
          name: `leetung-arch-${i}`,
          position: Cesium.Cartesian3.fromDegrees(archLng, archLat, ltGroundZ + 15.5),
          orientation: Cesium.Transforms.headingPitchRollQuaternion(
            Cesium.Cartesian3.fromDegrees(archLng, archLat, ltGroundZ + 15.5),
            new Cesium.HeadingPitchRoll(aveBearingRad, 0, 0)
          ),
          box: {
            dimensions: new Cesium.Cartesian3(14.0, 2.2, 1.4),
            material: Cesium.Color.fromCssColorString("#e6c585").withAlpha(0.86),
          },
        });
        this.canopyEntities.push({ entity: archEntity, kind: "arch" });
      }

      // Luminous overhead canopy spine
      const spineEntity = addLandmark({
        name: "leetung-spine",
        position: Cesium.Cartesian3.fromDegrees(ltLng, ltLat, ltGroundZ + 16.5),
        orientation: canopyOrientation,
        box: {
          dimensions: new Cesium.Cartesian3(2.4, 92.0, 1.2),
          material: Cesium.Color.fromCssColorString("#f5dfb0").withAlpha(0.92),
        },
      });
      this.canopyEntities.push({ entity: spineEntity, kind: "spine" });

      // Glowing centerpiece lantern / snow crystal orb above Lee Tung Ave
      const beaconEntity = addLandmark({
        name: "leetung-beacon",
        position: Cesium.Cartesian3.fromDegrees(ltLng, ltLat, ltGroundZ + 24.0),
        ellipsoid: {
          radii: new Cesium.Cartesian3(3.2, 3.2, 4.4),
          material: Cesium.Color.fromCssColorString("#ffe7b0").withAlpha(0.9),
        },
      });
      this.canopyEntities.push({ entity: beaconEntity, kind: "beacon" });

      // C. Subtle Venue Brass Plinths for Airside, Lee Gardens, FUMI
      for (const pid of ["airside", "leegardens", "fumi"]) {
        const place = this.places[pid];
        if (!place) continue;
        const [vLat, vLng] = place.coords;
        const gZ = this.getPlaceGroundWgs84(pid);
        addLandmark({
          name: `venue-plinth-${pid}`,
          position: Cesium.Cartesian3.fromDegrees(vLng, vLat, gZ + 1.0),
          cylinder: {
            length: 2.0,
            topRadius: 4.8,
            bottomRadius: 5.4,
            slices: 6,
            material: Cesium.Color.fromCssColorString("#1d4668").withAlpha(0.88),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#e6c585").withAlpha(0.85),
          },
        });
      }

      this._updateCanopyMaterials();
    }

    _updateCanopyMaterials() {
      const frost = this.snowMoodActive;
      for (const item of this.canopyEntities) {
        const hex = frost
          ? item.kind === "beacon"
            ? "#e6f6ff"
            : item.kind === "spine"
              ? "#c8e6fb"
              : "#9fd4f8"
          : item.kind === "beacon"
            ? "#ffe7b0"
            : item.kind === "spine"
              ? "#f5dfb0"
              : "#e6c585";
        const alpha = frost ? 0.94 : item.kind === "arch" ? 0.84 : 0.9;
        const mat = Cesium.Color.fromCssColorString(hex).withAlpha(alpha);
        if (item.entity.box) item.entity.box.material = mat;
        if (item.entity.ellipsoid) item.entity.ellipsoid.material = mat;
      }
      if (this.canopyHaloEntity && this.canopyHaloEntity.ellipse) {
        this.canopyHaloEntity.ellipse.material = Cesium.Color.fromCssColorString(
          frost ? "#b8e1ff" : "#e6c585"
        ).withAlpha(frost ? 0.36 : 0.2);
        this.canopyHaloEntity.ellipse.semiMajorAxis = frost ? 36.0 : 22.0;
        this.canopyHaloEntity.ellipse.semiMinorAxis = frost ? 36.0 : 22.0;
      }
    }

    _buildFlightBeacon() {
      if (!this.viewer) return;

      const posProp = new Cesium.CallbackProperty(() => this.moverPosCartesian, false);
      const pulseProp = new Cesium.CallbackProperty(() => {
        const t = (performance.now() - this.moverPulseStartMs) * 0.0045;
        const s = 2.2 + Math.sin(t) * 0.45;
        return new Cesium.Cartesian3(s, s, s * 0.35);
      }, false);

      this.moverCoreEntity = this.viewer.entities.add({
        name: "flight-beacon-core",
        show: false,
        position: posProp,
        ellipsoid: {
          radii: new Cesium.Cartesian3(1.05, 1.05, 1.05),
          material: Cesium.Color.fromCssColorString("#ffecc2"),
        },
      });

      this.moverHaloEntity = this.viewer.entities.add({
        name: "flight-beacon-halo",
        show: false,
        position: posProp,
        ellipsoid: {
          radii: pulseProp,
          material: Cesium.Color.fromCssColorString("#e6c585").withAlpha(0.45),
        },
      });
    }

    _updateMoverMood() {
      if (!this.moverCoreEntity || !this.moverHaloEntity) return;
      const coreHex = this.snowMoodActive ? "#eef8ff" : "#ffecc2";
      const haloHex = this.snowMoodActive ? "#a8d8fa" : "#e6c585";
      this.moverCoreEntity.ellipsoid.material = Cesium.Color.fromCssColorString(coreHex);
      this.moverHaloEntity.ellipsoid.material =
        Cesium.Color.fromCssColorString(haloHex).withAlpha(0.46);
    }

    setMoverState(coord, mode, headingDeg, visible) {
      this.moverActive = Boolean(visible);
      this.moverHeadingDeg = headingDeg;
      if (this.moverCoreEntity) this.moverCoreEntity.show = this.moverActive;
      if (this.moverHaloEntity) this.moverHaloEntity.show = this.moverActive;
      if (!this.moverActive || !coord) return;

      const alt = this.routePointToWgs84Alt(coord, mode) + (mode === "mtr" ? 2.5 : 2.6);
      this.moverPosCartesian = Cesium.Cartesian3.fromDegrees(coord[1], coord[0], alt);
    }

    // -----------------------------
    // Datum & Elevation Alignment Helper (for QA live calibration)
    // -----------------------------
    setDatumOffset(offsetM, walkLiftM = this.walkRibbonLiftM) {
      if (Number.isFinite(Number(offsetM))) {
        this.hkpdToWgs84OffsetM = Number(offsetM);
      }
      if (Number.isFinite(Number(walkLiftM))) {
        this.walkRibbonLiftM = Number(walkLiftM);
      }
      this._buildRoutes();
      this._buildLandmarks();
      this._refreshProjectedAnchors();
    }

    // -----------------------------
    // Projected HTML Markers & Velvet Popup Overlay
    // -----------------------------
    registerMarker(place, hostEl, buttonEl) {
      if (!this.markersLayerEl) return;
      this.markersLayerEl.appendChild(hostEl);
      const priority =
        place.kind === "climax"
          ? 5
          : place.kind === "tree"
            ? 4
            : place.kind === "venue"
              ? 3
              : place.kind === "mtr"
                ? 2
                : 1;
      const anchor = this._computePlaceAnchorCartesian(place);
      this.projectedMarkers.set(place.id, {
        place,
        hostEl,
        buttonEl,
        labelEl: buttonEl.querySelector(".pin-label"),
        priority,
        worldPos: anchor,
        lastDisplay: "",
        lastTransform: "",
      });
    }

    _computePlaceAnchorCartesian(place) {
      const groundZ = this.getPlaceGroundWgs84(place.id);
      const pinLift = place.kind === "tree" ? 26.5 : place.kind === "climax" ? 20.0 : place.kind === "venue" ? 13.5 : 7.5;
      return Cesium.Cartesian3.fromDegrees(place.coords[1], place.coords[0], groundZ + pinLift);
    }

    _refreshProjectedAnchors() {
      for (const entry of this.projectedMarkers.values()) {
        entry.worldPos = this._computePlaceAnchorCartesian(entry.place);
      }
      if (this.climaxRippleWorld) {
        const ltZ = this.getPlaceGroundWgs84("leetung");
        this.climaxRippleWorld = Cesium.Cartesian3.fromDegrees(
          this.places.leetung.coords[1],
          this.places.leetung.coords[0],
          ltZ + 6.0
        );
      }
      if (this.activePopup) {
        this.activePopup.worldPos = this._computePlaceAnchorCartesian(this.activePopup.place);
      }
    }

    setClimaxRipple(active) {
      if (!this.markersLayerEl) return;
      if (active) {
        if (!this.climaxRippleHost) {
          const host = document.createElement("div");
          host.className = "marker-host";
          host.style.zIndex = "1";
          host.setAttribute("aria-hidden", "true");
          const ring = document.createElement("div");
          ring.className = "snow-ripple-ring";
          host.appendChild(ring);
          this.markersLayerEl.appendChild(host);
          this.climaxRippleHost = host;
        }
        const ltZ = this.getPlaceGroundWgs84("leetung");
        this.climaxRippleWorld = Cesium.Cartesian3.fromDegrees(
          this.places.leetung.coords[1],
          this.places.leetung.coords[0],
          ltZ + 6.0
        );
      } else if (this.climaxRippleHost) {
        this.climaxRippleHost.remove();
        this.climaxRippleHost = null;
        this.climaxRippleWorld = null;
      }
    }

    showPopup(place, htmlContent, onBind) {
      this.closePopup();
      if (!this.popupLayerEl || !place) return;

      const wrap = document.createElement("div");
      wrap.className = "xmas-popup";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-label", place.name);
      wrap.innerHTML = `
        <div class="xmas-popup-content">
          <button type="button" class="xmas-popup-close" aria-label="關閉資訊卡">&times;</button>
          ${htmlContent}
        </div>
        <div class="xmas-popup-tip" aria-hidden="true"></div>
      `;

      const closeBtn = wrap.querySelector(".xmas-popup-close");
      if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.closePopup();
        });
      }

      if (typeof onBind === "function") {
        onBind(wrap);
      }

      this.popupLayerEl.appendChild(wrap);
      this.activePopup = {
        place,
        el: wrap,
        worldPos: this._computePlaceAnchorCartesian(place),
      };
      this._projectPopup();
    }

    closePopup() {
      if (this.activePopup) {
        this.activePopup.el.remove();
        this.activePopup = null;
      }
    }

    _projectWorldPoint(worldPos, occluder) {
      const scene = this.viewer.scene;
      const camera = scene.camera;
      if (!occluder.isPointVisible(worldPos)) return null;

      Cesium.Cartesian3.subtract(worldPos, camera.positionWC, this.scratchDiff);
      if (Cesium.Cartesian3.dot(this.scratchDiff, camera.directionWC) <= 0) {
        return null;
      }

      const win = Cesium.SceneTransforms.worldToWindowCoordinates(
        scene,
        worldPos,
        this.scratchWin
      );
      if (!win || !Number.isFinite(win.x) || !Number.isFinite(win.y)) return null;
      return { x: win.x, y: win.y };
    }

    _projectPopup() {
      if (!this.activePopup || !this.viewer) return;
      if (this.occluder) {
        this.occluder.cameraPosition = this.viewer.camera.positionWC;
      }
      const pt = this._projectWorldPoint(this.activePopup.worldPos, this.occluder);
      const el = this.activePopup.el;
      if (!pt) {
        if (el.style.display !== "none") el.style.display = "none";
        return;
      }

      if (el.style.display !== "block") el.style.display = "block";
      const vw = this.container.clientWidth || window.innerWidth;
      const vh = this.container.clientHeight || window.innerHeight;
      const rect = el.getBoundingClientRect();
      const cardW = rect.width || Math.min(268, vw - 24);
      const cardH = rect.height || 180;

      const minX = cardW * 0.5 + 12;
      const maxX = Math.max(minX, vw - cardW * 0.5 - 12);
      const clampedX = clamp(pt.x, minX, maxX);

      const headerClearance = 78;
      const dockClearance = 84;
      const preferAboveTop = pt.y - 24 - cardH;
      const placeBelow = preferAboveTop < headerClearance;
      el.classList.toggle("is-below", placeBelow);

      let anchorY;
      let yOffsetPct;
      if (placeBelow) {
        const minTop = headerClearance;
        const maxTop = Math.max(minTop, vh - dockClearance - cardH);
        anchorY = clamp(pt.y + 24, minTop, maxTop);
        yOffsetPct = "0%";
      } else {
        const minBottom = headerClearance + cardH;
        const maxBottom = Math.max(minBottom, vh - dockClearance);
        anchorY = clamp(pt.y - 24, minBottom, maxBottom);
        yOffsetPct = "-100%";
      }

      const tf = `translate3d(${Math.round(clampedX)}px, ${Math.round(anchorY)}px, 0) translate(-50%, ${yOffsetPct})`;
      if (this.activePopup.lastTransform !== tf) {
        el.style.transform = tf;
        this.activePopup.lastTransform = tf;
      }
    }

    _onPostRender() {
      const scene = this.viewer.scene;
      const camera = scene.camera;
      const carto = camera.positionCartographic;
      const camAlt = carto ? carto.height : 2000;
      const headingDeg = normalizeAngle(Cesium.Math.toDegrees(camera.heading));

      if (Math.abs(shortestAngleDelta(this._lastReportedHeading, headingDeg)) > 0.08) {
        this._lastReportedHeading = headingDeg;
        this.onCameraChange({ headingDeg, altitudeM: camAlt });
      }

      if (!this.markersLayerEl) return;

      // Altitude-based progressive label decluttering matching existing CSS classes
      const zoomBucket = camAlt > 2200 ? "low" : camAlt > 950 ? "mid" : "high";
      if (zoomBucket !== this._lastZoomBucket) {
        this._lastZoomBucket = zoomBucket;
        this.markersLayerEl.classList.toggle("map-zoom-low", zoomBucket === "low");
        this.markersLayerEl.classList.toggle("map-zoom-mid", zoomBucket === "mid");
      }

      if (this.occluder) {
        this.occluder.cameraPosition = camera.positionWC;
      }
      const vw = this.container.clientWidth || window.innerWidth;
      const vh = this.container.clientHeight || window.innerHeight;

      const visibleEntries = [];
      for (const entry of this.projectedMarkers.values()) {
        const pt = this._projectWorldPoint(entry.worldPos, this.occluder);
        if (!pt || pt.x < -56 || pt.x > vw + 56 || pt.y < -56 || pt.y > vh + 56) {
          if (entry.lastDisplay !== "none") {
            entry.hostEl.style.display = "none";
            entry.lastDisplay = "none";
          }
          continue;
        }
        if (entry.lastDisplay !== "flex") {
          entry.hostEl.style.display = "flex";
          entry.lastDisplay = "flex";
        }
        const rx = Math.round(pt.x);
        const ry = Math.round(pt.y);
        const tf = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
        if (entry.lastTransform !== tf) {
          entry.hostEl.style.transform = tf;
          entry.lastTransform = tf;
        }
        visibleEntries.push({
          entry,
          x: rx,
          y: ry,
          isActive: entry.buttonEl.classList.contains("is-active"),
        });
      }

      // Screen-space collision guard so labels never pile up on oblique 3D angles
      visibleEntries.sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return b.entry.priority - a.entry.priority;
      });

      const placedLabels = [];
      for (const item of visibleEntries) {
        const labelEl = item.entry.labelEl;
        if (!labelEl) continue;
        if (item.isActive) {
          labelEl.classList.remove("is-collided");
          placedLabels.push(item);
          continue;
        }
        let collided = false;
        for (const placed of placedLabels) {
          if (Math.abs(item.x - placed.x) < 68 && Math.abs(item.y - placed.y) < 28) {
            collided = true;
            break;
          }
        }
        labelEl.classList.toggle("is-collided", collided);
        if (!collided) placedLabels.push(item);
      }

      if (this.climaxRippleHost && this.climaxRippleWorld) {
        const rpt = this._projectWorldPoint(this.climaxRippleWorld, this.occluder);
        if (!rpt || rpt.x < -120 || rpt.x > vw + 120 || rpt.y < -120 || rpt.y > vh + 120) {
          if (this.climaxRippleHost.style.display !== "none") {
            this.climaxRippleHost.style.display = "none";
          }
        } else {
          if (this.climaxRippleHost.style.display !== "flex") {
            this.climaxRippleHost.style.display = "flex";
          }
          this.climaxRippleHost.style.transform = `translate3d(${Math.round(rpt.x)}px, ${Math.round(rpt.y)}px, 0) translate(-50%, -50%)`;
        }
      }

      if (this.activePopup) {
        this._projectPopup();
      }
    }

    _bindCanvasEvents() {
      const canvas = this.viewer.scene.canvas;
      const markUserTakeover = () => {
        this.stopOrbit();
        this.onUserInteract();
      };

      canvas.addEventListener(
        "pointerdown",
        (e) => {
          this.pointerDownPos = { x: e.clientX, y: e.clientY };
          markUserTakeover();
        },
        { passive: true }
      );
      canvas.addEventListener("wheel", markUserTakeover, { passive: true });
      canvas.addEventListener("touchstart", markUserTakeover, { passive: true });
      canvas.addEventListener(
        "pointerup",
        (e) => {
          if (!this.pointerDownPos) return;
          const dist = Math.hypot(
            e.clientX - this.pointerDownPos.x,
            e.clientY - this.pointerDownPos.y
          );
          this.pointerDownPos = null;
          if (dist < 6) {
            this.onCanvasClick();
          }
        },
        { passive: true }
      );
    }

    // -----------------------------
    // Camera Controls & Fly-Through Chase-Cam
    // -----------------------------
    syncChaseFromCurrentCamera() {
      if (!this.viewer) return;
      const carto = this.viewer.camera.positionCartographic;
      if (!carto) return;
      this.chaseState.lat = Cesium.Math.toDegrees(carto.latitude);
      this.chaseState.lng = Cesium.Math.toDegrees(carto.longitude);
      this.chaseState.alt = carto.height;
      this.chaseState.headingDeg = normalizeAngle(Cesium.Math.toDegrees(this.viewer.camera.heading));
      this.chaseState.pitchDeg = Cesium.Math.toDegrees(this.viewer.camera.pitch);
      this.chaseState.initialized = true;
    }

    resetChaseState() {
      this.chaseState.initialized = false;
    }

    applyChaseCamera(frameState, dt, snapImmediate = false) {
      if (!this.viewer) return;

      const { ev, localT, pos, heading } = frameState;
      const isDwell = ev.type === "dwell";
      const isMtr = ev.mode === "mtr";
      const isTree = ev.mode === "tree";
      const isSnow = ev.mode === "snow";

      const rawHkpd = Number.isFinite(Number(pos[2])) ? Number(pos[2]) : 5.0;
      const routeWgs84Z = Math.max(1.5, this.hkpdToWgs84(rawHkpd) + this.walkRibbonLiftM);

      let targetHeadingDeg = heading;
      let trailDistM = this.isMobile ? 38 : 35;
      let camAltM = routeWgs84Z + (this.isMobile ? 32 : 28);
      let targetPitchDeg = -28;

      if (isDwell) {
        const baseBearing = ev.bearing ?? heading;
        targetHeadingDeg = normalizeAngle(baseBearing + (ev.orbitSweep || 26) * localT);
        if (isTree) {
          trailDistM = this.isMobile ? 96 : 84;
          camAltM = routeWgs84Z + (this.isMobile ? 52 : 45);
          targetPitchDeg = -26;
        } else if (isSnow) {
          trailDistM = this.isMobile ? 74 : 62;
          camAltM = routeWgs84Z + (this.isMobile ? 42 : 36);
          targetPitchDeg = -29;
        } else {
          trailDistM = this.isMobile ? 76 : 66;
          camAltM = routeWgs84Z + (this.isMobile ? 40 : 34);
          targetPitchDeg = -27;
        }
      } else if (isMtr) {
        // High sweeping Victoria Harbour & skyline transition for MTR legs
        trailDistM = this.isMobile ? 310 : 280;
        camAltM = this.isMobile ? 320 : 285;
        targetPitchDeg = -32;
      } else {
        // Pedestrian chase-cam: 15-40m above street/footbridge, trailing ~35m slightly behind
        trailDistM = this.isMobile ? 38 : 35;
        camAltM = routeWgs84Z + (this.isMobile ? 32 : 28);
        targetPitchDeg = -27;
      }

      const hRad = (targetHeadingDeg * Math.PI) / 180;
      const [desiredLat, desiredLng] = metersOffsetLatLng(
        pos[0],
        pos[1],
        -Math.sin(hRad) * trailDistM,
        -Math.cos(hRad) * trailDistM
      );

      if (snapImmediate || !this.chaseState.initialized) {
        this.chaseState.lat = desiredLat;
        this.chaseState.lng = desiredLng;
        this.chaseState.alt = camAltM;
        this.chaseState.headingDeg = targetHeadingDeg;
        this.chaseState.pitchDeg = targetPitchDeg;
        this.chaseState.initialized = true;
      } else {
        const safeDt = clamp(dt, 0.001, 0.08);
        const kPos = 1 - Math.exp(-4.4 * safeDt);
        const kAlt = 1 - Math.exp(-3.4 * safeDt);
        const kAng = 1 - Math.exp(-4.2 * safeDt);
        this.chaseState.lat += (desiredLat - this.chaseState.lat) * kPos;
        this.chaseState.lng += (desiredLng - this.chaseState.lng) * kPos;
        this.chaseState.alt += (camAltM - this.chaseState.alt) * kAlt;
        this.chaseState.headingDeg = normalizeAngle(
          this.chaseState.headingDeg +
            shortestAngleDelta(this.chaseState.headingDeg, targetHeadingDeg) * kAng
        );
        this.chaseState.pitchDeg += (targetPitchDeg - this.chaseState.pitchDeg) * kAng;
      }

      this.viewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(
          this.chaseState.lng,
          this.chaseState.lat,
          this.chaseState.alt
        ),
        orientation: {
          heading: Cesium.Math.toRadians(this.chaseState.headingDeg),
          pitch: Cesium.Math.toRadians(this.chaseState.pitchDeg),
          roll: 0.0,
        },
      });
    }

    fitOverview(animate = true) {
      if (!this.viewer) return;
      this.stopOrbit();

      const isMobile = this.isMobile;
      // Dramatic oblique 3D aerial view overlooking Victoria Harbour from Central to Kai Tak
      const camLat = isMobile ? 22.226 : 22.244;
      const camLng = isMobile ? 114.205 : 114.194;
      const camAlt = isMobile ? 6000 : 3900;
      const heading = Cesium.Math.toRadians(isMobile ? 345 : 342);
      const pitch = Cesium.Math.toRadians(isMobile ? -39 : -34);

      const duration = animate && !this.prefersReducedMotion ? 1.15 : 0;
      if (duration <= 0) {
        this.viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(camLng, camLat, camAlt),
          orientation: { heading, pitch, roll: 0.0 },
        });
      } else {
        this.viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(camLng, camLat, camAlt),
          orientation: { heading, pitch, roll: 0.0 },
          duration,
        });
      }
    }

    flyToStreetscape(latLng, opts = {}) {
      if (!this.viewer) return;
      this.stopOrbit();

      const {
        bearing = 200,
        rangeM = this.isMobile ? 96 : 82,
        heightM = this.isMobile ? 52 : 42,
        pitchDeg = -27,
        duration = 1.0,
        groundHkpd = 5.0,
      } = opts;

      const groundZ = Math.max(1.0, this.hkpdToWgs84(groundHkpd));
      const hRad = (bearing * Math.PI) / 180;
      const [camLat, camLng] = metersOffsetLatLng(
        latLng[0],
        latLng[1],
        -Math.sin(hRad) * rangeM,
        -Math.cos(hRad) * rangeM
      );
      const camAlt = groundZ + heightM;

      const dur = this.prefersReducedMotion ? 0 : duration;
      const targetOpts = {
        destination: Cesium.Cartesian3.fromDegrees(camLng, camLat, camAlt),
        orientation: {
          heading: Cesium.Math.toRadians(bearing),
          pitch: Cesium.Math.toRadians(pitchDeg),
          roll: 0.0,
        },
      };
      if (dur <= 0) {
        this.viewer.camera.setView(targetOpts);
      } else {
        this.viewer.camera.flyTo({ ...targetOpts, duration: dur });
      }
    }

    flyToFocusPlaces(coordsList, opts = {}) {
      if (!this.viewer || !Array.isArray(coordsList) || !coordsList.length) return;
      this.stopOrbit();

      let minLat = Infinity;
      let maxLat = -Infinity;
      let minLng = Infinity;
      let maxLng = -Infinity;
      for (const c of coordsList) {
        minLat = Math.min(minLat, c[0]);
        maxLat = Math.max(maxLat, c[0]);
        minLng = Math.min(minLng, c[1]);
        maxLng = Math.max(maxLng, c[1]);
      }

      const centerLat = (minLat + maxLat) * 0.5;
      const centerLng = (minLng + maxLng) * 0.5;
      const spanM = Math.max(
        320,
        horizontalDistanceM([minLat, minLng], [maxLat, maxLng])
      );
      const bearing = opts.bearing ?? 200;
      const pitchDeg = opts.pitchDeg ?? -35;
      const pitchRad = Math.abs((pitchDeg * Math.PI) / 180);
      const altM = clamp(spanM * (this.isMobile ? 0.72 : 0.56), 240, 4200);
      const backM = altM / Math.tan(pitchRad);

      const hRad = (bearing * Math.PI) / 180;
      const [camLat, camLng] = metersOffsetLatLng(
        centerLat,
        centerLng,
        -Math.sin(hRad) * backM,
        -Math.cos(hRad) * backM
      );

      const dur = this.prefersReducedMotion ? 0 : (opts.duration ?? 1.1);
      const targetOpts = {
        destination: Cesium.Cartesian3.fromDegrees(camLng, camLat, altM),
        orientation: {
          heading: Cesium.Math.toRadians(bearing),
          pitch: Cesium.Math.toRadians(pitchDeg),
          roll: 0.0,
        },
      };
      if (dur <= 0) {
        this.viewer.camera.setView(targetOpts);
      } else {
        this.viewer.camera.flyTo({ ...targetOpts, duration: dur });
      }
    }

    startOrbitAround(latLng, opts = {}) {
      if (!this.viewer || this.prefersReducedMotion) return false;
      this.stopOrbit();

      const {
        groundHkpd = 5.0,
        rangeM = this.isMobile ? 96 : 82,
        heightM = this.isMobile ? 52 : 44,
        pitchDeg = -27,
        startHeadingDeg = normalizeAngle(Cesium.Math.toDegrees(this.viewer.camera.heading)),
      } = opts;

      const groundZ = Math.max(1.0, this.hkpdToWgs84(groundHkpd));
      this.orbitTarget = { lat: latLng[0], lng: latLng[1], groundZ };
      this.orbitRangeM = rangeM;
      this.orbitHeightM = heightM;
      this.orbitPitchDeg = pitchDeg;
      this.orbitHeadingDeg = startHeadingDeg;
      this.isOrbiting = true;
      this.orbitLastTs = 0;

      const tick = (ts) => {
        if (!this.isOrbiting || !this.viewer || this.disposed) return;
        const dt = this.orbitLastTs ? Math.min((ts - this.orbitLastTs) / 1000, 0.06) : 0.016;
        this.orbitLastTs = ts;
        this.orbitHeadingDeg = normalizeAngle(this.orbitHeadingDeg + dt * 14.0);

        const hRad = (this.orbitHeadingDeg * Math.PI) / 180;
        const [camLat, camLng] = metersOffsetLatLng(
          this.orbitTarget.lat,
          this.orbitTarget.lng,
          -Math.sin(hRad) * this.orbitRangeM,
          -Math.cos(hRad) * this.orbitRangeM
        );
        this.viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(
            camLng,
            camLat,
            this.orbitTarget.groundZ + this.orbitHeightM
          ),
          orientation: {
            heading: Cesium.Math.toRadians(this.orbitHeadingDeg),
            pitch: Cesium.Math.toRadians(this.orbitPitchDeg),
            roll: 0.0,
          },
        });
        this.orbitRafId = requestAnimationFrame(tick);
      };

      this.orbitRafId = requestAnimationFrame(tick);
      return true;
    }

    stopOrbit() {
      if (!this.isOrbiting) return;
      this.isOrbiting = false;
      if (this.orbitRafId) {
        cancelAnimationFrame(this.orbitRafId);
        this.orbitRafId = 0;
      }
    }

    zoomIn() {
      if (!this.viewer) return;
      this.stopOrbit();
      const carto = this.viewer.camera.positionCartographic;
      const alt = carto ? carto.height : 200;
      this.viewer.camera.zoomIn(clamp(alt * 0.34, 14, 1400));
    }

    zoomOut() {
      if (!this.viewer) return;
      this.stopOrbit();
      const carto = this.viewer.camera.positionCartographic;
      const alt = carto ? carto.height : 200;
      this.viewer.camera.zoomOut(clamp(alt * 0.48, 18, 2200));
    }

    resetNorth() {
      if (!this.viewer) return;
      this.stopOrbit();
      const camera = this.viewer.camera;
      const carto = camera.positionCartographic;
      if (!carto) return;
      const dur = this.prefersReducedMotion ? 0 : 0.45;
      const targetOpts = {
        destination: Cesium.Cartesian3.fromRadians(
          carto.longitude,
          carto.latitude,
          carto.height
        ),
        orientation: {
          heading: 0.0,
          pitch: camera.pitch,
          roll: 0.0,
        },
      };
      if (dur <= 0) camera.setView(targetOpts);
      else camera.flyTo({ ...targetOpts, duration: dur });
    }

    getCameraState() {
      if (!this.viewer) return null;
      const camera = this.viewer.camera;
      const carto = camera.positionCartographic;
      return {
        lat: carto ? Number(Cesium.Math.toDegrees(carto.latitude).toFixed(6)) : null,
        lng: carto ? Number(Cesium.Math.toDegrees(carto.longitude).toFixed(6)) : null,
        altitudeM: carto ? Number(carto.height.toFixed(2)) : null,
        headingDeg: Number(normalizeAngle(Cesium.Math.toDegrees(camera.heading)).toFixed(2)),
        pitchDeg: Number(Cesium.Math.toDegrees(camera.pitch).toFixed(2)),
      };
    }

    _exposeGlobalHandle() {
      const self = this;
      window.__xmasCesium = {
        get viewer() {
          return self.viewer;
        },
        get tileset() {
          return self.tileset;
        },
        get isMobile() {
          return self.isMobile;
        },
        get tilesetUrl() {
          return self.tilesetUrl;
        },
        get statusUrl() {
          return self.statusUrl;
        },
        get statusData() {
          return self.statusData;
        },
        get tilesetLoaded() {
          return self.tilesetLoaded;
        },
        get tilesetOffline() {
          return self.tilesetOffline;
        },
        get datumOffsetM() {
          return self.hkpdToWgs84OffsetM;
        },
        get walkLiftM() {
          return self.walkRibbonLiftM;
        },
        setDatumOffset: (offsetM, walkLiftM) => self.setDatumOffset(offsetM, walkLiftM),
        setBasemapMode: (mode) => self.setBasemapMode(mode),
        getBasemapMode: () => self.basemapMode,
        setCustomShaderEnabled: (enabled) => self.setCustomShaderEnabled(enabled),
        reloadTileset: (url) => self.loadOpen3DhkTileset(url),
        getCameraState: () => self.getCameraState(),
        flyToOverview: (animate = true) => self.fitOverview(animate),
        flyToStreetscape: (latLng, opts) => self.flyToStreetscape(latLng, opts),
        startOrbit: (latLng, opts) => self.startOrbitAround(latLng, opts),
        stopOrbit: () => self.stopOrbit(),
        getRouteStats: () => ({
          legCount: self.routeLegs.length,
          renderedLegs: self.legEntities.size,
          hkpdToWgs84OffsetM: self.hkpdToWgs84OffsetM,
          walkRibbonLiftM: self.walkRibbonLiftM,
          mtrAltitudeM: MTR_ALTITUDE_M,
        }),
      };
    }
  }

  window.XmasCesiumEngine = XmasCesiumEngine;
})();
