# Vehicle Customisation, Livery and Showroom Research

## Product target

Macro Drift is a PC-first driving game. PC is the final platform and receives the full vehicle presentation budget: detailed geometry, layered automotive paint, high-quality reflections, optional SSR/bloom, studio lighting, animated panels and detailed livery editing. Mobile is a temporary development/test surface only; retain basic load/input smoke coverage where practical, but do not constrain the PC product to mobile-first visual or feature limits.

## Existing project baseline (important)

The current vehicle implementation in `src/main.js` is procedural Three.js geometry, not a modular GLB vehicle pipeline. `makeCar()` creates named groups such as `bodywork`, `aero`, `engineBay`, `exhausts`, wheel pivots and material instances. The existing Apex Garage already has:
- Full-screen 3D tuning studio and turntable/showroom rig.
- Paint & Wrap, Body & Aero, Wheels & Stance, Engine & Dyno tabs.
- A tested, data-driven part catalog and compatibility/fitment validation in `src/apexModSystem.js`.
- Persistent builds and tyre condition/temperature via `src/garagePersistence.js`.
- Procedural wheel/body/aero changes and live performance stats.

This is a useful foundation. Do not replace it with a new garage framework or assume the current vehicle assets are split GLBs. First audit the generated scene graph and current vehicle dimensions. Preserve the current vehicle IDs and builds.

## Reference review and adoption decisions

### Parts, paint, wraps and decals

- **lukaizj/car-mod-saas** — useful Blender-to-GLB slot workflow and Meshopt/WebP optimisation case study. It is a Next.js/React Three Fiber SaaS, not a drop-in for the current vanilla Three.js app. Adopt the asset-authoring principle: stable named slots, consistent origins/axes, wheel pivots, material IDs, collision proxy and a manifest. Do not transplant its React stack or shell scripts blindly. The reported 22.7 MB to 3.9 MB result is a repository claim, not a measured Macro Drift result.
- **kennylo-can/firefly-wrap-tool** — useful reference for a self-contained vanilla Three.js livery editor. Inspect its source and license before copying code. Its workflow is closer to the current runtime than the React SaaS reference.
- **spite/THREE.DecalGeometry** — MIT. Strong candidate for projected livery decals. Its local attachment, angle rejection and live update ideas are useful, but verify the exact exported API and compatibility with the project's Three.js 0.160.0 before adoption. Projected decals need panel-aware targets and clipping/angle constraints; avoid projecting across windows, tyres, panel gaps or sharp edges. Prefer persistent panel-local decal transforms so stickers follow moving parts and remain stable after the car moves.
- **studio-public-demos/car-concept-3d-dashboard** — MIT. Useful reference for glTF material variants, clearcoat/iridescence and animated inspection panels. It is a reference implementation, not proof that the existing procedural cars can use GLTF material variants without an asset pipeline.
- **aditano/tesla-studio** — GPL-3.0. Valuable feature and UX reference for exterior/interior finishes, articulated parts and procedural reflections. Do not copy or bundle its code into Macro Drift unless the project explicitly accepts GPL obligations. Use original implementations of the ideas.

### Showroom and automotive presentation

- **alphardex/su7-replica** — inspect its source/license before reuse. Good visual reference for glossy floor presentation, studio light sweeps and multi-layer paint. Recreate the principles in the existing showroom rather than transplanting an unverified stack.
- **ASouthernCat/Porsche911-carshow-threejs** — live CubeCamera/CubeRenderTarget environment-map technique is useful for a PC showroom. Use a controlled update cadence and render-target resolution; do not update expensive captures every frame or allow the capture camera to recursively see its own reflective surfaces.
- **ASouthernCat/simple-muscle-car** — MIT. Useful reference for vehicle presentation, reflections and volumetric lighting. Evaluate each effect independently and profile it; avoid enabling all effects during gameplay by default.
- **ektogamat/lensflare-threejs-vanilla** — CC0-1.0. Candidate for subtle, occlusion-aware headlight and low-sun flare. Keep flare restrained and disable or reduce it when it obscures the road or HUD.
- **ektogamat/mesh-reflector-setup** — reflective floor reference; inspect source/license before reuse. For showroom floors, prefer a bounded planar reflection or controlled render target with roughness/fade rather than a giant mirror.

