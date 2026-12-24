import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js?bundle";
import { MeshoptDecoder } from "https://esm.sh/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js?bundle";

const METERS_PER_LAT = 111320;

const state = {
  context: null,
  renderer: null,
  scene: null,
  camera: null,
  root: null,
  mover: null,
  moverHalo: null,
  lightNodes: [],
  landmarks: null,
  landmarksReady: false,
  rafTime: 0,
  isActive: false,
  disposed: false,
};

function toLngLat([lat, lng]) {
  return [lng, lat];
}

function localPosition(coords, origin) {
  const [lat, lng, elevation = 0] = coords;
  const [originLat, originLng] = origin;
  const cosLat = Math.cos(((lat + originLat) * 0.5 * Math.PI) / 180);
  return new THREE.Vector3(
    (lng - originLng) * METERS_PER_LAT * cosLat,
    Number.isFinite(Number(elevation)) ? Number(elevation) : 0,
    (lat - originLat) * METERS_PER_LAT
  );
}

function makeStandardMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.58,
    metalness: options.metalness ?? 0.08,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    depthWrite: options.depthWrite ?? true,
  });
}

function addTree(root, treeMaterial, brassMaterial, lightMaterial) {
  const tree = new THREE.Group();
  tree.name = "UE-ready-Christmas-Tree";

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(11.2, 11.2, 1.5, 18),
    makeStandardMaterial(0x4b2a34, { roughness: 0.72 })
  );
  plinth.position.y = 0.75;
  tree.add(plinth);

  const brassPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(9.8, 9.8, 1, 18),
    makeStandardMaterial(0xe6c585, { metalness: 0.74, roughness: 0.34 })
  );
  brassPlinth.position.y = 2;
  tree.add(brassPlinth);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.8, 3.6, 10),
    makeStandardMaterial(0x6d422a, { roughness: 0.78 })
  );
  trunk.position.y = 4.3;
  tree.add(trunk);

  const tierCount = 10;
  for (let index = 0; index < tierCount; index += 1) {
    const progress = index / tierCount;
    const radius = 8.7 * (1 - progress * 0.88);
    const height = 3.25;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 18),
      treeMaterial[index % treeMaterial.length]
    );
    cone.position.y = 5.2 + index * 1.62;
    cone.rotation.y = index * 0.18;
    tree.add(cone);

    if (index % 2 === 0) {
      const garland = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.78, 0.055, 5, 48),
        lightMaterial
      );
      garland.rotation.x = Math.PI * 0.5;
      garland.position.y = cone.position.y - 0.62;
      tree.add(garland);
    }
  }

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.4, 0),
    brassMaterial
  );
  star.position.y = 22.2;
  star.scale.set(1, 1.4, 1);
  tree.add(star);

  const lightGeometry = new THREE.SphereGeometry(0.19, 8, 6);
  const lightPositions = [];
  for (let tier = 1; tier < 9; tier += 1) {
    const radius = 8.4 * (1 - (tier / tierCount) * 0.88);
    const count = Math.max(5, 10 - tier);
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + tier * 0.62;
      lightPositions.push([
        Math.cos(angle) * radius,
        5.2 + tier * 1.62,
        Math.sin(angle) * radius,
      ]);
    }
  }
  const lights = new THREE.InstancedMesh(lightGeometry, lightMaterial, lightPositions.length);
  const lightTransform = new THREE.Object3D();
  lightPositions.forEach(([x, y, z], index) => {
    lightTransform.position.set(x, y, z);
    lightTransform.updateMatrix();
    lights.setMatrixAt(index, lightTransform.matrix);
  });
  lights.instanceMatrix.needsUpdate = true;
  tree.add(lights);

  const pointLight = new THREE.PointLight(0xffd993, 2.2, 32, 2);
  pointLight.position.set(0, 9, 0);
  tree.add(pointLight);

  root.add(tree);
}

function addLandmark(root, coords, origin, kind) {
  const group = new THREE.Group();
  group.position.copy(localPosition(coords, origin));

  const gold = makeStandardMaterial(0xe6c585, {
    metalness: 0.68,
    roughness: 0.34,
    emissive: 0x7d4f1a,
    emissiveIntensity: 0.2,
  });
  const wine = makeStandardMaterial(0x173b58, { roughness: 0.62 });
  const glow = makeStandardMaterial(0xffe6a6, {
    emissive: 0xffb84a,
    emissiveIntensity: 2.4,
    transparent: true,
    opacity: 0.94,
  });

  if (kind === "leetung") {
    const postGeometry = new THREE.CylinderGeometry(0.3, 0.42, 7.5, 8);
    [-3.8, 3.8].forEach((x) => {
      const post = new THREE.Mesh(postGeometry, wine);
      post.position.set(x, 3.75, 0);
      group.add(post);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.38, 0.45), gold);
    beam.position.y = 7.25;
    group.add(beam);
    [-2.6, 0, 2.6].forEach((x) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), glow);
      lamp.position.set(x, 6.72, 0.22);
      group.add(lamp);
    });
  } else {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.8, 12), wine);
    plinth.position.y = 0.4;
    group.add(plinth);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.12, 8, 32), gold);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.12;
    group.add(ring);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), glow);
    lamp.position.y = 1.8;
    group.add(lamp);
  }

  root.add(group);
}

