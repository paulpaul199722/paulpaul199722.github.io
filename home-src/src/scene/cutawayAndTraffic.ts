import * as THREE from 'three';
import type {
  CutawayRoofSpec,
  LoadedIslandWorld,
  WorldContract,
} from '../types/world';
import type { LoadedWorld } from './worldLoader';

export type TrafficCutawayWorldInput = LoadedWorld | LoadedIslandWorld;

export interface TrafficAndCutawayController {
  setCutaway(open: boolean): void;
  isCutawayOpen(): boolean;
  getCutawayProgress(): number;
  pulseTrafficGreen(): void;
  update(dt: number, elapsed: number, signalGreen?: boolean): void;
}

interface SplineSample {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
}

interface VehicleRuntime {
  obj: THREE.Object3D | null;
  u: number;
  vel: number;
  pitch: number;
  baseScaleX: number;
  baseScaleY: number;
  baseScaleZ: number;
  laneOffset: number;
  baseSpeed: number;
  direction: 1 | -1;
}

interface RopewayHandle {
  obj: THREE.Object3D | null;
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
}

interface CutawayRoofHandle {
  obj: THREE.Object3D | null;
  px: number;
  py: number;
  pz: number;
  liftY: number;
  leadSouthZ: number;
}

const TAU = Math.PI * 2;

// Exact curved 1TakePass viaduct spline in Three.js Y-up coordinates (s in [-0.88, 0.88])
const VIADUCT_CX = 7.8;
const VIADUCT_CZ = -2.6;
const VIADUCT_DECK_Y = 3.12;
const VIADUCT_AXLE_OFFSET_Y = 0.06;
const VIADUCT_HALF_SPAN_X = 2.55;
const VIADUCT_CURVE_Z = 0.48;
const S_LIMIT = 0.88;
const S_SPAN = S_LIMIT * 2;
const PORTAL_FADE_START = 0.835;

// Dual-lane HK left-hand separation (>= 0.70m center-to-center, >= 0.40m body-to-body)
const LANE_NORTH_OFFSET = -0.34;
const LANE_SOUTH_OFFSET = 0.36;
const NORTH_BASE_SPEED = 1 / 11.6;
const SOUTH_BASE_SPEED = 1 / 14.2;
const NORTH_MIN_HEADWAY_U = 0.42;

// Signal gantry stop-lines (gantry sits at tx=8.6 -> s≈+0.314)
const WEST_STOP_S = 0.5;
const EAST_STOP_S = 0.04;
const GREEN_PULSE_DURATION = 4.6;
const AMBIENT_SIGNAL_PERIOD = 16.0;
const AMBIENT_SIGNAL_GREEN_END = 11.5;

// Twin Zao ropeway counter-glide parameters
const ROPEWAY_AMPLITUDE = 1.55;
const ROPEWAY_OMEGA = TAU / 22.0;

// 3-Roof cutaway transition parameters (~0.85s frame-rate independent)
const CUTAWAY_DURATION = 0.85;
const JP_LEAD_END = 0.38;
const JP_LIFT_START = 0.3;

const COLOR_AMBER = new THREE.Color(0xf59e0b);
const COLOR_EMERALD = new THREE.Color(0x34d399);

const FALLBACK_CUTAWAY_ROOFS: readonly CutawayRoofSpec[] = [
  {
    name: 'Pivot_Roof_HQ_Cutaway',
    landmarkId: 'hq',
    threePos: [0.4, 5.12, 0.12],
    blenderPos: [0.4, -0.12, 5.12],
    liftY: 3.6,
    leadSouthZ: 0.0,
  },
  {
    name: 'Pivot_Roof_JP_Cutaway',
    landmarkId: 'jp',
    threePos: [-7.22, 4.03, -2.5],
    blenderPos: [-7.22, 2.5, 4.03],
    liftY: 3.6,
    leadSouthZ: 1.15,
  },
  {
    name: 'Pivot_Roof_Workout_Cutaway',
    landmarkId: 'workout',
    threePos: [6.8, 3.3, 4.3],
    blenderPos: [6.8, -4.3, 3.3],
    liftY: 3.6,
    leadSouthZ: 0.0,
  },
];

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

function wrap01(u: number): number {
  const m = u % 1;
  return m < 0 ? m + 1 : m;
}

