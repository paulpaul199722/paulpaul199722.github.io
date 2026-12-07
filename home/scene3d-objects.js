// /home/scene3d-objects.js — Architectural Desk Specimens, PBR Material Library & Surface Maps
// Target: Three.js r186 (zero external .glb/.hdr assets, zero AI-slop primitives/glow)

import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const SPECIMEN_IDS = ['ielts8', '1takepass', 'workout', 'pillsreminder'];

const DEG2RAD = Math.PI / 180;

// ---------------------------------------------------------------------------
// 1. Deterministic PRNG & Seamless 256x256 Scalar Surface Maps (NoColorSpace)
// ---------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSurfaceMaps(maxAniso = 4) {
  const size = 256;
  const aniso = Math.min(4, Math.max(1, maxAniso || 4));

  // A. Uncoated cotton paper / plaster / cast-iron grain (periodic 32x32 lattice + fine fiber tooth)
  const makePaperTex = () => {
    const rand = mulberry32(199722);
    const lat = new Float32Array(32 * 32);
    for (let i = 0; i < lat.length; i++) lat[i] = rand() * 2 - 1;

    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      const gy = y / 8;
      const iy = gy | 0;
      const fy = gy - iy;
      const uy = fy * fy * (3 - 2 * fy);
      const y0 = iy & 31;
      const y1 = (iy + 1) & 31;
      for (let x = 0; x < size; x++) {
        const gx = x / 8;
        const ix = gx | 0;
        const fx = gx - ix;
        const ux = fx * fx * (3 - 2 * fx);
        const x0 = ix & 31;
        const x1 = (ix + 1) & 31;
        const n0 = lat[y0 * 32 + x0] * (1 - ux) + lat[y0 * 32 + x1] * ux;
        const n1 = lat[y1 * 32 + x0] * (1 - ux) + lat[y1 * 32 + x1] * ux;
        const mottle = n0 * (1 - uy) + n1 * uy;
        const weave = (Math.sin(x * Math.PI * 0.5) + Math.sin(y * Math.PI * 0.5)) * 0.22;
        const tooth = rand() * 2 - 1;
        const v = Math.max(162, Math.min(242, Math.round(212 + mottle * 14 + tooth * 10 + weave * 5)));
        const idx = (y * size + x) * 4;
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }

    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  };

  // B. Bead-blasted / brushed anodized aluminum (periodic horizontal harmonics + micro-bead)
  const makeMetalTex = () => {
    const rand = mulberry32(420186);
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      const rowBias = (rand() - 0.5) * 20;
      const phase = rand() * Math.PI * 2;
      const freq = 2 + ((rand() * 3) | 0);
      for (let x = 0; x < size; x++) {
        const streak = Math.sin((x / size) * Math.PI * 2 * freq + phase) * 8;
        const micro = (rand() - 0.5) * 10;
        const v = Math.max(168, Math.min(242, Math.round(212 + rowBias + streak + micro)));
        const idx = (y * size + x) * 4;
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }

    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  };

  return { paperTex: makePaperTex(), metalTex: makeMetalTex() };
}

// ---------------------------------------------------------------------------
// 2. Architectural 6-Material PBR Library + Dark-Mode Grazing Rim Shader
// ---------------------------------------------------------------------------