function addRoute(root, routeLegs, origin) {
  const materials = {
    walk: makeStandardMaterial(0xe6c585, {
      emissive: 0x8a5425,
      emissiveIntensity: 0.9,
      roughness: 0.38,
      metalness: 0.24,
    }),
    mtr: makeStandardMaterial(0x72c8d4, {
      emissive: 0x217a87,
      emissiveIntensity: 1.25,
      roughness: 0.32,
      metalness: 0.35,
      transparent: true,
      opacity: 0.86,
    }),
  };
  const nodeMaterials = {
    walk: makeStandardMaterial(0xffe6a6, { emissive: 0xc67525, emissiveIntensity: 1.7, roughness: 0.36, metalness: 0.22 }),
    mtr: makeStandardMaterial(0x9be6ee, { emissive: 0x217a87, emissiveIntensity: 1.8, roughness: 0.28, metalness: 0.35 }),
  };

  for (const leg of routeLegs) {
    if (!Array.isArray(leg.coords) || leg.coords.length < 2) continue;
    const points = leg.coords.map((coord) => {
      const point = localPosition(coord, origin);
      // Route JSON carries official walking Z and intentionally schematic MTR Z.
      // Keep both values unchanged so the web scene and UE spline share the same
      // vertical contract. Node markers receive a small visual lift below.
      return point;
    });
    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.12);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.min(160, Math.max(24, points.length * 2)), leg.mode === "mtr" ? 0.17 : 0.2, 5, false),
      materials[leg.mode] || materials.walk
    );
    tube.name = `route-${leg.mode}-${leg.id}`;
    root.add(tube);

    const nodeGeometry = new THREE.SphereGeometry(leg.mode === "mtr" ? 0.24 : 0.3, 7, 5);
    const routeNodes = new THREE.InstancedMesh(nodeGeometry, nodeMaterials[leg.mode] || nodeMaterials.walk, Math.min(points.length, 80));
    const transform = new THREE.Object3D();
    const stride = Math.max(1, Math.ceil(points.length / 80));
    let index = 0;
    for (let i = 0; i < points.length && index < 80; i += stride) {
      transform.position.copy(points[i]);
      transform.position.y += 0.45;
      transform.updateMatrix();
      routeNodes.setMatrixAt(index++, transform.matrix);
    }
    routeNodes.count = index;
    routeNodes.instanceMatrix.needsUpdate = true;
    root.add(routeNodes);
  }
}

function addMover(root) {
  const mover = new THREE.Group();
  mover.name = "cinematic-flight-mover";
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 14, 10),
    makeStandardMaterial(0xffe8b1, {
      emissive: 0xffa83d,
      emissiveIntensity: 2.4,
      metalness: 0.3,
      roughness: 0.22,
    })
  );
  mover.add(body);
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.52, 1.8, 8),
    makeStandardMaterial(0x6d2b3d, { roughness: 0.48 })
  );
  nose.rotation.z = -Math.PI * 0.5;
  nose.position.x = 1.5;
  mover.add(nose);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.07, 5, 36),
    makeStandardMaterial(0xffe8b1, {
      emissive: 0xffa83d,
      emissiveIntensity: 2.2,
      transparent: true,
      opacity: 0.62,
    })
  );
  halo.rotation.x = Math.PI * 0.5;
  mover.add(halo);
  root.add(mover);
  state.mover = mover;
  state.moverHalo = halo;
}

function addParticles(root, routeLegs, origin) {
  const positions = [];
  const seed = 20261224;
  let value = seed;
  const random = () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
  const routeCoords = routeLegs.flatMap((leg) => leg.coords);
  for (let index = 0; index < 130; index += 1) {
    const point = routeCoords[Math.floor(random() * routeCoords.length)];
    const local = localPosition(point, origin);
    local.x += (random() - 0.5) * 120;
    local.z += (random() - 0.5) * 120;
    local.y = 12 + random() * 82;
    positions.push(local.x, local.y, local.z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xd9ecfa,
      size: 1.3,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  points.name = "three-cinema-snow-motes";
  root.add(points);
}

function loadUnrealLandmarks(root) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    "./assets/hk-landmarks.opt.glb",
    (gltf) => {
      const landmarks = gltf.scene;
      landmarks.name = "UE-HK-Landmarks-Export";
      landmarks.traverse((object) => {
        if (!object.isMesh) return;
        object.frustumCulled = true;
        object.castShadow = false;
        object.receiveShadow = false;
      });
      root.add(landmarks);
      state.landmarks = landmarks;
      state.landmarksReady = true;
      const status = document.getElementById("three-cinema-status");
      if (status) status.textContent = "THREE.JS CINEMA · LOCAL REAL-TIME";
      state.context?.map?.triggerRepaint();
    },
    undefined,
    () => {
      const status = document.getElementById("three-cinema-status");
      if (status) status.textContent = "THREE.JS CINEMA · LOCAL REAL-TIME";
    }
  );
}

