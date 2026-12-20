# 01 — Three.js 0.187.0 Core & WebGL2 Performance Architecture

**Target**: ChillPark 3D Personal HQ Island (`/home/` from `home-src/` -> `home/`), 6 landmarks (`/`, `/jp/`, `/ielts8/`, `/1takepass/`, `/workout/`, `/pillsreminder/`).
**Locked Stack**: Vite `8.4` + TypeScript `5.9` + Three.js `0.187.0` (`WebGLRenderer` + GLSL), `postprocessing` `6.39.6`, `meshoptimizer` `1.3.0`, Blender `5.3.0` Cycles OIDN lightmaps.

---

## 1. Three.js `0.187.0` (r180–r187) API & Runtime Contracts

All code MUST target verified `0.187.0` APIs (zero deprecated r150–r183 calls):

- **Frame Timing (`THREE.Timer`)**: `THREE.Clock` is deprecated (r183+). Use `const timer = new THREE.Timer(); timer.connect(document);` and call `timer.update()` once per RAF before `timer.getDelta()` / `timer.getElapsed()`. Drive the loop via `renderer.setAnimationLoop(tick)`.
- **Shadow Filter (`THREE.PCFShadowMap`)**: `THREE.PCFSoftShadowMap` was removed (`WebGLShadowMap` warns and falls back). `THREE.PCFShadowMap` is soft by default (r182+).
- **PMREM IBL (r187 Cube Render Target Rebuild)**: `PMREMGenerator` now builds prefiltered radiance directly onto `WebGLCubeRenderTarget` (`CubeUVReflectionMapping` is removed). Generate studio/sky IBL once via `PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)`, assign `.texture` to `scene.environment`, then immediately call `room.dispose()` and `pmrem.dispose()`. Scale global IBL with `scene.environmentIntensity` (`0.65–0.85`), **never** `material.envMapIntensity` (which only scales `material.envMap`).
- **PBR Energy Conservation (r186–r187)**: Multi-scattering diffuse/specular energy conservation and cube-target PMREM produce cleaner mid-roughness reflections and slightly higher apparent energy; calibrate `toneMappingExposure` around `1.00–1.08` with `AgXToneMapping`.
- **Render Target Viewports (r187 Breaking Change)**: `WebGLRenderer.setViewport()` and `setScissor()` no longer multiply by `pixelRatio` when a `WebGLRenderTarget` is bound (`getTargetPixelRatio()` returns `1`). Pass raw drawing-buffer pixels to any custom offscreen render pass. (`postprocessing` `6.39.6` is unaffected — it uses `getDrawingBufferSize()` directly.)
- **Color & Light Units**: Keep default `renderer.outputColorSpace = THREE.SRGBColorSpace`. Physically based light units are permanently active (`useLegacyLights` / `physicallyCorrectLights` removed); `DirectionalLight` / `HemisphereLight` use unitless multipliers, `PointLight` uses candela (`decay = 2`).

---

## 2. Tier Matrix: Desktop Ultra vs Mobile Eco

Detect tier once at boot (`isMobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && innerWidth < 1024`; also demote to Mobile Eco if `gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) < 4096` or `extensions.get('EXT_color_buffer_half_float') === null`).