function lookupNode(
  world: TrafficCutawayWorldInput,
  name: string,
): THREE.Object3D | null {
  const namedNodes = 'namedNodes' in world ? world.namedNodes : undefined;
  return (
    namedNodes?.get(name) ??
    world.pivots.get(name) ??
    world.root.getObjectByName(name) ??
    null
  );
}

function collectSignalMaterials(
  world: TrafficCutawayWorldInput,
): THREE.MeshStandardMaterial[] {
  const found = new Set<THREE.MeshStandardMaterial>();
  const sigObj = lookupNode(world, 'Emissive_1TP_Signal');
  if (sigObj instanceof THREE.Mesh) {
    const mats = Array.isArray(sigObj.material)
      ? sigObj.material
      : [sigObj.material];
    for (let i = 0; i < mats.length; i += 1) {
      const m = mats[i];
      if (m instanceof THREE.MeshStandardMaterial) found.add(m);
    }
  }
  const byMesh = world.emissiveMaterials.get('Emissive_1TP_Signal');
  if (byMesh) found.add(byMesh);
  const byMat = world.emissiveMaterials.get('Mat_Emissive_Signal');
  if (byMat) found.add(byMat);
  return Array.from(found);
}

function evalViaductSpline(s: number, out: SplineSample): void {
  const tanX = VIADUCT_HALF_SPAN_X;
  const tanZ = 2 * VIADUCT_CURVE_Z * s;
  const invLen = 1 / Math.hypot(tanX, tanZ);
  out.x = VIADUCT_CX + VIADUCT_HALF_SPAN_X * s;
  out.z = VIADUCT_CZ + VIADUCT_CURVE_Z * s * s;
  out.tx = tanX * invLen;
  out.tz = tanZ * invLen;
  // Right lateral normal N = normalize(-0.96 * s, 0, 2.55)
  out.nx = -out.tz;
  out.nz = out.tx;
}

function vehicleS(v: VehicleRuntime): number {
  return v.direction === 1
    ? -S_LIMIT + S_SPAN * v.u
    : S_LIMIT - S_SPAN * v.u;
}

function computeSignalYieldFactor(v: VehicleRuntime, isGreen: boolean): number {
  if (isGreen) return 1;
  const s = vehicleS(v);
  if (v.direction === 1) {
    // Eastbound Bus approaches EAST_STOP_S from the west
    const dist = EAST_STOP_S - s;
    if (dist >= -0.02 && dist <= 0.28) {
      return smoothstep(0.01, 0.28, dist);
    }
    return 1;
  }
  // Westbound Coupe/Taxi approach WEST_STOP_S from the east
  const dist = s - WEST_STOP_S;
  if (dist >= -0.02 && dist <= 0.26) {
    return smoothstep(0.01, 0.26, dist);
  }
  return 1;
}

function stepVehicleMotion(
  v: VehicleRuntime,
  targetSpeed: number,
  safeDt: number,
): void {
  const prevVel = v.vel;
  const accelRate = targetSpeed < v.vel ? 7.5 : 4.2;
  const blend = 1 - Math.exp(-accelRate * safeDt);
  v.vel += (targetSpeed - v.vel) * blend;
  if (v.vel < 1e-4 && targetSpeed < 1e-4) v.vel = 0;

  v.u = wrap01(v.u + v.vel * safeDt);

  const accel = safeDt > 1e-5 ? (v.vel - prevVel) / safeDt : 0;
  const targetPitch = Math.max(-0.022, Math.min(0.024, accel * 0.085));
  v.pitch += (targetPitch - v.pitch) * (1 - Math.exp(-9.0 * safeDt));
}

function applyVehicleTransform(
  v: VehicleRuntime,
  spline: SplineSample,
  elapsed: number,
): void {
  if (!v.obj) return;
  const s = vehicleS(v);
  evalViaductSpline(s, spline);

  const wx = spline.x + spline.nx * v.laneOffset;
  const wz = spline.z + spline.nz * v.laneOffset;
  const edgeScale = Math.max(
    0.001,
    smoothstep(S_LIMIT, PORTAL_FADE_START, Math.abs(s)),
  );
  const idleHum =
    v.vel < 0.004
      ? 0.0012 * Math.sin(elapsed * 18.0 + v.laneOffset * 10.0)
      : 0;
  const wy = VIADUCT_DECK_Y + VIADUCT_AXLE_OFFSET_Y * edgeScale + idleHum;

  const dirX = spline.tx * v.direction;
  const dirZ = spline.tz * v.direction;
  const yaw = Math.atan2(-dirZ, dirX);

  v.obj.position.set(wx, wy, wz);
  v.obj.rotation.set(0, yaw, v.pitch);
  v.obj.scale.set(
    v.baseScaleX * edgeScale,
    v.baseScaleY * edgeScale,
    v.baseScaleZ * edgeScale,
  );
}