function setFlightState(coords, headingDeg, active = true) {
  if (!state.root || !state.context || !state.mover) return;
  const point = localPosition(coords, state.context.origin);
  point.y = 18;
  state.mover.position.copy(point);
  state.mover.rotation.y = (-headingDeg * Math.PI) / 180;
  state.isActive = active;
  state.context.map.triggerRepaint();
}

function createLayer(context) {
  const origin = context.treeCoords;
  state.context = { ...context, origin };

  return {
    id: "three-cinema-layer",
    type: "custom",
    renderingMode: "3d",
    onAdd(map, gl) {
      state.scene = new THREE.Scene();
      state.camera = new THREE.Camera();
      state.camera.matrixAutoUpdate = false;
      state.renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: false,
        alpha: true,
      });
      state.renderer.autoClear = false;
      state.renderer.setPixelRatio(1);
      state.renderer.outputColorSpace = THREE.SRGBColorSpace;
      state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      state.renderer.toneMappingExposure = 1.08;

      state.root = new THREE.Group();
      const mercator = maplibregl.MercatorCoordinate.fromLngLat(toLngLat(origin), 0);
      state.root.position.set(mercator.x, mercator.y, mercator.z);
      state.root.rotation.x = Math.PI * 0.5;
      state.root.scale.setScalar(mercator.meterInMercatorCoordinateUnits());
      state.scene.add(state.root);

      state.scene.add(new THREE.HemisphereLight(0x99bce0, 0x160b12, 1.35));
      const moon = new THREE.DirectionalLight(0xb7d9ff, 1.4);
      moon.position.set(-60, 120, 40);
      state.scene.add(moon);

      const treeMats = [0x154032, 0x1b513e, 0x236d51, 0x2c8b69].map((color) =>
        makeStandardMaterial(color, { roughness: 0.84 })
      );
      const brass = makeStandardMaterial(0xffe5aa, {
        metalness: 0.74,
        roughness: 0.28,
        emissive: 0xc67525,
        emissiveIntensity: 1.8,
      });
      const light = makeStandardMaterial(0xffe9b5, {
        emissive: 0xffa12b,
        emissiveIntensity: 3.1,
        metalness: 0.08,
        roughness: 0.24,
      });
      addTree(state.root, treeMats, brass, light);
      addLandmark(state.root, context.places.leetung.coords, origin, "leetung");
      addLandmark(state.root, context.places.fumi.coords, origin, "fumi");
      addRoute(state.root, context.routeLegs, origin);
      addMover(state.root);
      addParticles(state.root, context.routeLegs, origin);
      loadUnrealLandmarks(state.root);

      map.on("remove", () => {
        state.disposed = true;
        state.renderer?.dispose();
      });
    },
    render(gl, matrix) {
      if (state.disposed || !state.renderer || !state.scene || !state.camera) return;
      state.camera.projectionMatrix.fromArray(matrix);
      state.camera.projectionMatrixInverse.copy(state.camera.projectionMatrix).invert();
      state.rafTime += 0.016;
      if (state.moverHalo) {
        const pulse = 1 + Math.sin(state.rafTime * 4.2) * 0.1;
        state.moverHalo.scale.setScalar(pulse);
      }
      state.renderer.resetState();
      state.renderer.render(state.scene, state.camera);
      if (state.isActive) context.map.triggerRepaint();
    },
  };
}

function boot(context) {
  if (!context?.map || !context?.places || !context?.routeLegs || !context?.treeCoords) return;
  if (context.map.getLayer("three-cinema-layer")) return;
  const layer = createLayer(context);
  context.map.addLayer(layer);
  window.__xmasThreeLayer = { setFlightState };
  const status = document.getElementById("three-cinema-status");
  if (status) status.textContent = "THREE.JS CINEMA · LOCAL REAL-TIME";
  window.dispatchEvent(new CustomEvent("xmas:three-ready"));
}

function waitForContext() {
  if (window.__xmasThreeContext) {
    boot(window.__xmasThreeContext);
    return;
  }
  window.setTimeout(waitForContext, 120);
}

window.addEventListener("xmas:map-ready", (event) => boot(event.detail));
waitForContext();
