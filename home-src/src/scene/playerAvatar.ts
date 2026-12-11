import * as THREE from 'three';

export interface PlayerAvatarUpdateParams {
  readonly footX: number;
  readonly footY: number;
  readonly footZ: number;
  readonly bodyYaw: number;
  readonly cameraYaw: number;
  readonly cameraPitch: number;
  readonly moveSpeed: number;
  readonly maxSpeed: number;
  readonly dt: number;
  readonly visible: boolean;
  readonly opacity: number;
  readonly reducedMotion: boolean;
  readonly hopHeight?: number;
  readonly isSprinting?: boolean;
}

export interface PlayerAvatarController {
  readonly group: THREE.Group;
  update(params: PlayerAvatarUpdateParams): void;
  dispose(): void;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function shortestAngleDelta(from: number, to: number): number {
  let a = (to - from + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = size * 0.5;
    const grad = ctx.createRadialGradient(c, c, 2, c, c, c);
    grad.addColorStop(0.0, 'rgba(4, 5, 8, 0.56)');
    grad.addColorStop(0.45, 'rgba(4, 5, 8, 0.28)');
    grad.addColorStop(0.78, 'rgba(4, 5, 8, 0.07)');
    grad.addColorStop(1.0, 'rgba(4, 5, 8, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'Player_Avatar_ContactShadow_Tex';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Zero-dependency procedural sculpting & static BufferGeometry merging helpers
// ---------------------------------------------------------------------------

const _tmpMat = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler();
const _tmpScale = new THREE.Vector3();

function transformGeo(
  geo: THREE.BufferGeometry,
  px = 0,
  py = 0,
  pz = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  sx = 1,
  sy = 1,
  sz = 1,
): THREE.BufferGeometry {
  _tmpPos.set(px, py, pz);
  _tmpEuler.set(rx, ry, rz, 'XYZ');
  _tmpQuat.setFromEuler(_tmpEuler);
  _tmpScale.set(sx, sy, sz);
  _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
  geo.applyMatrix4(_tmpMat);
  return geo;
}

/**
 * Merges static BufferGeometries sharing one material into a single indexed
 * BufferGeometry (position + normal only, zero UV overhead for solid PBR
 * materials) and immediately disposes source buffers.
 */
function mergeGeometriesSimple(
  geos: THREE.BufferGeometry[],
): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;

  for (let i = 0; i < geos.length; i++) {
    const g = geos[i]!;
    const pos = g.getAttribute('position');
    if (!pos) continue;
    if (!g.getAttribute('normal')) {
      g.computeVertexNormals();
    }
    totalVerts += pos.count;
    const idx = g.getIndex();
    totalIndices += idx ? idx.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const indices =
    totalVerts > 65534
      ? new Uint32Array(totalIndices)
      : new Uint16Array(totalIndices);

  let vertOffset = 0;
  let indexOffset = 0;

  for (let i = 0; i < geos.length; i++) {
    const g = geos[i]!;
    const pos = g.getAttribute('position');
    if (!pos) continue;
    const norm = g.getAttribute('normal');
    const vCount = pos.count;

    for (let v = 0; v < vCount; v++) {
      const o = (vertOffset + v) * 3;
      positions[o] = pos.getX(v);
      positions[o + 1] = pos.getY(v);
      positions[o + 2] = pos.getZ(v);
      normals[o] = norm.getX(v);
      normals[o + 1] = norm.getY(v);
      normals[o + 2] = norm.getZ(v);
    }

    const idx = g.getIndex();
    if (idx) {
      const iCount = idx.count;
      for (let k = 0; k < iCount; k++) {
        indices[indexOffset + k] = idx.getX(k) + vertOffset;
      }
      indexOffset += iCount;
    } else {
      for (let k = 0; k < vCount; k++) {
        indices[indexOffset + k] = vertOffset + k;
      }
      indexOffset += vCount;
    }

    vertOffset += vCount;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Centered rounded-corner beveled block for handcrafted leather packs, flaps,
 * pockets, camera plates, and lug boot soles.
 */
function makeRoundedBox(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevelSize = 0.004,
  curveSegments = 3,
): THREE.BufferGeometry {
  const b = Math.min(bevelSize, depth * 0.35, width * 0.2, height * 0.2);
  const w = Math.max(0.002, width - b * 2);
  const h = Math.max(0.002, height - b * 2);
  const d = Math.max(0.001, depth - b * 2);
  const r = Math.min(cornerRadius, w * 0.45, h * 0.45);
  const hw = w * 0.5;
  const hh = h * 0.5;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    steps: 1,
    curveSegments,
    bevelEnabled: b > 0.0004,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -d * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted soft curved anime/Ghibli hair lock (spindle-tapered at root & crisp
 * curved tip so roots sink seamlessly into the crown with zero round nubs).
 */
function makeHairLock(
  radius: number,
  length: number,
  curveBend = 0.018,
  flatZ = 0.62,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 8, 7);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // t = 0 at root (+radius), t = 1 at tip (-radius)
    const t = clamp(0.5 - y / (radius * 2), 0, 1);
    const belly = Math.pow(Math.sin(t * Math.PI), 0.58);
    const taper = belly * (1.12 - t * 0.72);
    const ny = (0.5 - t) * length;
    const nx = x * taper;
    const nz = z * flatZ * taper + curveBend * t * t;
    pos.setXYZ(i, nx, ny, nz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a twist-free flat leather strap ribbon along a 3D Catmull-Rom curve
 * oriented radially outward from `centerAxis` so straps hug the coat smoothly.
 */
function buildStrapRibbonGeo(
  points: readonly THREE.Vector3[],
  segments: number,
  width: number,
  thickness: number,
  centerAxisX = 0,
  centerAxisZ = 0,
  shoulderLiftY = 0.36,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([...points], false, 'centripetal');
  const ringVerts = 4;
  const ringCount = segments + 1;
  const positions: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const side = new THREE.Vector3();
  const halfW = width * 0.5;
  const halfT = thickness * 0.5;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPoint(t, pt);
    curve.getTangent(t, tangent).normalize();

    outward.set(pt.x - centerAxisX, 0, pt.z - centerAxisZ);
    if (outward.lengthSq() < 1e-5) {
      outward.set(0, 1, 0);
    } else {
      outward.normalize();
    }
    if (Math.abs(tangent.y) < 0.45 && pt.y > shoulderLiftY) {
      outward.y += 1.5;
      outward.normalize();
    }
    const dot = outward.dot(tangent);
    outward.addScaledVector(tangent, -dot);
    if (outward.lengthSq() < 1e-5) {
      outward.set(0, 1, 0);
    } else {
      outward.normalize();
    }
    side.crossVectors(tangent, outward).normalize();

    const corners: [number, number][] = [
      [-halfW, halfT],
      [halfW, halfT],
      [halfW, -halfT],
      [-halfW, -halfT],
    ];
    for (let c = 0; c < ringVerts; c++) {
      const [cw, ct] = corners[c]!;
      positions.push(
        pt.x + side.x * cw + outward.x * ct,
        pt.y + side.y * cw + outward.y * ct,
        pt.z + side.z * cw + outward.z * ct,
      );
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    const baseA = i * ringVerts;
    const baseB = (i + 1) * ringVerts;
    for (let c = 0; c < ringVerts; c++) {
      const next = (c + 1) % ringVerts;
      const a0 = baseA + c;
      const a1 = baseA + next;
      const b0 = baseB + c;
      const b1 = baseB + next;
      indices.push(a0, b0, b1, a0, b1, a1);
    }
  }
  indices.push(0, 1, 2, 0, 2, 3);
  const last = (ringCount - 1) * ringVerts;
  indices.push(last, last + 2, last + 1, last, last + 3, last + 2);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  const crisp = geo.toNonIndexed();
  geo.dispose();
  crisp.computeVertexNormals();
  return crisp;
}

/**
 * Stylized Nordic × Kyoto Traveler protagonist (~1.66m total height, ~1:5.5
 * charming stylized proportions inspired by *A Short Hike / Zelda*).
 *
 * Uses ONLY lightweight untextured `MeshStandardMaterial`s (zero
 * `MeshPhysicalMaterial`, zero custom shaders, zero clearcoat/sheen — 0 extra
 * WebGL shader programs) and merges static sub-parts per material so the
 * richly detailed character renders in <= 24 lean meshes total (hidden in
 * diorama/1P for 0 overhead). Local forward axis is `+Z` matching navigation
 * yaw (`sin(yaw), cos(yaw)`): character right = `-X`, character left = `+X`.
 */
export function createPlayerAvatar(): PlayerAvatarController {
  const group = new THREE.Group();
  group.name = 'Player_Avatar_Root';
  group.visible = false;

  const bodyPivot = new THREE.Group();
  bodyPivot.name = 'Player_Avatar_Body';
  group.add(bodyPivot);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.MeshStandardMaterial[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const makeMat = (
    name: string,
    color: number,
    roughness: number,
    metalness = 0.02,
    envMapIntensity = 0.72,
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({
      name,
      color,
      roughness,
      metalness,
      envMapIntensity,
    });
    materials.push(mat);
    return mat;
  };

  // Curated Nordic × Kyoto Traveler palette (100% MeshStandardMaterial)
  const coatMat = makeMat('Mat_Avatar_Coat', 0x2c333e, 0.85, 0.02); // tailored charcoal wool overcoat
  const scarfMat = makeMat('Mat_Avatar_Scarf', 0xd8c2a2, 0.92, 0.0); // cozy chunky oatmeal knit scarf
  const trouserMat = makeMat('Mat_Avatar_Trouser', 0x252930, 0.88, 0.02); // slim dark slate trousers & rubber lug sole
  const leatherMat = makeMat('Mat_Avatar_Leather', 0x8b5a34, 0.58, 0.04); // signature cognac leather backpack & straps
  const darkLeatherMat = makeMat('Mat_Avatar_DarkLeather', 0x54341e, 0.56, 0.05); // dark-brown crossbody camera strap
  const bootMat = makeMat('Mat_Avatar_Boot', 0x7c4c28, 0.54, 0.05); // cuffed cognac lace-up hiking boots
  const parchmentMat = makeMat('Mat_Avatar_Parchment', 0xe5dac2, 0.88, 0.0); // rolled Kyoto cream-parchment map
  const skinMat = makeMat('Mat_Avatar_Skin', 0xe8c3a8, 0.72, 0.0); // warm stylized matte skin
  const hairMat = makeMat('Mat_Avatar_Hair', 0x32231c, 0.76, 0.03); // dark-espresso tousled hair & minimalist eyes
  const brassMat = makeMat('Mat_Avatar_Brass', 0xcfa062, 0.34, 0.72, 0.95); // brushed brass buttons & buckles
  const silverMat = makeMat('Mat_Avatar_Silver', 0xd2d8df, 0.25, 0.84, 1.0); // vintage rangefinder brushed silver plates
  const cameraDarkMat = makeMat('Mat_Avatar_CameraDark', 0x181c22, 0.42, 0.18, 0.9); // matte charcoal vulcanite & dark lens core

  const makeMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    name: string,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    m.castShadow = false;
    m.receiveShadow = true;
    return m;
  };

  // --- 1. Soft Grounded Contact Shadow (1 mesh) ---
  const shadowTex = createContactShadowTexture();
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(0.84, 0.84));
  const shadowMat = new THREE.MeshBasicMaterial({
    name: 'Mat_Avatar_ContactShadow',
    map: shadowTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.name = 'Player_Avatar_ContactShadow';
  shadowMesh.rotation.x = -Math.PI * 0.5;
  shadowMesh.position.y = 0.012;
  shadowMesh.renderOrder = 1;
  shadowMesh.castShadow = false;
  shadowMesh.receiveShadow = false;
  group.add(shadowMesh);

  // --- Pelvis / Hips Anchor (world y = 0.78m) ---
  const pelvisGroup = new THREE.Group();
  pelvisGroup.name = 'Avatar_PelvisPivot';
  pelvisGroup.position.y = 0.78;
  bodyPivot.add(pelvisGroup);

  // --- Torso Anchor (world y = 0.82m) ---
  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'Avatar_TorsoPivot';
  torsoGroup.position.y = 0.04;
  pelvisGroup.add(torsoGroup);

  // --- 2. Tailored Charcoal Overcoat (merged into 1 mesh) ---
  const coatParts: THREE.BufferGeometry[] = [];

  // Continuous A-line sculpted coat silhouette via LatheGeometry (clean mid-thigh flare)
  const coatProfile = [
    new THREE.Vector2(0.001, -0.220),
    new THREE.Vector2(0.140, -0.220),
    new THREE.Vector2(0.184, -0.260), // mid-thigh crisp A-line hem (world y = 0.56m)
    new THREE.Vector2(0.186, -0.246),
    new THREE.Vector2(0.170, -0.125),
    new THREE.Vector2(0.148, 0.045), // subtly tailored waist
    new THREE.Vector2(0.155, 0.185),
    new THREE.Vector2(0.160, 0.300), // warm youthful chest
    new THREE.Vector2(0.148, 0.395),
    new THREE.Vector2(0.108, 0.436),
    new THREE.Vector2(0.064, 0.450),
    new THREE.Vector2(0.001, 0.450),
  ];
  coatParts.push(
    transformGeo(
      new THREE.LatheGeometry(coatProfile, 20),
      0,
      0,
      0,
      0,
      0,
      0,
      1.06,
      1.0,
      0.74,
    ),
  );

  // Smooth sloped wool shoulder yoke seamlessly blending into sleeves (zero action-figure ball bulge)
  coatParts.push(
    transformGeo(
      new THREE.CapsuleGeometry(0.070, 0.228, 5, 12),
      0,
      0.400,
      0,
      0,
      0,
      Math.PI * 0.5,
      1.0,
      0.90,
      1.04,
    ),
  );

  // Sculpted upturned notched lapels framing front oatmeal V-neck + hip pockets (Left +X & Right -X)
  for (const s of [-1, 1] as const) {
    // Crisp folded notched lapel blade framing the oatmeal sweater V
    coatParts.push(
      transformGeo(
        makeRoundedBox(0.056, 0.175, 0.024, 0.006, 0.003, 2),
        s * 0.049,
        0.340,
        0.118,
        -0.12,
        s * 0.28,
        -s * 0.32,
      ),
    );
    // Upper collar wing creating clear notched lapel silhouette
    coatParts.push(
      transformGeo(
        makeRoundedBox(0.050, 0.066, 0.026, 0.006, 0.003, 2),
        s * 0.070,
        0.415,
        0.088,
        -0.08,
        s * 0.42,
        -s * 0.44,
      ),
    );
    // Front hip patch pocket + overlapping rectangular pocket flap
    coatParts.push(
      transformGeo(
        makeRoundedBox(0.080, 0.104, 0.018, 0.014, 0.003, 3),
        s * 0.102,
        -0.095,
        0.116,
        -0.09,
        s * 0.40,
        0,
      ),
    );
    coatParts.push(
      transformGeo(
        makeRoundedBox(0.084, 0.028, 0.024, 0.006, 0.003, 2),
        s * 0.104,
        -0.046,
        0.120,
        -0.09,
        s * 0.40,
        0,
      ),
    );
  }

  // Front center placket overlap strip
  coatParts.push(
    transformGeo(
      makeRoundedBox(0.028, 0.490, 0.014, 0.004, 0.002, 2),
      0.004,
      -0.010,
      0.122,
      -0.052,
      0,
      0,
    ),
  );

  // Neat back waist tab (half-belt right below backpack for iconic 3P back view!)
  coatParts.push(
    transformGeo(
      makeRoundedBox(0.186, 0.038, 0.020, 0.008, 0.003, 2),
      0,
      0.024,
      -0.114,
    ),
  );
  // Subtle tailored back center vent ridge below waist tab
  coatParts.push(
    transformGeo(
      new THREE.BoxGeometry(0.018, 0.255, 0.012),
      0,
      -0.122,
      -0.120,
      0.088,
      0,
      0,
    ),
  );

  torsoGroup.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(coatParts)),
      coatMat,
      'Avatar_Coat_Torso',
    ),
  );

  // --- 3. Cozy Chunky Ribbed Oatmeal Scarf + Front Draped Tail & Fringe (1 mesh) ---
  const scarfParts: THREE.BufferGeometry[] = [];

  // Plush main collar wrap + slightly offset stacked upper wrap fold
  scarfParts.push(
    transformGeo(
      new THREE.TorusGeometry(0.096, 0.045, 10, 22),
      0,
      0.456,
      0.004,
      Math.PI * 0.5,
      0,
      0,
      1.12,
      1.06,
      1.04,
    ),
  );
  scarfParts.push(
    transformGeo(
      new THREE.TorusGeometry(0.088, 0.036, 9, 20),
      0,
      0.494,
      0.002,
      Math.PI * 0.5 + 0.07,
      0.06,
      0,
      1.08,
      1.04,
      1.0,
    ),
  );

  // 18 flush sculpted chunky knit rib rings wrapping snugly around the scarf cross-section
  const ribRingCount = 18;
  for (let i = 0; i < ribRingCount; i++) {
    const ang = (i / ribRingCount) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.104;
    const cz = Math.sin(ang) * 0.098 + 0.004;
    scarfParts.push(
      transformGeo(
        new THREE.TorusGeometry(0.045, 0.0095, 5, 10),
        cx,
        0.470 + Math.sin(ang * 2) * 0.004,
        cz,
        0.16,
        -ang,
        0,
      ),
    );
  }

  // Warm oatmeal ribbed under-sweater chest panel peeking proudly inside coat lapel V-neck!
  scarfParts.push(
    transformGeo(
      makeRoundedBox(0.096, 0.155, 0.042, 0.014, 0.004, 2),
      0,
      0.352,
      0.104,
      -0.10,
      0,
      0,
    ),
  );

  // Graceful front draped scarf tail on character's left chest (+X)
  scarfParts.push(
    transformGeo(
      makeRoundedBox(0.072, 0.242, 0.022, 0.009, 0.004, 2),
      0.062,
      0.296,
      0.132,
      -0.045,
      0.20,
      0.025,
    ),
  );
  // 4 soft vertical chunky knit rib cords along the draped front scarf tail
  for (let i = 0; i < 4; i++) {
    const offset = (i - 1.5) * 0.017;
    scarfParts.push(
      transformGeo(
        new THREE.CapsuleGeometry(0.0055, 0.218, 2, 6),
        0.062 + offset * Math.cos(0.20),
        0.296,
        0.142 - offset * Math.sin(0.20),
        -0.045,
        0.20,
        0.025,
      ),
    );
  }
  // 6 tiny sculpted fringe tassels dangling cleanly along the scarf tail hem
  for (let i = 0; i < 6; i++) {
    const offset = (i - 2.5) * 0.012;
    const sway = ((i % 2) * 2 - 1) * 0.035;
    scarfParts.push(
      transformGeo(
        new THREE.CapsuleGeometry(0.0046, 0.032, 2, 5),
        0.064 + offset * Math.cos(0.20),
        0.154,
        0.137 - offset * Math.sin(0.20),
        -0.03,
        0.20,
        0.025 + sway,
      ),
    );
  }

  torsoGroup.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(scarfParts)),
      scarfMat,
      'Avatar_Scarf',
    ),
  );

  // --- 4. Diagonal Dark-Brown Crossbody Camera Strap (1 mesh) ---
  // Sweeps cleanly from LEFT shoulder (+X) diagonally across chest & back to RIGHT hip (-X) camera lugs
  const crossbodyParts: THREE.BufferGeometry[] = [];
  const frontStrapPts = [
    new THREE.Vector3(-0.174, 0.022, -0.008),
    new THREE.Vector3(-0.142, 0.092, 0.088),
    new THREE.Vector3(-0.040, 0.214, 0.136),
    new THREE.Vector3(0.056, 0.354, 0.126),
    new THREE.Vector3(0.104, 0.452, 0.014),
  ];
  const backStrapPts = [
    new THREE.Vector3(0.104, 0.452, 0.014),
    new THREE.Vector3(0.088, 0.410, -0.096),
    new THREE.Vector3(-0.028, 0.220, -0.124),
    new THREE.Vector3(-0.128, 0.088, -0.106),
    new THREE.Vector3(-0.174, 0.022, -0.074),
  ];
  crossbodyParts.push(
    buildStrapRibbonGeo(frontStrapPts, 16, 0.016, 0.006, 0, 0, 0.35),
  );
  crossbodyParts.push(
    buildStrapRibbonGeo(backStrapPts, 16, 0.016, 0.006, 0, 0, 0.35),
  );

  torsoGroup.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(crossbodyParts)),
      darkLeatherMat,
      'Avatar_Crossbody_Strap',
    ),
  );