function createVehicleRuntime(
  world: TrafficCutawayWorldInput,
  name: string,
  initialU: number,
  laneOffset: number,
  baseSpeed: number,
  direction: 1 | -1,
): VehicleRuntime {
  const obj = lookupNode(world, name);
  return {
    obj,
    u: wrap01(initialU),
    vel: baseSpeed,
    pitch: 0,
    baseScaleX: obj ? obj.scale.x : 1,
    baseScaleY: obj ? obj.scale.y : 1,
    baseScaleZ: obj ? obj.scale.z : 1,
    laneOffset,
    baseSpeed,
    direction,
  };
}

function captureRopeway(
  world: TrafficCutawayWorldInput,
  name: string,
  fallbackPos: readonly [number, number, number],
): RopewayHandle {
  const obj = lookupNode(world, name);
  return {
    obj,
    px: obj ? obj.position.x : fallbackPos[0],
    py: obj ? obj.position.y : fallbackPos[1],
    pz: obj ? obj.position.z : fallbackPos[2],
    rx: obj ? obj.rotation.x : 0,
    ry: obj ? obj.rotation.y : 0,
    rz: obj ? obj.rotation.z : 0,
  };
}

function captureCutawayRoofs(
  world: TrafficCutawayWorldInput,
  contract: WorldContract,
): CutawayRoofHandle[] {
  const specs =
    contract.cutawayRoofs && contract.cutawayRoofs.length > 0
      ? contract.cutawayRoofs
      : FALLBACK_CUTAWAY_ROOFS;
  const handles: CutawayRoofHandle[] = [];
  for (let i = 0; i < specs.length; i += 1) {
    const spec = specs[i];
    const obj = lookupNode(world, spec.name);
    handles.push({
      obj,
      px: obj ? obj.position.x : spec.threePos[0],
      py: obj ? obj.position.y : spec.threePos[1],
      pz: obj ? obj.position.z : spec.threePos[2],
      liftY: Number.isFinite(spec.liftY) ? spec.liftY : 3.6,
      leadSouthZ: Number.isFinite(spec.leadSouthZ) ? spec.leadSouthZ : 0,
    });
  }
  return handles;
}

