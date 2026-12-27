# Macro Drift — Open-source foundation integration plan

Status: proposed adoption sequence, not a dependency lockfile.
Branch: `feature/full-scale-driving-specs`.
Principle: preserve the existing game and custom simulation; integrate one subsystem at a time behind explicit interfaces.

## 1. Current project constraints discovered

- The browser app currently loads Three.js 0.160.0 through the import map in `index.html`.
- The app is a browser-native ES-module project. There is no root `package.json` or Vite config at this branch tip.
- The active `src/engine.js` is a miniature-era, custom deterministic vehicle engine with fixed substeps, four-wheel contact, suspension, surface grip, tyre wear/temperature, brake temperature, collisions, stunt/ramp behaviour and existing gameplay hooks.
- The new `src/fullScalePowertrain.js`, `src/fullScaleChassis.js`, `src/fullScaleTireModel.js` and `src/fullScaleVehicleSolver.js` are an isolated full-scale prototype. They are not wired into the active engine.
- `src/main.js` owns substantial existing world, map, garage, camera, input, race and HUD behaviour. It must remain the compatibility surface during migration.
- Do not add a batch of npm dependencies or replace the import-map setup in one change. First establish a reproducible build/package workflow as its own reviewed migration.

## 2. Physics decision

### Primary candidate: Rapier (official TypeScript bindings)

The supplied `dimforge/rapier.js` repository is archived and explicitly points users to the TypeScript bindings in the main `dimforge/rapier` repository. Do not start new work against the archived repository URL. Evaluate the current Rapier 3D JavaScript package from the official bindings.

Use Rapier for:
- Rigid-body world interaction and collision response.
- Static and dynamic environment colliders.
- Collision queries, ray casts and shape casts.
- Rigid-body chassis motion only after a controlled comparison proves the new solver can own that state.

Do **not** immediately use Rapier's DynamicRayCastVehicleController as the full vehicle dynamics model. It would overlap our custom tyre, load transfer, drivetrain and suspension work. First prototype a Rapier chassis with custom wheel/tyre forces applied at contact points. Keep the custom full-scale solver as the vehicle-force authority. If a Rapier vehicle controller is later tested, it is a separate benchmark branch, not a second simultaneous source of tyre forces.

### Secondary candidate: cannon-es

Keep `pmndrs/cannon-es` as a lightweight comparison/reference only. Its JavaScript RaycastVehicle is useful for a fast prototype, but adopting Cannon and Rapier together would duplicate world physics, collision filtering, timestep ownership and vehicle integration. Select one backend after identical benchmark scenarios. Current recommendation is Rapier first, Cannon fallback only if Rapier's browser/WASM packaging or mobile performance proves unsuitable.

### Required physics boundary

Create a narrow backend adapter with:
- `initializeWorld(config)`
- `stepFixed(dt)`
- `createStaticCollider(spec)`
- `createDynamicBody(spec)`
- `setBodyPose(id, pose)` / `getBodyState(id)`
- `applyForceAtPoint(id, force, worldPoint)`
- `castRay(origin, direction, maxDistance, filter)`
- `dispose()`

The custom vehicle layer owns engine, clutch, gearbox, differential, tyre slip/forces, tyre condition, temperature, brakes and driving assists. The backend owns rigid-body contacts, world collision and broad-phase queries. There must be one fixed-step clock and one owner for chassis integration. No duplicate collision response or duplicated tyre forces.

## 3. Visual and world stack