### HUD and garage interface

- **Mikhus/canvas-gauges** — MIT. Optional reference/library for canvas gauges, but do not replace the game's established HUD wholesale. Custom gauges can be drawn in existing DOM/canvas UI and must stay legible at PC resolutions.
- **octavia-23/ApexWall-ai** — telemetry UX reference for RPM shift LEDs, speed, G-G display, track map and tyre status. Reuse concepts only after inspecting source and licensing; avoid importing its AI/telemetry backend.
- **jv4v2nw88z-hue/VibePixleRalley** — useful vanilla JS + canvas reference for separating menus and an in-game dashboard. It is a prototype-quality reference; benchmark before borrowing.
- **laforetbrut/v-hud-fivem** — Apache-2.0 front-end reference; Lua/server framework is irrelevant. Study the HTML/CSS gauge and tell-tale patterns, not its game integration.
- **P4nitentOne/alt0-GTspeedometer** — MIT. Useful CSS gauge animation reference; FiveM integrations are not needed.
- **Geckomacabre/Lenonida_customs** — GPL-3.0. Good mod-shop interaction reference, but do not copy/bundle GPL code without an explicit licensing decision.

## Recommended Macro Drift architecture

### 1. Keep one source of truth for each vehicle build

Extend the existing `ApexModSystem` rather than creating a second part catalog. Separate the build data into:
- Performance/fitment state (existing engine, tyres, brakes, suspension, wheel fitment and aero stats).
- Visual finish state (body paint, finish layers, wrap preset, livery/decal placements, wheel finish, glass tint and interior trim).
- Asset capability manifest (which parts/panels/material slots are actually present on that vehicle).

Cosmetic changes must not silently change physics. Only performance parts already represented by validated performance properties may affect vehicle dynamics. Visual carbon wrap is not a weight reduction; a real carbon body panel upgrade may be a separate performance part with explicit mass data.

### 2. Modular part slots

For future authored vehicle models, standardise slot names and local transforms before modelling/export:
- `body.shell`, `body.hood`, `body.roof`, `body.frontBumper`, `body.rearBumper`, `body.fenders`, `body.sideSkirts`
- `aero.frontSplitter`, `aero.rearWing`, `aero.diffuser`
- `wheel.FL`, `wheel.FR`, `wheel.RL`, `wheel.RR`, plus brake/caliper slots
- `glass.front`, `glass.side`, `glass.rear`, `interior.*`

Each vehicle manifest should define supported slots, default part IDs, compatible options, pivot/origin conventions, material IDs, bounding dimensions, and asset version. Unsupported slots should be hidden in the UI rather than presented as selectable but non-functional.

Do not start replacing the procedural models with GLBs until the first representative full-scale car has a Blender-authored, validated, swappable-part asset and its geometry has been measured. Preserve procedural models as rollback/greybox until visual and driving acceptance passes.

### 3. Paint and wrap stack

Implement paint as layered PBR material parameters, not a flat colour-only swap:
1. Base coat hue/colour and metallic response.
2. Metallic flake / pearl variation at close range.
3. Clearcoat intensity and clearcoat roughness.
4. Optional secondary colour for two-tone roofs, mirrors and accents.
5. Optional carbon, brushed metal or satin finish as material presets.

Wraps should be reusable material presets with scale, orientation, colour and finish. Avoid changing shared materials across multiple cars accidentally: clone per-vehicle/per-panel materials or use controlled shared material instances with explicit ownership and disposal.

### 4. Decal/livery editor

Use a data-first decal representation before building the full editor. Each placement needs:
- Unique decal ID and source graphic ID.
- Target vehicle panel/mesh ID.
- Panel-local position, rotation and scale.
- Projection normal / orientation and angle limit.
- Layer order, opacity, tint and optional mirrored-side flag.
- Optional race-number/text metadata.