  // --- 5. Torso Brushed-Brass Coat Buttons (3 front + 2 back waist tab, 1 mesh) ---
  const torsoBrassParts: THREE.BufferGeometry[] = [];
  const frontBtnY = [0.190, 0.075, -0.040];
  const frontBtnZ = [0.128, 0.124, 0.129];
  for (let i = 0; i < 3; i++) {
    torsoBrassParts.push(
      transformGeo(
        new THREE.CylinderGeometry(0.012, 0.013, 0.009, 10),
        0.003,
        frontBtnY[i]!,
        frontBtnZ[i]!,
        Math.PI * 0.5,
        0,
        0,
      ),
    );
  }
  for (const s of [-1, 1] as const) {
    torsoBrassParts.push(
      transformGeo(
        new THREE.CylinderGeometry(0.011, 0.012, 0.009, 10),
        s * 0.070,
        0.024,
        -0.126,
        Math.PI * 0.5,
        0,
        0,
      ),
    );
  }
  torsoGroup.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(torsoBrassParts)),
      brassMat,
      'Avatar_Torso_Brass',
    ),
  );

  // --- Signature Cognac Leather Traveler Backpack + Rolled Kyoto Map ---
  // Anchored at top shoulder pivot so gentle stride/hop sway keeps shoulder straps locked!
  const backpackPivot = new THREE.Group();
  backpackPivot.name = 'Avatar_BackpackPivot';
  backpackPivot.position.set(0, 0.39, -0.02);
  torsoGroup.add(backpackPivot);

  // --- 6. Backpack Leather Body, Flap, Straps, Pouches, Handle & Snug Shoulder Straps (1 mesh) ---
  const packLeatherParts: THREE.BufferGeometry[] = [];

  // Rounded-bevel main leather pack body (snug against coat back, clear above back waist tab)
  packLeatherParts.push(
    transformGeo(
      makeRoundedBox(0.224, 0.280, 0.114, 0.032, 0.012, 3),
      0,
      -0.165,
      -0.152,
    ),
  );

  // Curved top flap crest arching over the rolled Kyoto map + hanging flap shield
  packLeatherParts.push(
    transformGeo(
      new THREE.CylinderGeometry(0.054, 0.054, 0.210, 12, 1, false, 0, Math.PI),
      0,
      -0.055,
      -0.152,
      0,
      0,
      Math.PI * 0.5,
    ),
  );
  packLeatherParts.push(
    transformGeo(
      makeRoundedBox(0.218, 0.134, 0.024, 0.024, 0.007, 3),
      0,
      -0.120,
      -0.210,
      -0.07,
      0,
      0,
    ),
  );

  // Lower outer pouch pocket + neat pocket flap lip
  packLeatherParts.push(
    transformGeo(
      makeRoundedBox(0.168, 0.102, 0.044, 0.016, 0.007, 3),
      0,
      -0.240,
      -0.222,
    ),
  );
  packLeatherParts.push(
    transformGeo(
      makeRoundedBox(0.172, 0.024, 0.048, 0.008, 0.004, 2),
      0,
      -0.190,
      -0.222,
    ),
  );

  // Twin side leather pockets, twin vertical closure straps, map tie loops & snug contoured shoulder straps
  for (const s of [-1, 1] as const) {
    // Compact side pocket
    packLeatherParts.push(
      transformGeo(
        makeRoundedBox(0.040, 0.112, 0.080, 0.014, 0.006, 3),
        s * 0.118,
        -0.226,
        -0.152,
      ),
    );
    // Upper vertical closure strap over flap
    packLeatherParts.push(
      transformGeo(
        makeRoundedBox(0.024, 0.150, 0.012, 0.004, 0.002, 2),
        s * 0.056,
        -0.128,
        -0.223,
        -0.05,
        0,
        0,
      ),
    );
    // Lower vertical closure strap over front pouch
    packLeatherParts.push(
      transformGeo(
        makeRoundedBox(0.024, 0.112, 0.012, 0.004, 0.002, 2),
        s * 0.056,
        -0.242,
        -0.246,
      ),
    );
    // Leather retaining tie band holding protruding rolled Kyoto map snug
    packLeatherParts.push(
      transformGeo(
        new THREE.TorusGeometry(0.0295, 0.0042, 6, 12),
        s * 0.124,
        -0.052,
        -0.164,
        0,
        Math.PI * 0.5,
        0,
      ),
    );
    // Snug contoured cognac leather shoulder strap hugging coat shoulder, chest & under-arm cleanly (zero coat clip!)
    const shoulderStrapPts = [
      new THREE.Vector3(s * 0.086, -0.024, -0.102),
      new THREE.Vector3(s * 0.116, 0.042, -0.064),
      new THREE.Vector3(s * 0.128, 0.074, 0.024),
      new THREE.Vector3(s * 0.132, -0.024, 0.126),
      new THREE.Vector3(s * 0.136, -0.152, 0.126),
      new THREE.Vector3(s * 0.158, -0.236, 0.018),
      new THREE.Vector3(s * 0.112, -0.252, -0.106),
    ];
    packLeatherParts.push(
      buildStrapRibbonGeo(shoulderStrapPts, 18, 0.032, 0.008, 0, 0.02, 0.01),
    );
  }

  // Top arched leather carry handle
  packLeatherParts.push(
    transformGeo(
      new THREE.TorusGeometry(0.040, 0.009, 6, 12, Math.PI),
      0,
      -0.004,
      -0.128,
    ),
  );

  backpackPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(packLeatherParts)),
      leatherMat,
      'Avatar_Backpack_Leather',
    ),
  );

  // --- 7. Horizontal Rolled Kyoto Map Tube (1 mesh) ---
  const mapParts: THREE.BufferGeometry[] = [];
  mapParts.push(
    transformGeo(
      new THREE.CylinderGeometry(0.028, 0.028, 0.304, 14, 1, true),
      0,
      -0.052,
      -0.164,
      0,
      0,
      Math.PI * 0.5,
    ),
  );
  mapParts.push(
    transformGeo(
      new THREE.CylinderGeometry(0.020, 0.020, 0.308, 12, 1, true),
      0,
      -0.052,
      -0.164,
      0,
      0,
      Math.PI * 0.5,
    ),
  );
  mapParts.push(
    transformGeo(
      new THREE.CylinderGeometry(0.012, 0.012, 0.296, 10),
      0,
      -0.052,
      -0.164,
      0,
      0,
      Math.PI * 0.5,
    ),
  );
  mapParts.push(
    transformGeo(
      new THREE.RingGeometry(0.020, 0.028, 14),
      0.152,
      -0.052,
      -0.164,
      0,
      Math.PI * 0.5,
      0,
    ),
  );
  mapParts.push(
    transformGeo(
      new THREE.RingGeometry(0.020, 0.028, 14),
      -0.152,
      -0.052,
      -0.164,
      0,
      -Math.PI * 0.5,
      0,
    ),
  );

  backpackPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(mapParts)),
      parchmentMat,
      'Avatar_Backpack_Map',
    ),
  );

  // --- 8. Backpack Brushed-Brass Buckles (4 sculpted open buckle frames + shoulder D-rings, 1 mesh) ---
  const packBrassParts: THREE.BufferGeometry[] = [];
  const addBrassBuckle = (x: number, y: number, z: number): void => {
    const bw = 0.031;
    const bh = 0.023;
    const bar = 0.005;
    const bd = 0.008;
    packBrassParts.push(
      transformGeo(new THREE.BoxGeometry(bw, bar, bd), x, y + bh * 0.5, z),
      transformGeo(new THREE.BoxGeometry(bw, bar, bd), x, y - bh * 0.5, z),
      transformGeo(new THREE.BoxGeometry(bar, bh, bd), x - bw * 0.5, y, z),
      transformGeo(new THREE.BoxGeometry(bar, bh, bd), x + bw * 0.5, y, z),
      transformGeo(
        new THREE.BoxGeometry(0.0035, bh * 0.65, bd * 0.9),
        x,
        y,
        z - 0.001,
      ),
    );
  };
  for (const s of [-1, 1] as const) {
    addBrassBuckle(s * 0.056, -0.168, -0.229); // upper flap buckle
    addBrassBuckle(s * 0.056, -0.258, -0.253); // lower pouch buckle
    packBrassParts.push(
      transformGeo(
        new THREE.TorusGeometry(0.010, 0.0026, 5, 8),
        s * 0.134,
        -0.108,
        0.130,
        0,
        s * 0.35,
        0,
      ),
    );
  }

  backpackPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(packBrassParts)),
      brassMat,
      'Avatar_Backpack_Brass',
    ),
  );

  // --- Vintage Silver-and-Black Rangefinder Film Camera (Right Hip `-X`) ---
  const cameraPivot = new THREE.Group();
  cameraPivot.name = 'Avatar_CameraPivot';
  cameraPivot.position.set(-0.172, 0.016, -0.048);
  cameraPivot.rotation.set(0, -Math.PI * 0.58, -0.10);
  torsoGroup.add(cameraPivot);

  // --- 9. Vintage Camera Brushed-Silver Plates, Dials & Metallic Lens Bezel (1 mesh) ---
  const camSilverParts: THREE.BufferGeometry[] = [
    transformGeo(
      makeRoundedBox(0.110, 0.019, 0.045, 0.006, 0.002, 2),
      0,
      -0.011,
      0,
    ),
    transformGeo(
      makeRoundedBox(0.110, 0.009, 0.045, 0.005, 0.002, 2),
      0,
      -0.066,
      0,
    ),
    transformGeo(
      new THREE.CylinderGeometry(0.009, 0.0095, 0.009, 10),
      -0.033,
      0.002,
      0.002,
    ),
    transformGeo(
      new THREE.CylinderGeometry(0.004, 0.004, 0.007, 8),
      -0.033,
      0.008,
      0.002,
    ),
    transformGeo(
      new THREE.CylinderGeometry(0.008, 0.009, 0.008, 10),
      0.036,
      0.002,
      0.002,
    ),
    transformGeo(new THREE.BoxGeometry(0.020, 0.005, 0.018), 0, 0.001, -0.002),
    transformGeo(
      new THREE.CylinderGeometry(0.025, 0.0265, 0.011, 14),
      0.004,
      -0.040,
      0.025,
      Math.PI * 0.5,
      0,
      0,
    ),
    transformGeo(
      new THREE.TorusGeometry(0.0195, 0.0032, 6, 14),
      0.004,
      -0.040,
      0.048,
    ),
    transformGeo(
      new THREE.BoxGeometry(0.021, 0.013, 0.004),
      0.031,
      -0.011,
      0.023,
    ),
    transformGeo(
      new THREE.BoxGeometry(0.009, 0.009, 0.004),
      0.004,
      -0.011,
      0.023,
    ),
    transformGeo(
      new THREE.TorusGeometry(0.006, 0.0018, 5, 8),
      0.057,
      -0.012,
      0,
      0,
      Math.PI * 0.5,
      0,
    ),
    transformGeo(
      new THREE.TorusGeometry(0.006, 0.0018, 5, 8),
      -0.057,
      -0.012,
      0,
      0,
      Math.PI * 0.5,
      0,
    ),
  ];

  cameraPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(camSilverParts)),
      silverMat,
      'Avatar_Camera_Silver',
    ),
  );

  // --- 10. Vintage Camera Vulcanite Body, Stepped Lens Barrel & Dark Glass Core (1 mesh) ---
  const camDarkParts: THREE.BufferGeometry[] = [
    transformGeo(
      makeRoundedBox(0.106, 0.044, 0.042, 0.005, 0.002, 2),
      0,
      -0.040,
      0,
    ),
    transformGeo(
      new THREE.CylinderGeometry(0.0205, 0.022, 0.022, 14),
      0.004,
      -0.040,
      0.037,
      Math.PI * 0.5,
      0,
      0,
    ),
    transformGeo(
      new THREE.SphereGeometry(0.0165, 10, 8),
      0.004,
      -0.040,
      0.045,
      0,
      0,
      0,
      1.0,
      1.0,
      0.35,
    ),
    transformGeo(
      new THREE.BoxGeometry(0.015, 0.009, 0.004),
      0.031,
      -0.011,
      0.024,
    ),
    transformGeo(
      new THREE.BoxGeometry(0.006, 0.006, 0.004),
      0.004,
      -0.011,
      0.024,
    ),
  ];

  cameraPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(camDarkParts)),
      cameraDarkMat,
      'Avatar_Camera_Dark',
    ),
  );

  // --- Head & Neck Pivot (world y = 1.325m — chin nestles cozily into oatmeal scarf, total height ~1.66m!) ---
  const headPivot = new THREE.Group();
  headPivot.name = 'Avatar_HeadPivot';
  headPivot.position.set(0, 0.505, 0.004);
  torsoGroup.add(headPivot);

  // --- 11. Stylized Head, Soft Jaw, Cute Side Ears & Nose (1 mesh) ---
  const headSkinParts: THREE.BufferGeometry[] = [
    // Short cozy neck tucked into scarf
    transformGeo(
      new THREE.CylinderGeometry(0.046, 0.054, 0.092, 12),
      0,
      0.022,
      -0.002,
    ),
    // Fuller charming stylized head (~0.126m radius, ~1:5.5 friendly Zelda/Short-Hike ratio!)
    transformGeo(
      new THREE.SphereGeometry(0.126, 18, 14),
      0,
      0.164,
      0.004,
      0,
      0,
      0,
      0.96,
      1.03,
      0.98,
    ),
    // Soft cheek & gentle chin contour
    transformGeo(
      new THREE.SphereGeometry(0.094, 14, 10),
      0,
      0.106,
      0.016,
      0,
      0,
      0,
      0.99,
      0.74,
      0.92,
    ),
    // Cute visible side ears (completely clear of hair!)
    transformGeo(
      new THREE.SphereGeometry(0.028, 10, 8),
      0.118,
      0.148,
      -0.004,
      0,
      -0.20,
      -0.14,
      0.56,
      1.16,
      0.78,
    ),
    transformGeo(
      new THREE.SphereGeometry(0.028, 10, 8),
      -0.118,
      0.148,
      -0.004,
      0,
      0.20,
      0.14,
      0.56,
      1.16,
      0.78,
    ),
    // Tiny cute soft nose cue on +Z front
    transformGeo(
      new THREE.SphereGeometry(0.0125, 8, 6),
      0,
      0.136,
      0.124,
      0,
      0,
      0,
      0.85,
      0.88,
      1.12,
    ),
  ];

  headPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(headSkinParts)),
      skinMat,
      'Avatar_Head_Skin',
    ),
  );

  // --- 12. Multi-Layered Tousled Dark-Espresso Hair + Expressive Face (1 mesh) ---
  // Note: rx = -0.34 tilts the top pole of the hemisphere toward -Z (BACK),
  // lifting the front hairline cleanly above the brows while covering the back skull!
  const hairFaceParts: THREE.BufferGeometry[] = [
    // Main sculpted crown dome (thetaLength = 0.53*PI -> open face, exposed ears, full back!)
    transformGeo(
      new THREE.SphereGeometry(
        0.138,
        18,
        14,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.53,
      ),
      0,
      0.175,
      -0.012,
      -0.34,
      0,
      0,
      1.01,
      1.06,
      1.06,
    ),
    // Fluffy overlapping upper crown volume (sculpted tousled boy-hair silhouette)
    transformGeo(
      new THREE.SphereGeometry(0.118, 14, 12),
      0,
      0.160,
      -0.044,
      0,
      0,
      0,
      1.08,
      0.98,
      0.92,
    ),
    // Layered nape hair cushion hugging down cleanly above the oatmeal scarf
    transformGeo(
      new THREE.CapsuleGeometry(0.072, 0.056, 4, 10),
      0,
      0.110,
      -0.072,
      0.14,
      0,
      0,
      1.38,
      1.0,
      0.66,
    ),

    // 5 wide overlapping curved layered nape locks cascading cleanly along back hairline (3P hero view!)
    transformGeo(
      makeHairLock(0.042, 0.108, -0.016, 0.62),
      0.0,
      0.088,
      -0.118,
      0.14,
      0,
      0,
    ),
    transformGeo(
      makeHairLock(0.038, 0.104, -0.014, 0.65),
      0.054,
      0.094,
      -0.106,
      0.12,
      -0.42,
      0.14,
    ),
    transformGeo(
      makeHairLock(0.038, 0.104, -0.014, 0.65),
      -0.054,
      0.094,
      -0.106,
      0.12,
      0.42,
      -0.14,
    ),
    transformGeo(
      makeHairLock(0.032, 0.096, -0.012, 0.70),
      0.094,
      0.112,
      -0.072,
      0.06,
      -0.95,
      0.20,
    ),
    transformGeo(
      makeHairLock(0.032, 0.096, -0.012, 0.70),
      -0.094,
      0.112,
      -0.072,
      0.06,
      0.95,
      -0.20,
    ),

    // Sleek tangential tousled crown & windswept silhouette locks (spindle-tapered roots melt into dome!)
    transformGeo(
      makeHairLock(0.044, 0.132, 0.024, 0.56),
      0.030,
      0.284,
      -0.016,
      -1.26,
      0.24,
      -1.02,
    ),
    transformGeo(
      makeHairLock(0.042, 0.126, 0.022, 0.56),
      -0.036,
      0.280,
      -0.018,
      -1.18,
      -0.26,
      1.06,
    ),
    transformGeo(
      makeHairLock(0.044, 0.128, -0.022, 0.58),
      -0.010,
      0.256,
      -0.088,
      -0.84,
      0.10,
      0.18,
    ),
    // Soft side tousled wave locks curving gracefully above the ears (zero knobby roots!)
    transformGeo(
      makeHairLock(0.038, 0.114, 0.016, 0.58),
      0.106,
      0.206,
      -0.014,
      0.08,
      -1.42,
      0.46,
    ),
    transformGeo(
      makeHairLock(0.038, 0.114, 0.016, 0.58),
      -0.106,
      0.206,
      -0.014,
      0.08,
      1.42,
      -0.46,
    ),
    // Sideburn wisps tucking neatly in front of the ears
    transformGeo(
      makeHairLock(0.022, 0.076, -0.010, 0.60),
      0.112,
      0.168,
      0.044,
      -0.10,
      -1.25,
      -0.08,
    ),
    transformGeo(
      makeHairLock(0.022, 0.076, -0.010, 0.60),
      -0.112,
      0.168,
      0.044,
      -0.10,
      1.25,
      0.08,
    ),

    // Swept front bangs & 4 choppy layered fringe locks cleanly framing forehead ABOVE brows!
    transformGeo(
      new THREE.CapsuleGeometry(0.038, 0.108, 4, 10),
      -0.006,
      0.258,
      0.068,
      0.14,
      0.10,
      Math.PI * 0.5 + 0.08,
      1.04,
      1.0,
      0.72,
    ),
    transformGeo(
      makeHairLock(0.032, 0.084, 0.014, 0.54),
      0.024,
      0.226,
      0.112,
      -0.28,
      0.18,
      -0.24,
    ),
    transformGeo(
      makeHairLock(0.030, 0.080, 0.014, 0.54),
      -0.030,
      0.230,
      0.110,
      -0.26,
      -0.20,
      -0.16,
    ),
    transformGeo(
      makeHairLock(0.028, 0.084, 0.014, 0.58),
      0.074,
      0.214,
      0.092,
      -0.20,
      0.56,
      -0.30,
    ),
    transformGeo(
      makeHairLock(0.028, 0.084, 0.014, 0.58),
      -0.078,
      0.216,
      0.090,
      -0.20,
      -0.56,
      0.28,
    ),

    // Expressive indie-game face details on +Z (100% uncovered & clearly readable!)
    // Two warm dark-espresso vertical-oval eyes
    transformGeo(
      new THREE.SphereGeometry(0.0175, 10, 8),
      0.044,
      0.156,
      0.112,
      0,
      0.28,
      0,
      0.86,
      1.26,
      0.42,
    ),
    transformGeo(
      new THREE.SphereGeometry(0.0175, 10, 8),
      -0.044,
      0.156,
      0.112,
      0,
      -0.28,
      0,
      0.86,
      1.26,
      0.42,
    ),
    // Two gentle expressive eyebrows right above the eyes
    transformGeo(
      new THREE.CapsuleGeometry(0.0046, 0.028, 2, 6),
      0.045,
      0.188,
      0.112,
      0,
      0.26,
      Math.PI * 0.5 + 0.14,
    ),
    transformGeo(
      new THREE.CapsuleGeometry(0.0046, 0.028, 2, 6),
      -0.045,
      0.188,
      0.112,
      0,
      -0.26,
      Math.PI * 0.5 - 0.14,
    ),
    // Subtle friendly smile arc
    transformGeo(
      new THREE.TorusGeometry(0.016, 0.0024, 5, 10, Math.PI * 0.58),
      0,
      0.114,
      0.114,
      0,
      0,
      Math.PI * 1.21,
    ),
  ];

  headPivot.add(
    makeMesh(
      trackGeo(mergeGeometriesSimple(hairFaceParts)),
      hairMat,
      'Avatar_Head_Hair_Face',
    ),
  );

  // --- 13–18. Arms & Tailored Buttoned Coat Sleeves (6 meshes total: 3 per arm) ---
  const upperArmGeo = trackGeo(
    mergeGeometriesSimple([
      transformGeo(
        new THREE.SphereGeometry(0.056, 12, 9),
        0,
        0,
        0,
        0,
        0,
        0,
        1.0,
        1.0,
        1.0,
      ),
      transformGeo(
        new THREE.CylinderGeometry(0.056, 0.046, 0.246, 12),
        0,
        -0.123,
        0,
      ),
    ]),
  );

  const buildForearmGeo = (side: -1 | 1): THREE.BufferGeometry =>
    trackGeo(
      mergeGeometriesSimple([
        new THREE.SphereGeometry(0.046, 10, 8),
        transformGeo(
          new THREE.CylinderGeometry(0.046, 0.041, 0.212, 12),
          0,
          -0.104,
          0,
        ),
        // Turned tailored sleeve cuff band
        transformGeo(
          new THREE.CylinderGeometry(0.0465, 0.0475, 0.048, 12),
          0,
          -0.184,
          0,
        ),
        // Sculpted outer sleeve cuff button stud
        transformGeo(
          new THREE.CylinderGeometry(0.0078, 0.0082, 0.008, 8),
          side * 0.047,
          -0.184,
          -0.006,
          0,
          0,
          Math.PI * 0.5,
        ),
      ]),
    );

  const buildHandGeo = (side: -1 | 1): THREE.BufferGeometry =>
    trackGeo(
      mergeGeometriesSimple([
        // Warm stylized palm + tapered finger mitt
        transformGeo(
          new THREE.CapsuleGeometry(0.025, 0.042, 4, 8),
          0,
          -0.244,
          0.004,
          0,
          0,
          0,
          0.82,
          1.0,
          1.12,
        ),
        // Cute anatomically inward thumb
        transformGeo(
          new THREE.CapsuleGeometry(0.011, 0.024, 3, 6),
          -side * 0.018,
          -0.236,
          0.022,
          0.32,
          0,
          -side * 0.34,
        ),
      ]),
    );

  const buildArm = (
    side: -1 | 1,
  ): { shoulder: THREE.Group; elbow: THREE.Group } => {
    const tag = side < 0 ? 'R' : 'L';
    const shoulder = new THREE.Group();
    shoulder.name = `Avatar_Shoulder_${tag}`;
    shoulder.position.set(side * 0.178, 0.394, 0.002);
    shoulder.rotation.z = side * 0.135; // cozy natural A-drape clearing right-hip camera cleanly
    torsoGroup.add(shoulder);

    shoulder.add(makeMesh(upperArmGeo, coatMat, `Avatar_UpperArm_${tag}`));

    const elbow = new THREE.Group();
    elbow.name = `Avatar_Elbow_${tag}`;
    elbow.position.y = -0.242;
    shoulder.add(elbow);

    elbow.add(
      makeMesh(buildForearmGeo(side), coatMat, `Avatar_Forearm_${tag}`),
    );
    elbow.add(makeMesh(buildHandGeo(side), skinMat, `Avatar_Hand_${tag}`));

    return { shoulder, elbow };
  };

  // Remember: facing +Z -> -X is character's RIGHT side (camera side), +X is character's LEFT side
  const armR = buildArm(-1);
  const armL = buildArm(1);

  // --- 19–24. Slim Dark Slate Trousers & Cuffed Cognac Lace-Up Boots (6 meshes total: 3 per leg) ---
  const thighGeo = trackGeo(
    mergeGeometriesSimple([
      transformGeo(
        new THREE.SphereGeometry(0.068, 12, 9),
        0,
        0,
        0,
        0,
        0,
        0,
        1.06,
        0.95,
        0.98,
      ),
      transformGeo(
        new THREE.CylinderGeometry(0.066, 0.053, 0.345, 12),
        0,
        -0.172,
        0,
      ),
    ]),
  );

  // Shin merges slim slate trouser leg + chunky dark rubber lug boot sole & heel (world bottom y = 0.000m!)
  const shinAndSoleGeo = trackGeo(
    mergeGeometriesSimple([
      new THREE.SphereGeometry(0.053, 10, 8),
      transformGeo(
        new THREE.CylinderGeometry(0.052, 0.042, 0.255, 12),
        0,
        -0.125,
        0,
      ),
      // Dark rubber lug sole slab
      transformGeo(
        makeRoundedBox(0.096, 0.024, 0.205, 0.034, 0.004, 3),
        0,
        -0.404,
        0.044,
      ),
      // Raised rubber heel block
      transformGeo(
        makeRoundedBox(0.088, 0.016, 0.072, 0.022, 0.003, 2),
        0,
        -0.410,
        -0.022,
      ),
      // 3 hiking lug tread ridges touching exact y = -0.420 (world y = 0.000m)
      transformGeo(
        new THREE.BoxGeometry(0.098, 0.010, 0.022),
        0,
        -0.415,
        0.035,
      ),
      transformGeo(
        new THREE.BoxGeometry(0.098, 0.010, 0.022),
        0,
        -0.415,
        0.075,
      ),
      transformGeo(
        new THREE.BoxGeometry(0.094, 0.010, 0.022),
        0,
        -0.415,
        0.115,
      ),
    ]),
  );

  // Cuffed cognac leather lace-up hiking boot
  const bootParts: THREE.BufferGeometry[] = [
    transformGeo(
      new THREE.CylinderGeometry(0.049, 0.046, 0.165, 12),
      0,
      -0.315,
      0.004,
    ),
    transformGeo(
      new THREE.TorusGeometry(0.049, 0.0125, 6, 12),
      0,
      -0.228,
      0.004,
      Math.PI * 0.5,
      0,
      0,
      1.02,
      1.08,
      1.15,
    ),
    transformGeo(
      new THREE.SphereGeometry(0.047, 10, 8),
      0,
      -0.365,
      -0.016,
      0,
      0,
      0,
      0.96,
      0.92,
      0.98,
    ),
    transformGeo(
      new THREE.CapsuleGeometry(0.044, 0.095, 4, 10),
      0,
      -0.368,
      0.058,
      Math.PI * 0.5,
      0,
      0,
      1.02,
      1.0,
      0.80,
    ),
    transformGeo(
      new THREE.SphereGeometry(0.046, 10, 8),
      0,
      -0.376,
      0.104,
      0,
      0,
      0,
      1.02,
      0.72,
      1.08,
    ),
    transformGeo(
      new THREE.CapsuleGeometry(0.019, 0.095, 3, 8),
      0,
      -0.295,
      0.044,
      0.22,
      0,
      0,
      1.1,
      1.0,
      0.65,
    ),
  ];
  for (let i = 0; i < 4; i++) {
    const ly = -0.255 - i * 0.025;
    const lz = 0.050 + i * 0.0065;
    bootParts.push(
      transformGeo(
        new THREE.CapsuleGeometry(0.0045, 0.036, 2, 5),
        0,
        ly,
        lz,
        0,
        0,
        Math.PI * 0.5,
      ),
      transformGeo(
        new THREE.SphereGeometry(0.0055, 5, 4),
        0.024,
        ly,
        lz - 0.004,
      ),
      transformGeo(
        new THREE.SphereGeometry(0.0055, 5, 4),
        -0.024,
        ly,
        lz - 0.004,
      ),
    );
  }
  const bootGeo = trackGeo(mergeGeometriesSimple(bootParts));

  const buildLeg = (
    side: -1 | 1,
  ): { hip: THREE.Group; knee: THREE.Group } => {
    const tag = side < 0 ? 'R' : 'L';
    const hip = new THREE.Group();
    hip.name = `Avatar_Hip_${tag}`;
    hip.position.set(side * 0.082, -0.02, 0);
    pelvisGroup.add(hip);

    hip.add(makeMesh(thighGeo, trouserMat, `Avatar_Thigh_${tag}`));

    const knee = new THREE.Group();
    knee.name = `Avatar_Knee_${tag}`;
    knee.position.y = -0.34;
    hip.add(knee);

    knee.add(makeMesh(shinAndSoleGeo, trouserMat, `Avatar_Shin_${tag}`));
    knee.add(makeMesh(bootGeo, bootMat, `Avatar_Boot_${tag}`));

    return { hip, knee };
  };

  const legR = buildLeg(-1);
  const legL = buildLeg(1);

  // -------------------------------------------------------------------------
  // Zero-allocation procedural animation state
  // -------------------------------------------------------------------------
  let walkPhase = 0;
  let idleTime = 0;
  let smoothedGait = 0;
  let smoothedAirFactor = 0;
  let smoothedSprintFactor = 0;
  let smoothedHeadYaw = 0;
  let smoothedHeadPitch = 0;
  let prevHopHeight = 0;
  let landingSquash = 0;
  let takeoffStretch = 0;
  let lastOpacity = 1;
  let lastTransparent = false;

  const applyOpacity = (alpha: number): void => {
    const clamped = clamp(alpha, 0, 1);
    const shouldBeTransparent = clamped < 0.99;
    if (
      Math.abs(clamped - lastOpacity) < 0.005 &&
      shouldBeTransparent === lastTransparent
    ) {
      return;
    }
    lastOpacity = clamped;
    const modeChanged = shouldBeTransparent !== lastTransparent;
    lastTransparent = shouldBeTransparent;

    for (let i = 0; i < materials.length; i++) {
      const m = materials[i]!;
      m.opacity = clamped;
      if (modeChanged) {
        m.transparent = shouldBeTransparent;
        m.depthWrite = !shouldBeTransparent;
        m.needsUpdate = true;
      }
    }
    shadowMat.opacity = 0.78 * clamped;
  };

  const update = (params: PlayerAvatarUpdateParams): void => {
    const shouldShow = params.visible && params.opacity > 0.02;
    if (group.visible !== shouldShow) {
      group.visible = shouldShow;
    }
    if (!shouldShow) return;

    const dt = clamp(Number.isFinite(params.dt) ? params.dt : 0, 0, 0.05);
    group.position.set(params.footX, params.footY, params.footZ);
    bodyPivot.rotation.y = params.bodyYaw;

    applyOpacity(params.opacity);

    const rawHopHeight =
      params.hopHeight !== undefined && Number.isFinite(params.hopHeight)
        ? Math.max(0, params.hopHeight)
        : 0;
    const hopVel = dt > 1e-4 ? (rawHopHeight - prevHopHeight) / dt : 0;

    // Trigger joyful takeoff stretch & landing cushion squash
    if (!params.reducedMotion) {
      if (prevHopHeight <= 0.015 && rawHopHeight > 0.015 && hopVel > 0.35) {
        takeoffStretch = 1;
      }
      if (prevHopHeight > 0.045 && rawHopHeight <= 0.015) {
        landingSquash = clamp(prevHopHeight * 4.5, 0.55, 1.0);
      }
      takeoffStretch *= Math.exp(-15 * dt);
      landingSquash *= Math.exp(-13 * dt);
    } else {
      takeoffStretch = 0;
      landingSquash = 0;
    }
    prevHopHeight = rawHopHeight;

    const isAirborne = rawHopHeight > 0.01;
    const targetAir = isAirborne ? clamp((rawHopHeight - 0.01) / 0.34, 0, 1) : 0;
    const airBlend = params.reducedMotion ? 1 : 1 - Math.exp(-18 * dt);
    smoothedAirFactor += (targetAir - smoothedAirFactor) * airBlend;
    const air = params.reducedMotion ? 0 : smoothedAirFactor;
    const groundMix = 1 - air * 0.75;

    const speedRatio =
      params.maxSpeed > 1e-4
        ? clamp(params.moveSpeed / params.maxSpeed, 0, 1.52)
        : 0;
    const gaitBlend = params.reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
    const targetGait = params.reducedMotion ? 0 : speedRatio;
    smoothedGait += (targetGait - smoothedGait) * gaitBlend;

    const targetSprint =
      params.isSprinting && !params.reducedMotion && smoothedGait > 0.25
        ? 1
        : 0;
    const sprintBlend = params.reducedMotion ? 1 : 1 - Math.exp(-10 * dt);
    smoothedSprintFactor += (targetSprint - smoothedSprintFactor) * sprintBlend;

    idleTime += dt;
    if (smoothedGait > 0.015) {
      const strideFreq =
        6.4 + smoothedGait * 4.4 + smoothedSprintFactor * 2.5;
      walkPhase = (walkPhase + dt * strideFreq) % (Math.PI * 2);
    } else {
      walkPhase *= Math.exp(-8 * dt);
    }

    const s = Math.sin(walkPhase);
    const c = Math.cos(walkPhase);
    const amp = clamp(smoothedGait, 0, 1.35);

    // Elastic takeoff stretch / landing squash volume-preserving scale
    const stretchY = 1 + takeoffStretch * 0.065 - landingSquash * 0.075;
    const stretchXZ = 1 - takeoffStretch * 0.032 + landingSquash * 0.042;
    bodyPivot.scale.set(stretchXZ, stretchY, stretchXZ);

    // Idle breathing + crisp walk/sprint stride bounce + playful hop lift
    const breath = params.reducedMotion ? 0 : Math.sin(idleTime * 2.05) * 0.0065;
    const walkBob = Math.abs(c) * (0.030 + 0.012 * smoothedSprintFactor) * amp;
    pelvisGroup.position.y =
      0.78 + walkBob * groundMix + air * 0.042 - landingSquash * 0.022;
    pelvisGroup.rotation.y =
      -s * (0.065 + 0.025 * smoothedSprintFactor) * amp * groundMix;
    pelvisGroup.rotation.z = s * 0.024 * amp * groundMix;

    // Athletic forward sprint lean + buoyant hop chest lift
    torsoGroup.position.y = 0.04 + breath;
    torsoGroup.rotation.x =
      (0.048 * amp + 0.125 * smoothedSprintFactor) * groundMix +
      breath * 1.5 -
      0.065 * air +
      landingSquash * 0.07;
    torsoGroup.rotation.y =
      s * (0.085 + 0.03 * smoothedSprintFactor) * amp * groundMix;

    // Legs (crisp stride + athletic sprint knee drive + joyful asymmetric mid-air knee tuck)
    const legSwing = (0.56 + 0.14 * smoothedSprintFactor) * amp * groundMix;
    legR.hip.rotation.x = s * legSwing - 0.36 * air - landingSquash * 0.16;
    legL.hip.rotation.x = -s * legSwing - 0.24 * air - landingSquash * 0.16;
    legR.knee.rotation.x =
      (Math.max(0, -c) * (0.62 + 0.14 * smoothedSprintFactor) * amp + 0.04 * amp) *
        groundMix +
      0.64 * air +
      landingSquash * 0.30;
    legL.knee.rotation.x =
      (Math.max(0, c) * (0.62 + 0.14 * smoothedSprintFactor) * amp + 0.04 * amp) *
        groundMix +
      0.48 * air +
      landingSquash * 0.30;

    // Arms (opposite-leg counter-swing + joyful outward hop lift + camera hip clearance on right arm)
    const armSwing = (0.46 + 0.16 * smoothedSprintFactor) * amp * groundMix;
    const rightArmRx = -s * armSwing - 0.34 * air;
    const leftArmRx = s * armSwing - 0.28 * air;
    const rightBackClear = Math.max(0, rightArmRx) * 0.08;
    armR.shoulder.rotation.x = rightArmRx;
    armL.shoulder.rotation.x = leftArmRx;
    armR.shoulder.rotation.z =
      -0.135 - 0.032 * amp - rightBackClear - 0.36 * air;
    armL.shoulder.rotation.z = 0.135 + 0.032 * amp + 0.36 * air;
    armR.elbow.rotation.x =
      -0.11 -
      Math.max(0, s) * 0.36 * amp * groundMix -
      0.28 * smoothedSprintFactor * groundMix -
      0.36 * air;
    armL.elbow.rotation.x =
      -0.11 -
      Math.max(0, -s) * 0.36 * amp * groundMix -
      0.28 * smoothedSprintFactor * groundMix -
      0.36 * air;

    // Secondary inertial bob & tilt on Traveler Backpack (pivoted at shoulder top!)
    if (!params.reducedMotion) {
      const lagBounce = Math.sin(walkPhase * 2 - 0.65);
      const packBob =
        lagBounce * (0.005 + 0.006 * smoothedSprintFactor) * amp * groundMix;
      backpackPivot.position.y = 0.39 + packBob + air * 0.008;
      backpackPivot.rotation.x =
        -0.022 * amp * groundMix +
        lagBounce * (0.018 + 0.018 * smoothedSprintFactor) * amp * groundMix +
        0.045 * air -
        landingSquash * 0.04;
      backpackPivot.rotation.z = -s * 0.022 * amp * groundMix;
    } else {
      backpackPivot.position.y = 0.39;
      backpackPivot.rotation.set(0, 0, 0);
    }

    // Secondary pendulum sway on Vintage Film Camera (right hip)
    if (!params.reducedMotion) {
      const idleCamSway = Math.sin(idleTime * 1.45) * 0.016;
      const strideCamSwing =
        Math.sin(walkPhase - 0.55) *
        (0.095 + 0.075 * smoothedSprintFactor) *
        amp *
        groundMix;
      const strideCamOut =
        Math.abs(Math.sin(walkPhase - 0.3)) *
        (0.04 + 0.045 * smoothedSprintFactor) *
        amp *
        groundMix;
      cameraPivot.rotation.x = strideCamSwing + idleCamSway * 0.5;
      cameraPivot.rotation.z =
        -0.10 - strideCamOut - 0.16 * air - landingSquash * 0.06 + idleCamSway;
    } else {
      cameraPivot.rotation.set(0, -Math.PI * 0.58, -0.10);
    }

    // Smooth responsive head gaze tracking toward camera look direction
    const yawDiff = shortestAngleDelta(params.bodyYaw, params.cameraYaw);
    const withinFrontArc = Math.abs(yawDiff) < Math.PI * 0.62;
    const targetHeadYaw = withinFrontArc
      ? clamp(yawDiff * 0.55, -0.62, 0.62)
      : 0;
    const targetHeadPitch = withinFrontArc
      ? clamp(-params.cameraPitch * 0.35, -0.26, 0.24)
      : 0;
    const headBlend = params.reducedMotion ? 1 : 1 - Math.exp(-8 * dt);
    smoothedHeadYaw += (targetHeadYaw - smoothedHeadYaw) * headBlend;
    smoothedHeadPitch += (targetHeadPitch - smoothedHeadPitch) * headBlend;
    headPivot.rotation.y = smoothedHeadYaw;
    headPivot.rotation.x =
      smoothedHeadPitch - 0.05 * smoothedSprintFactor * groundMix;
    headPivot.rotation.z = params.reducedMotion ? 0 : smoothedHeadYaw * 0.08;

    // Pin contact shadow to ground beneath character, shrinking & softening naturally with hopHeight
    shadowMesh.position.y = 0.012 - rawHopHeight;
    const hopNorm = clamp(rawHopHeight / 0.7, 0, 1);
    const shadowScale =
      (1 + walkBob * 1.8 * (1 - hopNorm)) * (1 - hopNorm * 0.38);
    shadowMesh.scale.set(shadowScale, shadowScale, 1);
    const clampedOpacity = clamp(params.opacity, 0, 1);
    shadowMat.opacity = 0.78 * clampedOpacity * (1 - hopNorm * 0.50);
  };

  const dispose = (): void => {
    for (let i = 0; i < geometries.length; i++) {
      geometries[i]!.dispose();
    }
    for (let i = 0; i < materials.length; i++) {
      materials[i]!.dispose();
    }
    shadowMat.dispose();
    shadowTex?.dispose();
  };

  return { group, update, dispose };
}
