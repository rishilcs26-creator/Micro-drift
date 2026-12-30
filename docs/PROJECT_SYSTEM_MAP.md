# MACRO DRIFT — Living Project System Map

> Maintained in the repository. Refresh the complete file/test inventory with `node scripts/generateProjectSystemMap.mjs`. This map distinguishes implemented source, automated checks, runtime proof and planned direction; a module existing is not proof that its feature is finished.

## Product north star

- **Game:** premium, full-scale open-world driving and drifting experience.
- **Primary target:** high-end PC visual fidelity and performance. Mobile support is compatibility/secondary, not the quality target.
- **Active technology:** Three.js / WebGL browser build.
- **Long-term technology direction:** Unreal Engine migration when a Windows development environment is available; do not interrupt current Three.js delivery to pretend this migration has happened.
- **Player promise:** drive anywhere, not just on a small circuit; discover connected roads, varied terrain, settlements, mountains, water, weather and off-road routes.
- **Vehicle promise:** four original supplied GLB cars, embedded textures preserved, credible wheel/suspension/tyre/powertrain behaviour and satisfying drift control.
- **Quality rule:** build complete coherent milestones, integrate across systems, regression-test, inspect runtime and benchmark. Do not count isolated code additions as finished game content.

## Whole-game mind map

```mermaid
mindmap
  root((MACRO DRIFT))
    Product direction
      PC-first premium open world
      Free drive and drifting
      Full-scale destinations
      Original four-car garage
      Future Unreal migration
    Runtime
      Three.js renderer
      Main game orchestrator
      Game loop and lifecycle
      Input and player state
      Cameras and HUD
      Garage and persistence
    World
      11 destination identities
      10 km by 10 km terrain envelope
      500 m terrain planning tiles
      Road network and shoulders
      Bridges and roadside infrastructure
      Districts and architecture
      Mountains cliffs and geology
      Forests grass and wildflowers
      Streams pools waterfalls
      Discoveries and wildlife
      Weather day night and fog
    Vehicle simulation
      Powertrain and torque distribution
      Transmission and clutch
      Tyres grip combined slip and wear
      Brakes ABS and thermal fade
      Suspension alignment and damping
      Aero and steering
      Drift recovery and stunt scoring
      GLB loading grounding and wheel diagnostics
    Visual presentation
      PC cinematic lighting
      Cascaded shadows
      Reflections and HDR post-processing
      PBR road and terrain materials
      Foliage translucency and wind
      Water rain spray and wetness
      Drift smoke heat haze and skid marks
    Autonomous QA
      200 agents per map
      14 by 14 sweep allocation
      50 by 50 measured heatmap
      Spatial-hash neighbour queries
      Collision avoidance
      Physical reverse recovery
      Terrain-costed rejoin
      Persistent browser-local intel
    Validation and delivery
      Node regression suite
      Vehicle asset validation
      Wheel geometry diagnostics
      GitHub Actions
      GitHub Pages
      Browser runtime and PC benchmarks
```

## Runtime architecture and data flow

```mermaid
flowchart TD
  HTML[index.html and CSS] --> MAIN[src/main.js]
  MAIN --> MAPS[src/maps.js: map definitions and road layouts]
  MAIN --> WORLD[buildWorld: selected-map lifecycle]
  WORLD --> TERRAIN[Terrain plan, height and surface samplers]
  WORLD --> ROADS[Roads, bridges, shoulders, structures and colliders]
  WORLD --> NATURE[Mountains, geology, vegetation, water and wildlife]
  WORLD --> WEATHER[Weather, day/night, wind, fog and wetness]
  WORLD --> SCENE[Three.js scene and render resources]
  MAIN --> ENGINE[src/engine.js: production vehicle physics]
  ENGINE --> TYRES[Tyre forces, grip, slip, pressure, wear and heat]
  ENGINE --> POWER[Engine, torque, differential and transmission]
  ENGINE --> BRAKES[Brake distribution, ABS and thermal state]
  ENGINE --> SUSP[Suspension, wheel loads, aero and steering]
  MAIN --> PLAYER[Input, camera, HUD and garage state]
  PLAYER --> ENGINE
  SCENE --> RENDER[PC graphics profile, shadows, reflections and post FX]
  ENGINE --> RENDER
  MAIN --> FLEET[200-car map QA fleet]
  MAPS --> COVERAGE[14x14 off-road sweep route planner]
  TERRAIN --> FLEET
  ROADS --> FLEET
  FLEET --> HEAT[50x50 actual-visited-cell heatmap]
  FLEET --> RECOVERY[Spatial hash, avoidance and physical recovery]
  FLEET --> INTEL[Incidents, samples, per-agent metrics and export]
  TESTS[186+ Node test files] --> CI[GitHub Actions]
  CI --> MERGE[Validated merge to main]
  MERGE --> PAGES[GitHub Pages deployment]
```

