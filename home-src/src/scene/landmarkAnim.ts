import * as THREE from 'three';
import type {
  LandmarkId,
  LoadedIslandWorld,
  PivotSpec,
  SharedEnvUniforms,
  WorldContract,
} from '../types/world';

export type PillsBreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale';

export interface LandmarkAnimator {
  trigger(id: LandmarkId): void;
  setWorkoutStretchProgress(progress01: number | null): void;
  setPillsBreathPhase(phase: PillsBreathPhase): void;
  isSignalGreen(): boolean;
  update(dt: number, elapsed: number, timePhase: number, tideOffset?: number): void;
}

interface PivotHandle {
  obj: THREE.Object3D | null;
  amp: number;
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
}

interface SpringScalar {
  value: number;
  velocity: number;
}

const TAU = Math.PI * 2;
const COLOR_AMBER = new THREE.Color(0xf59e0b);
const COLOR_EMERALD = new THREE.Color(0x34d399);
const AMBIENT_SIGNAL_PERIOD = 16.0;
const AMBIENT_SIGNAL_GREEN_END = 11.5;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) * 0.5;
}

function easeInQuad(t: number): number {
  const x = clamp01(t);
  return x * x;
}

function easeOutCubic(t: number): number {
  const x = 1 - clamp01(t);
  return 1 - x * x * x;
}

function stepSpring(state: SpringScalar, target: number, omega: number, dt: number): number {
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = state.value - target;
  const temp = (state.velocity + omega * change) * dt;
  state.velocity = (state.velocity - omega * temp) * exp;
  state.value = target + (change + temp) * exp;
  return state.value;
}

function capturePivot(
  world: LoadedIslandWorld,
  specsByName: Map<string, PivotSpec>,
  name: string,
  fallbackAmp: number,
): PivotHandle {
  const obj = world.pivots.get(name) ?? world.root.getObjectByName(name) ?? null;
  const spec = specsByName.get(name);
  return {
    obj,
    amp: spec ? spec.amplitude : fallbackAmp,
    px: obj ? obj.position.x : 0,
    py: obj ? obj.position.y : 0,
    pz: obj ? obj.position.z : 0,
    rx: obj ? obj.rotation.x : 0,
    ry: obj ? obj.rotation.y : 0,
    rz: obj ? obj.rotation.z : 0,
    sx: obj ? obj.scale.x : 1,
    sy: obj ? obj.scale.y : 1,
    sz: obj ? obj.scale.z : 1,
  };
}

function collectSignalMaterials(
  world: LoadedIslandWorld,
  gantryObj: THREE.Object3D | null,
): THREE.MeshStandardMaterial[] {
  const found = new Set<THREE.MeshStandardMaterial>();

  const registerFromObject = (obj: THREE.Object3D | null): void => {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.name !== 'Emissive_1TP_Signal') return;
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (let i = 0; i < mats.length; i += 1) {
        const m = mats[i];
        if (m && (m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
          found.add(m as THREE.MeshStandardMaterial);
        }
      }
    });
  };

  registerFromObject(gantryObj);
  if (found.size === 0) {
    registerFromObject(world.root);
  }

  const bySignalMesh = world.emissiveMaterials.get('Emissive_1TP_Signal');
  if (bySignalMesh) found.add(bySignalMesh);

  const bySignalMat = world.emissiveMaterials.get('Mat_Emissive_Signal');
  if (bySignalMat) found.add(bySignalMat);

  return Array.from(found);
}

