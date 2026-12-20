import * as THREE from 'three';
import type { LandmarkId, LoadedIslandWorld, PivotSpec, WorldContract } from '../types/world';

export interface LandmarkAnimator {
  trigger(id: LandmarkId): void;
  update(dt: number, elapsed: number, timePhase: number): void;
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

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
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

  // Capture initial resting transforms of all 14 contract pivots once at init (zero drift)
  const hqDoor = capturePivot(world, specsByName, 'Pivot_HQ_GlassDoor', 1.35);
  const hqBeacon = capturePivot(world, specsByName, 'Pivot_HQ_Beacon', TAU);
  const jpShishi = capturePivot(world, specsByName, 'Pivot_JP_ShishiOdoshi', -0.56);
  const jpRopeway = capturePivot(world, specsByName, 'Pivot_JP_RopewayCar', 1.6);
  const ieltsLouverL = capturePivot(world, specsByName, 'Pivot_IELTS_Louvers_L', -0.78);
  const ieltsLouverR = capturePivot(world, specsByName, 'Pivot_IELTS_Louvers_R', 0.78);
  const ieltsArmillary = capturePivot(world, specsByName, 'Pivot_IELTS_Armillary', TAU);
  const otpCar = capturePivot(world, specsByName, 'Pivot_1TP_Car', 1.0);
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
  let ropewayActive = false;
  let ropewayTimer = 0;
  let prevRopewayX = 0;
  let prevRopewayVx = 0;
  const ropewaySwaySpring: SpringScalar = { value: 0, velocity: 0 };

  let ieltsHold = 0;
  const ieltsLouverSpring: SpringScalar = { value: 0, velocity: 0 };
  let armillaryAmbientAngle = 0;
  let armillaryBoostTarget = 0;
  const armillaryBoostSpring: SpringScalar = { value: 0, velocity: 0 };

  let carCycleActive = false;
  let carCycleTimer = 0;
  const CAR_CYCLE_DURATION = 4.6;
  const SHISHI_DURATION = 1.45;
  const ROPEWAY_DURATION = 5.2;

  let skylightHold = 0;
  const skylightSpring: SpringScalar = { value: 0, velocity: 0 };
  let dialSweepTarget = 0;
  const dialSweepSpring: SpringScalar = { value: 0, velocity: 0 };

  let pillsHold = 0;
  const pillsSpring: SpringScalar = { value: 0, velocity: 0 };

  function trigger(id: LandmarkId): void {
    switch (id) {
      case 'hq':
        hqDoorHold = 4.5;
        beaconSweepTarget += hqBeacon.amp;
        break;
      case 'jp':
        shishiActive = true;
        shishiTimer = 0;
        ropewayActive = true;
        ropewayTimer = 0;
        break;
      case 'ielts8':
        ieltsHold = 5.0;
        armillaryBoostTarget += ieltsArmillary.amp;
        break;
      case '1takepass':
        carCycleActive = true;
        carCycleTimer = 0;
        break;
      case 'workout':
        skylightHold = 4.5;
        dialSweepTarget += workoutDial.amp;
        break;
      case 'pillsreminder':
        pillsHold = 5.0;
        break;
    }
  }