The editor should support select, move, rotate, scale, mirror, layer order, undo/redo, remove, and save/load. Add snap-to-panel and safe-area guides. Keep decals attached to local panel coordinates so vehicle animation does not detach them. Avoid uncontrolled draw-call growth by atlasing decals or merging static placements per panel where possible. Provide a clean removal/disposal path for geometry and materials.

### 5. Showroom and inspection

Use a garage-only PC quality profile:
- High-quality studio key/fill/rim lighting and a physically grounded floor.
- Bounded live environment capture for paint/glass; update on camera/vehicle/lighting changes, not every gameplay frame.
- Optional SSR and bloom with quality toggles; do not require them for the base render.
- Close-up camera presets for front, side, rear, wheel, engine bay and cockpit.
- Animated doors/hood only when the asset has authored pivots.
- Photo mode with controlled exposure, depth of field and optional light sweeps.
- Reflection probe and render-target memory budgets, with cleanup when leaving the garage.

### 6. Performance and build pipeline

The current app uses a CDN import-map Three.js 0.160.0 setup, not a React/Vite GLB pipeline. Keep this architecture intact for now. For new authored GLBs:
- Run glTF inspection and validation offline.
- Use Meshopt/Draco only after comparing decode time and final size.
- Use KTX2/Basis for GPU texture delivery where supported; WebP can help ordinary colour maps but is not a universal replacement for normal/roughness/metalness maps.
- Preserve source .blend and source GLB; emit optimised derivatives to a separate directory.
- Keep texture colour spaces correct and use explicit material slot names.
- Measure real model sizes, GPU memory, draw calls, load time and frame time on the target PC profile.
- Do not introduce a build system or framework switch as part of a vehicle customisation feature.

## Delivery order and acceptance gates

1. **Audit current scene graph** — list each vehicle's body, wheel, glass, trim, aero and material nodes; measure actual dimensions and identify what is currently shared/procedural.
2. **Finish visual paint state** — separate visual finish from physics tuning, persist it, and test isolation across all four vehicles.
3. **Panel-aware decals** — prototype one race number and one stripe on a single body panel; verify panel attachment, no bleed onto adjacent surfaces, live transform updates, save/load and cleanup.
4. **Part-slot prototype** — build one interchangeable wheel or spoiler with authored pivot/origin; confirm it fits, animates and can be reverted.
5. **Representative modular GLB** — only after Blender asset conventions are documented, create one vehicle with a few swappable parts and inspect it in the existing garage.
6. **PC showroom upgrade** — add bounded reflections, material closeups, photo mode and inspection animations, profiling each effect.
7. **Full editor UX** — decals, wraps, wheel finishes, livery layers, presets, undo/redo and garage save compatibility.

Acceptance requires: no physics changes from cosmetic selections; all four existing vehicle builds still load; save data remains backward-compatible; decals stay on the correct panel while the vehicle animates; no material cross-contamination between cars; no resource leaks after repeated garage entry/exit; PC visual quality passes; and the driving browser smoke test remains green. Mobile checks are compatibility smoke tests only, not the visual target.

## Licensing notes

Confirmed repository metadata: `spite/THREE.DecalGeometry` MIT; `studio-public-demos/car-concept-3d-dashboard` MIT; `ASouthernCat/simple-muscle-car` MIT; `aditano/tesla-studio` GPL-3.0; `ektogamat/lensflare-threejs-vanilla` CC0-1.0; `Mikhus/canvas-gauges` MIT; `laforetbrut/v-hud-fivem` Apache-2.0; `P4nitentOne/alt0-GTspeedometer` MIT; `Geckomacabre/Lenonida_customs` GPL-3.0. For repositories with no license detected in repository metadata, treat code as all-rights-reserved until the actual LICENSE file is inspected. Never assume a public repository is reusable. Verify transitive dependencies and asset licenses separately.