| Setting | Desktop Ultra | Mobile Eco (iOS Safari 60fps Redline) |
| :--- | :--- | :--- |
| **Render Path** | `postprocessing` `6.39.6` `EffectComposer` (dynamic `import()`) | **Direct single-pass** `renderer.render(scene, camera)` (0 composer) |
| **JS Cold Chunk** | Loads `vendor-postprocessing` lazily after tier check | **Never downloads `vendor-postprocessing`** (saves cold payload) |
| **`antialias` (canvas)** | `false` (FBO handles MSAA; avoids wasted backbuffer MSAA) | `dpr <= 1.25` (`false` on Retina 2x–3x iOS to avoid TBDR stall) |
| **`powerPreference`** | `'high-performance'` | `'default'` (prevents thermal throttling on iOS/Android) |
| **DPR Cap / Stepdown** | `Math.min(dpr, 2.0)` (step to `1.5` if avg frame > 20ms) | `Math.min(dpr, 1.5)` (step to `1.25` -> `1.0` if avg > 19ms) |
| **FBO Type & MSAA** | `HalfFloatType`, `multisampling: Math.min(4, maxSamples)` | N/A (native 8-bit backbuffer; avoids iOS HalfFloat VRAM spike) |
| **Tone Mapping** | `renderer.toneMapping = NoToneMapping` + `ToneMappingEffect(AGX)` | `renderer.toneMapping = THREE.AgXToneMapping` |
| **Exposure** | `renderer.toneMappingExposure = 1.05` (auto-uploaded to AgX) | `renderer.toneMappingExposure = 1.05` |
| **Bloom / Glow** | HDR `BloomEffect` (`luminanceThreshold: 1.0`, `mipmapBlur: true`) | Emissive glass + instanced additive billboard halos (1 draw call) |
| **Shadow Map** | 1× `DirectionalLight`, `PCFShadowMap`, `2048×2048`, cached | 1× `DirectionalLight`, `PCFShadowMap`, `1024×1024`, cached |
| **Draw Calls Cap** | `<= 150` (steady target `95–120`) | `<= 120` (steady target `60–85`) |
| **Compiled Programs** | `<= 64` (target `28–38`) | `<= 48` (target `20–30`) |
| **Cold Payload** | `<= 8.0 MB` (progressive HD textures) | **`<= 4.0 MB`** (mobile GLB + KTX2/WebP lightmaps + JS) |

---

## 3. Post-Processing (`postprocessing` `6.39.6`) vs Single-Pass Mobile

### Desktop Ultra Pipeline (Exact Verified Setup)
```ts
// Dynamically imported ONLY on Desktop Ultra so Mobile Eco skips vendor-postprocessing chunk
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

export function createDesktopComposer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  renderer.toneMapping = THREE.NoToneMapping; // Avoid double tone mapping; exposure still uploads!
  renderer.toneMappingExposure = 1.05;

  const maxSamples = renderer.capabilities.maxSamples ?? 0;
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: maxSamples >= 4 ? 4 : 0,
    stencilBuffer: false,
  });

  const bloom = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    luminanceThreshold: 1.0,  // HDR-selective: only emissive > 1.0 blooms
    luminanceSmoothing: 0.03,
    mipmapBlur: true,
    intensity: 0.42,
    radius: 0.62,
    levels: 6,
  });

  // ToneMappingEffect MUST be last in the merged EffectPass; uses Three's AgXToneMapping + toneMappingExposure
  const toneMapping = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
  const effectPass = new EffectPass(camera, bloom, toneMapping);
  effectPass.dithering = true; // Eliminates 8-bit gradient banding in twilight/sky

  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(effectPass);
  return composer;
}
```
- **Why `SelectiveBloomEffect` is BANNED**: In `postprocessing` `6.39.6`, `SelectiveBloomEffect` instantiates an internal `DepthPass(scene, camera)` + `DepthMaskMaterial` + `renderTargetMasked`, re-rendering the entire scene geometry every frame and blowing draw-call budgets (`2×`). Use standard `BloomEffect` with `luminanceThreshold: 1.0` + `mipmapBlur: true`, and push ONLY lantern cores / illuminated windows / beacons into HDR (`emissiveIntensity: 1.8–3.2`).
- **Resize Order**: Call `renderer.setPixelRatio(dpr)` first, then `composer.setSize(w, h)` (CSS pixels); `EffectComposer.setSize` syncs `renderer.setSize` and resizes FBOs from `getDrawingBufferSize()`.

---

## 4. ShadowMap Caching & Dirty-Flag System

Re-rendering shadows every frame on a static miniature diorama wastes ~25–40% of GPU vertex/draw budget.

```ts
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // Freeze by default
renderer.shadowMap.needsUpdate = true; // Bake once on init

// Tight orthographic frustum around the island footprint (radius ~22m)
sun.castShadow = true;
sun.shadow.mapSize.setScalar(isMobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 4, far: 72 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.0002;
sun.shadow.radius = isMobile ? 2.0 : 2.5;
sun.shadow.intensity = 0.72; // Prevents crushed black shadows over lightmaps
```
- **Dirty Triggers**: Set `renderer.shadowMap.needsUpdate = true` **only** on: (1) initial warmup frame, (2) Day/Sunset/Night sun-angle transitions (throttled to `<= 15 Hz` during tweening, plus 1 final clean snap at end), (3) interactive moving prop state change.
- **Hard Rules**: **Zero `PointLight` shadows** (6 passes/light). Disable `castShadow` on small ground clutter, water planes, grass blades, and sky domes; enable `receiveShadow` selectively on ground + architectural shells. Never toggle `light.castShadow` at runtime (triggers full material shader recompile).