export function createTrafficAndCutaway(
  world: TrafficCutawayWorldInput,
  contract: WorldContract,
): TrafficAndCutawayController {
  // Dual-lane HK left-hand traffic:
  // North lane (-0.34m along N): Coupe & Taxi westbound (-s), phase-separated by 0.50
  const car = createVehicleRuntime(
    world,
    'Pivot_1TP_Car',
    0.25,
    LANE_NORTH_OFFSET,
    NORTH_BASE_SPEED,
    -1,
  );
  const taxi = createVehicleRuntime(
    world,
    'Pivot_1TP_Taxi',
    0.75,
    LANE_NORTH_OFFSET,
    NORTH_BASE_SPEED,
    -1,
  );
  // South lane (+0.36m along N): HK Double-Decker Bus eastbound (+s)
  const bus = createVehicleRuntime(
    world,
    'Pivot_1TP_Bus',
    0.68,
    LANE_SOUTH_OFFSET,
    SOUTH_BASE_SPEED,
    1,
  );

  // Twin counter-gliding Zao ropeway gondolas
  const ropewayA = captureRopeway(world, 'Pivot_JP_RopewayCar', [-7.6, 4.85, -3.55]);
  const ropewayB = captureRopeway(world, 'Pivot_JP_RopewayCar_B', [-7.6, 4.85, -4.05]);

  // 3 detachable architectural cutaway roofs
  const roofs = captureCutawayRoofs(world, contract);
  const signalMaterials = collectSignalMaterials(world);

  // Pre-allocated scratch structs (zero per-frame heap allocations)
  const splineScratch: SplineSample = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 };
  const signalColorScratch = new THREE.Color();
  const baseSignalIntensity: number[] = signalMaterials.map(
    (m) => m.emissiveIntensity,
  );

  let cutawayOpen = false;
  let cutawayProgress = 0;
  let lastAppliedCutawayP = -1;
  let greenPulseTimer = 0;
  let pulseIntensityActive = false;
  let signalGreenBlend = 1;
  let lastAppliedSignalBlend = -1;

  function setCutaway(open: boolean): void {
    cutawayOpen = Boolean(open);
  }

  function isCutawayOpen(): boolean {
    return cutawayOpen;
  }

  function getCutawayProgress(): number {
    return cutawayProgress;
  }

  function pulseTrafficGreen(): void {
    greenPulseTimer = GREEN_PULSE_DURATION;
  }

  function update(dt: number, elapsed: number, signalGreen?: boolean): void {
    const safeDt = dt > 0 ? Math.min(dt, 0.05) : 0;

    // 1. Resolve signal green state (pulse override -> explicit arg -> calm ambient cycle)
    if (greenPulseTimer > 0 && safeDt > 0) {
      greenPulseTimer = Math.max(0, greenPulseTimer - safeDt);
    }
    const pulseActive = greenPulseTimer > 0;
    const ambientGreen =
      ((elapsed % AMBIENT_SIGNAL_PERIOD) + AMBIENT_SIGNAL_PERIOD) %
        AMBIENT_SIGNAL_PERIOD <
      AMBIENT_SIGNAL_GREEN_END;
    const isGreen = pulseActive
      ? true
      : signalGreen !== undefined
        ? signalGreen
        : ambientGreen;

    const greenTarget = isGreen ? 1 : 0;
    if (safeDt > 0) {
      signalGreenBlend +=
        (greenTarget - signalGreenBlend) * (1 - Math.exp(-8.5 * safeDt));
    } else {
      signalGreenBlend = greenTarget;
    }

    if (
      signalMaterials.length > 0 &&
      (Math.abs(signalGreenBlend - lastAppliedSignalBlend) > 0.002 ||
        pulseActive ||
        pulseIntensityActive)
    ) {
      if (pulseActive && !pulseIntensityActive) {
        for (let i = 0; i < signalMaterials.length; i += 1) {
          baseSignalIntensity[i] = signalMaterials[i].emissiveIntensity;
        }
        pulseIntensityActive = true;
      }
      lastAppliedSignalBlend = signalGreenBlend;
      signalColorScratch.copy(COLOR_AMBER).lerp(COLOR_EMERALD, signalGreenBlend);
      const pulseEnvelope = pulseActive ? clamp01(greenPulseTimer / 0.8) : 0;
      const pulseBoost = pulseActive
        ? (0.55 + 0.35 * Math.sin(elapsed * 8.0)) * pulseEnvelope
        : 0;
      for (let i = 0; i < signalMaterials.length; i += 1) {
        const mat = signalMaterials[i];
        mat.emissive.copy(signalColorScratch);
        mat.color.copy(signalColorScratch);
        if (pulseActive) {
          mat.emissiveIntensity = baseSignalIntensity[i] + pulseBoost;
        } else if (pulseIntensityActive) {
          mat.emissiveIntensity = baseSignalIntensity[i];
        }
      }
      if (!pulseActive && pulseIntensityActive) {
        pulseIntensityActive = false;
      }
    }

    // 2. Dual-lane HK left-hand traffic step (zero collision guaranteed)
    const speedBoost = pulseActive ? 1.65 : 1.0;
    if (safeDt > 0) {
      const gapCarAhead = wrap01(taxi.u - car.u);
      const gapTaxiAhead = wrap01(car.u - taxi.u);

      const carHeadway = smoothstep(0.41, 0.48, gapCarAhead);
      const taxiHeadway = smoothstep(0.41, 0.48, gapTaxiAhead);
      const carSpacingBias = isGreen
        ? 1 + Math.max(-0.08, Math.min(0.08, (gapCarAhead - 0.5) * 0.45))
        : 1;
      const taxiSpacingBias = isGreen
        ? 1 + Math.max(-0.08, Math.min(0.08, (gapTaxiAhead - 0.5) * 0.45))
        : 1;

      const carTargetVel =
        car.baseSpeed *
        speedBoost *
        carSpacingBias *
        Math.min(carHeadway, computeSignalYieldFactor(car, isGreen));
      const taxiTargetVel =
        taxi.baseSpeed *
        speedBoost *
        taxiSpacingBias *
        Math.min(taxiHeadway, computeSignalYieldFactor(taxi, isGreen));
      const busTargetVel =
        bus.baseSpeed *
        speedBoost *
        computeSignalYieldFactor(bus, isGreen);

      stepVehicleMotion(car, carTargetVel, safeDt);
      stepVehicleMotion(taxi, taxiTargetVel, safeDt);
      stepVehicleMotion(bus, busTargetVel, safeDt);

      // Hard safety floor ensuring Coupe & Taxi never breach NORTH_MIN_HEADWAY_U
      if (wrap01(taxi.u - car.u) < NORTH_MIN_HEADWAY_U) {
        car.u = wrap01(taxi.u - NORTH_MIN_HEADWAY_U);
      } else if (wrap01(car.u - taxi.u) < NORTH_MIN_HEADWAY_U) {
        taxi.u = wrap01(car.u - NORTH_MIN_HEADWAY_U);
      }
    }

    applyVehicleTransform(car, splineScratch, elapsed);
    applyVehicleTransform(taxi, splineScratch, elapsed);
    applyVehicleTransform(bus, splineScratch, elapsed);

    // 3. Twin counter-gliding Zao ropeway gondolas (±1.55m X + delicate pendulum sway)
    const ropeSin = Math.sin(elapsed * ROPEWAY_OMEGA);
    const offsetA = ROPEWAY_AMPLITUDE * ropeSin;
    const offsetB = -offsetA;
    const axA = -ROPEWAY_AMPLITUDE * ROPEWAY_OMEGA * ROPEWAY_OMEGA * ropeSin;
    const axB = -axA;
    const swayA = Math.max(
      -0.14,
      Math.min(
        0.14,
        0.032 * Math.sin(elapsed * 1.15) +
          0.013 * Math.sin(elapsed * 2.17 + 0.7) -
          axA * 0.22,
      ),
    );
    const swayB = Math.max(
      -0.14,
      Math.min(
        0.14,
        0.03 * Math.sin(elapsed * 1.11 + 1.4) +
          0.012 * Math.sin(elapsed * 2.09 + 2.1) -
          axB * 0.22,
      ),
    );

    if (ropewayA.obj) {
      ropewayA.obj.position.set(ropewayA.px + offsetA, ropewayA.py, ropewayA.pz);
      ropewayA.obj.rotation.set(ropewayA.rx, ropewayA.ry, ropewayA.rz + swayA);
    }
    if (ropewayB.obj) {
      ropewayB.obj.position.set(ropewayB.px + offsetB, ropewayB.py, ropewayB.pz);
      ropewayB.obj.rotation.set(ropewayB.rx, ropewayB.ry, ropewayB.rz + swayB);
    }

    // 4. Smooth 3-roof architectural cutaway lift (~0.85s cubic-eased, JP 2-stage collision-free)
    const targetP = cutawayOpen ? 1 : 0;
    if (safeDt > 0 && cutawayProgress !== targetP) {
      const step = safeDt / CUTAWAY_DURATION;
      if (cutawayProgress < targetP) {
        cutawayProgress = Math.min(targetP, cutawayProgress + step);
      } else {
        cutawayProgress = Math.max(targetP, cutawayProgress - step);
      }
    }

    if (cutawayProgress !== lastAppliedCutawayP) {
      lastAppliedCutawayP = cutawayProgress;
      for (let i = 0; i < roofs.length; i += 1) {
        const roof = roofs[i];
        if (!roof.obj) continue;
        if (roof.leadSouthZ > 0) {
          // Stage 1 (p in [0..0.38]): slide South +1.15m (+Z) to clear Zao ropeway
          // Stage 2 (p in [0.30..1.0]): lift +3.60m (+Y); reverses cleanly on close
          const zFrac = easeInOutCubic(clamp01(cutawayProgress / JP_LEAD_END));
          const yFrac = easeInOutCubic(
            clamp01((cutawayProgress - JP_LIFT_START) / (1 - JP_LIFT_START)),
          );
          roof.obj.position.set(
            roof.px,
            roof.py + roof.liftY * yFrac,
            roof.pz + roof.leadSouthZ * zFrac,
          );
        } else {
          const yFrac = easeInOutCubic(cutawayProgress);
          roof.obj.position.set(
            roof.px,
            roof.py + roof.liftY * yFrac,
            roof.pz,
          );
        }
      }
    }
  }

  return {
    setCutaway,
    isCutawayOpen,
    getCutawayProgress,
    pulseTrafficGreen,
    update,
  };
}