function attachGalleryRim(material, rimUniforms, rimScale = 1.0, cacheTag = 'std') {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = rimUniforms.uRimColor;
    shader.uniforms.uRimPower = rimUniforms.uRimPower;
    shader.uniforms.uRimStrength = rimUniforms.uRimStrength;
    shader.uniforms.uRimScale = { value: rimScale };
    shader.fragmentShader =
      'uniform vec3 uRimColor;\nuniform float uRimPower;\nuniform float uRimStrength;\nuniform float uRimScale;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (uRimStrength > 0.001) {
          float faceSign = gl_FrontFacing ? 1.0 : -1.0;
          vec3 rimN = normalize(vNormal) * faceSign;
          vec3 rimV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(dot(rimN, rimV), 0.0, 1.0), uRimPower);
          float skyBias = smoothstep(-0.35, 0.75, dot(rimN, normalize(vec3(0.32, 0.88, 0.22))));
          totalEmissiveRadiance += uRimColor * fres * skyBias * uRimStrength * uRimScale;
        }`
      );
  };
  material.customProgramCacheKey = () => `paul-home-gallery-rim-${cacheTag}`;
  return material;
}

function resolveDarkMix(tDark) {
  if (typeof tDark === 'boolean') return tDark ? 1 : 0;
  if (typeof tDark === 'string') return tDark === 'dark' ? 1 : 0;
  return THREE.MathUtils.clamp(Number(tDark) || 0, 0, 1);
}

export function createMaterialLibrary({
  studioEnvTex = null,
  paperTex = null,
  metalTex = null,
  isDark = false,
} = {}) {
  const initT = resolveDarkMix(isDark);

  const rimUniforms = {
    uRimColor: { value: new THREE.Color(0x92baa8) },
    uRimPower: { value: 3.4 },
    uRimStrength: { value: 0.13 * initT },
  };

  const palette = {
    paperCotton: {
      light: new THREE.Color(0xeae3d5),
      dark: new THREE.Color(0xdad3c4),
      envL: 0.34,
      envD: 0.28,
    },
    matteCeramic: {
      light: new THREE.Color(0xd0cec6),
      dark: new THREE.Color(0xc4ccc7),
      envL: 0.52,
      envD: 0.44,
    },
    anodizedAluminum: {
      light: new THREE.Color(0xc2c7c2),
      dark: new THREE.Color(0xb8c2bd),
      envL: 1.12,
      envD: 0.92,
    },
    pineLacquer: {
      // Light: Oxford Pine #025134; Dark: calibrated studio pine (#19704E) for clear separation on #161D1A
      light: new THREE.Color(0x025134),
      dark: new THREE.Color(0x19704e),
      envL: 0.92,
      envD: 0.92,
    },
    castGraphite: {
      // Light: matte cast iron; Dark: architectural gunmetal so lower facets stay dmax > 8 above #161D1A
      light: new THREE.Color(0x252b28),
      dark: new THREE.Color(0x58665e),
      envL: 0.68,
      envD: 1.02,
    },
    frostedAcrylic: {
      light: new THREE.Color(0xf0efea),
      dark: new THREE.Color(0xd2dcd6),
      envL: 0.95,
      envD: 0.80,
      opL: 0.48,
      opD: 0.44,
    },
  };

  const paperCotton = attachGalleryRim(
    new THREE.MeshPhysicalMaterial({
      color: palette.paperCotton.light.clone(),
      metalness: 0.0,
      roughness: 0.90,
      roughnessMap: paperTex,
      bumpMap: paperTex,
      bumpScale: 0.004,
      sheen: 0.28,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(0xf7f3ea),
      ior: 1.45,
      specularIntensity: 0.25,
      envMap: studioEnvTex,
      envMapIntensity: palette.paperCotton.envL,
    }),
    rimUniforms,
    0.45,
    'paper'
  );

  const matteCeramic = attachGalleryRim(
    new THREE.MeshPhysicalMaterial({
      color: palette.matteCeramic.light.clone(),
      metalness: 0.0,
      roughness: 0.68,
      roughnessMap: paperTex,
      bumpMap: paperTex,
      bumpScale: 0.0025,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      ior: 1.52,
      specularIntensity: 0.50,
      envMap: studioEnvTex,
      envMapIntensity: palette.matteCeramic.envL,
    }),
    rimUniforms,
    0.65,
    'ceramic'
  );

  const anodizedAluminum = attachGalleryRim(
    new THREE.MeshStandardMaterial({
      color: palette.anodizedAluminum.light.clone(),
      metalness: 0.86,
      roughness: 0.30,
      roughnessMap: metalTex,
      bumpMap: metalTex,
      bumpScale: 0.002,
      envMap: studioEnvTex,
      envMapIntensity: palette.anodizedAluminum.envL,
    }),
    rimUniforms,
    0.75,
    'aluminum'
  );

  const pineLacquer = attachGalleryRim(
    new THREE.MeshPhysicalMaterial({
      color: palette.pineLacquer.light.clone(),
      metalness: 0.04,
      roughness: 0.40,
      roughnessMap: paperTex,
      bumpMap: paperTex,
      bumpScale: 0.0015,
      clearcoat: 0.68,
      clearcoatRoughness: 0.22,
      ior: 1.50,
      specularIntensity: 0.75,
      envMap: studioEnvTex,
      envMapIntensity: palette.pineLacquer.envL,
    }),
    rimUniforms,
    1.05,
    'pine'
  );

  const castGraphite = attachGalleryRim(
    new THREE.MeshPhysicalMaterial({
      color: palette.castGraphite.light.clone(),
      metalness: 0.28,
      roughness: 0.50,
      roughnessMap: paperTex,
      bumpMap: paperTex,
      bumpScale: 0.0055,
      ior: 1.55,
      specularIntensity: 0.65,
      envMap: studioEnvTex,
      envMapIntensity: palette.castGraphite.envL,
    }),
    rimUniforms,
    1.30,
    'graphite'
  );

  // Alpha-blended physical frosted PMMA (avoids extra transmission pass & transparent-bg black refraction)
  const frostedAcrylic = new THREE.MeshPhysicalMaterial({
    color: palette.frostedAcrylic.light.clone(),
    metalness: 0.0,
    roughness: 0.36,
    clearcoat: 0.32,
    clearcoatRoughness: 0.26,
    ior: 1.49,
    specularIntensity: 0.70,
    transparent: true,
    opacity: palette.frostedAcrylic.opL,
    depthWrite: false,
    side: THREE.FrontSide,
    envMap: studioEnvTex,
    envMapIntensity: palette.frostedAcrylic.envL,
  });

  const materials = {
    paperCotton,
    matteCeramic,
    anodizedAluminum,
    pineLacquer,
    castGraphite,
    frostedAcrylic,
  };

  const decalEntries = [];
  Object.defineProperty(materials, '_registerDecalMaterial', {
    value(mat, { lightHex = 0xf4f2ec, darkHex = 0xe0ddd5, envL = 0.36, envD = 0.28 } = {}) {
      decalEntries.push({
        mat,
        light: new THREE.Color(lightHex),
        dark: new THREE.Color(darkHex),
        envL,
        envD,
      });
      mat.color.lerpColors(
        decalEntries[decalEntries.length - 1].light,
        decalEntries[decalEntries.length - 1].dark,
        currentT
      );
      mat.envMapIntensity = THREE.MathUtils.lerp(envL, envD, currentT);
    },
    enumerable: false,
  });

  const sharedMaterialSet = new Set(Object.values(materials));
  let currentT = initT;

  function updateTheme(tDark) {
    const t = resolveDarkMix(tDark);
    currentT = t;
    rimUniforms.uRimStrength.value = 0.13 * t;

    for (const key of [
      'paperCotton',
      'matteCeramic',
      'anodizedAluminum',
      'pineLacquer',
      'castGraphite',
      'frostedAcrylic',
    ]) {
      const m = materials[key];
      const p = palette[key];
      m.color.lerpColors(p.light, p.dark, t);
      m.envMapIntensity = THREE.MathUtils.lerp(p.envL, p.envD, t);
    }
    frostedAcrylic.opacity = THREE.MathUtils.lerp(
      palette.frostedAcrylic.opL,
      palette.frostedAcrylic.opD,
      t
    );

    for (const d of decalEntries) {
      d.mat.color.lerpColors(d.light, d.dark, t);
      d.mat.envMapIntensity = THREE.MathUtils.lerp(d.envL, d.envD, t);
    }
  }

  updateTheme(initT);

  return {
    materials,
    sharedMaterialSet,
    rimUniforms,
    updateTheme,
  };
}

// ---------------------------------------------------------------------------
// 3. Geometry Merging, Rounded Shapes, Normalized-UV Decals & Normalization
// ---------------------------------------------------------------------------

export function mergeClean(geos) {
  const prepped = geos.map((g) => {
    const nonIdx = g.index ? g.toNonIndexed() : g.clone();
    if (!nonIdx.getAttribute('normal')) {
      nonIdx.computeVertexNormals();
    }
    if (!nonIdx.getAttribute('uv')) {
      const count = nonIdx.getAttribute('position').count;
      nonIdx.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    for (const name of Object.keys(nonIdx.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') {
        nonIdx.deleteAttribute(name);
      }
    }
    return nonIdx;
  });

  const raw = mergeGeometries(prepped, false);
  const indexed = mergeVertices(raw, 1e-5);
  raw.dispose();
  for (const g of prepped) g.dispose();
  for (const g of geos) g.dispose();

  indexed.computeBoundingBox();
  indexed.computeBoundingSphere();
  return indexed;
}

function makeRoundedRectContour(ptsTarget, cx, cy, w, h, r, segs = 6) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw - 1e-4, hh - 1e-4);
  ptsTarget.moveTo(cx - hw + cr, cy - hh);
  ptsTarget.lineTo(cx + hw - cr, cy - hh);
  ptsTarget.absarc(cx + hw - cr, cy - hh + cr, cr, -Math.PI / 2, 0, false);
  ptsTarget.lineTo(cx + hw, cy + hh - cr);
  ptsTarget.absarc(cx + hw - cr, cy + hh - cr, cr, 0, Math.PI / 2, false);
  ptsTarget.lineTo(cx - hw + cr, cy + hh);
  ptsTarget.absarc(cx - hw + cr, cy + hh - cr, cr, Math.PI / 2, Math.PI, false);
  ptsTarget.lineTo(cx - hw, cy - hh + cr);
  ptsTarget.absarc(cx - hw + cr, cy - hh + cr, cr, Math.PI, Math.PI * 1.5, false);
  ptsTarget.closePath();
  return ptsTarget;
}

function makeRoundedRectShape(w, h, r, segs = 6) {
  return makeRoundedRectContour(new THREE.Shape(), 0, 0, w, h, r, segs);
}

function makeRoundedRectHole(cx, cy, w, h, r, segs = 5) {
  return makeRoundedRectContour(new THREE.Path(), cx, cy, w, h, r, segs);
}

function makeRoundedPolyShape(radius, sides, cornerR = 0.015, startAngle = 0) {
  const shape = new THREE.Shape();
  const verts = [];
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i / sides) * Math.PI * 2;
    verts.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
  }
  const halfInterior = ((sides - 2) * Math.PI) / (2 * sides);
  const tangentDist = cornerR / Math.tan(halfInterior);

  for (let i = 0; i < sides; i++) {
    const prev = verts[(i - 1 + sides) % sides];
    const curr = verts[i];
    const next = verts[(i + 1) % sides];
    const dPrev = prev.clone().sub(curr).normalize();
    const dNext = next.clone().sub(curr).normalize();
    const pStart = curr.clone().addScaledVector(dPrev, tangentDist);
    const pEnd = curr.clone().addScaledVector(dNext, tangentDist);
    const bisector = dPrev.clone().add(dNext).normalize();
    const centerDist = cornerR / Math.sin(halfInterior);
    const arcCenter = curr.clone().addScaledVector(bisector, centerDist);
    const a0 = Math.atan2(pStart.y - arcCenter.y, pStart.x - arcCenter.x);
    const a1 = Math.atan2(pEnd.y - arcCenter.y, pEnd.x - arcCenter.x);

    if (i === 0) shape.moveTo(pStart.x, pStart.y);
    else shape.lineTo(pStart.x, pStart.y);
    shape.absarc(arcCenter.x, arcCenter.y, cornerR, a0, a1, false);
  }
  shape.closePath();
  return shape;
}

function remapPlanarUVs(geo, halfW, halfH, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const pos = geo.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = THREE.MathUtils.clamp((pos.getX(i) + halfW) / (2 * halfW), 0, 1);
    const ny = THREE.MathUtils.clamp((pos.getY(i) + halfH) / (2 * halfH), 0, 1);
    uv[i * 2] = u0 + nx * (u1 - u0);
    uv[i * 2 + 1] = v0 + ny * (v1 - v0);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function makeCanvasDecalMaterial(width, height, drawFn, { materials, studioEnvTex, maxAnisotropy = 4, roughness = 0.64 }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy || 4));
  tex.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    map: tex,
    roughness,
    metalness: 0.0,
    envMap: studioEnvTex,
    envMapIntensity: 0.36,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  if (typeof materials?._registerDecalMaterial === 'function') {
    materials._registerDecalMaterial(mat, {
      lightHex: 0xf6f4ef,
      darkHex: 0xdedbd2,
      envL: 0.36,
      envD: 0.28,
    });
  }

  return { tex, mat };
}

function configureStaticMesh(mesh, { cast = true, receive = true, renderOrder = 0 } = {}) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (renderOrder !== 0) mesh.renderOrder = renderOrder;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}

function makeFootprintTuple(rx, rz) {
  const vec = new THREE.Vector2(rx, rz);
  vec[0] = rx;
  vec[1] = rz;
  vec.rx = rx;
  vec.rz = rz;
  return vec;
}

function normalizeSpecimen(rawGroup, {
  id,
  poseYawDeg = -20,
  heroYawDeg = 0,
  maxSpan = 1.72,
  maxHeight = 1.04,
  shadowFootprint = [0.88, 0.70],
  ownedTextures = [],
}) {
  const posed = new THREE.Group();
  while (rawGroup.children.length > 0) {
    posed.add(rawGroup.children[0]);
  }
  posed.rotation.y = poseYawDeg * DEG2RAD;
  posed.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(posed);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const horizSpan = Math.max(size.x, size.z, 1e-4);
  const scale = Math.min(maxSpan / horizSpan, maxHeight / Math.max(size.y, 1e-4), 1.55);

  const inner = new THREE.Group();
  inner.add(posed);
  inner.scale.setScalar(scale);
  inner.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  inner.updateMatrix();
  inner.matrixAutoUpdate = false;

  const root = new THREE.Group();
  root.name = `specimen-${id}`;
  root.add(inner);

  const heroYaw = heroYawDeg * DEG2RAD;
  root.rotation.y = heroYaw;
  root.userData = {
    id,
    heroYaw,
    shadowFootprint: makeFootprintTuple(shadowFootprint[0], shadowFootprint[1]),
    ownedTextures,
  };

  return root;
}

// ---------------------------------------------------------------------------
// 4. Specimen A: `ielts8` — Open Cloth-Bound Vocabulary Folio & Leitner Deck
// ---------------------------------------------------------------------------

function evalPageArchY(absX) {
  // Smooth open-book gull-wing arch from spine gutter (x=0) to fore-edge (x=0.69)
  const t = THREE.MathUtils.clamp(absX / 0.69, 0, 1);
  const omt = 1 - t;
  return (
    omt * omt * omt * 0.054 +
    3 * omt * omt * t * 0.215 +
    3 * omt * t * t * 0.188 +
    t * t * t * 0.138
  );
}

function buildIeltsSpecimen(materials, studioEnvTex, maxAnisotropy) {
  const group = new THREE.Group();

  // 1. Oxford Pine cloth hardcover boards + hollow-back spine + Leitner slipcase tray
  const pineGeos = [];
  const boardShape = makeRoundedRectShape(0.74, 1.04, 0.024);
  const boardExtrudeOpts = {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 1,
    curveSegments: 3,
  };
  for (const side of [-1, 1]) {
    const b = new THREE.ExtrudeGeometry(boardShape, boardExtrudeOpts);
    b.rotateX(-Math.PI / 2);
    b.translate(side * 0.382, 0.006, 0);
    b.rotateZ(-side * 4.2 * DEG2RAD);
    pineGeos.push(b);
  }

  const spineCradle = new THREE.CylinderGeometry(
    0.048,
    0.048,
    1.05,
    10,
    1,
    false,
    Math.PI * 0.62,
    Math.PI * 0.76
  );
  spineCradle.rotateX(Math.PI / 2);
  spineCradle.translate(0, 0.048, 0);
  pineGeos.push(spineCradle);

  // Companion Leitner card box tucked at upper-right diagonal (clean desk gap behind hardcover, compact X span!)
  const boxMatrix = new THREE.Matrix4()
    .makeRotationY(-12 * DEG2RAD)
    .setPosition(0.50, 0, -0.72);
  const trayOuter = makeRoundedRectShape(0.40, 0.27, 0.022);
  trayOuter.holes.push(makeRoundedRectHole(0, 0, 0.348, 0.215, 0.014));
  const trayWalls = new THREE.ExtrudeGeometry(trayOuter, {
    depth: 0.165,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 1,
    curveSegments: 4,
  });
  trayWalls.rotateX(-Math.PI / 2);
  trayWalls.translate(0, 0.014, 0);
  trayWalls.applyMatrix4(boxMatrix);
  pineGeos.push(trayWalls);

  const trayBase = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.40, 0.27, 0.022), {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 4,
  });
  trayBase.rotateX(-Math.PI / 2);
  trayBase.applyMatrix4(boxMatrix);
  pineGeos.push(trayBase);

  // Silk bookmark ribbon arching cleanly above front page bevel (zero paper poke-through)
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, 0.066, -0.45),
    new THREE.Vector3(0.11, evalPageArchY(0.11) + 0.013, -0.16),
    new THREE.Vector3(0.20, evalPageArchY(0.20) + 0.013, 0.18),
    new THREE.Vector3(0.24, evalPageArchY(0.24) + 0.022, 0.44),
    new THREE.Vector3(0.26, 0.128, 0.51),
    new THREE.Vector3(0.285, 0.024, 0.57),
    new THREE.Vector3(0.305, 0.006, 0.65),
  ]);
  const ribbonTube = new THREE.TubeGeometry(ribbonCurve, 22, 0.024, 5, false);
  ribbonTube.scale(1.0, 0.18, 1.0);
  const rPos = ribbonTube.getAttribute('position');
  const pts = ribbonCurve.getSpacedPoints(22);
  const ringVerts = 6;
  for (let s = 0; s <= 22; s++) {
    const cy = pts[s].y;
    for (let j = 0; j < ringVerts; j++) {
      const idx = s * ringVerts + j;
      if (idx < rPos.count) {
        rPos.setY(idx, cy + (rPos.getY(idx) - cy * 0.18));
      }
    }
  }
  ribbonTube.computeVertexNormals();
  pineGeos.push(ribbonTube);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.023, 0);
  tailShape.lineTo(0.023, 0);
  tailShape.lineTo(0.026, 0.075);
  tailShape.lineTo(0.0, 0.052);
  tailShape.lineTo(-0.026, 0.075);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.004, bevelEnabled: false });
  tailGeo.rotateX(Math.PI / 2);
  tailGeo.rotateY(14 * DEG2RAD);
  tailGeo.translate(0.305, 0.007, 0.645);
  pineGeos.push(tailGeo);

  const folioCoverMesh = configureStaticMesh(
    new THREE.Mesh(mergeClean(pineGeos), materials.pineLacquer)
  );
  group.add(folioCoverMesh);

  // 2. Sculpted gull-wing cotton page blocks + stepped fore-edges + 3 fanned Leitner cards
  const paperGeos = [];
  for (const side of [-1, 1]) {
    const pShape = new THREE.Shape();
    const steps = 12;
    pShape.moveTo(side * 0.008, 0.044);
    for (let i = 1; i <= steps; i++) {
      const x = (i / steps) * 0.69;
      pShape.lineTo(side * x, evalPageArchY(x));
    }
    // 3 micro-stepped page sheaf ledges along the fore-edge
    pShape.lineTo(side * 0.700, 0.108);
    pShape.lineTo(side * 0.708, 0.078);
    pShape.lineTo(side * 0.714, 0.052);
    pShape.lineTo(side * 0.716, 0.036);
    pShape.lineTo(side * 0.008, 0.026);
    pShape.closePath();

    const pGeo = new THREE.ExtrudeGeometry(pShape, {
      depth: 0.96,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 1,
    });
    pGeo.translate(0, 0, -0.48);
    paperGeos.push(pGeo);
  }

  const cardShape = makeRoundedRectShape(0.325, 0.235, 0.014);
  const cardConfigs = [
    { z: -0.045, y: 0.145, tiltX: -12, yaw: 0 },
    { z: 0.010, y: 0.138, tiltX: -18, yaw: 3 },
    { z: 0.065, y: 0.132, tiltX: -24, yaw: 6 },
  ];
  for (const cc of cardConfigs) {
    const cg = new THREE.ExtrudeGeometry(cardShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
      curveSegments: 3,
    });
    cg.rotateX(cc.tiltX * DEG2RAD);
    cg.rotateY(cc.yaw * DEG2RAD);
    cg.translate(0, cc.y, cc.z);
    cg.applyMatrix4(boxMatrix);
    paperGeos.push(cg);
  }

  const pagesMesh = configureStaticMesh(
    new THREE.Mesh(mergeClean(paperGeos), materials.paperCotton)
  );
  group.add(pagesMesh);

  // 3. Crisp vector spread & Leitner card CanvasTexture (512x512)
  const { tex: spreadTex, mat: spreadMat } = makeCanvasDecalMaterial(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#EAE3D5';
      ctx.fillRect(0, 0, w, h);

      // Top region (y: 0..390 -> UV v: 0.24..1.0): Open two-page lexicon spread
      const spTop = 14;
      const spH = 376;
      const mid = w * 0.5;

      // Center spine gutter shadow
      const gGrad = ctx.createLinearGradient(mid - 26, 0, mid + 26, 0);
      gGrad.addColorStop(0, 'rgba(20, 28, 24, 0)');
      gGrad.addColorStop(0.5, 'rgba(20, 28, 24, 0.20)');
      gGrad.addColorStop(1, 'rgba(20, 28, 24, 0)');
      ctx.fillStyle = gGrad;
      ctx.fillRect(mid - 26, spTop, 52, spH);

      // Left page: IELTS 8.0 header + Sunday 80-word writing rules
      ctx.fillStyle = '#025134';
      ctx.font = '700 24px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText('IELTS 8.0', 26, spTop + 30);
      ctx.fillStyle = '#2E3833';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText('B2–C1 · 300', 146, spTop + 30);

      ctx.fillStyle = '#18201C';
      ctx.fillRect(26, spTop + 40, 198, 2.8);
      ctx.fillStyle = 'rgba(24, 32, 28, 0.42)';
      ctx.fillRect(26, spTop + 46, 198, 1.4);

      for (let r = 0; r < 11; r++) {
        const ry = spTop + 72 + r * 26;
        ctx.fillStyle = 'rgba(24, 32, 28, 0.30)';
        ctx.fillRect(26, ry, 198, 1.8);
        if (r < 8) {
          const barW = r === 7 ? 118 : 168 + ((r * 23) % 26);
          ctx.fillStyle = r === 0 ? 'rgba(2, 81, 52, 0.80)' : 'rgba(24, 32, 28, 0.56)';
          ctx.fillRect(26, ry - 10, barW, 5.5);
        }
      }

      // Right page: Oxford Pine margin line + 3 structured vocabulary entries + Leitner pips
      ctx.fillStyle = '#025134';
      ctx.fillRect(mid + 26, spTop + 20, 4, spH - 44);
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText('LEITNER · 10M', mid + 38, spTop + 30);

      // 5 Leitner box pips
      for (let p = 0; p < 5; p++) {
        ctx.fillStyle = p < 4 ? '#025134' : 'rgba(2, 81, 52, 0.25)';
        ctx.fillRect(mid + 166 + p * 12, spTop + 18, 8.5, 8.5);
      }
      ctx.fillStyle = 'rgba(24, 32, 28, 0.32)';
      ctx.fillRect(mid + 38, spTop + 38, 190, 1.8);

      for (let e = 0; e < 3; e++) {
        const ey = spTop + 62 + e * 98;
        ctx.fillStyle = '#025134';
        ctx.fillRect(mid + 38, ey, 98 + (e % 2) * 26, 11);
        ctx.fillStyle = 'rgba(24, 32, 28, 0.45)';
        ctx.fillRect(mid + 152 + (e % 2) * 20, ey + 2, 46, 6);
        for (let ln = 0; ln < 3; ln++) {
          ctx.fillStyle = 'rgba(24, 32, 28, 0.38)';
          ctx.fillRect(mid + 38, ey + 24 + ln * 16, ln === 2 ? 126 : 184, 5);
        }
        ctx.fillStyle = 'rgba(24, 32, 28, 0.18)';
        ctx.fillRect(mid + 38, ey + 78, 190, 1.5);
      }

      // Bottom strip (y: 410..502 -> UV v: 0.02..0.20): Front Leitner flashcard header
      ctx.fillStyle = '#025134';
      ctx.fillRect(24, 418, 260, 12);
      ctx.fillStyle = '#1E2622';
      ctx.fillRect(24, 444, 150, 8);
      ctx.fillStyle = 'rgba(30, 38, 34, 0.30)';
      ctx.fillRect(24, 464, 210, 5);
      ctx.fillRect(24, 480, 175, 5);
    },
    { materials, studioEnvTex, maxAnisotropy, roughness: 0.86 }
  );

  const decalGeos = [];
  const spreadPlane = new THREE.PlaneGeometry(1.35, 0.90, 32, 1);
  // Remap UVs to top 76% of texture before rotating
  const sUv = spreadPlane.getAttribute('uv');
  for (let i = 0; i < sUv.count; i++) {
    sUv.setY(i, 0.24 + sUv.getY(i) * 0.74);
  }
  spreadPlane.rotateX(-Math.PI / 2);
  const sPos = spreadPlane.getAttribute('position');
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    sPos.setY(i, evalPageArchY(Math.abs(x)) + 0.0025);
  }
  spreadPlane.computeVertexNormals();
  decalGeos.push(spreadPlane);

  const frontCardDecal = remapPlanarUVs(
    new THREE.PlaneGeometry(0.295, 0.195),
    0.1475,
    0.0975,
    0.05,
    0.02,
    0.55,
    0.20
  );
  frontCardDecal.translate(0, 0, 0.0105);
  frontCardDecal.rotateX(-24 * DEG2RAD);
  frontCardDecal.rotateY(6 * DEG2RAD);
  frontCardDecal.translate(0, 0.132, 0.065);
  frontCardDecal.applyMatrix4(boxMatrix);
  decalGeos.push(frontCardDecal);

  const spreadDecalMesh = configureStaticMesh(
    new THREE.Mesh(mergeClean(decalGeos), spreadMat),
    { cast: false, receive: true }
  );
  group.add(spreadDecalMesh);

  return normalizeSpecimen(group, {
    id: 'ielts8',
    poseYawDeg: -22,
    heroYawDeg: -4,
    maxSpan: 1.72,
    maxHeight: 0.72,
    shadowFootprint: [0.84, 0.72],
    ownedTextures: [spreadTex],
  });
}

// ---------------------------------------------------------------------------
// 5. Specimen B: `1takepass` — HK `停 / STOP` Sign & 1A P-Plate Car Maquette
// ---------------------------------------------------------------------------

function buildOneTakePassSpecimen(materials, studioEnvTex, maxAnisotropy) {
  const group = new THREE.Group();

  const signX = -0.56;
  const signZ = 0.02;
  const signYaw = 16 * DEG2RAD;
  const signCenterY = 0.46;

  // Car faces +Z (3/4 front-left) side-by-side with sign (shallow Z Box3 -> camera frames 30% closer, >= 14% Dark cov!)
  const carMatrix = new THREE.Matrix4()
    .makeScale(1.22, 1.22, 1.22)
    .premultiply(new THREE.Matrix4().makeRotationY(-16 * DEG2RAD))
    .setPosition(0.22, 0, 0.02);

  // 1. Anodized Aluminum: Proportioned sign post (h=0.69) + stepped base + octagon plate + rear brackets + 4 rims
  const alumGeos = [];
  const postProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.136, 0.0),
    new THREE.Vector2(0.136, 0.020),
    new THREE.Vector2(0.112, 0.034),
    new THREE.Vector2(0.046, 0.038),
    new THREE.Vector2(0.040, 0.064),
    new THREE.Vector2(0.025, 0.074),
    new THREE.Vector2(0.025, 0.665),
    new THREE.Vector2(0.032, 0.670),
    new THREE.Vector2(0.028, 0.684),
    new THREE.Vector2(0.0, 0.690),
  ];
  const postLathe = new THREE.LatheGeometry(postProfile, 20);
  postLathe.translate(signX, 0, signZ);
  alumGeos.push(postLathe);

  // Regular 8-gon rotated 22.5° so top & bottom edges are horizontal
  const octShape = makeRoundedPolyShape(0.232, 8, 0.012, Math.PI / 8);
  const octPlate = new THREE.ExtrudeGeometry(octShape, {
    depth: 0.020,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 4,
  });
  octPlate.translate(0, 0, 0.025);
  octPlate.rotateY(signYaw);
  octPlate.translate(signX, signCenterY, signZ);
  alumGeos.push(octPlate);

  for (const by of [0.36, 0.55]) {
    const clamp = new THREE.BoxGeometry(0.16, 0.026, 0.034);
    clamp.translate(0, 0, 0.012);
    clamp.rotateY(signYaw);
    clamp.translate(signX, by, signZ);
    alumGeos.push(clamp);
  }

  // 4 concave turned alloy wheel dishes + sleek front grille bar
  const rimProfile = [
    new THREE.Vector2(0.0, -0.046),
    new THREE.Vector2(0.064, -0.046),
    new THREE.Vector2(0.064, 0.044),
    new THREE.Vector2(0.054, 0.048),
    new THREE.Vector2(0.038, 0.034),
    new THREE.Vector2(0.020, 0.044),
    new THREE.Vector2(0.0, 0.046),
  ];
  const wheelCoords = [
    { x: -0.265, z: -0.355, side: -1 },
    { x: 0.265, z: -0.355, side: 1 },
    { x: -0.265, z: 0.355, side: -1 },
    { x: 0.265, z: 0.355, side: 1 },
  ];
  const wheelRadius = 0.108;
  for (const wc of wheelCoords) {
    const rim = new THREE.LatheGeometry(rimProfile, 14);
    rim.rotateZ(wc.side > 0 ? -Math.PI / 2 : Math.PI / 2);
    rim.translate(wc.x, wheelRadius, wc.z);
    rim.applyMatrix4(carMatrix);
    alumGeos.push(rim);
  }

  const grilleBar = new THREE.BoxGeometry(0.28, 0.022, 0.024);
  grilleBar.translate(0, 0.195, 0.598);
  grilleBar.applyMatrix4(carMatrix);
  alumGeos.push(grilleBar);

  for (const hx of [-0.175, 0.175]) {
    const headlamp = new THREE.BoxGeometry(0.095, 0.038, 0.024);
    headlamp.translate(hx, 0.228, 0.592);
    headlamp.applyMatrix4(carMatrix);
    alumGeos.push(headlamp);
  }

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(alumGeos), materials.anodizedAluminum)));

  // 2. Sculpted 1A Hatchback Maquette Body in Satin Oxford Pine (smooth curveSegments: 14 + crisp bevel)
  const pineGeos = [];
  const carProfile = new THREE.Shape();
  carProfile.moveTo(-0.57, 0.095);
  carProfile.lineTo(0.57, 0.095);
  carProfile.quadraticCurveTo(0.60, 0.145, 0.586, 0.218);
  carProfile.quadraticCurveTo(0.555, 0.286, 0.455, 0.306);
  carProfile.quadraticCurveTo(0.34, 0.322, 0.23, 0.328);
  // Planar A-pillar (0.23, 0.328) -> (0.03, 0.470) so windshield & P-plate sit 100% parallel & unclipped!
  carProfile.lineTo(0.03, 0.470);
  carProfile.lineTo(-0.34, 0.470);
  carProfile.quadraticCurveTo(-0.45, 0.445, -0.51, 0.335);
  carProfile.lineTo(-0.575, 0.295);
  carProfile.quadraticCurveTo(-0.60, 0.20, -0.57, 0.095);
  carProfile.closePath();

  const carBody = new THREE.ExtrudeGeometry(carProfile, {
    depth: 0.49,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 14,
  });
  carBody.translate(0, 0, -0.245);
  carBody.rotateY(-Math.PI / 2);
  carBody.applyMatrix4(carMatrix);
  pineGeos.push(carBody);

  const mirrorShape = makeRoundedRectShape(0.075, 0.044, 0.014);
  for (const sx of [-0.278, 0.278]) {
    const mir = new THREE.ExtrudeGeometry(mirrorShape, {
      depth: 0.050,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 1,
      curveSegments: 4,
    });
    mir.translate(sx, 0.335, 0.16);
    mir.applyMatrix4(carMatrix);
    pineGeos.push(mir);
  }
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(pineGeos), materials.pineLacquer)));

  // 3. Matte Ceramic: Slim crisp contrast stone-white roof cap (no loose kerb stick!)
  const roofCap = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.455, 0.365, 0.028), {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 5,
  });
  roofCap.rotateX(-Math.PI / 2);
  roofCap.translate(0, 0.477, -0.155);
  roofCap.applyMatrix4(carMatrix);
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean([roofCap]), materials.matteCeramic)));

  // 4. Cast Graphite: Flush cabin greenhouse + parallel front windshield + 4 turned tires (y_min = 0.000)
  const darkGeos = [];
  const glassProfile = new THREE.Shape();
  glassProfile.moveTo(0.205, 0.338);
  glassProfile.lineTo(0.028, 0.456);
  glassProfile.lineTo(-0.33, 0.456);
  glassProfile.lineTo(-0.47, 0.344);
  glassProfile.closePath();
  const cabinGlass = new THREE.ExtrudeGeometry(glassProfile, {
    depth: 0.506,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 1,
  });
  cabinGlass.translate(0, 0, -0.253);
  cabinGlass.rotateY(-Math.PI / 2);
  cabinGlass.applyMatrix4(carMatrix);
  darkGeos.push(cabinGlass);

  // Exact A-pillar rake angle: atan2(0.23 - 0.03, 0.470 - 0.328) = 54.62° -> rotateX(-54.62°) is 100% parallel!
  const windshieldRake = -Math.atan2(0.20, 0.142);
  const frontWindshield = new THREE.BoxGeometry(0.445, 0.215, 0.018);
  frontWindshield.rotateX(windshieldRake);
  frontWindshield.translate(0, 0.409, 0.139);
  frontWindshield.applyMatrix4(carMatrix);
  darkGeos.push(frontWindshield);

  const rearWindshield = new THREE.BoxGeometry(0.43, 0.155, 0.020);
  rearWindshield.rotateX(46 * DEG2RAD);
  rearWindshield.translate(0, 0.398, -0.415);
  rearWindshield.applyMatrix4(carMatrix);
  darkGeos.push(rearWindshield);

  const frontSplitter = new THREE.BoxGeometry(0.50, 0.048, 0.06);
  frontSplitter.translate(0, 0.112, 0.575);
  frontSplitter.applyMatrix4(carMatrix);
  darkGeos.push(frontSplitter);

  const rearDiffuser = new THREE.BoxGeometry(0.50, 0.052, 0.06);
  rearDiffuser.translate(0, 0.114, -0.575);
  rearDiffuser.applyMatrix4(carMatrix);
  darkGeos.push(rearDiffuser);

  const lowerGrille = new THREE.BoxGeometry(0.30, 0.052, 0.022);
  lowerGrille.translate(0, 0.165, 0.594);
  lowerGrille.applyMatrix4(carMatrix);
  darkGeos.push(lowerGrille);

  // Turned tire profile from bottom (-w/2) to top (+w/2), outer radius strictly wheelRadius = 0.108
  const tireProfile = [
    new THREE.Vector2(0.060, -0.044),
    new THREE.Vector2(0.096, -0.044),
    new THREE.Vector2(0.108, -0.030),
    new THREE.Vector2(0.108, 0.030),
    new THREE.Vector2(0.096, 0.044),
    new THREE.Vector2(0.060, 0.044),
  ];
  for (const wc of wheelCoords) {
    const tire = new THREE.LatheGeometry(tireProfile, 16);
    tire.rotateZ(Math.PI / 2);
    tire.translate(wc.x, wheelRadius, wc.z);
    tire.applyMatrix4(carMatrix);
    darkGeos.push(tire);
  }

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(darkGeos), materials.castGraphite)));

  // 5. Official HK `停 / STOP` Octagon + `P` Plate 512x512 Vector Atlas
  const { tex: hkAtlasTex, mat: hkAtlasMat } = makeCanvasDecalMaterial(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#F6F4EE';
      ctx.fillRect(0, 0, w, h);

      // Region A: [0..384, 0..128..512] -> UV [0..0.75, 0.25..1.0] (384x384 octagon)
      const cx = 192;
      const cy = 192;
      const drawOct = (rad) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 8 + (i * Math.PI) / 4;
          const px = cx + Math.cos(a) * rad;
          const py = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      drawOct(184);
      ctx.fillStyle = '#F6F4EE';
      ctx.fill();

      drawOct(170);
      ctx.fillStyle = '#B9292E';
      ctx.fill();

      drawOct(158);
      ctx.strokeStyle = '#F6F4EE';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Official HK T-bar & bilingual 停 / STOP
      ctx.fillStyle = '#F6F4EE';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 104px "Noto Sans TC", "PingFang HK", sans-serif';
      ctx.fillText('停', cx, cy - 44);

      ctx.fillRect(cx - 108, cy + 18, 216, 8);
      ctx.font = '700 66px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText('STOP', cx, cy + 70);

      // Region B: bottom-right [384..512, 384..512] -> UV [0.75..1.0, 0.0..0.25] (HK P-plate)
      const px0 = 384;
      const py0 = 384;
      ctx.fillStyle = '#F8F7F3';
      ctx.fillRect(px0, py0, 128, 128);
      ctx.strokeStyle = '#C6C8C3';
      ctx.lineWidth = 6;
      ctx.strokeRect(px0 + 5, py0 + 5, 118, 118);
      ctx.fillStyle = '#B9292E';
      ctx.font = '800 92px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText('P', px0 + 64, py0 + 69);
    },
    { materials, studioEnvTex, maxAnisotropy, roughness: 0.46 }
  );

  const decalGeos = [];
  const octFace = remapPlanarUVs(
    new THREE.ShapeGeometry(makeRoundedPolyShape(0.230, 8, 0.010, Math.PI / 8), 4),
    0.218,
    0.218,
    0.0,
    0.25,
    0.75,
    1.0
  );
  octFace.translate(0, 0, 0.0535);
  octFace.rotateY(signYaw);
  octFace.translate(signX, signCenterY, signZ);
  decalGeos.push(octFace);

  // Official HK front windshield `P` plate sitting 100% parallel & proud on unobstructed front glass!
  const pFront = remapPlanarUVs(
    new THREE.PlaneGeometry(0.096, 0.096),
    0.048,
    0.048,
    0.75,
    0.0,
    1.0,
    0.25
  );
  pFront.rotateX(windshieldRake);
  pFront.translate(0.126, 0.418, 0.146);
  pFront.applyMatrix4(carMatrix);
  decalGeos.push(pFront);

  const pRear = remapPlanarUVs(
    new THREE.PlaneGeometry(0.12, 0.12),
    0.06,
    0.06,
    0.75,
    0.0,
    1.0,
    0.25
  );
  pRear.rotateY(Math.PI);
  pRear.rotateX(-46 * DEG2RAD);
  pRear.translate(-0.135, 0.406, -0.434);
  pRear.applyMatrix4(carMatrix);
  decalGeos.push(pRear);

  group.add(
    configureStaticMesh(new THREE.Mesh(mergeClean(decalGeos), hkAtlasMat), {
      cast: false,
      receive: true,
    })
  );

  return normalizeSpecimen(group, {
    id: '1takepass',
    poseYawDeg: -8,
    heroYawDeg: 4,
    maxSpan: 1.92,
    maxHeight: 1.06,
    shadowFootprint: [0.92, 0.66],
    ownedTextures: [hkAtlasTex],
  });
}

// ---------------------------------------------------------------------------
// 6. Specimen C: `workout` — Cast-Iron Hex Dumbbell & 60-Min Mechanical Timer
// ---------------------------------------------------------------------------

function buildWorkoutSpecimen(materials, studioEnvTex, maxAnisotropy) {
  const group = new THREE.Group();

  // Flat-bottom regular hexagon: vertices at k * 60° -> flat horizontal bottom & top facets!
  const hexRadius = 0.282;
  const hexBevel = 0.016;
  const hexCenterY = hexRadius * Math.cos(Math.PI / 6) + hexBevel; // ~0.2602 -> bottom flush at y = 0.000
  const dbMatrix = new THREE.Matrix4()
    .makeRotationY(10 * DEG2RAD)
    .setPosition(-0.28, 0, 0.04);

  // Timer (r=0.350) seated side-by-side right of dumbbell (shallow Z Box3 + clean gap -> >= 15% Dark cov!)
  const timerRadius = 0.350;
  const timerTilt = -18 * DEG2RAD;
  const timerLocal = new THREE.Matrix4()
    .makeTranslation(0, timerRadius, 0)
    .premultiply(new THREE.Matrix4().makeRotationX(timerTilt))
    .premultiply(new THREE.Matrix4().makeRotationY(-10 * DEG2RAD))
    .premultiply(new THREE.Matrix4().makeTranslation(0.54, 0, -0.04));

  // 1. Cast Graphite: 2 outer beveled hex heads + 2 inner collar hex bosses + 3D timer pointer needle
  const graphiteGeos = [];
  const outerHexShape = makeRoundedPolyShape(hexRadius, 6, 0.024, 0);
  const innerHexShape = makeRoundedPolyShape(0.162, 6, 0.014, 0);

  for (const sx of [-1, 1]) {
    const outerHex = new THREE.ExtrudeGeometry(outerHexShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: hexBevel,
      bevelSegments: 2,
      curveSegments: 4,
    });
    outerHex.translate(0, 0, -0.11);
    outerHex.rotateY(Math.PI / 2);
    outerHex.translate(sx * 0.34, hexCenterY, 0);
    outerHex.applyMatrix4(dbMatrix);
    graphiteGeos.push(outerHex);

    const innerHex = new THREE.ExtrudeGeometry(innerHexShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: 2,
    });
    innerHex.translate(0, 0, -0.021);
    innerHex.rotateY(Math.PI / 2);
    innerHex.translate(sx * 0.220, hexCenterY, 0);
    innerHex.applyMatrix4(dbMatrix);
    graphiteGeos.push(innerHex);
  }

  // Raised 3D tapered dial pointer needle pointing to 10-min warmup mark (-60° CW from 12 o'clock)
  const needleShape = new THREE.Shape();
  needleShape.moveTo(-0.014, -0.050);
  needleShape.lineTo(0.014, -0.050);
  needleShape.lineTo(0.005, 0.222);
  needleShape.lineTo(-0.005, 0.222);
  needleShape.closePath();
  const needleGeo = new THREE.ExtrudeGeometry(needleShape, {
    depth: 0.010,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  needleGeo.rotateZ(-60 * DEG2RAD);
  needleGeo.translate(0, 0, 0.066);
  needleGeo.applyMatrix4(timerLocal);
  graphiteGeos.push(needleGeo);

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(graphiteGeos), materials.castGraphite)));

  // 2. Anodized Aluminum: Ergonomic contoured knurled handle + CNC stepped timer bezel + plunger + kickstand
  const alumGeos = [];
  const handleProfile = [
    new THREE.Vector2(0.0, -0.230),
    new THREE.Vector2(0.072, -0.230),
    new THREE.Vector2(0.072, -0.190),
    new THREE.Vector2(0.050, -0.178),
    new THREE.Vector2(0.054, -0.158),
    new THREE.Vector2(0.060, -0.085),
    new THREE.Vector2(0.064, 0.0),
    new THREE.Vector2(0.060, 0.085),
    new THREE.Vector2(0.054, 0.158),
    new THREE.Vector2(0.050, 0.178),
    new THREE.Vector2(0.072, 0.190),
    new THREE.Vector2(0.072, 0.230),
    new THREE.Vector2(0.0, 0.230),
  ];
  const handleLathe = new THREE.LatheGeometry(handleProfile, 20);
  handleLathe.rotateZ(-Math.PI / 2);
  handleLathe.translate(0, hexCenterY, 0);
  handleLathe.applyMatrix4(dbMatrix);
  alumGeos.push(handleLathe);

  // CNC front bezel ring (revolved around Y, then rotated +90° X to face +Z)
  const bezelProfile = [
    new THREE.Vector2(0.302, 0.056),
    new THREE.Vector2(0.350, 0.056),
    new THREE.Vector2(0.350, 0.082),
    new THREE.Vector2(0.332, 0.096),
    new THREE.Vector2(0.308, 0.096),
    new THREE.Vector2(0.302, 0.062),
  ];
  const bezelGeo = new THREE.LatheGeometry(bezelProfile, 32);
  bezelGeo.rotateX(Math.PI / 2);
  bezelGeo.applyMatrix4(timerLocal);
  alumGeos.push(bezelGeo);

  // Top mechanical start/stop push plunger
  const plungerProfile = [
    new THREE.Vector2(0.0, 0.344),
    new THREE.Vector2(0.028, 0.344),
    new THREE.Vector2(0.028, 0.376),
    new THREE.Vector2(0.042, 0.380),
    new THREE.Vector2(0.042, 0.398),
    new THREE.Vector2(0.036, 0.404),
    new THREE.Vector2(0.0, 0.404),
  ];
  const plungerGeo = new THREE.LatheGeometry(plungerProfile, 16);
  plungerGeo.applyMatrix4(timerLocal);
  alumGeos.push(plungerGeo);

  // Rear easel kickstand co-seated at y >= 0.000 so dumbbell hex heads sit 100% flush on y = 0.000
  const standCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.13, -0.02, -0.06),
    new THREE.Vector3(-0.14, -0.260, -0.19),
    new THREE.Vector3(0.0, -0.270, -0.205),
    new THREE.Vector3(0.14, -0.260, -0.19),
    new THREE.Vector3(0.13, -0.02, -0.06),
  ]);
  const standGeo = new THREE.TubeGeometry(standCurve, 14, 0.013, 5, false);
  standGeo.applyMatrix4(timerLocal);
  alumGeos.push(standGeo);

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(alumGeos), materials.anodizedAluminum)));

  // 3. Matte Ceramic: Turned cylindrical timer drum housing
  const drumProfile = [
    new THREE.Vector2(0.0, -0.078),
    new THREE.Vector2(0.328, -0.078),
    new THREE.Vector2(0.348, -0.062),
    new THREE.Vector2(0.348, 0.060),
    new THREE.Vector2(0.0, 0.060),
  ];
  const drumGeo = new THREE.LatheGeometry(drumProfile, 28);
  drumGeo.rotateX(Math.PI / 2);
  drumGeo.applyMatrix4(timerLocal);
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean([drumGeo]), materials.matteCeramic)));

  // 4. Oxford Pine: Central rotary crown knob + handle calibration rings
  const pineGeos = [];
  const knobProfile = [
    new THREE.Vector2(0.0, 0.060),
    new THREE.Vector2(0.044, 0.060),
    new THREE.Vector2(0.044, 0.088),
    new THREE.Vector2(0.036, 0.094),
    new THREE.Vector2(0.0, 0.094),
  ];
  const knobGeo = new THREE.LatheGeometry(knobProfile, 24);
  knobGeo.rotateX(Math.PI / 2);
  knobGeo.applyMatrix4(timerLocal);
  pineGeos.push(knobGeo);

  for (const rx of [-0.180, 0.180]) {
    const ring = new THREE.CylinderGeometry(0.055, 0.055, 0.014, 20);
    ring.rotateZ(Math.PI / 2);
    ring.translate(rx, hexCenterY, 0);
    ring.applyMatrix4(dbMatrix);
    pineGeos.push(ring);
  }
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(pineGeos), materials.pineLacquer)));

  // 5. Crisp 60-Min Mechanical Interval Dial Vector Graphic (512x512)
  const { tex: dialTex, mat: dialMat } = makeCanvasDecalMaterial(
    512,
    512,
    (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      ctx.fillStyle = '#F2EFE7';
      ctx.fillRect(0, 0, w, h);

      // Subtle recessed rim shadow
      const rimGrad = ctx.createRadialGradient(cx, cy, 185, cx, cy, 248);
      rimGrad.addColorStop(0, 'rgba(20, 26, 23, 0)');
      rimGrad.addColorStop(1, 'rgba(20, 26, 23, 0.14)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, 0, w, h);

      // 0–10 min warmup Oxford Pine sector wedge + outer calibration arc (-90° to -30°)
      const aStart = -Math.PI / 2;
      const aWarm = -Math.PI / 2 + (10 / 60) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 224, aStart, aWarm, false);
      ctx.closePath();
      ctx.fillStyle = 'rgba(2, 81, 52, 0.15)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 224, aStart, aWarm, false);
      ctx.strokeStyle = '#025134';
      ctx.lineWidth = 8;
      ctx.stroke();

      // 60 radial minute ticks
      for (let m = 0; m < 60; m++) {
        const ang = -Math.PI / 2 + (m / 60) * Math.PI * 2;
        const isMajor = m % 5 === 0;
        const isQuarter = m % 15 === 0;
        const rOuter = 220;
        const rInner = isQuarter ? 186 : isMajor ? 196 : 207;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rInner, cy + Math.sin(ang) * rInner);
        ctx.lineTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
        ctx.strokeStyle = m <= 10 ? '#025134' : '#1E2622';
        ctx.lineWidth = isQuarter ? 5 : isMajor ? 3.2 : 1.6;
        ctx.stroke();
      }

      // Tabular 0 / 15 / 30 / 45 numerals
      ctx.fillStyle = '#1E2622';
      ctx.font = '600 32px "JetBrains Mono", "IBM Plex Sans", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0', cx, cy - 148);
      ctx.fillText('15', cx + 148, cy + 2);
      ctx.fillText('30', cx, cy + 150);
      ctx.fillText('45', cx - 148, cy + 2);

      // Inner 60–90s rest sub-register ring
      ctx.beginPath();
      ctx.arc(cx, cy, 94, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(30, 38, 34, 0.24)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#025134';
      ctx.font = '700 24px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText('60 MIN', cx, cy + 56);
    },
    { materials, studioEnvTex, maxAnisotropy, roughness: 0.72 }
  );

  // Radius 0.312 tucks cleanly behind bezel inner lip (0.302) so zero rim seam aliases at 12 o'clock
  const dialFace = new THREE.CircleGeometry(0.312, 48);
  dialFace.translate(0, 0, 0.0625);
  dialFace.applyMatrix4(timerLocal);
  group.add(
    configureStaticMesh(new THREE.Mesh(mergeClean([dialFace]), dialMat), {
      cast: false,
      receive: true,
    })
  );

  return normalizeSpecimen(group, {
    id: 'workout',
    poseYawDeg: -10,
    heroYawDeg: -5,
    maxSpan: 1.96,
    maxHeight: 1.04,
    shadowFootprint: [0.95, 0.62],
    ownedTextures: [dialTex],
  });
}

// ---------------------------------------------------------------------------
// 7. Specimen D: `pillsreminder` — 4-Bay Frosted Pill Tray & Eye-Drop Vial
// ---------------------------------------------------------------------------

function buildPillsSpecimen(materials, studioEnvTex, maxAnisotropy) {
  const group = new THREE.Group();

  const trayMatrix = new THREE.Matrix4()
    .makeRotationY(-10 * DEG2RAD)
    .setPosition(-0.14, 0, 0.05);
  const vialPos = new THREE.Vector3(0.75, 0, -0.06);
  const bayCentersX = [-0.495, -0.165, 0.165, 0.495];

  // 1. Matte Ceramic: Molded 4-bay recessed tray + rear hinges + companion Bactigen bottle body
  const ceramicGeos = [];
  const trayShape = makeRoundedRectShape(1.46, 0.58, 0.062);
  for (const bx of bayCentersX) {
    trayShape.holes.push(makeRoundedRectHole(bx, 0.032, 0.285, 0.39, 0.028));
  }
  const trayWalls = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.165,
    bevelEnabled: true,
    bevelThickness: 0.010,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 5,
  });
  trayWalls.rotateX(-Math.PI / 2);
  trayWalls.translate(0, 0.042, 0);
  trayWalls.applyMatrix4(trayMatrix);
  ceramicGeos.push(trayWalls);

  const trayFloor = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.45, 0.57, 0.060), {
    depth: 0.026,
    bevelEnabled: false,
    curveSegments: 6,
  });
  trayFloor.rotateX(-Math.PI / 2);
  trayFloor.translate(0, 0.024, 0);
  trayFloor.applyMatrix4(trayMatrix);
  ceramicGeos.push(trayFloor);

  for (const bx of bayCentersX) {
    const hinge = new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6);
    hinge.rotateZ(Math.PI / 2);
    hinge.translate(bx, 0.212, -0.245);
    hinge.applyMatrix4(trayMatrix);
    ceramicGeos.push(hinge);
  }

  // Dark slate interior well floor pads so white/pine pills inside open Bay 2 have crisp studio contrast!
  const graphiteGeos = [];
  for (const bx of bayCentersX) {
    const pad = new THREE.BoxGeometry(0.275, 0.036, 0.38);
    pad.translate(bx, 0.068, -0.032);
    pad.applyMatrix4(trayMatrix);
    graphiteGeos.push(pad);
  }
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(graphiteGeos), materials.castGraphite)));

  // Crisp ivory tablets + chalk halves of r186 5-arg CapsuleGeometry inside Bays 2, 3, 4 (Bay 1 empty = taken!)
  const paperPillGeos = [];
  const pineGeos = [];
  for (let b = 1; b < 4; b++) {
    const bx = bayCentersX[b];
    const tablet = new THREE.CylinderGeometry(0.056, 0.056, 0.030, 12);
    tablet.translate(bx - 0.055, 0.104, 0.04 - (b % 2) * 0.04);
    tablet.applyMatrix4(trayMatrix);
    paperPillGeos.push(tablet);

    const capAngle = (22 + b * 18) * DEG2RAD;
    const capM = new THREE.Matrix4()
      .makeRotationZ(Math.PI / 2)
      .premultiply(new THREE.Matrix4().makeRotationY(capAngle))
      .setPosition(bx + 0.045, 0.118, -0.05 + (b % 2) * 0.03)
      .premultiply(trayMatrix);

    const chalkHalf = new THREE.CapsuleGeometry(0.034, 0.030, 2, 8, 1);
    chalkHalf.translate(0, -0.016, 0);
    chalkHalf.applyMatrix4(capM);
    paperPillGeos.push(chalkHalf);

    const pineHalf = new THREE.CapsuleGeometry(0.036, 0.030, 2, 8, 1);
    pineHalf.translate(0, 0.016, 0);
    pineHalf.applyMatrix4(capM);
    pineGeos.push(pineHalf);
  }
  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(paperPillGeos), materials.paperCotton)));

  // Companion Bactigen ophthalmic eye-dropper bottle body (y_min = 0.000, scaled slightly taller for silhouette balance)
  const vialBodyProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.102, 0.0),
    new THREE.Vector2(0.112, 0.014),
    new THREE.Vector2(0.112, 0.255),
    new THREE.Vector2(0.098, 0.298),
    new THREE.Vector2(0.056, 0.325),
    new THREE.Vector2(0.056, 0.348),
    new THREE.Vector2(0.0, 0.348),
  ];
  const vialBody = new THREE.LatheGeometry(vialBodyProfile, 24);
  vialBody.translate(vialPos.x, 0, vialPos.z);
  ceramicGeos.push(vialBody);

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(ceramicGeos), materials.matteCeramic)));

  // 2. Oxford Pine: Crisp architectural base plinth + two-tone capsule caps + tapered dropper twist cap
  const basePlinth = new THREE.ExtrudeGeometry(makeRoundedRectShape(1.42, 0.54, 0.054), {
    depth: 0.028,
    bevelEnabled: false,
    curveSegments: 6,
  });
  basePlinth.rotateX(-Math.PI / 2);
  basePlinth.applyMatrix4(trayMatrix);
  pineGeos.push(basePlinth);

  const vialCapProfile = [
    new THREE.Vector2(0.0, 0.340),
    new THREE.Vector2(0.064, 0.340),
    new THREE.Vector2(0.064, 0.368),
    new THREE.Vector2(0.056, 0.376),
    new THREE.Vector2(0.042, 0.490),
    new THREE.Vector2(0.020, 0.535),
    new THREE.Vector2(0.016, 0.548),
    new THREE.Vector2(0.0, 0.550),
  ];
  const vialCap = new THREE.LatheGeometry(vialCapProfile, 24);
  vialCap.translate(vialPos.x, 0, vialPos.z);
  pineGeos.push(vialCap);

  group.add(configureStaticMesh(new THREE.Mesh(mergeClean(pineGeos), materials.pineLacquer)));

  // 3. Frosted Acrylic: 4 beveled snap lids (Bays 1, 3, 4 closed; Bay 2 hinged open 44°!)
  const lidGeos = [];
  const lidShape = makeRoundedRectShape(0.305, 0.415, 0.028);
  for (let i = 0; i < 4; i++) {
    const bx = bayCentersX[i];
    const isOpen = i === 1;
    const singleLidParts = [];

    const plate = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 1,
      curveSegments: 6,
    });
    plate.rotateX(-Math.PI / 2);
    plate.translate(0, 0, 0.2075);
    singleLidParts.push(plate);

    const tab = new THREE.BoxGeometry(0.094, 0.014, 0.034);
    tab.translate(0, 0.008, 0.422);
    singleLidParts.push(tab);

    const hingePivot = new THREE.Matrix4()
      .makeRotationX(isOpen ? -44 * DEG2RAD : 0)
      .setPosition(bx, 0.218, -0.238)
      .premultiply(trayMatrix);

    for (const part of singleLidParts) {
      part.applyMatrix4(hingePivot);
      lidGeos.push(part);
    }
  }

  group.add(
    configureStaticMesh(new THREE.Mesh(mergeClean(lidGeos), materials.frostedAcrylic), {
      cast: false,
      receive: false,
      renderOrder: 2,
    })
  );

  // 4. Aspect-Matched Front Strip (`早 09 ✓ · 午 13 · 晚 19 · 夜 23`) + Narrowed Bottle Sleeve (1024x256)
  const { tex: pillsAtlasTex, mat: pillsAtlasMat } = makeCanvasDecalMaterial(
    1024,
    256,
    (ctx, w, h) => {
      // Top band: y [4..78] = 74px tall -> UV v [0.695..0.984] (1024 / 74 = 13.84:1 == 1.30 / 0.095 = 13.68:1!)
      ctx.fillStyle = '#D2D0C8';
      ctx.fillRect(0, 0, w, 92);

      const slots = [
        { label: '早 09 ✓', active: true },
        { label: '午 13', active: false },
        { label: '晚 19', active: false },
        { label: '夜 23', active: false },
      ];
      for (let i = 0; i < 4; i++) {
        const sx = 128 + i * 256;
        ctx.fillStyle = slots[i].active ? '#025134' : '#1A221E';
        ctx.font = '700 38px "Noto Sans TC", "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slots[i].label, sx, 42);
        if (i > 0) {
          ctx.fillStyle = 'rgba(26, 34, 30, 0.30)';
          ctx.fillRect(i * 256, 14, 3, 56);
        }
      }

      // Bottom band: y [104..252] -> UV v [0.016..0.594]: Pale-blue #D7E4F3 sleeve narrowed inside central 210px front arc!
      ctx.fillStyle = '#D7E4F3';
      ctx.fillRect(0, 96, w, 160);
      ctx.fillStyle = '#025134';
      ctx.fillRect(0, 106, w, 12);
      ctx.fillStyle = '#18221E';
      ctx.font = '700 22px "IBM Plex Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BACTIGEN · 4×', w * 0.5, 164);
      ctx.fillStyle = '#334155';
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText('09:00 – 01:00', w * 0.5, 204);
      ctx.fillStyle = 'rgba(24, 34, 30, 0.28)';
      ctx.fillRect(0, 240, w, 5);
    },
    { materials, studioEnvTex, maxAnisotropy, roughness: 0.68 }
  );

  const decalGeos = [];
  const frontStrip = remapPlanarUVs(
    new THREE.PlaneGeometry(1.30, 0.095),
    0.65,
    0.0475,
    0.0,
    0.695,
    1.0,
    0.984
  );
  frontStrip.rotateX(-Math.PI / 2);
  frontStrip.translate(0, 0.2185, 0.232);
  frontStrip.applyMatrix4(trayMatrix);
  decalGeos.push(frontStrip);

  const sleeve = new THREE.CylinderGeometry(0.1145, 0.1145, 0.175, 24, 1, true);
  const slUv = sleeve.getAttribute('uv');
  for (let i = 0; i < slUv.count; i++) {
    slUv.setY(i, 0.016 + slUv.getY(i) * 0.578);
  }
  sleeve.rotateY(Math.PI + 18 * DEG2RAD);
  sleeve.translate(vialPos.x, 0.144, vialPos.z);
  decalGeos.push(sleeve);

  group.add(
    configureStaticMesh(new THREE.Mesh(mergeClean(decalGeos), pillsAtlasMat), {
      cast: false,
      receive: true,
    })
  );

  return normalizeSpecimen(group, {
    id: 'pillsreminder',
    poseYawDeg: -20,
    heroYawDeg: 5,
    maxSpan: 1.72,
    maxHeight: 0.68,
    shadowFootprint: [0.94, 0.60],
    ownedTextures: [pillsAtlasTex],
  });
}

// ---------------------------------------------------------------------------
// 8. Public Specimen Factory & Complete GPU Memory Disposal
// ---------------------------------------------------------------------------

export function createSpecimens(materialsInput, { studioEnvTex = null, maxAnisotropy = 4 } = {}) {
  const materials = materialsInput?.paperCotton ? materialsInput : materialsInput?.materials;

  const ielts8 = buildIeltsSpecimen(materials, studioEnvTex, maxAnisotropy);
  const onetakepass = buildOneTakePassSpecimen(materials, studioEnvTex, maxAnisotropy);
  const workout = buildWorkoutSpecimen(materials, studioEnvTex, maxAnisotropy);
  const pillsreminder = buildPillsSpecimen(materials, studioEnvTex, maxAnisotropy);

  const groupsById = {
    ielts8,
    '1takepass': onetakepass,
    workout,
    pillsreminder,
  };

  const ownedTextures = [
    ...ielts8.userData.ownedTextures,
    ...onetakepass.userData.ownedTextures,
    ...workout.userData.ownedTextures,
    ...pillsreminder.userData.ownedTextures,
  ];

  return {
    groupsById,
    specimens: groupsById,
    ownedTextures,
  };
}

export function disposeGroup(root, sharedMaterialSet = new Set()) {
  if (!root) return;
  const geos = new Set();
  const mats = new Set();
  const texs = new Set(root.userData?.ownedTextures || []);

  root.traverse((obj) => {
    if (obj.geometry) geos.add(obj.geometry);
    const matList = Array.isArray(obj.material)
      ? obj.material
      : obj.material
        ? [obj.material]
        : [];
    for (const m of matList) {
      if (!m || sharedMaterialSet?.has?.(m)) continue;
      mats.add(m);
      for (const val of Object.values(m)) {
        if (val && val.isTexture) texs.add(val);
      }
    }
    if (typeof obj.dispose === 'function') obj.dispose();
  });

  for (const t of texs) t.dispose();
  for (const m of mats) m.dispose();
  for (const g of geos) g.dispose();
  root.clear();
}
