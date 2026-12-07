/**
 * Architectural Spatial Contract & Node Spec — Single Source of Truth.
 *
 * Strictly mirrors `home-src/blender/cabin_layout.json` 1:1 for the
 * 2-Level Split-Level Modern Nordic Dark-Timber & Glass Cabin diorama (`/home/`).
 *
 * Coordinate convention: glTF / Three.js right-handed +Y Up, +X Right, +Z Front (meters).
 * Blender `bpy` scripts map Three.js `(x, y, z) -> (x, -z, y)` and export with `export_yup=True`.
 */

export type Vec2Tuple = readonly [number, number];
export type Vec3Tuple = readonly [number, number, number];
export type RangeTuple = readonly [number, number];

export interface Box3Spec {
  readonly min: Vec3Tuple;
  readonly max: Vec3Tuple;
}

export interface BoundsXZSpec {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export type AreaId = 'living' | 'study' | 'wellness' | 'loft' | 'deck';

export type LegacyPropNodeName =
  | 'Prop_Front_Door'
  | 'Prop_Patio_Door'
  | 'Prop_Fireplace'
  | 'Prop_Main_Dimmer'
  | 'Prop_Vinyl_Player'
  | 'Prop_Study_PC'
  | 'Prop_Desk_Lamp'
  | 'Prop_Loft_Blinds'
  | 'Prop_Bedside_Lamp'
  | 'Prop_Pill_Box'
  | 'Prop_Dumbbells'
  | 'Prop_Garden_Lights'
  | 'Prop_Weather_Station';

export type V2PropNodeName =
  | 'Prop_Atrium_Pendant'
  | 'Prop_Espresso_Bar'
  | 'Prop_Wall_Clock'
  | 'Prop_Terrace_Tub'
  | 'Prop_Wellness_Mirror'
  | 'Prop_String_Lights';

export type PropNodeName = LegacyPropNodeName | V2PropNodeName;

export type StructuralGroupName =
  | 'Cabin_Static'
  | 'Roof_Detachable'
  | 'Lights_Emissive'
  | 'Window_Glass'
  | 'Foliage_Crowns'
  | 'Tree_Trunks'
  | 'Snow_Overlay'
  | 'Col_Walkable';

export type PropActionType =
  | 'toggle_door'
  | 'toggle_slide'
  | 'toggle_fireplace'
  | 'cycle_dimmer'
  | 'toggle_audio'
  | 'open_portal'
  | 'toggle_light'
  | 'toggle_blinds'
  | 'toggle_garden_lights'
  | 'inspect_weather'
  | 'toggle_pendant'
  | 'brew_espresso'
  | 'inspect_clock'
  | 'toggle_soaking_tub'
  | 'cycle_mirror_halo'
  | 'toggle_string_lights';

export type PropAnimationKind =
  | 'rotate'
  | 'translate'
  | 'rotate_slats'
  | 'emissive_toggle'
  | 'emissive_and_particles'
  | 'emissive_and_sway'
  | 'emissive_cycle'
  | 'clock_hands'
  | 'continuous_spin';

export type AxisName = 'x' | 'y' | 'z';
export type WallKind = 'exterior' | 'interior';
export type WallOpeningType = 'window' | 'door' | 'sliding_door' | 'portal';
export type TreeSpecies = 'pine' | 'birch' | 'maple';
export type FloorLevel = 0 | 1;

export interface CoordinateSystemSpec {
  readonly canonical: 'three_gltf_yup';
  readonly units: 'meters';
  readonly handedness: 'right';
  readonly upAxis: '+Y';
  readonly rightAxis: '+X';
  readonly frontAxis: '+Z';
  readonly originDescription: string;
  readonly blenderMapping: {
    readonly upAxis: '+Z';
    readonly rightAxis: '+X';
    readonly frontAxis: '-Y';
    readonly positionThreeToBlender: string;
    readonly positionBlenderToThree: string;
    readonly dimensionsThreeToBlender: string;
    readonly boundsThreeToBlender: {
      readonly x: string;
      readonly y: string;
      readonly z: string;
    };
    readonly rotationAxisMap: {
      readonly threeX: string;
      readonly threeY: string;
      readonly threeZ: string;
    };
    readonly gltfExportFlag: 'export_yup=True';
  };
}

export interface WallHeightZone {
  readonly minX?: number;
  readonly maxX?: number;
  readonly minZ?: number;
  readonly maxZ?: number;
  readonly minY: number;
  readonly maxY: number;
}

export interface WallOpeningSpec {
  readonly id: string;
  readonly type: WallOpeningType;
  readonly propId?: PropNodeName;
  readonly min: Vec3Tuple;
  readonly max: Vec3Tuple;
  readonly clearWidth: number;
  readonly clearHeight: number;
  readonly frameWidth?: number;
}

export interface WallSpec {
  readonly id: string;
  readonly kind: WallKind;
  readonly axis: 'x' | 'z';
  readonly box: Box3Spec;
  readonly note?: string;
  readonly heightZones?: readonly WallHeightZone[];
  readonly openings: readonly WallOpeningSpec[];
}

export interface SolidSlabSegment {
  readonly id: string;
  readonly min: Vec3Tuple;
  readonly max: Vec3Tuple;
}

export interface StoneStepSpec {
  readonly id: string;
  readonly box: Box3Spec;
  readonly topY: number;
  readonly ledStripY: number | null;
}

export interface RoofPlateSpec {
  readonly id: string;
  readonly footprintXZ: BoundsXZSpec;
  readonly usesSlopePlane: boolean;
  readonly chimneyCollarCutoutXZ?: BoundsXZSpec;
  readonly flatYMin?: number;
  readonly flatYMax?: number;
}

export interface BalustradeSegmentSpec {
  readonly id: string;
  readonly start: Vec3Tuple;
  readonly end: Vec3Tuple;
}

export interface StairRampColliderSpec {
  readonly startBottom: Vec3Tuple;
  readonly endTop: Vec3Tuple;
  readonly width: number;
}

export interface StairTreadSpec {
  readonly index: number;
  readonly leg: 1 | 2;
  readonly min: Vec3Tuple;
  readonly max: Vec3Tuple;
}

export interface FurnitureFootprintSpec {
  readonly id: string;
  readonly areaId: AreaId;
  readonly walkable: boolean;
  readonly min: Vec3Tuple;
  readonly max: Vec3Tuple;
}

export interface SoffitDownlightSpec {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly group: StructuralGroupName;
  readonly colorHex: string;
  readonly intensity: number;
}

export interface GardenBollardSpec {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly height: number;
  readonly radius: number;
  readonly lampY: number;
}

export interface TreeSpec {
  readonly id: string;
  readonly species: TreeSpecies;
  readonly position: Vec3Tuple;
  readonly height: number;
  readonly trunkRadius: number;
  readonly crownRadius: number;
}

export interface ShrubSpec {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly radius: number;
  readonly height: number;
}

export interface CabinArchitectureSpec {
  readonly wallThickness: number;
  readonly slabThickness: number;
  readonly groundFloorY: number;
  readonly groundCeilingY: number;
  readonly loftFloorY: number;
  readonly roofMinY: number;
  readonly roofMaxY: number;
  readonly plinth: {
    readonly box: Box3Spec;
    readonly width: number;
    readonly depth: number;
    readonly thickness: number;
    readonly bevelWidth: number;
    readonly bevelSegments: number;
    readonly shadowReveal: {
      readonly yMin: number;
      readonly yMax: number;
      readonly inset: number;
    };
    readonly baseFoot: {
      readonly yMin: number;
      readonly yMax: number;
      readonly inset: number;
    };
    readonly yardGravelBox: Box3Spec;
  };
  readonly foundation: {
    readonly box: Box3Spec;
    readonly baseRevealInset: number;
    readonly baseRevealHeight: number;
  };
  readonly floors: {
    readonly groundCabin: {
      readonly box: Box3Spec;
      readonly topY: number;
    };
    readonly loftMezzanine: {
      readonly footprint: Box3Spec;
      readonly stairwellCutout: Box3Spec;
      readonly solidSegments: readonly SolidSlabSegment[];
      readonly topY: number;
    };
    readonly upperRoofTerrace: {
      readonly box: Box3Spec;
      readonly walkableBox: Box3Spec;
      readonly railingHeight: number;
      readonly planterBox: Box3Spec;
      readonly topY: number;
    };
    readonly deckFront: {
      readonly box: Box3Spec;
      readonly cantileverSupportInset: number;
      readonly topY: number;
    };
    readonly deckEast: {
      readonly box: Box3Spec;
      readonly topY: number;
    };
    readonly frontStoneSteps: readonly StoneStepSpec[];
  };
  readonly roof: {
    readonly detachableGroup: StructuralGroupName;
    readonly cutawayLiftY: number;
    readonly slopePlane: {
      readonly referenceZ: number;
      readonly soffitBaseY: number;
      readonly slopePerMeterZ: number;
      readonly thickness: number;
      readonly pitchDegrees: number;
      readonly frontEaveZ: number;
      readonly frontSoffitY: number;
      readonly frontTopY: number;
      readonly snowLipHeight: number;
    };
    readonly overhangs: {
      readonly front: number;
      readonly rear: number;
      readonly left: number;
      readonly right: number;
    };
    readonly plates: readonly RoofPlateSpec[];
  };
  readonly chimney: {
    readonly hearthBaseBox: Box3Spec;
    readonly fireboxBox: Box3Spec;
    readonly flueBox: Box3Spec;
    readonly smokeOrigin: Vec3Tuple;
    readonly collarClearance: number;
  };
  readonly walls: readonly WallSpec[];
  readonly glassMullions: {
    readonly frameWidth: number;
    readonly frameDepth: number;
    readonly glassThickness: number;
    readonly verticalSpacingMax: number;
    readonly transomYGround: number;
    readonly mezzanineBalustrade: {
      readonly height: number;
      readonly yMin: number;
      readonly yMax: number;
      readonly glassThickness: number;
      readonly segments: readonly BalustradeSegmentSpec[];
    };
  };
  readonly stairs: {
    readonly id: string;
    readonly style: string;
    readonly width: number;
    readonly totalRise: number;
    readonly riserCount: number;
    readonly riserHeight: number;
    readonly treadThickness: number;
    readonly leg1: {
      readonly direction: '+X';
      readonly treadCount: number;
      readonly going: number;
      readonly slopeDegrees: number;
      readonly zMin: number;
      readonly zMax: number;
      readonly xStart: number;
      readonly xEnd: number;
      readonly yStart: number;
      readonly yEnd: number;
      readonly rampCollider: StairRampColliderSpec;
    };
    readonly midLanding: {
      readonly box: Box3Spec;
      readonly topY: number;
    };
    readonly leg2: {
      readonly direction: '-Z';
      readonly treadCount: number;
      readonly going: number;
      readonly slopeDegrees: number;
      readonly xMin: number;
      readonly xMax: number;
      readonly zStart: number;
      readonly zEnd: number;
      readonly yStart: number;
      readonly yEnd: number;
      readonly rampCollider: StairRampColliderSpec;
    };
    readonly treads: readonly StairTreadSpec[];
    readonly minClearHeadroom: number;
  };
  readonly furnitureFootprints: readonly FurnitureFootprintSpec[];
  readonly soffitDownlights: readonly SoffitDownlightSpec[];
  readonly gardenBollards: readonly GardenBollardSpec[];
  readonly trees: readonly TreeSpec[];
  readonly shrubs: readonly ShrubSpec[];
}

export interface CabinAreaSpec {
  readonly id: AreaId;
  readonly labelEn: string;
  readonly labelZh: string;
  readonly floorLevel: FloorLevel;
  readonly box3: Box3Spec;
  readonly hotspotAnchor: Vec3Tuple;
  readonly cutawayAnchor: Vec3Tuple;
  readonly cameraPos: Vec3Tuple;
  readonly cameraTarget: Vec3Tuple;
  readonly optimalTempC: RangeTuple;
  readonly optimalHumidityPct: RangeTuple;
  readonly defaultTempC: number;
  readonly defaultHumidityPct: number;
}

export interface PortalLinkSpec {
  readonly id: 'chillpark' | 'onetake' | 'pillsreminder' | 'workout';
  readonly labelEn: string;
  readonly labelZh: string;
  readonly url: '/' | '/1takepass/' | '/pillsreminder/' | '/workout/';
}

export interface PropAnimationSpec {
  readonly kind: PropAnimationKind;
  readonly pivot: Vec3Tuple;
  readonly axis: AxisName;
  readonly range: RangeTuple;
  readonly durationMs: number;
}

export interface PropInspectPoseSpec {
  readonly inspectCameraPos: Vec3Tuple;
  readonly inspectCameraTarget: Vec3Tuple;
  readonly fov?: number;
}

export interface CabinPropSpec {
  readonly nodeName: PropNodeName;
  readonly areaId: AreaId;
  readonly position: Vec3Tuple;
  readonly interactionRadius: number;
  readonly actionType: PropActionType;
  readonly labelEn: string;
  readonly labelZh: string;
  readonly promptEn: string;
  readonly promptZh: string;
  readonly animation: PropAnimationSpec;
  readonly portals: readonly PortalLinkSpec[];
  readonly inspectPose?: PropInspectPoseSpec;
}

export interface StructuralGroupSpec {
  readonly nodeName: StructuralGroupName;
  readonly purpose: string;
  readonly castShadow: boolean;
  readonly receiveShadow: boolean;
  readonly visibleInRuntime: boolean;
}

export interface LightmapChannelSpec {
  readonly name: 'AO' | 'SkyBounce' | 'InteriorSpill';
  readonly description: string;
}

export interface LightmapSpec {
  readonly uvLayerName: 'UV2';
  readonly gltfTexCoord: 'TEXCOORD_1';
  readonly threeAttribute: 'uv1';
  readonly resolution: readonly [number, number];
  readonly colorSpace: 'linear';
  readonly channels: {
    readonly R: LightmapChannelSpec;
    readonly G: LightmapChannelSpec;
    readonly B: LightmapChannelSpec;
  };
}

export interface AreaCameraPreset {
  readonly position: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly fov: number;
}

export interface CameraPresetsSpec {
  readonly isometric: {
    readonly position: Vec3Tuple;
    readonly target: Vec3Tuple;
    readonly fov: number;
    readonly minDistance: number;
    readonly maxDistance: number;
    readonly minPolarAngle: number;
    readonly maxPolarAngle: number;
  };
  readonly cutaway: {
    readonly position: Vec3Tuple;
    readonly target: Vec3Tuple;
    readonly fov: number;
    readonly roofLiftY: number;
  };
  readonly interiorSpawn: {
    readonly approachPosition: Vec3Tuple;
    readonly approachTarget: Vec3Tuple;
    readonly spawnPosition: Vec3Tuple;
    readonly spawnTarget: Vec3Tuple;
    readonly spawnFloorY: number;
    readonly fov: number;
  };
  readonly areas: Readonly<Record<AreaId, AreaCameraPreset>>;
}

export interface WalkConstraintsSpec {
  readonly eyeHeight: number;
  readonly playerRadius: number;
  readonly playerHeight: number;
  readonly stepHeight: number;
  readonly walkSpeed: number;
  readonly sprintSpeed: number;
  readonly gravity: number;
  readonly minDoorwayWidth: number;
  readonly minDoorwayHeight: number;
  readonly maxStairSlopeDeg: number;
  readonly minHeadroom: number;
  readonly plinthWalkBoundsXZ: BoundsXZSpec;
}

export interface MinimapDoorwaySegment {
  readonly id: string;
  readonly floorLevel: FloorLevel;
  readonly start: Vec2Tuple;
  readonly end: Vec2Tuple;
}

export interface MinimapSpec {
  readonly worldBoundsXZ: BoundsXZSpec & {
    readonly width: number;
    readonly depth: number;
  };
  readonly floorSwitchY: number;
  readonly plinthPolygon: readonly Vec2Tuple[];
  readonly roomPolygons: {
    readonly living: {
      readonly floorLevel: 0;
      readonly polygon: readonly Vec2Tuple[];
    };
    readonly study: {
      readonly floorLevel: 0;
      readonly polygon: readonly Vec2Tuple[];
    };
    readonly wellness: {
      readonly floorLevel: 0;
      readonly polygon: readonly Vec2Tuple[];
    };
    readonly loft: {
      readonly floorLevel: 1;
      readonly polygon: readonly Vec2Tuple[];
      readonly terracePolygon: readonly Vec2Tuple[];
    };
    readonly deck: {
      readonly floorLevel: 0;
      readonly polygon: readonly Vec2Tuple[];
      readonly stepsPolygon: readonly Vec2Tuple[];
    };
  };
  readonly stairPolygon: readonly Vec2Tuple[];
  readonly doorwaySegments: readonly MinimapDoorwaySegment[];
}

export interface CabinLayoutContract {
  readonly schemaVersion: string;
  readonly project: string;
  readonly routeBase: '/home/';
  readonly coordinateSystem: CoordinateSystemSpec;
  readonly architecture: CabinArchitectureSpec;
  readonly areas: readonly CabinAreaSpec[];
  readonly props: readonly CabinPropSpec[];
  readonly structuralGroups: Readonly<Record<StructuralGroupName, StructuralGroupSpec>>;
  readonly lightmapSpec: LightmapSpec;
  readonly cameraPresets: CameraPresetsSpec;
  readonly walkConstraints: WalkConstraintsSpec;
  readonly minimap: MinimapSpec;
}

export const COORDINATE_SYSTEM: CoordinateSystemSpec = {
  canonical: 'three_gltf_yup',
  units: 'meters',
  handedness: 'right',
  upAxis: '+Y',
  rightAxis: '+X',
  frontAxis: '+Z',
  originDescription:
    'Center of diorama plinth top surface (Y = 0.0 is yard gravel ground plane; +Z faces the front viewer).',
  blenderMapping: {
    upAxis: '+Z',
    rightAxis: '+X',
    frontAxis: '-Y',
    positionThreeToBlender: '[x, -z, y]',
    positionBlenderToThree: '[x, z, -y]',
    dimensionsThreeToBlender: '[sizeX, sizeZ, sizeY]',
    boundsThreeToBlender: {
      x: '[minX, maxX]',
      y: '[-maxZ, -minZ]',
      z: '[minY, maxY]',
    },
    rotationAxisMap: {
      threeX: '+blenderX',
      threeY: '+blenderZ',
      threeZ: '-blenderY',
    },
    gltfExportFlag: 'export_yup=True',
  },
};

export const CABIN_ARCHITECTURE: CabinArchitectureSpec = {
  wallThickness: 0.24,
  slabThickness: 0.24,
  groundFloorY: 0.28,
  groundCeilingY: 3.04,
  loftFloorY: 3.28,
  roofMinY: 5.75,
  roofMaxY: 6.65,
  plinth: {
    box: {
      min: [-8.0, -0.95, -7.5],
      max: [8.0, 0.0, 7.5],
    },
    width: 16.0,
    depth: 15.0,
    thickness: 0.95,
    bevelWidth: 0.12,
    bevelSegments: 3,
    shadowReveal: {
      yMin: -0.2,
      yMax: -0.16,
      inset: 0.04,
    },
    baseFoot: {
      yMin: -0.95,
      yMax: -0.78,
      inset: 0.15,
    },
    yardGravelBox: {
      min: [-7.85, -0.02, -7.35],
      max: [7.85, 0.0, 7.35],
    },
  },
  foundation: {
    box: {
      min: [-4.4, 0.0, -3.2],
      max: [4.4, 0.28, 2.2],
    },
    baseRevealInset: 0.06,
    baseRevealHeight: 0.08,
  },
  floors: {
    groundCabin: {
      box: {
        min: [-4.4, 0.2, -3.2],
        max: [4.4, 0.28, 2.2],
      },
      topY: 0.28,
    },
    loftMezzanine: {
      footprint: {
        min: [-1.4, 3.04, -3.2],
        max: [4.4, 3.28, 0.4],
      },
      stairwellCutout: {
        min: [-0.72, 3.04, -1.66],
        max: [0.48, 3.28, 0.4],
      },
      solidSegments: [
        {
          id: 'loft_slab_north_bridge',
          min: [-1.4, 3.04, -3.2],
          max: [0.48, 3.28, -1.66],
        },
        {
          id: 'loft_slab_west_ledge',
          min: [-1.4, 3.04, -1.66],
          max: [-0.72, 3.28, 0.4],
        },
        {
          id: 'loft_slab_east_bedroom',
          min: [0.48, 3.04, -3.2],
          max: [4.4, 3.28, 0.4],
        },
      ],
      topY: 3.28,
    },
    upperRoofTerrace: {
      box: {
        min: [-4.4, 3.04, -3.2],
        max: [-1.4, 3.28, -0.2],
      },
      walkableBox: {
        min: [-4.22, 3.28, -3.02],
        max: [-1.4, 5.5, -0.38],
      },
      railingHeight: 1.05,
      planterBox: {
        min: [-4.24, 3.28, -1.1],
        max: [-3.55, 3.82, -0.38],
      },
      topY: 3.28,
    },
    deckFront: {
      box: {
        min: [-4.8, 0.06, 2.2],
        max: [5.6, 0.24, 4.8],
      },
      cantileverSupportInset: 0.45,
      topY: 0.24,
    },
    deckEast: {
      box: {
        min: [4.4, 0.06, -2.4],
        max: [5.6, 0.24, 2.2],
      },
      topY: 0.24,
    },
    frontStoneSteps: [
      {
        id: 'step_upper',
        box: {
          min: [-3.2, 0.08, 4.8],
          max: [3.6, 0.16, 5.5],
        },
        topY: 0.16,
        ledStripY: 0.14,
      },
      {
        id: 'step_lower',
        box: {
          min: [-3.0, 0.0, 5.5],
          max: [3.8, 0.08, 6.2],
        },
        topY: 0.08,
        ledStripY: 0.06,
      },
      {
        id: 'step_apron',
        box: {
          min: [-2.6, 0.0, 6.2],
          max: [3.6, 0.015, 7.15],
        },
        topY: 0.015,
        ledStripY: null,
      },
    ],
  },
  roof: {
    detachableGroup: 'Roof_Detachable',
    cutawayLiftY: 4.8,
    slopePlane: {
      referenceZ: -3.85,
      soffitBaseY: 5.75,
      slopePerMeterZ: 0.085294,
      thickness: 0.32,
      pitchDegrees: 4.88,
      frontEaveZ: 2.95,
      frontSoffitY: 6.33,
      frontTopY: 6.65,
      snowLipHeight: 0.08,
    },
    overhangs: {
      front: 0.75,
      rear: 0.65,
      left: 0.65,
      right: 0.65,
    },
    plates: [
      {
        id: 'Roof_Main_LoftWing',
        footprintXZ: {
          minX: -2.05,
          maxX: 5.05,
          minZ: -3.85,
          maxZ: 1.05,
        },
        usesSlopePlane: true,
      },
      {
        id: 'Roof_Main_LivingWing',
        footprintXZ: {
          minX: -5.05,
          maxX: 1.25,
          minZ: -0.85,
          maxZ: 2.95,
        },
        usesSlopePlane: true,
        chimneyCollarCutoutXZ: {
          minX: -4.3,
          maxX: -3.54,
          minZ: 0.03,
          maxZ: 1.07,
        },
      },
      {
        id: 'Roof_Wellness_Canopy',
        footprintXZ: {
          minX: 0.6,
          maxX: 5.05,
          minZ: 0.4,
          maxZ: 2.85,
        },
        usesSlopePlane: false,
        flatYMin: 3.04,
        flatYMax: 3.36,
      },
    ],
  },
  chimney: {
    hearthBaseBox: {
      min: [-4.16, 0.28, -0.05],
      max: [-3.48, 0.56, 1.05],
    },
    fireboxBox: {
      min: [-4.16, 0.56, 0.05],
      max: [-3.54, 1.38, 0.95],
    },
    flueBox: {
      min: [-4.26, 1.38, 0.07],
      max: [-3.58, 7.25, 1.03],
    },
    smokeOrigin: [-3.92, 7.3, 0.55],
    collarClearance: 0.04,
  },
  walls: [
    {
      id: 'Wall_North_Exterior',
      kind: 'exterior',
      axis: 'z',
      box: {
        min: [-4.4, 0.28, -3.2],
        max: [4.4, 5.81, -2.96],
      },
      note: 'West segment X:[-4.4,-1.4] rises only to Y=3.28 (Roof Terrace floor) plus 1.05m terrace railing; East segment X:[-1.4,4.4] rises to sloped roof soffit Y=5.81.',
      heightZones: [
        { minX: -4.4, maxX: -1.4, minY: 0.28, maxY: 3.28 },
        { minX: -1.4, maxX: 4.4, minY: 0.28, maxY: 5.81 },
      ],
      openings: [
        {
          id: 'Win_North_Living_High',
          type: 'window',
          min: [-3.6, 1.65, -3.2],
          max: [-2.2, 2.75, -2.96],
          clearWidth: 1.4,
          clearHeight: 1.1,
        },
      ],
    },
    {
      id: 'Wall_West_Exterior',
      kind: 'exterior',
      axis: 'x',
      box: {
        min: [-4.4, 0.28, -3.2],
        max: [-4.16, 6.27, 2.2],
      },
      heightZones: [
        { minZ: -3.2, maxZ: -0.2, minY: 0.28, maxY: 3.28 },
        { minZ: -0.2, maxZ: 2.2, minY: 0.28, maxY: 6.27 },
      ],
      openings: [
        {
          id: 'Win_West_Vinyl_Bay',
          type: 'window',
          min: [-4.4, 0.42, -2.6],
          max: [-4.16, 2.88, -0.45],
          clearWidth: 2.15,
          clearHeight: 2.46,
        },
        {
          id: 'Win_West_Living_Corner',
          type: 'window',
          min: [-4.4, 0.28, 1.12],
          max: [-4.16, 6.18, 2.08],
          clearWidth: 0.96,
          clearHeight: 5.9,
        },
      ],
    },
    {
      id: 'Wall_South_Living_Facade',
      kind: 'exterior',
      axis: 'z',
      box: {
        min: [-4.4, 0.28, 1.96],
        max: [0.6, 6.27, 2.2],
      },
      openings: [
        {
          id: 'Win_South_Living_Left',
          type: 'window',
          min: [-4.16, 0.28, 1.96],
          max: [-3.48, 6.22, 2.2],
          clearWidth: 0.68,
          clearHeight: 5.94,
        },
        {
          id: 'Door_Front_Entry',
          type: 'door',
          propId: 'Prop_Front_Door',
          min: [-3.4, 0.28, 1.96],
          max: [-2.14, 2.7, 2.2],
          clearWidth: 1.26,
          clearHeight: 2.42,
        },
        {
          id: 'Win_South_Living_Transom',
          type: 'window',
          min: [-3.4, 2.78, 1.96],
          max: [0.48, 6.22, 2.2],
          clearWidth: 3.88,
          clearHeight: 3.44,
        },
        {
          id: 'Win_South_Living_StairBay',
          type: 'window',
          min: [-2.04, 0.28, 1.96],
          max: [0.48, 2.7, 2.2],
          clearWidth: 2.52,
          clearHeight: 2.42,
        },
      ],
    },
    {
      id: 'Wall_South_Wellness_Facade',
      kind: 'exterior',
      axis: 'z',
      box: {
        min: [0.6, 0.28, 1.96],
        max: [4.4, 3.04, 2.2],
      },
      openings: [
        {
          id: 'Door_Patio_Sliding',
          type: 'sliding_door',
          propId: 'Prop_Patio_Door',
          min: [1.0, 0.28, 1.96],
          max: [3.7, 2.7, 2.2],
          clearWidth: 1.3,
          clearHeight: 2.42,
          frameWidth: 2.7,
        },
      ],
    },
    {
      id: 'Wall_East_Exterior',
      kind: 'exterior',
      axis: 'x',
      box: {
        min: [4.16, 0.28, -3.2],
        max: [4.4, 6.11, 2.2],
      },
      heightZones: [
        { minZ: -3.2, maxZ: 0.4, minY: 0.28, maxY: 6.11 },
        { minZ: 0.4, maxZ: 2.2, minY: 0.28, maxY: 3.04 },
      ],
      openings: [
        {
          id: 'Win_East_Study_Picture',
          type: 'window',
          min: [4.16, 0.95, -2.5],
          max: [4.4, 2.78, -0.2],
          clearWidth: 2.3,
          clearHeight: 1.83,
        },
        {
          id: 'Win_East_Wellness_Glass',
          type: 'window',
          min: [4.16, 0.28, 0.55],
          max: [4.4, 2.94, 1.96],
          clearWidth: 1.41,
          clearHeight: 2.66,
        },
        {
          id: 'Win_East_Loft_Panoramic',
          type: 'window',
          min: [4.16, 3.28, -2.6],
          max: [4.4, 5.88, 0.16],
          clearWidth: 2.76,
          clearHeight: 2.6,
        },
      ],
    },
    {
      id: 'Wall_Interior_Spine_Ground',
      kind: 'interior',
      axis: 'x',
      box: {
        min: [0.48, 0.28, -3.2],
        max: [0.72, 3.04, 2.2],
      },
      openings: [
        {
          id: 'Portal_Living_Study',
          type: 'portal',
          min: [0.48, 0.28, -2.9],
          max: [0.72, 2.73, -1.6],
          clearWidth: 1.3,
          clearHeight: 2.45,
        },
      ],
    },
    {
      id: 'Wall_Interior_Study_Wellness',
      kind: 'interior',
      axis: 'z',
      box: {
        min: [0.72, 0.28, 0.28],
        max: [4.16, 3.04, 0.52],
      },
      openings: [
        {
          id: 'Portal_Study_Wellness',
          type: 'portal',
          min: [0.95, 0.28, 0.28],
          max: [2.35, 2.73, 0.52],
          clearWidth: 1.4,
          clearHeight: 2.45,
        },
      ],
    },
    {
      id: 'Wall_Loft_South_Panoramic',
      kind: 'exterior',
      axis: 'z',
      box: {
        min: [0.48, 3.28, 0.16],
        max: [4.4, 6.11, 0.4],
      },
      openings: [
        {
          id: 'Win_Loft_South_Panoramic',
          type: 'window',
          propId: 'Prop_Loft_Blinds',
          min: [0.64, 3.34, 0.16],
          max: [4.16, 5.9, 0.4],
          clearWidth: 3.52,
          clearHeight: 2.56,
        },
      ],
    },
    {
      id: 'Wall_Loft_West_Terrace',
      kind: 'exterior',
      axis: 'x',
      box: {
        min: [-1.4, 3.28, -3.2],
        max: [-1.16, 6.08, -0.2],
      },
      openings: [
        {
          id: 'Portal_Loft_RoofTerrace',
          type: 'portal',
          min: [-1.4, 3.28, -2.9],
          max: [-1.16, 5.53, -1.66],
          clearWidth: 1.24,
          clearHeight: 2.25,
        },
        {
          id: 'Win_Loft_West_Terrace_Fixed',
          type: 'window',
          min: [-1.4, 3.45, -1.52],
          max: [-1.16, 5.6, -0.34],
          clearWidth: 1.18,
          clearHeight: 2.15,
        },
      ],
    },
    {
      id: 'Wall_Atrium_North_Clerestory',
      kind: 'exterior',
      axis: 'z',
      box: {
        min: [-4.4, 3.28, -0.2],
        max: [-1.4, 6.06, 0.04],
      },
      openings: [
        {
          id: 'Win_Atrium_Terrace_Clerestory',
          type: 'window',
          min: [-4.16, 3.36, -0.2],
          max: [-1.52, 5.9, 0.04],
          clearWidth: 2.64,
          clearHeight: 2.54,
        },
      ],
    },
  ],
  glassMullions: {
    frameWidth: 0.055,
    frameDepth: 0.09,
    glassThickness: 0.024,
    verticalSpacingMax: 1.35,
    transomYGround: 2.74,
    mezzanineBalustrade: {
      height: 1.05,
      yMin: 3.28,
      yMax: 4.33,
      glassThickness: 0.02,
      segments: [
        { id: 'Balustrade_Overlook_South', start: [-1.4, 3.28, 0.36], end: [-0.72, 3.28, 0.36] },
        { id: 'Balustrade_Stairwell_West', start: [-0.72, 3.28, 0.36], end: [-0.72, 3.28, -1.66] },
        { id: 'Balustrade_Stairwell_East', start: [0.48, 3.28, 0.36], end: [0.48, 3.28, -1.66] },
      ],
    },
  },
  stairs: {
    id: 'Stairs_Ground_To_Loft',
    style: 'floating_dark_timber_l_turn',
    width: 1.2,
    totalRise: 3.0,
    riserCount: 16,
    riserHeight: 0.1875,
    treadThickness: 0.055,
    leg1: {
      direction: '+X',
      treadCount: 4,
      going: 0.25,
      slopeDegrees: 36.87,
      zMin: 0.74,
      zMax: 1.94,
      xStart: -1.72,
      xEnd: -0.72,
      yStart: 0.28,
      yEnd: 1.2175,
      rampCollider: {
        startBottom: [-1.97, 0.28, 1.34],
        endTop: [-0.72, 1.2175, 1.34],
        width: 1.2,
      },
    },
    midLanding: {
      box: {
        min: [-0.72, 1.1375, 0.74],
        max: [0.48, 1.2175, 1.94],
      },
      topY: 1.2175,
    },
    leg2: {
      direction: '-Z',
      treadCount: 10,
      going: 0.24,
      slopeDegrees: 38.0,
      xMin: -0.72,
      xMax: 0.48,
      zStart: 0.74,
      zEnd: -1.66,
      yStart: 1.2175,
      yEnd: 3.28,
      rampCollider: {
        startBottom: [-0.12, 1.2175, 0.98],
        endTop: [-0.12, 3.28, -1.66],
        width: 1.2,
      },
    },
    treads: [
      { index: 1, leg: 1, min: [-1.72, 0.4125, 0.74], max: [-1.47, 0.4675, 1.94] },
      { index: 2, leg: 1, min: [-1.47, 0.6, 0.74], max: [-1.22, 0.655, 1.94] },
      { index: 3, leg: 1, min: [-1.22, 0.7875, 0.74], max: [-0.97, 0.8425, 1.94] },
      { index: 4, leg: 1, min: [-0.97, 0.975, 0.74], max: [-0.72, 1.03, 1.94] },
      { index: 5, leg: 2, min: [-0.72, 1.35, 0.5], max: [0.48, 1.405, 0.74] },
      { index: 6, leg: 2, min: [-0.72, 1.5375, 0.26], max: [0.48, 1.5925, 0.5] },
      { index: 7, leg: 2, min: [-0.72, 1.725, 0.02], max: [0.48, 1.78, 0.26] },
      { index: 8, leg: 2, min: [-0.72, 1.9125, -0.22], max: [0.48, 1.9675, 0.02] },
      { index: 9, leg: 2, min: [-0.72, 2.1, -0.46], max: [0.48, 2.155, -0.22] },
      { index: 10, leg: 2, min: [-0.72, 2.2875, -0.7], max: [0.48, 2.3425, -0.46] },
      { index: 11, leg: 2, min: [-0.72, 2.475, -0.94], max: [0.48, 2.53, -0.7] },
      { index: 12, leg: 2, min: [-0.72, 2.6625, -1.18], max: [0.48, 2.7175, -0.94] },
      { index: 13, leg: 2, min: [-0.72, 2.85, -1.42], max: [0.48, 2.905, -1.18] },
      { index: 14, leg: 2, min: [-0.72, 3.0375, -1.66], max: [0.48, 3.0925, -1.42] },
    ],
    minClearHeadroom: 2.54,
  },
  furnitureFootprints: [
    { id: 'Furn_Living_Rug', areaId: 'living', walkable: true, min: [-3.3, 0.28, -1.3], max: [-1.2, 0.295, 0.55] },
    { id: 'Furn_Living_Sofa_Main', areaId: 'living', walkable: false, min: [-3.35, 0.28, -1.4], max: [-1.45, 1.04, -0.6] },
    { id: 'Furn_Living_Sofa_Chaise', areaId: 'living', walkable: false, min: [-1.8, 0.28, -0.6], max: [-1.05, 1.04, 0.0] },
    { id: 'Furn_Living_CoffeeTable', areaId: 'living', walkable: false, min: [-2.85, 0.28, -0.55], max: [-2.15, 0.68, 0.15] },
    { id: 'Furn_Living_VinylConsole', areaId: 'living', walkable: false, min: [-3.65, 0.28, -2.92], max: [-2.45, 1.06, -2.42] },
    { id: 'Furn_Living_EspressoBar', areaId: 'living', walkable: false, min: [-2.0, 0.28, -2.94], max: [-1.24, 1.06, -2.44] },
    { id: 'Furn_Living_Houseplant_Tall', areaId: 'living', walkable: false, min: [-1.13, 0.28, -2.87], max: [-0.71, 1.32, -2.45] },
    { id: 'Furn_Study_Desk', areaId: 'study', walkable: false, min: [3.26, 0.28, -2.4], max: [4.1, 1.03, -0.4] },
    { id: 'Furn_Study_Chair', areaId: 'study', walkable: false, min: [2.56, 0.28, -1.72], max: [3.12, 1.2, -1.08] },
    { id: 'Furn_Study_Bookshelf', areaId: 'study', walkable: false, min: [1.7, 0.28, -2.94], max: [3.1, 2.48, -2.56] },
    { id: 'Furn_Wellness_Mat', areaId: 'wellness', walkable: true, min: [2.35, 0.28, 0.72], max: [3.95, 0.3, 1.78] },
    { id: 'Furn_Wellness_Bench', areaId: 'wellness', walkable: false, min: [2.85, 0.28, 1.32], max: [3.78, 0.72, 1.66] },
    { id: 'Furn_Wellness_DumbbellRack', areaId: 'wellness', walkable: false, min: [2.55, 0.28, 0.54], max: [3.55, 1.1, 0.88] },
    { id: 'Furn_Loft_Bed', areaId: 'loft', walkable: false, min: [1.55, 3.28, -2.92], max: [3.25, 3.84, -0.88] },
    { id: 'Furn_Loft_Nightstand_West', areaId: 'loft', walkable: false, min: [1.06, 3.28, -2.94], max: [1.48, 3.78, -2.56] },
    { id: 'Furn_Loft_Nightstand_East', areaId: 'loft', walkable: false, min: [3.44, 3.28, -2.94], max: [3.94, 3.78, -2.56] },
    { id: 'Furn_Loft_LedgeConsole', areaId: 'loft', walkable: false, min: [-1.36, 3.28, -1.62], max: [-0.76, 3.92, 0.32] },
    { id: 'Furn_Terrace_Tub', areaId: 'loft', walkable: false, min: [-3.96, 3.28, -2.74], max: [-2.92, 3.92, -1.7] },
    { id: 'Furn_Terrace_LoungeChair', areaId: 'loft', walkable: false, min: [-2.57, 3.28, -1.37], max: [-1.67, 4.08, -0.47] },
    { id: 'Furn_Terrace_SideTable', areaId: 'loft', walkable: false, min: [-3.01, 3.28, -0.87], max: [-2.63, 3.72, -0.49] },
  ],
  soffitDownlights: [
    { id: 'Soffit_Main_01', position: [-4.2, 6.29, 2.62], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.35 },
    { id: 'Soffit_Main_02', position: [-2.6, 6.29, 2.62], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.45 },
    { id: 'Soffit_Main_03', position: [-1.0, 6.29, 2.62], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.35 },
    { id: 'Soffit_Main_04', position: [0.55, 6.29, 2.62], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.35 },
    { id: 'Soffit_Loft_01', position: [2.0, 6.13, 0.78], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.25 },
    { id: 'Soffit_Loft_02', position: [3.7, 6.13, 0.78], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.25 },
    { id: 'Soffit_Wellness_Front_01', position: [1.6, 3.04, 2.55], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.3 },
    { id: 'Soffit_Wellness_Front_02', position: [3.6, 3.04, 2.55], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.3 },
    { id: 'Soffit_Wellness_East_01', position: [4.75, 3.04, 0.95], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.2 },
    { id: 'Soffit_Wellness_East_02', position: [4.75, 3.04, 2.05], group: 'Roof_Detachable', colorHex: '#ffb463', intensity: 1.2 },
  ],
  gardenBollards: [
    { id: 'Bollard_01', position: [-4.4, 0.0, 5.35], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_02', position: [-1.2, 0.0, 6.45], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_03', position: [2.2, 0.0, 6.45], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_04', position: [4.65, 0.0, 5.35], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_05', position: [6.25, 0.0, 2.8], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_06', position: [6.25, 0.0, -0.8], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_07', position: [-5.55, 0.0, 2.2], height: 0.62, radius: 0.07, lampY: 0.54 },
    { id: 'Bollard_08', position: [-5.55, 0.0, -2.4], height: 0.62, radius: 0.07, lampY: 0.54 },
  ],
  trees: [
    { id: 'Tree_Pine_NW_Tall', species: 'pine', position: [-6.35, 0.0, -5.2], height: 6.8, trunkRadius: 0.22, crownRadius: 1.55 },
    { id: 'Tree_Pine_N_Tall', species: 'pine', position: [-2.8, 0.0, -5.85], height: 7.2, trunkRadius: 0.24, crownRadius: 1.65 },
    { id: 'Tree_Birch_NE_Mid', species: 'birch', position: [2.4, 0.0, -5.6], height: 5.4, trunkRadius: 0.16, crownRadius: 1.45 },
    { id: 'Tree_Pine_NE_Corner', species: 'pine', position: [6.1, 0.0, -5.15], height: 6.4, trunkRadius: 0.21, crownRadius: 1.5 },
    { id: 'Tree_Maple_E_Accent', species: 'maple', position: [6.45, 0.0, -2.1], height: 4.1, trunkRadius: 0.15, crownRadius: 1.35 },
    { id: 'Tree_Birch_W_Mid', species: 'birch', position: [-6.5, 0.0, -0.8], height: 5.2, trunkRadius: 0.16, crownRadius: 1.4 },
    { id: 'Tree_Maple_SW_Low', species: 'maple', position: [-6.25, 0.0, 3.6], height: 3.6, trunkRadius: 0.14, crownRadius: 1.25 },
  ],
  shrubs: [
    { id: 'Shrub_SW_Steps', position: [-4.95, 0.0, 5.1], radius: 0.72, height: 0.55 },
    { id: 'Shrub_SE_Deck', position: [5.15, 0.0, 4.9], radius: 0.65, height: 0.48 },
    { id: 'Shrub_E_Border', position: [6.45, 0.0, 1.35], radius: 0.62, height: 0.45 },
    { id: 'Shrub_E_South', position: [6.55, 0.0, 4.25], radius: 0.55, height: 0.38 },
    { id: 'Shrub_W_Hearth', position: [-5.5, 0.0, 0.75], radius: 0.68, height: 0.58 },
    { id: 'Shrub_NW_Back', position: [-4.9, 0.0, -4.6], radius: 0.85, height: 0.72 },
    { id: 'Shrub_N_Center', position: [0.0, 0.0, -4.95], radius: 0.8, height: 0.65 },
    { id: 'Shrub_NE_Back', position: [4.55, 0.0, -4.75], radius: 0.76, height: 0.62 },
  ],
};

export const CABIN_AREAS: readonly CabinAreaSpec[] = [
  {
    id: 'living',
    labelEn: 'Living & Hearth',
    labelZh: '客廳壁爐',
    floorLevel: 0,
    box3: {
      min: [-4.4, 0.28, -3.2],
      max: [0.6, 5.95, 2.2],
    },
    hotspotAnchor: [-2.2, 2.35, 1.65],
    cutawayAnchor: [-2.35, 1.45, 0.15],
    cameraPos: [-0.8, 4.6, 8.6],
    cameraTarget: [-2.2, 1.65, 0.2],
    optimalTempC: [20, 24],
    optimalHumidityPct: [45, 60],
    defaultTempC: 22,
    defaultHumidityPct: 52,
  },
  {
    id: 'study',
    labelEn: 'Study & Workbench',
    labelZh: '書房工作站',
    floorLevel: 0,
    box3: {
      min: [0.6, 0.28, -3.2],
      max: [4.4, 3.04, 0.4],
    },
    hotspotAnchor: [4.35, 1.95, -1.35],
    cutawayAnchor: [2.85, 1.55, -1.4],
    cameraPos: [10.4, 3.8, -1.1],
    cameraTarget: [2.8, 1.45, -1.4],
    optimalTempC: [20, 23],
    optimalHumidityPct: [40, 55],
    defaultTempC: 21,
    defaultHumidityPct: 48,
  },
  {
    id: 'wellness',
    labelEn: 'Wellness & Gear Corner',
    labelZh: '訓練角落',
    floorLevel: 0,
    box3: {
      min: [0.6, 0.28, 0.4],
      max: [4.4, 3.04, 2.2],
    },
    hotspotAnchor: [3.05, 1.75, 2.05],
    cutawayAnchor: [2.75, 1.25, 1.2],
    cameraPos: [7.8, 3.9, 7.6],
    cameraTarget: [2.6, 1.25, 1.2],
    optimalTempC: [18, 22],
    optimalHumidityPct: [40, 55],
    defaultTempC: 19,
    defaultHumidityPct: 46,
  },
  {
    id: 'loft',
    labelEn: 'Loft Bedroom',
    labelZh: '閣樓睡房',
    floorLevel: 1,
    box3: {
      min: [-4.4, 3.28, -3.2],
      max: [4.4, 5.95, 0.4],
    },
    hotspotAnchor: [2.45, 4.65, 0.35],
    cutawayAnchor: [2.35, 4.35, -1.55],
    cameraPos: [8.8, 7.8, 7.4],
    cameraTarget: [1.8, 4.15, -1.35],
    optimalTempC: [18, 21],
    optimalHumidityPct: [45, 60],
    defaultTempC: 20,
    defaultHumidityPct: 54,
  },
  {
    id: 'deck',
    labelEn: 'Deck & Garden',
    labelZh: '戶外露台庭園',
    floorLevel: 0,
    box3: {
      min: [-7.8, 0.0, -7.3],
      max: [7.8, 3.2, 7.3],
    },
    hotspotAnchor: [0.4, 1.15, 4.55],
    cutawayAnchor: [0.4, 1.05, 4.2],
    cameraPos: [7.2, 4.2, 11.8],
    cameraTarget: [0.2, 0.85, 3.8],
    optimalTempC: [18, 26],
    optimalHumidityPct: [45, 70],
    defaultTempC: 23,
    defaultHumidityPct: 62,
  },
];

export const CABIN_AREAS_BY_ID: Readonly<Record<AreaId, CabinAreaSpec>> = {
  living: CABIN_AREAS[0]!,
  study: CABIN_AREAS[1]!,
  wellness: CABIN_AREAS[2]!,
  loft: CABIN_AREAS[3]!,
  deck: CABIN_AREAS[4]!,
};

export const CABIN_PROPS: readonly CabinPropSpec[] = [
  {
    nodeName: 'Prop_Front_Door',
    areaId: 'deck',
    position: [-2.77, 1.49, 2.08],
    interactionRadius: 2.2,
    actionType: 'toggle_door',
    labelEn: 'Front Entry Door',
    labelZh: '正門玄關木門',
    promptEn: 'Open / Close Front Door',
    promptZh: '開關正門',
    animation: {
      kind: 'rotate',
      pivot: [-3.38, 0.28, 2.08],
      axis: 'y',
      range: [0, 1.658],
      durationMs: 650,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-2.35, 1.65, 4.45],
      inspectCameraTarget: [-2.77, 1.48, 2.08],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Patio_Door',
    areaId: 'deck',
    position: [1.675, 1.49, 2.08],
    interactionRadius: 2.4,
    actionType: 'toggle_slide',
    labelEn: 'Sliding Patio Glass Door',
    labelZh: '露台落地玻璃趟門',
    promptEn: 'Slide Patio Door',
    promptZh: '拉開／關上露台玻璃門',
    animation: {
      kind: 'translate',
      pivot: [1.0, 0.28, 2.08],
      axis: 'x',
      range: [0, 1.3],
      durationMs: 700,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.25, 1.68, 4.55],
      inspectCameraTarget: [1.85, 1.45, 2.08],
      fov: 46,
    },
  },
  {
    nodeName: 'Prop_Fireplace',
    areaId: 'living',
    position: [-3.72, 0.95, 0.5],
    interactionRadius: 2.4,
    actionType: 'toggle_fireplace',
    labelEn: 'Basalt Hearth Fireplace',
    labelZh: '玄武岩壁爐',
    promptEn: 'Ignite / Dampen Fireplace',
    promptZh: '點燃／熄滅壁爐',
    animation: {
      kind: 'emissive_and_particles',
      pivot: [-3.82, 0.72, 0.5],
      axis: 'y',
      range: [0, 1],
      durationMs: 900,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-1.92, 1.35, 0.62],
      inspectCameraTarget: [-3.68, 1.08, 0.5],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Main_Dimmer',
    areaId: 'living',
    position: [0.46, 1.38, -1.52],
    interactionRadius: 2.0,
    actionType: 'cycle_dimmer',
    labelEn: 'Main Lighting Dimmer',
    labelZh: '主燈調光掣',
    promptEn: 'Cycle Warm Lighting Mood',
    promptZh: '切換室內暖光氣氛',
    animation: {
      kind: 'rotate',
      pivot: [0.46, 1.38, -1.52],
      axis: 'x',
      range: [0, 4.712],
      durationMs: 320,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-0.48, 1.42, -1.48],
      inspectCameraTarget: [0.46, 1.38, -1.52],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Vinyl_Player',
    areaId: 'living',
    position: [-3.05, 1.08, -2.67],
    interactionRadius: 2.1,
    actionType: 'toggle_audio',
    labelEn: 'Vinyl Soundscape Turntable',
    labelZh: '黑膠唱盤音效',
    promptEn: 'Play / Pause Cabin Soundscape',
    promptZh: '播放／暫停四季氛圍音樂',
    animation: {
      kind: 'continuous_spin',
      pivot: [-3.05, 1.09, -2.67],
      axis: 'y',
      range: [0, 3.49],
      durationMs: 1800,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-2.78, 1.56, -1.68],
      inspectCameraTarget: [-3.05, 1.12, -2.67],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Study_PC',
    areaId: 'study',
    position: [3.82, 1.38, -1.4],
    interactionRadius: 2.3,
    actionType: 'open_portal',
    labelEn: 'Dual-Monitor Workstation',
    labelZh: '雙螢幕工作站',
    promptEn: 'Open ChillPark / 1TakePass',
    promptZh: '開啟 ChillPark ／ 1TakePass',
    animation: {
      kind: 'emissive_toggle',
      pivot: [3.82, 1.38, -1.4],
      axis: 'y',
      range: [0.4, 1.4],
      durationMs: 450,
    },
    portals: [
      {
        id: 'chillpark',
        labelEn: 'ChillPark',
        labelZh: 'ChillPark 主頁',
        url: '/',
      },
      {
        id: 'onetake',
        labelEn: '1TakePass',
        labelZh: '1TakePass 學車筆試',
        url: '/1takepass/',
      },
    ],
    inspectPose: {
      inspectCameraPos: [2.18, 1.56, -1.32],
      inspectCameraTarget: [3.82, 1.36, -1.4],
      fov: 42,
    },
  },
  {
    nodeName: 'Prop_Desk_Lamp',
    areaId: 'study',
    position: [3.78, 1.48, -2.18],
    interactionRadius: 2.2,
    actionType: 'toggle_light',
    labelEn: 'Architect Task Lamp',
    labelZh: '建築師書檯燈',
    promptEn: 'Toggle Desk Lamp',
    promptZh: '開關書檯燈',
    animation: {
      kind: 'emissive_toggle',
      pivot: [3.78, 1.48, -2.18],
      axis: 'y',
      range: [0, 1],
      durationMs: 300,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.45, 1.62, -1.65],
      inspectCameraTarget: [3.78, 1.44, -2.18],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Loft_Blinds',
    areaId: 'loft',
    position: [2.38, 4.6, 0.12],
    interactionRadius: 2.6,
    actionType: 'toggle_blinds',
    labelEn: 'Motorized Cedar Blinds',
    labelZh: '電動雪松木百葉簾',
    promptEn: 'Open / Close Loft Blinds',
    promptZh: '開合閣樓木百葉簾',
    animation: {
      kind: 'rotate_slats',
      pivot: [2.38, 5.72, 0.12],
      axis: 'x',
      range: [0, 1.431],
      durationMs: 850,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.38, 4.55, -1.95],
      inspectCameraTarget: [2.38, 4.6, 0.12],
      fov: 48,
    },
  },
  {
    nodeName: 'Prop_Bedside_Lamp',
    areaId: 'loft',
    position: [3.68, 3.98, -2.66],
    interactionRadius: 2.2,
    actionType: 'toggle_light',
    labelEn: 'Warm Globe Bedside Lamp',
    labelZh: '暖光球形床頭燈',
    promptEn: 'Toggle Bedside Lamp',
    promptZh: '開關床頭燈',
    animation: {
      kind: 'emissive_toggle',
      pivot: [3.68, 3.98, -2.66],
      axis: 'y',
      range: [0, 1],
      durationMs: 350,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [3.35, 4.28, -1.52],
      inspectCameraTarget: [3.68, 3.96, -2.66],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Pill_Box',
    areaId: 'loft',
    position: [1.26, 3.84, -2.68],
    interactionRadius: 2.1,
    actionType: 'open_portal',
    labelEn: 'Smart Pill Organizer',
    labelZh: '智能食藥盒',
    promptEn: 'Open PillsReminder',
    promptZh: '開啟食藥提醒',
    animation: {
      kind: 'rotate',
      pivot: [1.26, 3.84, -2.76],
      axis: 'x',
      range: [0, -1.396],
      durationMs: 420,
    },
    portals: [
      {
        id: 'pillsreminder',
        labelEn: 'PillsReminder',
        labelZh: '食藥提醒',
        url: '/pillsreminder/',
      },
    ],
    inspectPose: {
      inspectCameraPos: [1.12, 4.24, -1.78],
      inspectCameraTarget: [1.26, 3.84, -2.68],
      fov: 38,
    },
  },
  {
    nodeName: 'Prop_Dumbbells',
    areaId: 'wellness',
    position: [3.05, 0.72, 0.71],
    interactionRadius: 2.2,
    actionType: 'open_portal',
    labelEn: 'Steel Dumbbell Rack',
    labelZh: '啞鈴訓練架',
    promptEn: 'Open Workout Tracker',
    promptZh: '開啟健身訓練',
    animation: {
      kind: 'translate',
      pivot: [3.05, 0.72, 0.71],
      axis: 'y',
      range: [0, 0.08],
      durationMs: 380,
    },
    portals: [
      {
        id: 'workout',
        labelEn: 'Workout',
        labelZh: '健身訓練',
        url: '/workout/',
      },
    ],
    inspectPose: {
      inspectCameraPos: [2.25, 1.38, 1.72],
      inspectCameraTarget: [3.05, 0.76, 0.71],
      fov: 42,
    },
  },
  {
    nodeName: 'Prop_Garden_Lights',
    areaId: 'deck',
    position: [4.65, 0.45, 5.35],
    interactionRadius: 2.4,
    actionType: 'toggle_garden_lights',
    labelEn: 'Garden Bollard Uplights',
    labelZh: '庭園矮柱燈光',
    promptEn: 'Toggle Garden Uplights',
    promptZh: '開關庭園矮柱燈',
    animation: {
      kind: 'emissive_toggle',
      pivot: [4.65, 0.54, 5.35],
      axis: 'y',
      range: [0, 1],
      durationMs: 500,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [3.35, 1.25, 6.95],
      inspectCameraTarget: [4.65, 0.52, 5.35],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Weather_Station',
    areaId: 'deck',
    position: [-4.55, 1.35, 4.55],
    interactionRadius: 2.4,
    actionType: 'inspect_weather',
    labelEn: 'Nordic Weather Station',
    labelZh: '戶外氣象站',
    promptEn: 'Inspect Live HK Weather & Seasons',
    promptZh: '查看香港即時天氣與四季',
    animation: {
      kind: 'continuous_spin',
      pivot: [-4.55, 1.52, 4.55],
      axis: 'y',
      range: [0, 2.5],
      durationMs: 2000,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-2.95, 1.65, 5.85],
      inspectCameraTarget: [-4.55, 1.42, 4.55],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Atrium_Pendant',
    areaId: 'living',
    position: [-2.35, 3.45, 0.65],
    interactionRadius: 2.6,
    actionType: 'toggle_pendant',
    labelEn: 'Atrium Brass Pendant',
    labelZh: '中庭黃銅吊燈',
    promptEn: 'Toggle Atrium Pendant',
    promptZh: '開關中庭黃銅吊燈',
    animation: {
      kind: 'emissive_and_sway',
      pivot: [-2.35, 3.45, 0.65],
      axis: 'z',
      range: [-0.035, 0.035],
      durationMs: 1200,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-3.45, 2.65, 1.72],
      inspectCameraTarget: [-2.35, 3.48, 0.65],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Espresso_Bar',
    areaId: 'living',
    position: [-1.62, 1.24, -2.69],
    interactionRadius: 2.3,
    actionType: 'brew_espresso',
    labelEn: 'Walnut Espresso Bar',
    labelZh: '胡桃木意式咖啡吧',
    promptEn: 'Brew Nordic Espresso',
    promptZh: '沖煮一杯意式濃縮咖啡',
    animation: {
      kind: 'emissive_and_particles',
      pivot: [-1.62, 1.06, -2.69],
      axis: 'y',
      range: [0, 1],
      durationMs: 3500,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-1.38, 1.54, -1.62],
      inspectCameraTarget: [-1.62, 1.26, -2.68],
      fov: 38,
    },
  },
  {
    nodeName: 'Prop_Wall_Clock',
    areaId: 'study',
    position: [0.745, 1.88, -0.68],
    interactionRadius: 2.3,
    actionType: 'inspect_clock',
    labelEn: 'Architectural Brass Wall Clock',
    labelZh: '黃銅極簡掛鐘',
    promptEn: 'Inspect Live HK Time / Toggle Sweep',
    promptZh: '查看香港實時時間／切換秒針模式',
    animation: {
      kind: 'clock_hands',
      pivot: [0.745, 1.88, -0.68],
      axis: 'x',
      range: [0, 6.283],
      durationMs: 1000,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.05, 1.88, -0.68],
      inspectCameraTarget: [0.745, 1.88, -0.68],
      fov: 36,
    },
  },
  {
    nodeName: 'Prop_Terrace_Tub',
    areaId: 'loft',
    position: [-3.44, 3.72, -2.22],
    interactionRadius: 2.6,
    actionType: 'toggle_soaking_tub',
    labelEn: 'Hinoki Cedar Soaking Tub',
    labelZh: '檜木露天風呂木桶',
    promptEn: 'Toggle Soaking Tub Steam & Glow',
    promptZh: '開關檜木風呂暖光與蒸氣',
    animation: {
      kind: 'emissive_and_particles',
      pivot: [-3.44, 3.28, -2.22],
      axis: 'y',
      range: [0, 1],
      durationMs: 800,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [-1.88, 4.78, -2.05],
      inspectCameraTarget: [-3.44, 3.76, -2.22],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Wellness_Mirror',
    areaId: 'wellness',
    position: [3.1, 1.9, 0.538],
    interactionRadius: 2.4,
    actionType: 'cycle_mirror_halo',
    labelEn: 'Backlit Halo Wellness Mirror',
    labelZh: '背光氣氛訓練鏡',
    promptEn: 'Cycle Mirror Halo (Off / Yoga / Training)',
    promptZh: '切換背光鏡模式（關／瑜伽／訓練）',
    animation: {
      kind: 'emissive_cycle',
      pivot: [3.1, 1.9, 0.538],
      axis: 'z',
      range: [0, 2],
      durationMs: 400,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.95, 1.86, 1.86],
      inspectCameraTarget: [3.1, 1.9, 0.538],
      fov: 54,
    },
  },
  {
    nodeName: 'Prop_String_Lights',
    areaId: 'deck',
    position: [0.82, 1.38, 2.22],
    interactionRadius: 2.8,
    actionType: 'toggle_string_lights',
    labelEn: 'Deck Edison Festoon Lights',
    labelZh: '露台愛迪生串燈',
    promptEn: 'Toggle Deck String Lights',
    promptZh: '開關露台愛迪生燈串',
    animation: {
      kind: 'emissive_and_sway',
      pivot: [0.82, 1.38, 2.22],
      axis: 'z',
      range: [-0.025, 0.025],
      durationMs: 600,
    },
    portals: [],
    inspectPose: {
      inspectCameraPos: [2.45, 1.75, 5.15],
      inspectCameraTarget: [0.65, 2.28, 2.65],
      fov: 48,
    },
  },
];