export function createLandmarkAnimator(
  contract: WorldContract,
  world: LoadedIslandWorld,
  envUniforms?: SharedEnvUniforms,
): LandmarkAnimator {
  const specsByName = new Map<string, PivotSpec>();
  for (let i = 0; i < contract.landmarks.length; i += 1) {
    const pivots = contract.landmarks[i].pivots;
    for (let j = 0; j < pivots.length; j += 1) {
      specsByName.set(pivots[j].name, pivots[j]);
    }
  }
  for (let i = 0; i < contract.ambientPivots.length; i += 1) {
    const ap = contract.ambientPivots[i];
    specsByName.set(ap.name, ap);
  }

  // Capture resting transforms of pivots owned by landmarkAnim.ts (zero drift).
  // Pivot_1TP_Car & Pivot_JP_RopewayCar are owned by cutawayAndTraffic.ts to avoid transform fights.
  const hqDoor = capturePivot(world, specsByName, 'Pivot_HQ_GlassDoor', 1.35);
  const hqBeacon = capturePivot(world, specsByName, 'Pivot_HQ_Beacon', TAU);
  const jpShishi = capturePivot(world, specsByName, 'Pivot_JP_ShishiOdoshi', -0.56);
  const ieltsLouverL = capturePivot(world, specsByName, 'Pivot_IELTS_Louvers_L', -0.78);
  const ieltsLouverR = capturePivot(world, specsByName, 'Pivot_IELTS_Louvers_R', 0.78);
  const ieltsArmillary = capturePivot(world, specsByName, 'Pivot_IELTS_Armillary', TAU);
  const otpGantry = capturePivot(world, specsByName, 'Pivot_1TP_SignalGantry', 1.0);
  const workoutSkylight = capturePivot(world, specsByName, 'Pivot_Workout_Skylight', 0.49);
  const workoutDial = capturePivot(world, specsByName, 'Pivot_Workout_Dial', -TAU);
  const pillsVentL = capturePivot(world, specsByName, 'Pivot_Pills_Vent_L', 0.42);
  const pillsVentR = capturePivot(world, specsByName, 'Pivot_Pills_Vent_R', -0.42);
  const dockBoat = capturePivot(world, specsByName, 'Pivot_Dock_Boat', 0.06);

  const signalMaterials = collectSignalMaterials(world, otpGantry.obj);
  const scratchSignalColor = new THREE.Color();

  // Pre-allocated animation states (zero per-frame heap allocations)
  let hqDoorHold = 0;
  const hqDoorSpring: SpringScalar = { value: 0, velocity: 0 };
  let beaconSweepTarget = 0;
  const beaconSweepSpring: SpringScalar = { value: 0, velocity: 0 };

  let shishiActive = false;
  let shishiTimer = 0;

  let ieltsHold = 0;
  const ieltsLouverSpring: SpringScalar = { value: 0, velocity: 0 };
  let armillaryAmbientAngle = 0;
  let armillaryBoostTarget = 0;
  const armillaryBoostSpring: SpringScalar = { value: 0, velocity: 0 };

  let signalCycleActive = false;
  let signalCycleTimer = 0;
  let currentSignalGreen = true;
  const SIGNAL_CYCLE_DURATION = 4.6;
  const SHISHI_DURATION = 1.45;

  let skylightHold = 0;
  const skylightSpring: SpringScalar = { value: 0, velocity: 0 };
  let dialSweepTarget = 0;
  const dialSweepSpring: SpringScalar = { value: 0, velocity: 0 };
  const dialStretchSpring: SpringScalar = { value: 0, velocity: 0 };
  let workoutStretchProgress: number | null = null;
  let lastAppliedDialOffset = 0;

  let pillsHold = 0;
  let pillsBreathPhase: PillsBreathPhase = 'idle';
  const pillsSpring: SpringScalar = { value: 0, velocity: 0 };

  function setWorkoutStretchProgress(progress01: number | null): void {
    if (progress01 === null || !Number.isFinite(progress01)) {
      if (workoutStretchProgress !== null) {
        workoutStretchProgress = null;
        dialSweepSpring.value = lastAppliedDialOffset;
        dialSweepSpring.velocity = 0;
        dialSweepTarget = Math.round(lastAppliedDialOffset / TAU) * TAU;
      }
      return;
    }
    const clamped = clamp01(progress01);
    if (workoutStretchProgress === null) {
      dialStretchSpring.value = lastAppliedDialOffset % TAU;
      dialStretchSpring.velocity = 0;
    }
    workoutStretchProgress = clamped;
  }

  function setPillsBreathPhase(phase: PillsBreathPhase): void {
    pillsBreathPhase = phase;
  }

  function isSignalGreen(): boolean {
    return currentSignalGreen;
  }

  function trigger(id: LandmarkId): void {
    switch (id) {
      case 'hq':
        hqDoorHold = 4.5;
        beaconSweepTarget += hqBeacon.amp;
        break;
      case 'jp':
        shishiActive = true;
        shishiTimer = 0;
        break;
      case 'ielts8':
        ieltsHold = 5.0;
        armillaryBoostTarget += ieltsArmillary.amp;
        break;
      case '1takepass':
        signalCycleActive = true;
        signalCycleTimer = 0;
        currentSignalGreen = true;
        break;
      case 'workout':
        skylightHold = 4.5;
        if (workoutStretchProgress === null) {
          dialSweepTarget += workoutDial.amp;
        }
        break;
      case 'pillsreminder':
        pillsHold = 5.0;
        break;
    }
  }

  function update(dt: number, elapsed: number, timePhase: number, tideOffset?: number): void {
    const safeDt = dt > 0 ? Math.min(dt, 0.05) : 0.016;

    // 1. Ambient — Pivot_Dock_Boat (ocean pitch/roll/bob + V4 tidal swell lockstep)
    if (dockBoat.obj) {
      const heaveScale = dockBoat.amp / 0.06;
      const bpAtten = envUniforms ? 1 - clamp01(envUniforms.uBlueprintMix.value) : 1;
      const liveTide =
        (typeof tideOffset === 'number'
          ? tideOffset
          : envUniforms
            ? envUniforms.uTideOffset.value
            : 0) * bpAtten;
      const dy = (0.042 * Math.sin(elapsed * 1.15) + 0.018 * Math.sin(elapsed * 1.93 + 1.1)) * heaveScale;
      const pitch = 0.028 * Math.sin(elapsed * 1.07 + 0.4) + 0.012 * Math.cos(elapsed * 1.85);
      const roll = 0.045 * Math.sin(elapsed * 0.89 + 1.7) + 0.016 * Math.sin(elapsed * 1.62);
      const yaw = 0.032 * Math.sin(elapsed * 0.41 + 0.8);
      dockBoat.obj.position.set(dockBoat.px, dockBoat.py + 0.10 + liveTide + dy, dockBoat.pz);
      dockBoat.obj.rotation.set(dockBoat.rx + pitch, dockBoat.ry + yaw, dockBoat.rz + roll);
    }

    // 2. HQ — Pivot_HQ_GlassDoor (+1.35m along X for 4.5s) & Pivot_HQ_Beacon (breeze + 360° sweep)
    if (hqDoorHold > 0) hqDoorHold = Math.max(0, hqDoorHold - safeDt);
    const doorOffset = stepSpring(hqDoorSpring, hqDoorHold > 0 ? hqDoor.amp : 0, 7.2, safeDt);
    if (hqDoor.obj) {
      hqDoor.obj.position.set(hqDoor.px + doorOffset, hqDoor.py, hqDoor.pz);
    }

    const beaconSweep = stepSpring(beaconSweepSpring, beaconSweepTarget, 4.6, safeDt);
    if (hqBeacon.obj) {
      const breezeDrift = 0.3 * Math.sin(elapsed * 0.42) + 0.14 * Math.sin(elapsed * 0.91 + 0.6);
      hqBeacon.obj.rotation.set(hqBeacon.rx, hqBeacon.ry + breezeDrift + beaconSweep, hqBeacon.rz);
    }

    // 3. JP — Pivot_JP_ShishiOdoshi (-32° tip & snap) & Pivot_JP_RopewayCar (idle poise + ±1.6m glide)
    let shishiAngle = 0;
    if (shishiActive) {
      shishiTimer += safeDt;
      if (shishiTimer >= SHISHI_DURATION) {
        shishiActive = false;
        shishiTimer = 0;
      } else if (shishiTimer < 0.58) {
        shishiAngle = jpShishi.amp * easeInQuad(shishiTimer / 0.58);
      } else if (shishiTimer < 0.78) {
        shishiAngle = jpShishi.amp;
      } else if (shishiTimer < 1.12) {
        shishiAngle = jpShishi.amp * (1 - easeOutCubic((shishiTimer - 0.78) / 0.34));
      } else {
        const u = (shishiTimer - 1.12) / (SHISHI_DURATION - 1.12);
        shishiAngle = Math.sin(u * Math.PI * 2) * Math.exp(-u * 4.5) * 0.055;
      }
    }
    if (jpShishi.obj) {
      jpShishi.obj.rotation.set(jpShishi.rx, jpShishi.ry, jpShishi.rz + shishiAngle);
    }

    // Note: Pivot_JP_RopewayCar & Pivot_JP_RopewayCar_B are driven by cutawayAndTraffic.ts

    // 4. IELTS 8 — Louvers L/R (±45° for 5s) & Armillary (ceremonial spin + accelerated burst)
    if (ieltsHold > 0) ieltsHold = Math.max(0, ieltsHold - safeDt);
    const louverFactor = stepSpring(ieltsLouverSpring, ieltsHold > 0 ? 1 : 0, 6.0, safeDt);
    if (ieltsLouverL.obj) {
      ieltsLouverL.obj.rotation.set(ieltsLouverL.rx, ieltsLouverL.ry + ieltsLouverL.amp * louverFactor, ieltsLouverL.rz);
    }
    if (ieltsLouverR.obj) {
      ieltsLouverR.obj.rotation.set(ieltsLouverR.rx, ieltsLouverR.ry + ieltsLouverR.amp * louverFactor, ieltsLouverR.rz);
    }

    armillaryAmbientAngle = (armillaryAmbientAngle + safeDt * 0.2) % TAU;
    const armillaryBoost = stepSpring(armillaryBoostSpring, armillaryBoostTarget, 3.8, safeDt);
    if (ieltsArmillary.obj) {
      const nutation = 0.028 * Math.sin(elapsed * 0.36);
      ieltsArmillary.obj.rotation.set(
        ieltsArmillary.rx + nutation,
        ieltsArmillary.ry + armillaryAmbientAngle + armillaryBoost,
        ieltsArmillary.rz,
      );
    }

    // 5. 1TakePass — Calm ambient signal cycle + HDR emerald boost on mechanic trigger
    // (Pivot_1TP_Car / Bus / Taxi are owned by cutawayAndTraffic.ts and read isSignalGreen())
    const cycleT =
      ((elapsed % AMBIENT_SIGNAL_PERIOD) + AMBIENT_SIGNAL_PERIOD) % AMBIENT_SIGNAL_PERIOD;
    let signalGreen = 0;
    let signalPulse = 0;
    if (cycleT < 0.38) {
      signalGreen = easeOutCubic(cycleT / 0.38);
    } else if (cycleT < AMBIENT_SIGNAL_GREEN_END - 0.38) {
      signalGreen = 1;
    } else if (cycleT < AMBIENT_SIGNAL_GREEN_END) {
      signalGreen = 1 - easeInOutCubic((cycleT - (AMBIENT_SIGNAL_GREEN_END - 0.38)) / 0.38);
    } else {
      signalGreen = 0;
    }
    currentSignalGreen = cycleT < AMBIENT_SIGNAL_GREEN_END;

    if (signalCycleActive) {
      signalCycleTimer += safeDt;
      if (signalCycleTimer >= SIGNAL_CYCLE_DURATION) {
        signalCycleActive = false;
        signalCycleTimer = 0;
      } else {
        const t = signalCycleTimer;
        if (t < 0.38) {
          signalGreen = Math.max(signalGreen, easeOutCubic(t / 0.38));
          signalPulse = Math.sin((t / 0.38) * Math.PI);
          currentSignalGreen = true;
        } else if (t < 3.65) {
          signalGreen = 1;
          signalPulse = 0.25 + 0.15 * Math.sin((t - 0.38) * 6.0);
          currentSignalGreen = true;
        } else {
          const fade = 1 - easeInOutCubic((t - 3.65) / (SIGNAL_CYCLE_DURATION - 3.65));
          signalGreen = Math.max(signalGreen, fade);
          currentSignalGreen = signalGreen >= 0.5;
        }
      }
    }

    const nightBoost = timePhase < 0.24 || timePhase > 0.76 ? 1.15 : 0.92;
    scratchSignalColor.copy(COLOR_AMBER).lerp(COLOR_EMERALD, signalGreen);
    const sigIntensity = (1.65 + signalGreen * 1.15 + signalPulse * 1.1) * nightBoost;
    for (let i = 0; i < signalMaterials.length; i += 1) {
      const mat = signalMaterials[i];
      mat.emissive.copy(scratchSignalColor);
      mat.color.copy(scratchSignalColor);
      mat.emissiveIntensity = sigIntensity;
    }

    if (otpGantry.obj) {
      otpGantry.obj.position.set(otpGantry.px, otpGantry.py, otpGantry.pz);
      otpGantry.obj.rotation.set(otpGantry.rx, otpGantry.ry, otpGantry.rz);
    }

    // 6. Workout — Skylight (28° for 4.5s) & Dial (mechanic sweep or 60s desk-stretch timer sync)
    if (skylightHold > 0) skylightHold = Math.max(0, skylightHold - safeDt);
    const skylightAngle = stepSpring(skylightSpring, skylightHold > 0 ? workoutSkylight.amp : 0, 6.8, safeDt);
    if (workoutSkylight.obj) {
      workoutSkylight.obj.rotation.set(workoutSkylight.rx + skylightAngle, workoutSkylight.ry, workoutSkylight.rz);
    }

    let dialAngle: number;
    if (workoutStretchProgress !== null) {
      dialAngle = stepSpring(
        dialStretchSpring,
        workoutDial.amp * workoutStretchProgress,
        7.5,
        safeDt,
      );
    } else {
      dialAngle = stepSpring(dialSweepSpring, dialSweepTarget, 4.4, safeDt);
    }
    lastAppliedDialOffset = dialAngle;
    if (workoutDial.obj) {
      workoutDial.obj.rotation.set(workoutDial.rx, workoutDial.ry, workoutDial.rz + dialAngle);
    }

    // 7. PillsReminder — Butterfly ridge vents L/R (±24° mechanic or 4-4-6 calm breath sync)
    if (pillsHold > 0) pillsHold = Math.max(0, pillsHold - safeDt);
    let pillsTarget = 0;
    let pillsOmega = 5.8;
    if (pillsHold > 0) {
      pillsTarget = 1;
      pillsOmega = 5.8;
    } else if (pillsBreathPhase === 'inhale') {
      pillsTarget = 1;
      pillsOmega = 2.2;
    } else if (pillsBreathPhase === 'hold') {
      pillsTarget = 1;
      pillsOmega = 4.0;
    } else if (pillsBreathPhase === 'exhale') {
      pillsTarget = 0;
      pillsOmega = 1.6;
    }
    const pillsFactor = stepSpring(pillsSpring, pillsTarget, pillsOmega, safeDt);
    if (pillsVentL.obj) {
      pillsVentL.obj.rotation.set(pillsVentL.rx, pillsVentL.ry, pillsVentL.rz + pillsVentL.amp * pillsFactor);
    }
    if (pillsVentR.obj) {
      pillsVentR.obj.rotation.set(pillsVentR.rx, pillsVentR.ry, pillsVentR.rz + pillsVentR.amp * pillsFactor);
    }
  }

  return {
    trigger,
    setWorkoutStretchProgress,
    setPillsBreathPhase,
    isSignalGreen,
    update,
  };
}
