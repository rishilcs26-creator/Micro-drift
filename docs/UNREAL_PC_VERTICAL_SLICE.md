# MACRO DRIFT — Unreal Engine PC vertical slice

## Dual-track policy

- Unreal Engine 5 is the primary PC production and downloadable-build target.
- Three.js remains the browser preview and rapid regression/playtest path. Keep its existing game loop, controls and GitHub Pages preview alive while features are ported and compared.
- The browser preview is not the final PC graphics or performance benchmark.
- Do not claim the Unreal game is playable, packaged, visually matched or performance-validated until an Unreal Editor build and a packaged Windows build have actually been run on target hardware.

## Project

Open Unreal/MacroDrift/MacroDrift.uproject with Unreal Engine 5.6 or a compatible later UE5 installation. Generate IDE project files from the project file, then build the MacroDriftEditor target.

The initial C++ module provides a default game mode, a temporary physics-driven test pawn, a road-level third-person spring-arm chase camera, keyboard throttle/steering/handbrake/boost bindings, PC-oriented DX12 and Shader Model 6 defaults, and a high scalability preset. An obvious engine-cube placeholder means the first editor launch does not depend on imported assets.

This pawn is a controls/camera/physics smoke-test scaffold, not the final car simulation. It uses one rigid body and does not model tyres, suspension, wheel contact, differential behaviour or a Chaos Vehicle setup. Replace it with a Chaos Vehicles-based vehicle after the first imported vehicle has been inspected and calibrated in-editor.

## First vertical-slice sequence

1. Open the project in Unreal Editor and allow shaders and Derived Data Cache to build.
2. Create a full-scale asphalt test map with a straight, a banked corner and a drift loop. Keep the camera at believable road level.
3. Import the four original vehicle GLBs from the existing vehicle-models-v1 GitHub Release archive. Use Unreal's Interchange glTF importer; preserve source textures and keep untouched source copies. The GLBs are high-triangle-count assets, so profile Nanite suitability and collision separately instead of enabling complex collision on the render mesh.
4. Verify each vehicle's forward axis, wheel pivots, ground clearance, dimensions and material slots before setting its final transform. Do not auto-rotate based on a bounding-box guess.
5. Build a Chaos Vehicle pawn with four wheel classes, suspension, tyre friction curves, steering, differential and handbrake tuning. Validate wheel contact and mass distribution before adding drift assists.
6. Port current game input/actions and camera feel; keep Three.js as the rapid comparison build during this stage.
7. Add the first full-scale environment blockout, then upgrade materials, lighting, reflections, shadows, atmosphere and road surface detail.
8. Package a Windows Development build for internal testing. Call it a downloadable prototype only after the packaged executable has been created and launched successfully.

## PC validation gate

Record CPU, GPU, RAM, driver, resolution, build configuration, map, weather and graphics preset. Capture average FPS and 1% low, game-thread/render-thread/GPU frame times, VRAM/system memory, shader compilation stutter, vehicle physics stability and camera collision.

Use Unreal Insights and GPU profiling on the packaged build, not just Play In Editor. Target a stable 60 FPS baseline on the agreed PC class, then scale for high-refresh displays. No performance target is achieved until measured.

## Asset policy

The original GLBs are the source of truth for vehicle appearance. Existing Three.js wheel recovery and fit diagnostics are useful references, but Unreal import must be independently checked. AI-generated turntable texture sheets are not UV atlases and must not be assigned directly to the GLB UVs. Do not replace embedded GLB materials until UV-compatible maps are produced and reviewed.

## Build and deployment policy

The web preview remains on GitHub Pages. Keep GitHub PR review and automated checks. Do not add or trigger Netlify workflows, deployments, previews or build hooks.