---

## 5. `MeshoptDecoder` (`1.3.0`) & `compileAsync` Pre-Warming

### Meshopt Setup (Zero External `.wasm` Fetch)
`meshoptimizer` `1.3.0` (`meshoptimizer/decoder`) inlines its WASM payload inside `meshopt_decoder.mjs` (~29 KB) — immune to Vite/GitHub Pages `.wasm` MIME/path issues:
```ts
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

await MeshoptDecoder.ready; // Compiles inlined SIMD WASM once (~2–4ms)
// Do NOT call MeshoptDecoder.useWorkers() on Mobile Eco (avoids iOS Blob Worker memory tax;
// main-thread SIMD decodes a <= 4MB mobile GLB in < 8ms).
const gltfLoader = new GLTFLoader(loadingManager);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
```

### Zero-Stutter Pre-Warming Sequence
`renderer.compileAsync(scene, camera)` uses `KHR_parallel_shader_compile` to compile camera-pass programs asynchronously, **but does NOT compile shadow-depth programs** (`WebGLShadowMap` builds depth shaders on the first shadow pass). Execute this exact boot sequence before hiding the loading veil:
1. Load GLB + KTX2/WebP lightmaps, attach `scene.environment`, freeze static matrices (`matrixAutoUpdate = false; updateMatrix()`).
2. Temporarily ensure all landmark variants/overlays that become visible later are `visible = true` (or inside `targetScene`) during pre-warm.
3. `await renderer.compileAsync(scene, camera);`
4. Run **1 warmup render** (`renderer.shadowMap.needsUpdate = true; renderFrame(0);`) to compile shadow-depth programs + post-processing `EffectMaterial` shaders while behind the veil.
5. Lift loading veil and enter steady-state `setAnimationLoop`.

---

## 6. Cycles OIDN UV2 Lightmap Blending (`uv1` + `onBeforeCompile`)

### Verified Three.js `0.187.0` UV & Shader Behavior
1. **Channel Index Trap**: `GLTFLoader` maps `TEXCOORD_0 -> uv` (`channel = 0`) and `TEXCOORD_1 -> uv1` (`channel = 1`). Blender's 2nd UV map (colloquially "UV2") MUST be bound with:
   ```ts
   lightMap.channel = 1; // NOT 0, NOT 2! Matches geometry.attributes.uv1 (TEXCOORD_1)
   lightMap.flipY = false; // glTF convention
   // Packed channel lightmaps (R=AO, G=DaySky, B=NightWarm) are linear data -> NoColorSpace!
   // (Use SRGBColorSpace ONLY for conventional sRGB RGB irradiance bakes.)
   lightMap.colorSpace = THREE.NoColorSpace;
   ```
2. **Exact `0.187.0` Math**: `#include <lightmap_fragment>` **does not exist** in `0.187.0`. Lightmaps evaluate inside **`#include <lights_fragment_maps>`**:
   ```glsl
   vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
   vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
   irradiance += lightMapIrradiance; // Additive into diffuse irradiance
   ```
   Then `RE_IndirectDiffuse_Physical` computes `irradiance * RECIPROCAL_PI * diffuseContribution * (1.0 - singleScattering - multiScattering)`.