## Repository size and code families

Repository inventory at the time this map was authored: **196 JavaScript source modules** and **186 Node regression test files**. The generator maintains exact counts and a full file-level inventory.

| System family | Main entry points / representative modules | Responsibility |
|---|---|---|
| Game orchestration | `src/main.js` | Scene construction, selected-map lifecycle, input/state wiring, simulation tick, rendering, UI and integration. |
| Map definitions | `src/maps.js` | Eleven destination identities, route data, free-drive road spines, map/world scale. |
| World geometry | `src/mapTerrainSystem.js`, `src/mapDistrictSystem.js`, `src/mapStructureSystem.js`, `src/mapLandmarkSystem.js` | Terrain boundaries, districts, destination structures and landmarks. |
| Open-world terrain | `src/openWorldTerrain.js`, `src/openWorldTerrainBlend.js`, `src/openWorldTerrainRelief.js`, `src/terrainContact.js` | Surface regions, blended materials, elevation and tyre-ground contact. |
| Roads and infrastructure | `src/openWorldRoad*.js`, `src/openWorldRetainingWalls.js`, `src/roadsideInfrastructure.js`, `src/roadsideLighting.js` | Road geometry, shoulders, barriers, markings, cuttings, drainage, reflectors, lamps and bridges. |
| World collisions | `src/openWorld*Collision.js` | Static collision proxies for scenery, cliffs, buildings, roadside assets and other world structures. |
| Mountains and ecology | `src/openWorldMountain*.js`, `src/openWorldGeology.js`, `src/openWorldTreeSpecies.js`, `src/openWorldGrass.js`, `src/openWorldShrubs.js`, `src/openWorldWildflowers.js` | Mountain belts, cliffs, strata, meadows, streams, forest and ground vegetation. |
| Water and weather | `src/openWorldWeather.js`, `src/openWorldMist.js`, `src/openWorldStreamFlow.js`, `src/openWorldWaterfallFlow.js`, `src/openWorldTireSpray.js` | Weather states, wind, rain, fog, water motion, spray and wet-road response. |
| Discovery and world life | `src/openWorldDiscoveries.js`, `src/openWorldDiscovery*.js`, `src/openWorldScenicStops.js` | Discoverable sites, landscape transitions, wildlife, scenic stops and journal data. |
| Vehicle core | `src/engine.js`, `src/vehicle3dPhysics.js`, `src/macroDriftDrivingSystem.js` | Vehicle state, physical simulation and driving integration. |
| Tyres and suspension | `src/tire*.js`, `src/tyre*.js`, `src/wheelContactPhysics.js`, `src/suspension*.js`, `src/antiRollBar.js` | Tyre forces, contact patch, pressure, wear, heat, wheel loads, alignment and suspension response. |
| Powertrain and brakes | `src/v8Powertrain.js`, `src/transmission*.js`, `src/driveTorqueDistribution.js`, `src/brake*.js`, `src/absController.js` | Engine, gearing, torque delivery, differential behaviour, braking and thermal protection. |
| Vehicle assets | `src/referenceVehicleModels.js`, `src/vehicleWheelSegmentation.js`, `src/vehicleGrounding.js`, `src/vehiclePBR*.js`, `scripts/*Vehicle*.mjs` | Original GLB loading, wheel diagnostics, fit/grounding, PBR finish and mobile LOD pipeline. |
| PC visual quality | `src/pc*.js`, `src/postProcessing.js` | PC graphics profiles, adaptive resolution, GPU timing, cascaded shadows, reflections, fog, heat haze and volumetric smoke. |
| Player/gameplay | `src/inputControls.js`, `src/viewCameras.js`, `src/rivalAI.js`, `src/raceProgression.js`, `src/route*.js`, `src/stunt*.js` | Driving input, camera modes, rival drivers, race flow, routes, recovery and stunts. |
| QA and diagnostics | `src/simBot.js`, `src/worldDriveQa.js`, `src/sessionDiagnostics.js`, `src/startupDiagnostics.js`, `src/openWorldTestFleet.js` | Runtime checks, telemetry, automated driving, fleet reports and failure diagnostics. |
| Build and validation | `scripts/*.mjs`, `tests/*.test.mjs`, `.github/workflows/*.yml` | Asset intake, code checks, regression tests, vehicle diagnostics and deployment. |

