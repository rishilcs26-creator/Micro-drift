# MACRO DRIFT — Unreal Engine PC vertical slice

## Production direction

Unreal Engine 5 is the primary production path for the downloadable Windows PC game. Three.js remains the browser comparison and rapid regression track; it is not the final PC graphics or performance benchmark.

The visual target is the agreed MACRO DRIFT standard: full-scale, grounded automotive realism with a premium cinematic motorsport finish. Preserve the original vehicles' silhouettes, proportions, embedded textures, liveries and identity. The world must read as a believable large-scale place, not a toy diorama or miniature circuit.

## Project

Open `Unreal/MacroDrift/MacroDrift.uproject` with Unreal Engine 5.6 or a compatible later UE5 installation. Generate IDE project files, then build the MacroDriftEditor target.

The current C++ module is a bootstrap scaffold: a temporary rigid-body pawn, keyboard input and road-level third-person camera. The cube mesh and simplified rigid-body controls are deliberately temporary. They are not the final vehicle, art direction or physics implementation.

## Visual quality contract

- **Vehicles:** import the original GLBs as source-of-truth assets; preserve embedded textures and material identity. Validate scale, forward axis, wheel pivots, wheel separation, ground clearance and material slots per car. Do not replace source materials or infer wheel pivots from a bounding box.
- **Materials:** physically based automotive paint, glass, rubber, metals, asphalt, concrete, soil, rock and foliage. Use measured material response and restrained clearcoat; avoid plastic-looking over-gloss, oversaturated colours and generic flat materials.
- **Lighting:** physically plausible sun/sky progression, high-quality indirect illumination, contact grounding, stable high-resolution shadows and reflection capture. Lumen and Virtual Shadow Maps are the baseline; hardware ray tracing remains an optional measured tier, not a hard requirement.
- **Environment:** full-scale roads, terrain, buildings, bridges, vegetation and distant horizons. Use coherent biome-specific vegetation, terrain layering, road-edge detail, natural rock profiles and atmospheric depth. Preserve road readability and sightlines at driving speed.
- **Atmosphere and post:** controlled exposure, cinematic but natural colour grade, distance fog, weather, wet-surface response, tyre smoke, dust, spray and heat shimmer. Effects must be tied to world conditions and vehicle state rather than permanently enabled decoration.
- **Camera:** believable road-level chase framing with stable follow, collision avoidance and speed-sensitive response. Cockpit and cinematic views remain part of the broader direction.
- **Scale and detail:** no miniature proportions, floating props, repeated obvious silhouettes or low-detail placeholder geometry in a quality-gated release.
- **Performance:** high-end PC first. Preserve a scalable path, but do not reduce the PC target to mobile constraints. A stable 60 FPS baseline is a validation target, not a claim, until measured on declared hardware.

## Rendering baseline

The project config enables DX12 / SM6, Lumen GI and reflections, Nanite support, Virtual Shadow Maps, TSR and high texture anisotropy. These are project defaults, not proof that every feature is optimal for every asset or GPU. Hardware ray tracing is not forced on. Nanite, collision, translucency, foliage and shadow costs must be profiled independently.

## Vehicle physics migration

The temporary pawn is not a substitute for vehicle dynamics. The production vehicle must use Chaos Vehicles with four independently validated wheel contacts, suspension travel, tyre friction curves, steering geometry, differential behaviour, mass distribution, handbrake response and drift tuning. verify scale, forward axis, wheel pivots, wheel meshes and ground clearance for each original car before enabling articulation; body panels, axles and brake assemblies must not rotate as wheels.

## Vertical-slice sequence

1. Compile and launch the UE5 project in the editor; record engine version and build configuration.
2. Create a full-scale asphalt proving ground with a straight, banked corner, hairpin and drift loop.
3. Import and inspect one original GLB first. Preserve source files and textures; verify scale, axes, wheel hierarchy and material slots before authoring collision.
4. Establish a Chaos Vehicle setup and validate suspension, contact, steering and handbrake before drift assists.
5. Match camera framing and core input feel against the Three.js comparison track.
6. Build one complete environment slice to the visual quality contract before expanding world coverage.
7. Profile CPU, GPU, memory, shader compilation and frame pacing in a packaged Windows Development build.
8. Promote to a downloadable prototype only after the packaged executable has been launched and tested.

## Validation gates

Record CPU, GPU, RAM, driver, resolution, build configuration, map, weather and graphics preset. Capture average FPS, 1% low, game-thread/render-thread/GPU frame times, VRAM/system memory, shader stutter, vehicle stability and camera collision. Use Unreal Insights and GPU profiling on a packaged build, not only Play In Editor.

The GitHub Node suite can validate repository contracts but cannot compile Unreal C++ or validate rendered output. UE compilation, editor launch, shader compilation, visual matching and target-PC benchmarks remain explicitly unverified until run in an Unreal-capable environment.

## Asset and deployment policy

Original GLBs remain the vehicle appearance source of truth. Do not assign generated turntable sheets as UV textures. Keep untouched source assets. Three.js remains on GitHub Pages for browser comparison. Do not add or trigger Netlify workflows, builds, previews or deployments.