export const CABIN_PROP_NAMES: readonly PropNodeName[] = CABIN_PROPS.map(
  (prop) => prop.nodeName,
);

export const CABIN_PROPS_BY_NAME: Readonly<Record<PropNodeName, CabinPropSpec>> = {
  Prop_Front_Door: CABIN_PROPS[0]!,
  Prop_Patio_Door: CABIN_PROPS[1]!,
  Prop_Fireplace: CABIN_PROPS[2]!,
  Prop_Main_Dimmer: CABIN_PROPS[3]!,
  Prop_Vinyl_Player: CABIN_PROPS[4]!,
  Prop_Study_PC: CABIN_PROPS[5]!,
  Prop_Desk_Lamp: CABIN_PROPS[6]!,
  Prop_Loft_Blinds: CABIN_PROPS[7]!,
  Prop_Bedside_Lamp: CABIN_PROPS[8]!,
  Prop_Pill_Box: CABIN_PROPS[9]!,
  Prop_Dumbbells: CABIN_PROPS[10]!,
  Prop_Garden_Lights: CABIN_PROPS[11]!,
  Prop_Weather_Station: CABIN_PROPS[12]!,
  Prop_Atrium_Pendant: CABIN_PROPS[13]!,
  Prop_Espresso_Bar: CABIN_PROPS[14]!,
  Prop_Wall_Clock: CABIN_PROPS[15]!,
  Prop_Terrace_Tub: CABIN_PROPS[16]!,
  Prop_Wellness_Mirror: CABIN_PROPS[17]!,
  Prop_String_Lights: CABIN_PROPS[18]!,
};