## Destination roster

- Alpine Valley — `desk`
- Coastal Expressway — `pencil`
- Canyon Switchbacks — `domino`
- Midnight Forest — `watch`
- Lakeside Highlands — `painter`
- Sunset Coast — `vinyl`
- Redwood Pass — `carpenter`
- Old Town District — `scholar`
- Industrial Port — `mechanic`
- Golden Plains — `breakfast`
- Mountain Frontier — `attic`

## Autonomous map QA contract

- **Fleet size:** 200 independent production-physics probes for each selected open-world map.
- **Route allocation:** deterministic 14 × 14 grid with serpentine off-road sweeps. This describes planned routes, not measured coverage.
- **Coverage measurement:** separate 50 × 50 visited-cell grid with visit counts and first/last visit times.
- **Scheduling:** adaptive, time-sliced work budget. QA engines are independent of the player vehicle.
- **Avoidance:** local spatial hash broadphase and bounded neighbour queries.
- **Recovery:** controlled reverse first, then static-collider and terrain/surface-cost checked local route rejoin. No route-clock teleport shortcut.
- **Intel:** bounded samples/incidents, per-agent metrics, performance timings and map-specific history.
- **Storage boundary:** reports persist in browser localStorage and can be exported. They are not automatically uploaded to ChatGPT or a remote server.

## Current scale and world-density audit

- Open-world terrain is planned over a **10 km × 10 km** envelope in **500 m** planning tiles (20 × 20 tiles).
- The authored free-drive road spines in `src/maps.js` are currently much more concentrated around the central destination area than the full terrain envelope. The terrain envelope is large, but that alone does not make the entire map geographically rich or densely explorable.
- The QA fleet is deliberately spread over the full 10 km envelope. Its heatmap must therefore be interpreted alongside actual terrain mesh, slope, obstacle and playable-boundary data. A visited grid cell is not proof that all subregions or routes in that cell are traversable.
- Next world milestone: audit each map's actual road/terrain extents, identify under-populated regions, and build connected geography and meaningful destinations across the available space before adding another layer of small cosmetic props.

## Test and evidence map

The suite currently contains 186 `.test.mjs` files. Important test families include:

| Test family | Representative files | What it checks |
|---|---|---|
| Vehicle dynamics | `engine.test.mjs`, `vehicle3dPhysics.test.mjs`, `handlingRegressionMatrix.test.mjs`, `repeatedDriftCycles.test.mjs` | Deterministic engine behaviour, vehicle physics and handling regressions. |
| Tyres, brakes and suspension | `tireContactPatch.test.mjs`, `combinedSlip.test.mjs`, `brakeThermals.test.mjs`, `suspensionGeometry.test.mjs` | Component-level dynamics and thermal/geometry contracts. |
| Open-world maps | `openWorldTerrain.test.mjs`, `openWorldLandscape.test.mjs`, `openWorldRoadInfrastructure.test.mjs`, `openWorldArchitecture.test.mjs` | Deterministic plans, geometry contracts and world-system integration. |
| World collisions | `openWorldSceneryCollisionIntegration.test.mjs`, `openWorldMountainCliffCollision.test.mjs`, `openWorldRoadsideCollision.test.mjs` | Collision proxy generation and source integration. |
| Autonomous QA | `openWorldCoveragePlan.test.mjs`, `openWorldTestFleet.test.mjs`, `openWorldFleetAvoidance.test.mjs` | Route generation, scheduling, coverage, avoidance and recovery contracts. |
| PC visuals | `pcCinematicLighting.test.mjs`, `pcCascadedShadows.test.mjs`, `pcVehicleReflections.test.mjs`, `postProcessing` tests | Rendering configuration and lifecycle contracts. |
| Vehicle asset pipeline | `referenceVehicleModels.test.mjs`, `vehicleWheelSegmentation.test.mjs`, `vehicleAssetDiagnostics.test.mjs` | Asset references, wheel isolation and diagnostics. |
| Input and cameras | `photoModeControls.test.mjs`, `viewCameras.test.mjs`, `joystick-touch.test.mjs` | Input and camera interaction contracts. |

**Important distinction:** Node tests do not render the game, compile all WebGL shader variants, verify actual in-browser collision feel, prove visual quality or benchmark target-PC GPUs. Those require browser runtime inspection and hardware profiling.

## CI and release workflows

- `.github/workflows/validate.yml` — JavaScript syntax and complete Node regression suite for build branches and pull requests.
- `.github/workflows/vehicle-regression.yml` — vehicle module syntax and complete regression suite.
- `.github/workflows/vehicle-geometry-diagnostics.yml` — downloads pinned original GLBs, validates package and publishes wheel-geometry diagnostics.
- `.github/workflows/mobile-assets.yml` — generates and verifies mobile GLB LODs; secondary compatibility pipeline.
- `.github/workflows/static.yml` — main-branch GitHub Pages deployment; includes validation and original-vehicle asset installation.
- `.github/workflows/pages.yml` — legacy manual-only deployment workflow.
- `.github/workflows/jekyll-gh-pages.yml` — legacy workflow; inspect before changing deployment ownership.

**Release gate:** do not share a preview until the GitHub Pages deployment for the exact merged commit is completed successfully.

## Known gaps and next milestones

1. **World geography and density:** expand connected roads, settlements, terrain features and discoverable destinations across the full map envelope. The central road spines and full terrain envelope need a deliberate scale/density audit per map.
2. **Terrain traversability:** validate slopes, cliffs, water boundaries, tree/building collisions, road cuttings, retaining walls, bridges and off-road recovery as one coherent collision system.
3. **Vehicle runtime:** inspect all four original GLBs in the actual browser; validate scale, ground contact, wheel pivots/axes, suspension travel and articulation before enabling wheel animation.
4. **Driving quality:** test braking, acceleration, drift initiation/release, surface changes, jumps, collisions, recovery and long sessions with repeatable telemetry.
5. **Visual world finish:** create distinctive art direction per destination, high-density but coherent vegetation/architecture, cinematic lighting, PBR surfaces, water, weather and atmosphere.
6. **PC performance:** profile CPU/GPU frame time, memory, draw calls, shadow/reflection costs, LOD and culling on representative PC hardware. Do not infer performance from source tests.
7. **Release confidence:** complete CI, browser playtest, map-switch/restart/pause regressions, asset validation and exact-commit deployment.

## Refresh the complete file-level map

From the repository root:

```sh
node scripts/generateProjectSystemMap.mjs
```

The generator scans all `src/`, `tests/`, `scripts/`, `docs/` and workflow files, follows local JavaScript imports from the main runtime entrypoints, and links tests to modules they directly import. It emits the complete module and test inventories so this map can be kept current as the project grows.