  function update(dt: number, elapsed: number, timePhase: number): void {
    const safeDt = dt > 0 ? Math.min(dt, 0.05) : 0.016;

    // 1. Ambient — Pivot_Dock_Boat (ocean pitch/roll/bob)
    if (dockBoat.obj) {
      const heaveScale = dockBoat.amp / 0.06;
      const dy = (0.042 * Math.sin(elapsed * 1.15) + 0.018 * Math.sin(elapsed * 1.93 + 1.1)) * heaveScale;
      const pitch = 0.028 * Math.sin(elapsed * 1.07 + 0.4) + 0.012 * Math.cos(elapsed * 1.85);
      const roll = 0.045 * Math.sin(elapsed * 0.89 + 1.7) + 0.016 * Math.sin(elapsed * 1.62);
      const yaw = 0.032 * Math.sin(elapsed * 0.41 + 0.8);
      dockBoat.obj.position.set(dockBoat.px, dockBoat.py + dy, dockBoat.pz);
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

    let ropewayOffset = 0.03 * Math.sin(elapsed * 0.35);
    if (ropewayActive) {
      ropewayTimer += safeDt;
      if (ropewayTimer >= ROPEWAY_DURATION) {
        ropewayActive = false;
        ropewayTimer = 0;
      } else {
        const u = ropewayTimer / ROPEWAY_DURATION;
        if (u < 0.28) {
          ropewayOffset = jpRopeway.amp * easeInOutCubic(u / 0.28);
        } else if (u < 0.72) {
          ropewayOffset = jpRopeway.amp * (1 - 2 * easeInOutCubic((u - 0.28) / 0.44));
        } else {
          ropewayOffset = -jpRopeway.amp * (1 - easeInOutCubic((u - 0.72) / 0.28));
        }
      }
    }
    const ropewayVx = (ropewayOffset - prevRopewayX) / safeDt;
    const ropewayAx = (ropewayVx - prevRopewayVx) / safeDt;
    prevRopewayX = ropewayOffset;
    prevRopewayVx = ropewayVx;
    const targetSway =
      0.022 * Math.sin(elapsed * 0.85) +
      0.009 * Math.sin(elapsed * 1.63) +
      Math.max(-0.14, Math.min(0.14, -ropewayAx * 0.022));
    const ropewaySway = stepSpring(ropewaySwaySpring, targetSway, 9.0, safeDt);
    if (jpRopeway.obj) {
      jpRopeway.obj.position.set(jpRopeway.px + ropewayOffset, jpRopeway.py, jpRopeway.pz);
      jpRopeway.obj.rotation.set(jpRopeway.rx, jpRopeway.ry, jpRopeway.rz + ropewaySway);
    }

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

    // 5. 1TakePass — Signal amber (#F59E0B) -> emerald (#34D399) HDR pulse + Car viaduct arc
    let signalGreen = 0;
    let signalPulse = 0;
    let carS = 0;
    let carScaleFactor = 1;
    let carPitch = 0;

    if (carCycleActive) {
      carCycleTimer += safeDt;
      if (carCycleTimer >= CAR_CYCLE_DURATION) {
        carCycleActive = false;
        carCycleTimer = 0;
      } else {
        const t = carCycleTimer;
        if (t < 0.38) {
          signalGreen = easeOutCubic(t / 0.38);
          signalPulse = Math.sin((t / 0.38) * Math.PI);
        } else if (t < 3.45) {
          signalGreen = 1;
          signalPulse = 0.25 + 0.15 * Math.sin((t - 0.38) * 6.0);
        } else {
          signalGreen = 1 - easeInOutCubic((t - 3.45) / (CAR_CYCLE_DURATION - 3.45));
        }

        if (t < 0.28) {
          carS = 0;
          carPitch = 0.015 * Math.sin((t / 0.28) * Math.PI);
        } else if (t < 2.15) {
          const u = (t - 0.28) / 1.87;
          const v = 1 / 0.82;
          const frac = u < 0.36 ? 0.5 * (v / 0.36) * u * u : 0.5 * v * 0.36 + v * (u - 0.36);
          carS = 0.84 * frac;
          carPitch = u < 0.36 ? -0.022 * Math.sin((u / 0.36) * Math.PI) : 0;
        } else if (t < 2.38) {
          carS = -0.84;
        } else if (t < 4.35) {
          const u = (t - 2.38) / 1.97;
          carS = -0.84 * (1 - easeOutCubic(u));
          carPitch = u > 0.72 ? 0.018 * Math.sin(((u - 0.72) / 0.28) * Math.PI) : 0;
        }
        carScaleFactor = Math.max(0.001, smoothstep(0.84, 0.66, Math.abs(carS)));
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

    if (otpCar.obj) {
      const dx = carS * 2.55 * otpCar.amp;
      const dz = 0.48 * carS * carS * otpCar.amp;
      const dy = carCycleActive ? 0 : 0.002 * Math.sin(elapsed * 4.5);
      const dyaw = Math.atan2(-0.96 * carS, 2.55);
      otpCar.obj.position.set(otpCar.px + dx, otpCar.py + dy, otpCar.pz + dz);
      otpCar.obj.rotation.set(otpCar.rx, otpCar.ry + dyaw, otpCar.rz + carPitch);
      otpCar.obj.scale.set(
        otpCar.sx * carScaleFactor,
        otpCar.sy * carScaleFactor,
        otpCar.sz * carScaleFactor,
      );
    }

    if (otpGantry.obj) {
      otpGantry.obj.position.set(otpGantry.px, otpGantry.py, otpGantry.pz);
      otpGantry.obj.rotation.set(otpGantry.rx, otpGantry.ry, otpGantry.rz);
    }

    // 6. Workout — Skylight (28° for 4.5s) & Dial (crisp 360° clockwise chronometer sweep)
    if (skylightHold > 0) skylightHold = Math.max(0, skylightHold - safeDt);
    const skylightAngle = stepSpring(skylightSpring, skylightHold > 0 ? workoutSkylight.amp : 0, 6.8, safeDt);
    if (workoutSkylight.obj) {
      workoutSkylight.obj.rotation.set(workoutSkylight.rx + skylightAngle, workoutSkylight.ry, workoutSkylight.rz);
    }

    const dialAngle = stepSpring(dialSweepSpring, dialSweepTarget, 4.4, safeDt);
    if (workoutDial.obj) {
      workoutDial.obj.rotation.set(workoutDial.rx, workoutDial.ry, workoutDial.rz + dialAngle);
    }

    // 7. PillsReminder — Butterfly ridge vents L/R (±24° for 5s)
    if (pillsHold > 0) pillsHold = Math.max(0, pillsHold - safeDt);
    const pillsFactor = stepSpring(pillsSpring, pillsHold > 0 ? 1 : 0, 5.8, safeDt);
    if (pillsVentL.obj) {
      pillsVentL.obj.rotation.set(pillsVentL.rx, pillsVentL.ry, pillsVentL.rz + pillsVentL.amp * pillsFactor);
    }
    if (pillsVentR.obj) {
      pillsVentR.obj.rotation.set(pillsVentR.rx, pillsVentR.ry, pillsVentR.rz + pillsVentR.amp * pillsFactor);
    }
  }

  return { trigger, update };
}