export const STRUCTURAL_GROUPS: Readonly<Record<StructuralGroupName, StructuralGroupSpec>> = {
  Cabin_Static: {
    nodeName: 'Cabin_Static',
    purpose:
      'Permanent architectural shell, beveled obsidian plinth, foundation, interior cedar floors, walls, floating stairs, chimney stack, railings, bollard housings, and static furniture.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Roof_Detachable: {
    nodeName: 'Roof_Detachable',
    purpose:
      'Upper sloped monopitch roof (with chimney collar cutout and warm cedar soffit) + lower wellness pavilion canopy; lifts +4.8m along +Y in Cutaway mode.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Lights_Emissive: {
    nodeName: 'Lights_Emissive',
    purpose:
      'HDR emissive fixtures (10 recessed soffit pods, step LED strips, 8 bollard lamp heads, ceiling coves, lamp globes, monitor screens, hearth embers) driving selective bloom.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: true,
  },
  Window_Glass: {
    nodeName: 'Window_Glass',
    purpose:
      'Floor-to-ceiling architectural glass panes, sliding/terrace glazing, and mezzanine glass balustrades with low-roughness physical reflections.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: true,
  },
  Foliage_Crowns: {
    nodeName: 'Foliage_Crowns',
    purpose:
      'Seasonal canopies of pines, birches, maples, shrubs, and roof terrace planter driven by custom uSeason (0..4) shader uniform.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Tree_Trunks: {
    nodeName: 'Tree_Trunks',
    purpose: 'Dark pine and silver birch trunks/branches isolated from seasonal leaf tinting.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Snow_Overlay: {
    nodeName: 'Snow_Overlay',
    purpose:
      'Winter snow cap geometry on roof eaves, roof terrace ledges, yard mounds, and rocks smoothly blended via uSnowAmount.',
    castShadow: false,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Col_Walkable: {
    nodeName: 'Col_Walkable',
    purpose:
      'Invisible low-poly watertight collision proxy (floors, rampified stair slopes, walls with >=1.24m doorway cutouts, furniture blockers, plinth perimeter guard) indexed by three-mesh-bvh.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: false,
  },
};

export const LIGHTMAP_SPEC: LightmapSpec = {
  uvLayerName: 'UV2',
  gltfTexCoord: 'TEXCOORD_1',
  threeAttribute: 'uv1',
  resolution: [2048, 2048],
  colorSpace: 'linear',
  channels: {
    R: {
      name: 'AO',
      description: 'Cycles baked ambient occlusion (0.0 occluded crevice to 1.0 open exposure).',
    },
    G: {
      name: 'SkyBounce',
      description:
        'Cycles cool Nordic hemisphere sky bounce GI modulated by uDayFactor and seasonal sky tint.',
    },
    B: {
      name: 'InteriorSpill',
      description:
        'Cycles warm 2700K interior and soffit light spill GI modulated by interior dimmer, fireplace warmth, and night contrast.',
    },
  },
};

export const CAMERA_PRESETS: CameraPresetsSpec = {
  isometric: {
    position: [14.5, 11.2, 15.0],
    target: [0.0, 1.8, 0.2],
    fov: 32,
    minDistance: 8.5,
    maxDistance: 32.0,
    minPolarAngle: 0.32,
    maxPolarAngle: 1.38,
  },
  cutaway: {
    position: [11.8, 13.8, 12.6],
    target: [0.0, 2.1, -0.4],
    fov: 34,
    roofLiftY: 4.8,
  },
  interiorSpawn: {
    approachPosition: [-2.77, 1.9, 4.15],
    approachTarget: [-2.77, 1.8, 0.6],
    spawnPosition: [-2.77, 1.9, 1.25],
    spawnTarget: [-1.8, 1.82, -0.6],
    spawnFloorY: 0.28,
    fov: 62,
  },
  areas: {
    living: { position: [-0.8, 4.6, 8.6], target: [-2.2, 1.65, 0.2], fov: 38 },
    study: { position: [10.4, 3.8, -1.1], target: [2.8, 1.45, -1.4], fov: 38 },
    wellness: { position: [7.8, 3.9, 7.6], target: [2.6, 1.25, 1.2], fov: 38 },
    loft: { position: [8.8, 7.8, 7.4], target: [1.8, 4.15, -1.35], fov: 38 },
    deck: { position: [7.2, 4.2, 11.8], target: [0.2, 0.85, 3.8], fov: 38 },
  },
};

export const WALK_CONSTRAINTS: WalkConstraintsSpec = {
  eyeHeight: 1.62,
  playerRadius: 0.34,
  playerHeight: 1.8,
  stepHeight: 0.26,
  walkSpeed: 2.8,
  sprintSpeed: 4.4,
  gravity: -18.0,
  minDoorwayWidth: 1.1,
  minDoorwayHeight: 2.2,
  maxStairSlopeDeg: 40.0,
  minHeadroom: 2.2,
  plinthWalkBoundsXZ: {
    minX: -7.5,
    maxX: 7.5,
    minZ: -7.0,
    maxZ: 7.0,
  },
};

export const MINIMAP_SPEC: MinimapSpec = {
  worldBoundsXZ: {
    minX: -8.0,
    maxX: 8.0,
    minZ: -7.5,
    maxZ: 7.5,
    width: 16.0,
    depth: 15.0,
  },
  floorSwitchY: 2.25,
  plinthPolygon: [
    [-8.0, -7.5],
    [8.0, -7.5],
    [8.0, 7.5],
    [-8.0, 7.5],
  ],
  roomPolygons: {
    living: {
      floorLevel: 0,
      polygon: [
        [-4.4, -3.2],
        [0.6, -3.2],
        [0.6, 2.2],
        [-4.4, 2.2],
      ],
    },
    study: {
      floorLevel: 0,
      polygon: [
        [0.6, -3.2],
        [4.4, -3.2],
        [4.4, 0.4],
        [0.6, 0.4],
      ],
    },
    wellness: {
      floorLevel: 0,
      polygon: [
        [0.6, 0.4],
        [4.4, 0.4],
        [4.4, 2.2],
        [0.6, 2.2],
      ],
    },
    loft: {
      floorLevel: 1,
      polygon: [
        [-1.4, -3.2],
        [4.4, -3.2],
        [4.4, 0.4],
        [-1.4, 0.4],
      ],
      terracePolygon: [
        [-4.4, -3.2],
        [-1.4, -3.2],
        [-1.4, -0.2],
        [-4.4, -0.2],
      ],
    },
    deck: {
      floorLevel: 0,
      polygon: [
        [-4.8, 2.2],
        [4.4, 2.2],
        [4.4, -2.4],
        [5.6, -2.4],
        [5.6, 4.8],
        [-4.8, 4.8],
      ],
      stepsPolygon: [
        [-3.2, 4.8],
        [3.6, 4.8],
        [3.8, 6.2],
        [-3.0, 6.2],
      ],
    },
  },
  stairPolygon: [
    [-1.72, 0.74],
    [-0.72, 0.74],
    [-0.72, -1.66],
    [0.48, -1.66],
    [0.48, 1.94],
    [-1.72, 1.94],
  ],
  doorwaySegments: [
    { id: 'Door_Front_Entry', floorLevel: 0, start: [-3.4, 2.08], end: [-2.14, 2.08] },
    { id: 'Door_Patio_Sliding', floorLevel: 0, start: [1.0, 2.08], end: [2.3, 2.08] },
    { id: 'Portal_Living_Study', floorLevel: 0, start: [0.6, -2.9], end: [0.6, -1.6] },
    { id: 'Portal_Study_Wellness', floorLevel: 0, start: [0.95, 0.4], end: [2.35, 0.4] },
    { id: 'Portal_Loft_RoofTerrace', floorLevel: 1, start: [-1.28, -2.9], end: [-1.28, -1.66] },
  ],
};

export const CABIN_LAYOUT: CabinLayoutContract = {
  schemaVersion: '2.0.0',
  project: 'Modern Nordic Dark-Timber & Glass Split-Level Cabin Diorama',
  routeBase: '/home/',
  coordinateSystem: COORDINATE_SYSTEM,
  architecture: CABIN_ARCHITECTURE,
  areas: CABIN_AREAS,
  props: CABIN_PROPS,
  structuralGroups: STRUCTURAL_GROUPS,
  lightmapSpec: LIGHTMAP_SPEC,
  cameraPresets: CAMERA_PRESETS,
  walkConstraints: WALK_CONSTRAINTS,
  minimap: MINIMAP_SPEC,
};

/** Evaluates the sloped main roof soffit Y coordinate for a given Three.js Z coordinate. */
export function evalRoofSoffitY(z: number): number {
  const { referenceZ, soffitBaseY, slopePerMeterZ } = CABIN_ARCHITECTURE.roof.slopePlane;
  return soffitBaseY + slopePerMeterZ * (z - referenceZ);
}

/** Converts a canonical Three.js `(x, y, z)` point to Blender `(x, -z, y)`. */
export function threeToBlenderPoint(point: Vec3Tuple): Vec3Tuple {
  return [point[0], -point[2], point[1]];
}

/** Projects a world `(x, z)` coordinate onto normalized `[0..1, 0..1]` 2D minimap UV space. */
export function worldXZToMinimapUV(x: number, z: number): Vec2Tuple {
  const { minX, minZ, width, depth } = MINIMAP_SPEC.worldBoundsXZ;
  return [(x - minX) / width, (z - minZ) / depth];
}

/** Resolves the active AreaId for a world position (checks enclosed interior rooms before exterior deck). */
export function resolveAreaAtPoint(x: number, y: number, z: number): AreaId {
  const checkBox = (box: Box3Spec): boolean =>
    x >= box.min[0] &&
    x <= box.max[0] &&
    y >= box.min[1] &&
    y <= box.max[1] &&
    z >= box.min[2] &&
    z <= box.max[2];

  if (y >= CABIN_ARCHITECTURE.loftFloorY - 0.15 && checkBox(CABIN_AREAS_BY_ID.loft.box3)) {
    return 'loft';
  }
  if (checkBox(CABIN_AREAS_BY_ID.study.box3)) return 'study';
  if (checkBox(CABIN_AREAS_BY_ID.wellness.box3)) return 'wellness';
  if (checkBox(CABIN_AREAS_BY_ID.living.box3)) return 'living';
  return 'deck';
}