3. **Preventing Double-Lighting**: Keep `HemisphereLight` minimal (`0.12–0.20`) so it never washes out baked crevices, use `scene.environmentIntensity = 0.65–0.75` for PBR specular reflection, and scale diffuse GI by `PI`-aware `lightMapIntensity` (`2.2–3.14`).
4. **Packed Diurnal Lightmap Hook (`onBeforeCompile`, `delta_progs == 0`)**: Decodes packed Cycles OIDN channels (`R=AO, G=DaySky, B=NightWarm`) inside `#include <lights_fragment_maps>` + couples `R` AO into specular occlusion while sharing **1 compiled program** across all lightmapped architectural materials:
   ```ts
   const sharedDiurnalUniforms = {
     uDaySkyColor: { value: new THREE.Color('#dbeaff') },   // Scrubbed continuously with uTimePhase
     uDaySkyGain: { value: 2.6 },                           // PI-compensated indirect sky bounce
     uNightWarmColor: { value: new THREE.Color('#ffaa55') },// 2400K–2700K interior/lantern spill
     uNightWarmGain: { value: 0.0 },                        // Ramps up smoothly at twilight/night
     uBakedAOStrength: { value: 0.85 },
   };

   export function applyCyclesLightMapHook(mat: THREE.MeshStandardMaterial) {
     mat.customProgramCacheKey = () => 'chillpark-cycles-lm-v1'; // Critical: 1 program for all landmarks
     mat.onBeforeCompile = (shader) => {
       Object.assign(shader.uniforms, sharedDiurnalUniforms);
       shader.fragmentShader =
         `uniform vec3 uDaySkyColor;\nuniform float uDaySkyGain;\n` +
         `uniform vec3 uNightWarmColor;\nuniform float uNightWarmGain;\nuniform float uBakedAOStrength;\n` +
         shader.fragmentShader.replace(
           'vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;',
           `float bakedAO = mix(1.0, lightMapTexel.r, uBakedAOStrength);
            vec3 dayGI = uDaySkyColor * (lightMapTexel.g * uDaySkyGain);
            vec3 nightGI = uNightWarmColor * (lightMapTexel.b * uNightWarmGain);
            vec3 lightMapIrradiance = (dayGI + nightGI) * bakedAO * lightMapIntensity;`
         );
     };
   }
   ```
   *(Assigning the same packed texture to `mat.aoMap` with `aoMap.channel = 1` automatically drives Three.js `0.187.0`'s `computeSpecularOcclusion` in `aomap_fragment` from channel `R` with zero extra texture binds!)*

---

## 7. Draw-Call, Batching & Program Budgets

| Scene Layer | Strategy | Mobile Calls | Desktop Calls | Programs |
| :--- | :--- | :---: | :---: | :---: |
| Island Base, Cliff, Paths, Plazas | Merged per-chunk static meshes (`BufferGeometryUtils.mergeGeometries`) | 6–8 | 8–10 | 3 |
| 6 Landmark Shells (lightmapped) | 1–2 merged PBR meshes per landmark (shared trim/atlas + UV1 LM) | 12–18 | 18–24 | 4 |
| Architectural Trim & Unique Props | `THREE.BatchedMesh` (shared trim PBR material; per-instance cull) | 2–4 | 3–6 | 2 |
| Trees, Hedges, Rocks, Lanterns, People | `THREE.InstancedMesh` (1 per unique species/prop type) | 10–14 | 14–18 | 4 |
| Stylized Water + Foam + Sky Dome | Custom `ShaderMaterial` (1 water mesh, 1 sky dome) | 2 | 2 | 2 |
| Glass Windows & Emissive Glows | 1 opaque/emissive window batch + 1 instanced additive glow sprites | 2–4 | 3–5 | 2 |
| Dynamic Shadow Pass (only when dirty) | Cached (`0` steady-state); `~20–30` calls on dirty frames only | 0 (25 dirty) | 0 (35 dirty) | 2 |
| Desktop Post-Processing (`EffectComposer`) | `RenderPass` + 6-level `mipmapBlur` + merged `EffectPass` | **0** | ~14 passes | 6 |
| **Total Steady-State (Budget Redline)** | **Redline: Mobile `<= 120` calls / `<= 48` progs; Desktop `<= 150`** | **~36–52** | **~62–80** | **~19–25** |

- **Batching Rules**:
  - Use **`InstancedMesh`** for identical repeated geometry (foliage, rocks, benches, lampposts); call `computeBoundingSphere()` after populating.
  - Use **`BatchedMesh`** (r184+ modern path — legacy multi-draw fallback removed) for heterogeneous architectural details sharing 1 PBR material, preserving per-instance frustum culling (`perObjectFrustumCulled = true`) and interactive hover tint (`setColorAt`).
  - Freeze static transforms: `obj.matrixAutoUpdate = false; obj.updateMatrix();` across all non-animated meshes.
  - **Raycasting**: Place ONLY simplified invisible landmark hit-volumes on `layer 1`; set `raycaster.layers.set(1)` and call `raycaster.intersectObjects(pickables, false)` (non-recursive). Throttle hover raycast to `<= 20 Hz` on pointer move.
  - **Zero Loop Allocations**: Hoist all `Vector3`, `Quaternion`, `Matrix4`, `Color` scratch objects outside `tick()`.

---

## 8. Idle Throttle (`2.5s -> 30fps`), `0/s` DOM & iOS Safari Pitfalls

### Idle Frame & Zero-DOM Loop
```ts
const IDLE_MS = 2500;
const IDLE_STEP = 1 / 30; // 30fps when idle
let lastInputAt = performance.now();
let idleAccum = 0;

function markActive() { lastInputAt = performance.now(); idleAccum = 0; }
// Bind markActive to pointerdown, pointermove (only when dragging/hovered changed), wheel, touchstart, keydown, focus

renderer.setAnimationLoop(() => {
  if (document.hidden) return; // 0fps in background tab
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.1);
  const isIdle = performance.now() - lastInputAt > IDLE_MS && !cameraIsTweening;
  if (isIdle) {
    idleAccum += dt;
    if (idleAccum < IDLE_STEP) return;
    idleAccum %= IDLE_STEP;
  }
  updateUniformsAndAmbientMotion(isIdle ? IDLE_STEP : dt);
  renderCurrentTier(); // 0 DOM reads/writes here! Update HUD only on discrete state transitions.
});
```
- **0/s Idle DOM Mutations**: Never write CSS `transform`, FPS counters, or tooltip coordinates inside the steady-state render loop. Project 3D landmark labels to DOM **only** when camera matrix delta exceeds `1e-4` (skip entirely when camera is stationary!).

### Explicit Pitfalls to Avoid (iOS Safari WebGL2 & Three.js `0.187.0`)
1. **iOS Per-Tab VRAM Crash (`webglcontextlost`)**: Uncompressed 2048 RGBA8 textures consume `22 MB` VRAM each (with mips). Cap mobile textures at `1024px` (or `512px` for props), prefer **KTX2 (ETC1S/UASTC)** so textures stay block-compressed in GPU VRAM, and keep total mobile VRAM `< 90 MB`. Always attach `webglcontextlost` (`e.preventDefault()`, pause loop) and `webglcontextrestored` (rebuild PMREM/targets & mark shadows dirty) listeners.
2. **HalfFloat & MSAA on iOS Safari**: Never enable `EffectComposer({ frameBufferType: HalfFloatType, multisampling: 4 })` on mobile; check `renderer.extensions.get('EXT_color_buffer_half_float')` before allocating any HalfFloat target.
3. **Hidden Draw-Call Multipliers**:
   - **Never** use `MeshPhysicalMaterial.transmission > 0` (forces a full second opaque scene render every frame into a transmission buffer!). Use low-roughness tinted reflective glass + subtle opacity instead.
   - **Never** combine `transparent: true` + `side: THREE.DoubleSide` without `forceSinglePass: true` (doubles draw calls per mesh).
4. **Runtime Program Explosion (`> 48` programs)**: Never mutate `transparent`, `side`, `blending`, `flatShading`, `vertexColors`, `dithering`, add/remove lights, or attach/detach texture slots after `compileAsync`. Always give `onBeforeCompile` materials a deterministic `customProgramCacheKey`.
5. **Leaked GPU Resources**: `mesh.dispose()` frees per-object renderer state only, and `material.dispose()` does NOT dispose textures. Always traverse subtrees and dispose `geometry`, every `value?.isTexture` on each material, `material`, `Object3D`, and `PMREMGenerator` / `RoomEnvironment` immediately after baking.
6. **Verify Counters Correctly**: With multi-pass Desktop `EffectComposer`, set `renderer.info.autoReset = false`, read `renderer.info.render.calls` + `renderer.info.programs.length` after the final pass, then call `renderer.info.reset()` once per frame.
