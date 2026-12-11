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
  let a = ((to - from + Math.PI) % (Math.PI * 2));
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

/**
 * Stylized Modern Nordic minimalist resident avatar (~1.68m total height).
 *
 * Uses lightweight `MeshStandardMaterial`s matching the cabin palette (charcoal
 * wool coat, oatmeal knit scarf, slate trousers, cognac leather boots) plus a
 * grounded radial contact shadow disc (zero shadow-map cost, zero Physical
 * shader permutations). Local forward axis is `+Z` matching navigation yaw
 * (`sin(yaw), cos(yaw)`).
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
  ): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({
      name,
      color,
      roughness,
      metalness,
      envMapIntensity: 0.72,
    });
    materials.push(mat);
    return mat;
  };

  // Curated Nordic archviz wardrobe palette
  const coatMat = makeMat('Mat_Avatar_Coat', 0x2c313a, 0.86, 0.02); // tailored charcoal wool coat
  const scarfMat = makeMat('Mat_Avatar_Scarf', 0xd2b898, 0.90, 0.0); // warm oatmeal cashmere scarf
  const trouserMat = makeMat('Mat_Avatar_Trouser', 0x202329, 0.88, 0.02); // slim slate-obsidian pants
  const bootMat = makeMat('Mat_Avatar_Boot', 0x5c3a24, 0.56, 0.05); // warm cognac leather boots
  const skinMat = makeMat('Mat_Avatar_Skin', 0xe5c4ab, 0.72, 0.0); // soft matte skin
  const hairMat = makeMat('Mat_Avatar_Hair', 0x231b17, 0.76, 0.04); // dark espresso hair
  const accentMat = makeMat('Mat_Avatar_Accent', 0xc99c63, 0.36, 0.65); // subtle brushed-brass button/clasp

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

  // --- Soft Grounded Contact Shadow ---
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

  // --- Pelvis / Hips Anchor (y = 0.84m) ---
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.y = 0.84;
  bodyPivot.add(pelvisGroup);

  const pelvisMesh = makeMesh(
    trackGeo(new THREE.CapsuleGeometry(0.118, 0.08, 4, 12)),
    trouserMat,
    'Avatar_Pelvis',
  );
  pelvisMesh.scale.set(1.18, 0.85, 0.82);
  pelvisGroup.add(pelvisMesh);

  // --- Torso & Tailored Overcoat ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.05;
  pelvisGroup.add(torsoGroup);

  // Upper coat torso (tapered architectural silhouette)
  const chestGeo = trackGeo(new THREE.CylinderGeometry(0.168, 0.144, 0.44, 14, 1));
  const chestMesh = makeMesh(chestGeo, coatMat, 'Avatar_Torso');
  chestMesh.scale.set(1.12, 1.0, 0.68);
  chestMesh.position.y = 0.24;
  torsoGroup.add(chestMesh);

  // Rounded shoulder cap yoke (blends seamlessly into sleeves)
  const shoulderCapGeo = trackGeo(new THREE.CapsuleGeometry(0.102, 0.24, 6, 14));
  const shoulderCap = makeMesh(shoulderCapGeo, coatMat, 'Avatar_Shoulders');
  shoulderCap.rotation.z = Math.PI * 0.5;
  shoulderCap.scale.set(1.0, 1.0, 0.94);
  shoulderCap.position.y = 0.425;
  torsoGroup.add(shoulderCap);

  // Tailored lower coat hem flare (drapes cleanly over upper hips)
  const coatHemGeo = trackGeo(new THREE.CylinderGeometry(0.146, 0.172, 0.26, 14, 1));
  const coatHem = makeMesh(coatHemGeo, coatMat, 'Avatar_CoatHem');
  coatHem.scale.set(1.12, 1.0, 0.74);
  coatHem.position.y = -0.05;
  torsoGroup.add(coatHem);

  // Subtle brass belt clasp & back-strap cue for clean front/back legibility in 3P
  const backStrapGeo = trackGeo(new THREE.BoxGeometry(0.21, 0.036, 0.025));
  const backStrap = makeMesh(backStrapGeo, coatMat, 'Avatar_CoatBackStrap');
  backStrap.position.set(0, 0.08, -0.105);
  torsoGroup.add(backStrap);

  const buttonGeo = trackGeo(new THREE.SphereGeometry(0.011, 8, 6));
  const backBtnL = makeMesh(buttonGeo, accentMat, 'Avatar_BackBtn_L');
  backBtnL.position.set(-0.085, 0.08, -0.118);
  const backBtnR = makeMesh(buttonGeo, accentMat, 'Avatar_BackBtn_R');
  backBtnR.position.set(0.085, 0.08, -0.118);
  torsoGroup.add(backBtnL, backBtnR);

  // Warm oatmeal ribbed knit scarf collar + short front drape (hugs coat yoke cleanly)
  const scarfRingGeo = trackGeo(new THREE.TorusGeometry(0.094, 0.042, 10, 18));
  const scarfRing = makeMesh(scarfRingGeo, scarfMat, 'Avatar_ScarfRing');
  scarfRing.rotation.x = Math.PI * 0.5;
  scarfRing.scale.set(1.12, 1.08, 1.16);
  scarfRing.position.set(0, 0.49, 0.0);
  torsoGroup.add(scarfRing);

  const scarfTailGeo = trackGeo(new THREE.CapsuleGeometry(0.028, 0.17, 4, 8));
  const scarfTail = makeMesh(scarfTailGeo, scarfMat, 'Avatar_ScarfTail');
  scarfTail.scale.set(1.25, 1.0, 0.55);
  scarfTail.position.set(0.042, 0.37, 0.112);
  scarfTail.rotation.z = -0.08;
  torsoGroup.add(scarfTail);

  // Small sleek minimalist shoulder/crossbody bag strap for extra silhouette charm from behind
  const bagGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.16, 0.12));
  const bagMesh = makeMesh(bagGeo, bootMat, 'Avatar_SideSatchel');
  bagMesh.position.set(-0.185, 0.04, -0.02);
  bagMesh.rotation.z = 0.08;
  torsoGroup.add(bagMesh);

  // --- Head & Neck (turns subtly toward camera look direction) ---
  const headPivot = new THREE.Group();
  headPivot.name = 'Avatar_HeadPivot';
  headPivot.position.set(0, 0.52, 0.005);
  torsoGroup.add(headPivot);

  const neckMesh = makeMesh(
    trackGeo(new THREE.CylinderGeometry(0.044, 0.05, 0.08, 10)),
    skinMat,
    'Avatar_Neck',
  );
  neckMesh.position.y = 0.02;
  headPivot.add(neckMesh);

  const headMesh = makeMesh(
    trackGeo(new THREE.SphereGeometry(0.106, 16, 12)),
    skinMat,
    'Avatar_Head',
  );
  headMesh.scale.set(0.93, 1.07, 0.99);
  headMesh.position.set(0, 0.145, 0.006);
  headPivot.add(headMesh);

  // Sculpted dark-espresso hair crown & nape (covers back cleanly so 3P view reads natural)
  const hairCrown = makeMesh(
    trackGeo(new THREE.SphereGeometry(0.112, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat,
    'Avatar_HairCrown',
  );
  hairCrown.scale.set(0.96, 1.07, 1.04);
  hairCrown.position.set(0, 0.156, -0.008);
  hairCrown.rotation.x = -0.26;
  headPivot.add(hairCrown);

  const hairBack = makeMesh(
    trackGeo(new THREE.CapsuleGeometry(0.068, 0.055, 4, 10)),
    hairMat,
    'Avatar_HairBack',
  );
  hairBack.scale.set(1.22, 1.0, 0.65);
  hairBack.position.set(0, 0.118, -0.058);
  headPivot.add(hairBack);

  // Subtle top hair wave & nose bridge cue when viewed from front/side
  const hairFront = makeMesh(
    trackGeo(new THREE.CapsuleGeometry(0.036, 0.095, 4, 10)),
    hairMat,
    'Avatar_HairFront',
  );
  hairFront.rotation.z = Math.PI * 0.5;
  hairFront.rotation.y = 0.14;
  hairFront.scale.set(0.85, 1.0, 0.78);
  hairFront.position.set(-0.006, 0.224, 0.062);
  headPivot.add(hairFront);

  // --- Shared Limb Geometries (Overlapped at Joints for Seamless Tailored Silhouette) ---
  const shoulderBallGeo = trackGeo(new THREE.SphereGeometry(0.056, 10, 8));
  const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.045, 0.275, 12));
  const elbowBallGeo = trackGeo(new THREE.SphereGeometry(0.045, 10, 8));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.038, 0.245, 12));
  const handGeo = trackGeo(new THREE.SphereGeometry(0.035, 8, 8));

  const buildArm = (side: -1 | 1): { shoulder: THREE.Group; elbow: THREE.Group } => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.192, 0.422, 0);
    shoulder.rotation.z = side * 0.055; // relaxed tailored sleeve drape
    torsoGroup.add(shoulder);

    const shoulderBall = makeMesh(
      shoulderBallGeo,
      coatMat,
      `Avatar_ShoulderJoint_${side < 0 ? 'L' : 'R'}`,
    );
    shoulderBall.scale.set(1.0, 1.05, 1.05);
    shoulder.add(shoulderBall);

    const upper = makeMesh(upperArmGeo, coatMat, `Avatar_UpperArm_${side < 0 ? 'L' : 'R'}`);
    upper.position.y = -0.135;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.268;
    shoulder.add(elbow);

    const elbowBall = makeMesh(
      elbowBallGeo,
      coatMat,
      `Avatar_ElbowJoint_${side < 0 ? 'L' : 'R'}`,
    );
    elbow.add(elbowBall);

    const lower = makeMesh(forearmGeo, coatMat, `Avatar_Forearm_${side < 0 ? 'L' : 'R'}`);
    lower.position.y = -0.12;
    elbow.add(lower);

    const hand = makeMesh(handGeo, skinMat, `Avatar_Hand_${side < 0 ? 'L' : 'R'}`);
    hand.scale.set(0.84, 1.15, 0.72);
    hand.position.y = -0.255;
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  const thighGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.056, 0.40, 12));
  const kneeBallGeo = trackGeo(new THREE.SphereGeometry(0.056, 10, 8));
  const shinGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.044, 0.39, 12));
  const bootGeo = trackGeo(new THREE.CapsuleGeometry(0.047, 0.115, 4, 10));

  const buildLeg = (side: -1 | 1): { hip: THREE.Group; knee: THREE.Group } => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.09, -0.01, 0);
    pelvisGroup.add(hip);

    const thigh = makeMesh(thighGeo, trouserMat, `Avatar_Thigh_${side < 0 ? 'L' : 'R'}`);
    thigh.position.y = -0.195;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.39;
    hip.add(knee);

    const kneeBall = makeMesh(
      kneeBallGeo,
      trouserMat,
      `Avatar_KneeJoint_${side < 0 ? 'L' : 'R'}`,
    );
    knee.add(kneeBall);

    const shin = makeMesh(shinGeo, trouserMat, `Avatar_Shin_${side < 0 ? 'L' : 'R'}`);
    shin.position.y = -0.19;
    knee.add(shin);

    const boot = makeMesh(bootGeo, bootMat, `Avatar_Boot_${side < 0 ? 'L' : 'R'}`);
    boot.rotation.x = Math.PI * 0.5;
    boot.scale.set(0.95, 1.0, 0.78);
    boot.position.set(0, -0.395, 0.048);
    knee.add(boot);

    return { hip, knee };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Animation state
  let walkPhase = 0;
  let idleTime = 0;
  let smoothedGait = 0;
  let smoothedAirFactor = 0;
  let smoothedSprintFactor = 0;
  let smoothedHeadYaw = 0;
  let smoothedHeadPitch = 0;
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
    const isAirborne = rawHopHeight > 0.02;
    const targetAir = isAirborne ? clamp((rawHopHeight - 0.02) / 0.36, 0, 1) : 0;
    const airBlend = params.reducedMotion ? 1 : 1 - Math.exp(-18 * dt);
    smoothedAirFactor += (targetAir - smoothedAirFactor) * airBlend;
    const air = params.reducedMotion ? 0 : smoothedAirFactor;
    const groundMix = 1 - air * 0.72;

    const speedRatio =
      params.maxSpeed > 1e-4 ? clamp(params.moveSpeed / params.maxSpeed, 0, 1.48) : 0;
    const gaitBlend = params.reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
    const targetGait = params.reducedMotion ? 0 : speedRatio;
    smoothedGait += (targetGait - smoothedGait) * gaitBlend;

    const targetSprint =
      params.isSprinting && !params.reducedMotion && smoothedGait > 0.25 ? 1 : 0;
    const sprintBlend = params.reducedMotion ? 1 : 1 - Math.exp(-10 * dt);
    smoothedSprintFactor += (targetSprint - smoothedSprintFactor) * sprintBlend;

    idleTime += dt;
    if (smoothedGait > 0.015) {
      const strideFreq =
        6.2 + smoothedGait * 4.4 + smoothedSprintFactor * 2.1;
      walkPhase = (walkPhase + dt * strideFreq) % (Math.PI * 2);
    } else {
      // Gently relax phase toward neutral standing pose
      walkPhase *= Math.exp(-8 * dt);
    }

    const s = Math.sin(walkPhase);
    const c = Math.cos(walkPhase);
    const amp = clamp(smoothedGait, 0, 1.32);

    // Subtle idle breathing + crisp walk stride bob + joyful mid-air spring lift
    const breath = params.reducedMotion ? 0 : Math.sin(idleTime * 2.1) * 0.007;
    const walkBob = Math.abs(c) * 0.032 * amp;
    pelvisGroup.position.y = 0.84 + walkBob * groundMix + air * 0.04;
    pelvisGroup.rotation.y = -s * 0.065 * amp * groundMix;
    pelvisGroup.rotation.z = s * 0.022 * amp * groundMix;

    // Slight forward athletic lean while walking/sprinting + buoyed chest mid-hop
    torsoGroup.position.y = 0.05 + breath;
    torsoGroup.rotation.x =
      (0.045 * amp + 0.095 * smoothedSprintFactor) * groundMix +
      breath * 1.4 -
      0.06 * air;
    torsoGroup.rotation.y = s * 0.08 * amp * groundMix;

    // Legs (natural knee bend on walk/sprint + playful tucked knees while hopping)
    const legSwing = (0.56 + 0.1 * smoothedSprintFactor) * amp * groundMix;
    legL.hip.rotation.x = s * legSwing - 0.34 * air;
    legR.hip.rotation.x = -s * legSwing - 0.24 * air;
    legL.knee.rotation.x =
      (Math.max(0, -c) * 0.62 * amp + 0.04 * amp) * groundMix + 0.58 * air;
    legR.knee.rotation.x =
      (Math.max(0, c) * 0.62 * amp + 0.04 * amp) * groundMix + 0.46 * air;

    // Arms (counter-swing opposite legs + joyful raised silhouette during hop)
    const armSwing = (0.44 + 0.12 * smoothedSprintFactor) * amp * groundMix;
    armL.shoulder.rotation.x = -s * armSwing - 0.32 * air;
    armR.shoulder.rotation.x = s * armSwing - 0.26 * air;
    armL.shoulder.rotation.z = -0.07 - 0.03 * amp - 0.36 * air;
    armR.shoulder.rotation.z = 0.07 + 0.03 * amp + 0.36 * air;
    armL.elbow.rotation.x =
      -0.1 -
      Math.max(0, s) * 0.34 * amp * groundMix -
      0.22 * smoothedSprintFactor * groundMix -
      0.34 * air;
    armR.elbow.rotation.x =
      -0.1 -
      Math.max(0, -s) * 0.34 * amp * groundMix -
      0.22 * smoothedSprintFactor * groundMix -
      0.34 * air;

    // Subtle head look toward camera yaw/pitch when roughly forward-facing
    const yawDiff = shortestAngleDelta(params.bodyYaw, params.cameraYaw);
    const withinFrontArc = Math.abs(yawDiff) < Math.PI * 0.62;
    const targetHeadYaw = withinFrontArc ? clamp(yawDiff * 0.55, -0.62, 0.62) : 0;
    const targetHeadPitch = withinFrontArc
      ? clamp(-params.cameraPitch * 0.35, -0.26, 0.24)
      : 0;
    const headBlend = params.reducedMotion ? 1 : 1 - Math.exp(-8 * dt);
    smoothedHeadYaw += (targetHeadYaw - smoothedHeadYaw) * headBlend;
    smoothedHeadPitch += (targetHeadPitch - smoothedHeadPitch) * headBlend;
    headPivot.rotation.y = smoothedHeadYaw;
    headPivot.rotation.x = smoothedHeadPitch;

    // Pin contact shadow to ground beneath jumping character, shrinking & softening with height
    shadowMesh.position.y = 0.012 - rawHopHeight;
    const hopNorm = clamp(rawHopHeight / 0.7, 0, 1);
    const shadowScale =
      (1 + walkBob * 1.8 * (1 - hopNorm)) * (1 - hopNorm * 0.36);
    shadowMesh.scale.set(shadowScale, shadowScale, 1);
    const clampedOpacity = clamp(params.opacity, 0, 1);
    shadowMat.opacity = 0.78 * clampedOpacity * (1 - hopNorm * 0.48);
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