| Repository | Decision | Intended role / cautions |
|---|---|---|
| `pmndrs/postprocessing` | Adopt after baseline profiling | Primary post-processing framework for tone mapping, selective bloom and carefully budgeted effects. It is Zlib-licensed, not MIT; retain its license notice. Match its release to the project's Three.js revision. |
| `takram-design-engineering/three-geospatial` | Selective evaluation | Start with atmosphere/cloud packages for sky, haze and cloud lighting. The repo marks atmosphere/clouds beta, core/effects alpha, and documents an API-changing WebGPU rewrite. Do not adopt its whole GIS stack for fictional Aurelia. |
| `0beqz/screen-space-reflections` | Do not use this repository | Its README says it is deprecated, no longer works with latest Three.js, and future SSR development moved to `0beqz/realism-effects`. Evaluate the successor only after renderer compatibility and GPU cost tests. SSR is optional high/ultra tier, never a mobile default. |
| `Alchemist0823/three.quarks` | Adopt for VFX prototype | Use for drift smoke, dust, rain spray and impact particles. MIT. Pool emitters, cap particle counts, and test mobile GPU/memory. |
| `agargaro/instanced-mesh` | Benchmark before adoption | Candidate for large repeated prop populations and LOD/culling. Compare against native Three.js InstancedMesh first; do not pay complexity for features the current world does not need. MIT. |
| `gkjohnson/three-mesh-bvh` | Strong adopt candidate | Use for static complex mesh ray queries, picking and environment queries after benchmarking. Keep physics collision queries in the physics backend; BVH is not a second rigid-body physics engine. MIT. |
| `dgreenheck/ez-tree` | Adopt as offline/content tool first | Generate region-specific tree assets (Solara palms, Aster forest species). Bake/export instances and LODs rather than procedurally rebuilding complex trees every frame. MIT. |
| `donmccurdy/glTF-Transform` | Adopt in asset pipeline | Offline GLB inspection, validation, compression and optimisation. Preserve source assets; write optimised outputs to a separate generated folder. MIT. Verify decoder/runtime compatibility and visual quality after each transform. |

## 4. AI and traffic

| Repository | Decision | Intended role / cautions |
|---|---|---|
| `Mugen87/yuka` | Preferred AI evaluation | Use for civilian traffic agents, path following, obstacle avoidance, triggers and race-opponent decision logic. It remains an AI layer, not the player vehicle physics engine. MIT. |
| `erosmarcon/three-steer` | Do not add initially | Lightweight steering behaviours overlap with Yuka. Keep as a small alternative if Yuka proves too broad. Do not ship both without a demonstrated need. MIT. |
| `swift502/Sketchbook` | Reference only | Archived (author's final update says development concluded in 2023). Study scene organisation, Blender-authored worlds and gameplay patterns; do not transplant its old Cannon/Three.js stack or treat it as a maintained dependency. MIT. |

## 5. Engine audio

| Repository | Decision | Intended role / cautions |
|---|---|---|
| `geoffmyers/engine-sound-lab` | Research/reference first; legal review before reuse | Its architecture is unusually relevant: DSP and drivetrain are separated from Web Audio, with an AudioWorklet, engine layout/firing-order data, intake/exhaust and load modelling. The repository is GPL-3.0. Do not copy or bundle its code/data into Macro Drift without explicitly accepting GPL obligations and reviewing all asset/data provenance. We can implement an original DSP design using public domain/appropriately licensed references. |
| `Antonio-R1/engine-sound-generator` | Prototype/reference only | MIT, but its README describes an experimental implementation. Test latency, stability, browser support and sound quality before considering reuse. Prefer an isolated AudioWorklet adapter driven by Macro Drift telemetry. |

Audio contract: consume RPM, throttle/load, gear, clutch slip, engine configuration and vehicle speed from the simulation. Audio must never feed back into physics. Start AudioContext only after a user gesture; handle mute, suspension and mobile power constraints.

## 6. Asset catalog

`lucas-martinic/polyfork-catalog` is an index, not a repository of model files. The index says linked models have separate terms; free mesh files are CC BY 4.0 and require appropriate attribution when redistributed. The repo also notes its HD editions and source files have different restrictions. Before using any asset, record the individual model URL, exact license, attribution text and whether redistribution/modification is permitted. Do not treat the catalog's repository license as the license for every linked model.

Use catalog assets as greybox/prototype props only. Hero locations and vehicles must be quality-checked and replaced/refined to meet Living Cinema.

## 7. Phased integration gates

### Gate A — preserve and baseline (no new runtime dependencies)
1. Keep the miniature-era engine and all current maps, garage, controls, camera modes, HUD, races and saves working.
2. Keep full-scale solver modules isolated.
3. Record deterministic baseline scenarios: acceleration, braking, constant-radius corner, slalom, split-friction launch, bump/curb, collision and ramp/airborne behaviour.
4. Record current browser startup, memory, frame time and mobile input smoke results.

### Gate B — dependency/build foundation
1. Introduce a minimal package/build manifest only after confirming the intended deployment path and CI workflow.
2. Pin Three.js and every add-on to compatible versions.
3. Keep the current CDN import map and deployed game working until the package-based build is proven equivalent.
4. Add license inventory and dependency audit.

### Gate C — Rapier proof of concept
1. Build a separate test scene, not the live game.
2. Compare a static world, dynamic boxes, slopes, walls, ray casts and a four-wheel chassis.
3. Drive the chassis using custom forces from the full-scale solver at a fixed timestep.
4. Test sleep/wake, CCD, contact stability, deterministic repeatability and browser/mobile performance.
5. Compare with cannon-es under the same tests.
6. Choose exactly one physics backend; do not run both in production.

### Gate D — custom vehicle integration
1. Add wheel angular velocity/inertia and measured tyre slip.
2. Add suspension spring/damper forces and wheel contact queries.
3. Couple custom wheel forces to the selected physics backend through the adapter.
4. Validate force/torque conservation, chassis acceleration, braking, yaw, wheelspin, ABS/traction control and drift recovery.
5. Only then replace the live vehicle engine behind a feature flag. Keep an instant rollback to the old engine.

### Gate E — rendering and content pipeline
1. Establish performance budgets and graphics tiers first.
2. Integrate postprocessing selectively; preserve a clean no-effects path.
3. Prototype atmosphere/clouds and VFX independently.
4. Benchmark BVH and instancing against native Three.js features.
5. Establish a repeatable GLB transform/validation pipeline with source/optimised asset separation.
6. Build and profile each Aurelia region incrementally.

### Gate F — AI and sound
1. Prototype Yuka traffic in a closed test environment.
2. Keep AI intent separate from player and traffic vehicle physics.
3. Prototype AudioWorklet engine sound from telemetry with no third-party GPL code.
4. Test mobile audio unlock, latency, memory and CPU.

## 8. Non-negotiable compatibility and release rules

- No wholesale rewrite, no migration to React/R3F, and no replacing Three.js.
- No simultaneous physics engines in the shipped game.
- No second source of truth for vehicle tyre forces or chassis motion.
- No dependencies added solely because they are popular.
- Every new dependency must have a pinned version, license record, compatibility test, performance budget and rollback path.
- Keep player control responsive; no auto-driving.
- Run all Node tests, browser smoke tests, mobile input tests and visual checks before merging.
- Never merge or deploy while any release gate is failing or pending.
- Preserve the current main branch and existing deployed miniature game until the full-scale migration is accepted.

## 9. Immediate next implementation

Do not add all these packages yet. The next code milestone is a dependency-free physics backend contract plus a small Rapier adapter prototype in an isolated test harness. First verify the current official Rapier TypeScript binding/package and its ray-cast vehicle APIs, then measure it against our existing solver. This is the safest way to gain a real physics foundation without surrendering the custom driving model.


## 10. Additional rendering, shader and presentation repositories reviewed

These repositories are primarily visual/content tools. They do not replace the vehicle simulation or justify changing the current Three.js renderer/build setup in one step.

| Repository | Assessment | Macro Drift use / decision |
|---|---|---|
| `FarazzShaikh/THREE-CustomShaderMaterial` | MIT. Extends standard Three.js materials with custom vertex/fragment shader logic while retaining the base material's lighting/material pipeline. Has a Vanilla API as well as React integration. | **High-value candidate for a controlled visual prototype.** Use selectively for wet-road response, stylised terrain/foliage, paint/clearcoat accents, tyre marks and weather material effects where a standard PBR material needs a shader extension. Keep a plain MeshStandard/PhysicalMaterial fallback. Its `onBeforeCompile`/shader injection behaviour and exact package version must be tested against our current Three.js 0.160.0 before adoption; do not assume the current package release is compatible. Avoid per-frame changes to shader-defining props that trigger recompilation; update stable uniforms instead. |
| `ektogamat/threejs-conference` | MIT code, but its `public/` models, textures, audio and video assets are explicitly outside the code license. README describes Three.js `^0.185`, WebGPU + TSL, Vite 6, BVH, compute-driven rain/splashes, wet pavement, camera/render loop, shader warmup and performance profiles. | **Architecture and technique reference, not a drop-in dependency.** Especially useful patterns: rain collision against roofs/props, GPU rain/splash simulation, wet-surface layering, look presets, camera director, feature flags, startup shader warmup and adaptive device performance. It targets WebGPU/TSL and a much newer Three revision than our current WebGL/import-map application, so do not port its WebGPU shader nodes wholesale. Reimplement selected effects in compatible WebGL/GLSL first; consider a future WebGPU track only after renderer parity and device coverage. Audit each asset separately. |
| `FarazzShaikh/three-shader-baker` | AGPL-3.0. Bakes Three.js shader/material output into textures for reuse/export. README warns baking is synchronous, can freeze/flicker the browser, dynamic lighting/reflections are view-dependent, and animated shaders are only captured at the bake frame. | **Do not bundle or copy into the game without accepting AGPL obligations.** The workflow concept is useful for offline content authoring: bake static terrain masks, distant decorative details or static emissive/lightmap-like layers in an offline tool, then load ordinary textures at runtime. Never use it as a per-frame runtime operation or for dynamic mirror/reflection content. Prefer an independently implemented/offline baking path if licensing is not acceptable. |
| `Steve245270533/three-stylized` | Three.js-only meadow renderer; procedural terrain, instanced grass, wind animation, deterministic wildflowers and explicit GPU resource cleanup. README says it was inspired by/adapted from `cortiz2894/stylized-components`. | **Good candidate/reference for regional vegetation prototypes.** Evaluate grass/flower distribution, deterministic placement, wind response, color controls, immutable option snapshots and cleanup. Could suit Aster Highlands meadow edges and Solara coastal grass. Keep the visual language grounded in Living Cinema rather than adopting an overly toy-like/stylized look. Review source provenance and exact license before copying any implementation. |
| `Nitash-Biswas/grass-shader-glsl` | React Three Fiber project using custom GLSL and instanced procedural blades; README claims 400,000+ animated blades with Perlin-noise wind and tip-to-base gradients. | **Technique reference only.** Port the geometry/shader ideas to vanilla Three.js if useful; do not introduce React/R3F into Macro Drift. The headline blade count is not a performance guarantee for our scene/device mix. Benchmark visible blade density, overdraw, vertex cost, shadow cost and mobile thermals. Confirm repository license and any upstream shader/asset provenance before reuse. |
| `yomotsu/ribbon-geometry` | MIT. Small Three.js geometry utility generating ribbon surfaces from a CurvePath, with segment count, width, normals and twist examples. | **Useful lightweight candidate** for road-edge ribbons, guardrail/trackside strips, racing lines, skid-mark ribbons, cables and selected road markings. Validate joins, UV continuity, frame/tangent stability on tight curves and geometry disposal. For long roads, generate chunked/baked geometry rather than rebuilding every frame. |
| `protectwise/troika` / `troika-three-text` | MIT. SDF text meshes with antialiasing, on-demand glyph atlas generation, worker-based font parsing/layout, kerning, ligatures, bidi and broad Unicode support; compatible Three peer dependency documented as `>=0.125.0` for the standalone text package. | **Strong candidate for in-world text and labels.** Use for road signs, event boards, garage labels, floating race markers and readable 3D UI where DOM text is not suitable. Test font loading/atlas warmup, mobile memory, draw-call batching and disposal. Keep core HUD/menu text in DOM where it is more accessible and responsive; do not convert the entire UI to 3D text. |

### Combined rendering decisions from this batch

1. Prototype **CustomShaderMaterial** first as the likely reusable bridge between PBR materials and custom shader effects, but only after a Three 0.160 compatibility test and a no-shader fallback.
2. Use **threejs-conference** as a detailed learning/reference project for rain, wet ground, look presets, camera and performance architecture. Its WebGPU/TSL implementation is not directly compatible with our current renderer.
3. Keep **three-shader-baker** out of the shipped dependency tree unless the project explicitly accepts AGPL-3.0; static/offline baking remains a useful production technique.
4. Prototype **three-stylized** and the GLSL grass approach in an isolated Aster meadow scene; compare against simple instanced meshes and use aggressive distance/visibility budgets.
5. Evaluate **ribbon-geometry** for procedural road/trackside geometry and **troika-three-text** for 3D world signage, each behind a small test and explicit disposal lifecycle.
6. None of these repositories has been added as a runtime dependency or copied into the game in this review. The current CDN import-map app remains untouched by this research pass.
