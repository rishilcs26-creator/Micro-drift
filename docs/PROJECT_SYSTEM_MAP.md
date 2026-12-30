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
      Player-centred four-level terrain chunk LOD
      Hysteresis-stabilized LOD transitions
      Near-player prioritized terrain rebuild queue
      Maximum two chunk geometry rebuilds per physics tick
      500 m spatial vegetation batches
      Distance and hysteresis visibility budgets
      Far-field vegetation density LOD proxies
      500 m cell-based building detail and silhouette LOD
      Deterministic representative instance sampling
      Connected regional road graph
        Inner distributor loop
        Eight radial arterials
        Outer regional loop
        Eight local access loops
        Feeder roads to destination streets
      Road network and shoulders\n      Grade-limited procedural road-to-terrain tie-ins\n        Flat road-clearance datum\n        Configurable maximum roadside rise\n        Quintic C2 fade continuity
      Bridges and roadside infrastructure
      Districts and architecture
      Mountains cliffs and geology
      Forests grass and wildflowers
      Streams pools waterfalls
      Discoveries and wildlife
      Weather day night and fog
      Coherent wind gust fronts and directional shear
      Rain and mist driven foliage turbulence
      Pooled wind-driven rain impact splashes
      Wind-coupled stream pool and waterfall surface glints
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
      15 by 14 unique-sector sweep allocation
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
  TERRAIN --> HEIGHT[Shared rendered terrain height sampler]
  TERRAINLOD --> STREAM[Near-player prioritized terrain rebuild queue: max two chunk builds per physics tick]
  NATURE --> VEGETATIONLOD[Far-field density proxies: deterministic representative instance subsets]
  WORLD --> ARCHLOD[500 m building cells: detailed architecture to far silhouette proxies]
  ARCHLOD --> SCENE[Render-only LOD; full collision geometry retained]
  VEGETATIONLOD --> SCENE
  STREAM --> SCENE\n  TERRAIN --> TERRAINLOD[100 regional terrain chunks: four LOD levels with transition hysteresis]\n  NATURE --> SCENERYLOD[500 m spatial batches and distance-aware visibility budgets]\n  TERRAINLOD --> SCENE\n  SCENERYLOD --> SCENE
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
  MAPS --> COVERAGE[15x14 unique-sector off-road sweep route planner]
  FLEET --> LEDGER[Per-map cumulative observed coverage across saved sessions]
  LEDGER --> COMPLETION[Separate sampled coverage and validation gate status]
  HEIGHT --> PLAYER[Player rendered ground elevation]
  HEIGHT --> FLEET
  TERRAIN --> FLEET
  ROADS --> FLEET
  FLEET --> HEAT[50x50 actual-visited-cell heatmap]
  FLEET --> RECOVERY[Spatial hash, avoidance and physical recovery]
  FLEET --> INTEL[Incidents, samples, per-agent metrics and export]
  TESTS[190 Node test files] --> CI[GitHub Actions]
  CI --> MERGE[Validated merge to main]
  MERGE --> PAGES[GitHub Pages deployment]
```

## Repository size and code families

Repository inventory at the time this map was authored: **197 JavaScript source modules** and **190 Node regression test files**. The generator maintains exact counts and a full file-level inventory.

| System family | Main entry points / representative modules | Responsibility |
|---|---|---|
| Game orchestration | `src/main.js` | Scene construction, selected-map lifecycle, input/state wiring, simulation tick, rendering, UI and integration. |
| Map definitions | `src/maps.js` | Eleven destination identities, route data, free-drive road spines, map/world scale. |
| World geometry | `src/mapTerrainSystem.js`, `src/mapDistrictSystem.js`, `src/mapStructureSystem.js`, `src/mapLandmarkSystem.js` | Terrain boundaries, districts, destination structures and landmarks. |
| Open-world terrain | `src/openWorldTerrain.js`, `src/openWorldTerrainBlend.js`, `src/openWorldTerrainRelief.js`, `src/terrainContact.js`, `src/openWorldTerrainLod.js` | Surface regions, blended materials, shared elevation/contact sampler and player-centred chunk LOD with hysteresis. |
| Roads and infrastructure | `src/openWorldRoad*.js`, `src/openWorldRetainingWalls.js`, `src/roadsideInfrastructure.js`, `src/roadsideLighting.js` | Road geometry, shoulders, barriers, markings, cuttings, drainage, reflectors, lamps and bridges. |
| World collisions | `src/openWorld*Collision.js` | Static collision proxies for scenery, cliffs, buildings, roadside assets and other world structures. |
| Architecture HLOD | `src/openWorldArchitecture.js`, `src/openWorldArchitectureLod.js`, `src/openWorldVegetationVisibility.js` | Full-detail building groups and one-box far silhouettes are partitioned into 500 m cells; visibility switches with hysteresis while collision plans retain full building dimensions. |\n| Mountains and ecology | `src/openWorldMountain*.js`, `src/openWorldGeology.js`, `src/openWorldTreeSpecies.js`, `src/openWorldGrass.js`, `src/openWorldShrubs.js`, `src/openWorldWildflowers.js`, `src/openWorldInstanceBatches.js`, `src/openWorldVegetationVisibility.js` | Mountain belts, cliffs, strata, meadows, streams, forest, spatial instance batches and distance/hysteresis visibility. |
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
- **Route allocation:** deterministic 15 × 14 grid for 200 distinct off-road sectors with serpentine sweeps. This describes planned routes, not measured coverage.
- **Coverage measurement:** separate 50 × 50 visited-cell grid with visit counts and first/last visit times.
- **Cumulative completion ledger:** unique actually observed cell IDs are unioned per map across browser sessions, with first/last observation timestamps and session counts. Route assignments are never added.
- **Completion semantics:** 100% sampled coverage means all 2,500 grid cells were visited at least once; it does not certify every terrain triangle, road, prop or obstacle. A separate validation gate set requires a provisioned 200-agent fleet, stable physics, successful recovery and recorded passing road-network, road-grade, corridor and water-flow audits. Missing audit evidence is `not-run`, not a pass.
- **Continuous execution boundary:** the 200-car fleet is stepped by the open-world game loop and autosaved every 30 seconds and on page exit. Browsers may throttle hidden tabs; closing the page stops simulation. The browser-local ledger resumes on the next visit and is not a remote always-on server.
- **Scheduling:** adaptive, time-sliced work budget. QA engines are independent of the player vehicle.\n- **Visibility isolation:** 200 QA agents remain simulation-only; vegetation visibility budgets affect scenery render batches, not player/QA terrain sampling or collision proxies.
- **Avoidance:** local spatial hash broadphase and bounded neighbour queries.
- **Recovery:** controlled reverse first, then static-collider and terrain/surface-cost checked local route rejoin. No route-clock teleport shortcut.
- **Intel:** bounded samples/incidents, per-agent metrics, performance timings and map-specific history.
- **Report handoff:** the Settings diagnostics panel previews, copies and downloads a versioned JSON packet containing active fleet telemetry, persisted per-map history and road audits.
- **ChatGPT summary:** a separate copy action creates a readable per-map summary of measured coverage, incidents, recovery, fleet timing and available road-audit findings; missing values are labelled rather than fabricated.
- **Lossless compact report:** the Settings panel can copy a compact key-dictionary packet with run-length encoding for repeated arrays. It preserves every original report field and value, including per-agent records, recent samples, incidents and coverage arrays; the packet includes its key legend for interpretation.
- **Storage boundary:** reports persist in browser localStorage and can be exported. They are not automatically uploaded to ChatGPT or a remote server.

## Current scale and world-density audit

- Open-world terrain is planned over a **10 km × 10 km** envelope in **500 m** planning tiles (20 × 20 tiles).\n- Terrain rendering uses 100 player-centred 1 km chunks with four power-of-two detail levels (32/16/8/4 subdivisions) and 32 m edge skirts. LOD transitions use configurable 150 m hysteresis; all levels sample the same authoritative height field. Runtime changes are prioritized by player distance and capped at two chunk geometry rebuilds per physics tick; pending changes converge over subsequent ticks.\n- Vegetation and ecology are spatially instanced into 500 m batches (distant ridgelines use 1 km batches) with family-specific distance visibility budgets and hysteresis. This is a rendering policy, not a change to physical collision or terrain sampling.\n- Destination buildings are partitioned into 500 m cells. Within 1.8 km, full facade detail is shown; beyond the 2.1 km exit hysteresis, a single simplified silhouette box per building replaces the detail group, and cells outside the 5.7/6.3 km visibility hysteresis are hidden. Full building collider plans are built before visual partitioning and remain unchanged.
- Every open-world destination now receives a deterministic regional road hierarchy: an inner distributor loop, eight radial arterials, an outer regional loop, eight local access loops and feeder links to its authored destination streets. The network reaches roughly 1.05 km from the centre and adds about 18–22 km of connected road length depending on the map seed.
- Regional road geometry currently uses the established common road datum. It is not yet height-graded to the mountain/terrain mesh; full terrain-height road grading and matching vehicle physics/collision are a required next milestone.
- The regional network materially improves the central valley, but it does not mean the entire 10 km × 10 km terrain envelope is fully authored or traversable.
- The QA fleet is deliberately spread over the full 10 km envelope. Its heatmap must therefore be interpreted alongside actual terrain mesh, slope, obstacle and playable-boundary data. A visited grid cell is not proof that all subregions or routes in that cell are traversable.
- Next world milestone: audit each map's actual road/terrain extents, identify under-populated regions, and build connected geography and meaningful destinations across the available space before adding another layer of small cosmetic props.

## Streaming design and research basis

- Terrain LOD geometry generation is staged: nearest pending chunks are rebuilt first, with a hard maximum of two rebuilt chunk geometries per physics tick. Player movement retargets pending work rather than building a stale queue.
- Terrain height sampling, collision data and QA fleet sampling remain authoritative and independent of visual LOD. The queue only budgets render-geometry replacement.
- This adapts cell-streaming and HLOD principles documented by Epic for large worlds to the current Three.js architecture; it does not claim Unreal World Partition or Nanite functionality.
- Research references: [Epic World Partition](https://dev.epicgames.com/documentation/unreal-engine/world-partition-in-unreal-engine), [Epic HLOD](https://dev.epicgames.com/documentation/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine), [Epic streaming and HLODs](https://dev.epicgames.com/documentation/en-us/fortnite/streaming-and-hlods-in-unreal-editor-for-fortnite).

## Far-field vegetation LOD design

- Spatially batched InstancedMeshes retain their full-density representation near the player and switch to a deterministic, evenly distributed subset at distance.
- The far-density ratio and detail transition range are destination-specific across all eleven maps: dense forest regions retain more distant instances and a longer PC detail range, while dense urban/industrial regions use leaner far representations. Mobile compatibility profiles use lower far density and shorter detail ranges.
- The proxy shares original geometry and material; only instance transforms and optional per-instance colors are copied. This reduces distant instance vertex work but adds a smaller instance buffer and does not reduce draw-call count.
- Detail transitions use a separate hysteresis band from the cell visibility/culling band. Both representations are hidden when the cell leaves its visibility budget.
- Sparse batches remain full-density rather than dropping below a minimum useful representation. Original full-density transforms remain available for close-range return.
- This is vegetation density LOD, not a merged-mesh HLOD. Visual transition quality and PC GPU benefit still require browser inspection and target-hardware profiling.
- Proxy creation follows the Three.js `InstancedMesh` contract: matrices/colors are written through the instancing API and the proxy bounding sphere is recomputed for correct frustum culling. See [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) and [How to update things](https://threejs.org/manual/pages/how-to-update-things.html).

## Road-to-terrain continuity audit

- `src/openWorldRoadGradeAudit.js` samples road centrelines and both wheel paths against the exact `apron.heightAt` terrain sampler used by player and QA wheel contacts.
- Reports longitudinal grade, crossfall, terrain offset, sample count and per-road threshold violations. The report is attached to the existing QA fleet report for export and inspection.
- This is diagnostic only: it does not move roads or change vehicle physics/collision geometry. Road grading and bridge elevation adaptation remain separate future work.

## Cell-based architecture HLOD design

- `src/openWorldArchitectureLod.js` deterministically partitions the existing building plan into 500 m cells, including negative-coordinate and exact-boundary locations.
- Each cell has a full-detail architecture group and a far proxy group. Far proxies use the existing shared static-box batcher and one simplified silhouette per building; they do not create a separate high-poly asset or duplicate collision geometry.
- The existing visibility scheduler applies independent detail and outer-cell hysteresis. Visual transitions, skyline fidelity, window-light behaviour, and memory/CPU/GPU impact still need browser inspection and target-PC profiling.
- Building collision generation remains based on the complete original architecture plan before any render-only LOD grouping.

## Biome-specific vegetation streaming profiles

- `src/openWorldVegetationLodProfile.js` defines independent PC and mobile density/detail-distance budgets for all eleven destination IDs.
- `src/main.js` selects the profile from the active destination when creating each spatial vegetation batch. Existing per-category cell visibility distances remain authoritative; the profile scales the inner full-detail transition and far-density ratio.
- The profiles are policy defaults, not measured hardware-optimal values. Browser visual inspection and target-PC profiling are still required to tune them.

## Test and evidence map

The suite currently contains 190 `.test.mjs` files. Important test families include:

| Test family | Representative files | What it checks |
|---|---|---|
| Vehicle dynamics | `engine.test.mjs`, `vehicle3dPhysics.test.mjs`, `handlingRegressionMatrix.test.mjs`, `repeatedDriftCycles.test.mjs` | Deterministic engine behaviour, vehicle physics and handling regressions. |
| Tyres, brakes and suspension | `tireContactPatch.test.mjs`, `combinedSlip.test.mjs`, `brakeThermals.test.mjs`, `suspensionGeometry.test.mjs` | Component-level dynamics and thermal/geometry contracts. |
| Open-world maps | `openWorldTerrain.test.mjs`, `openWorldLandscape.test.mjs`, `openWorldRoadInfrastructure.test.mjs`, `openWorldArchitecture.test.mjs` | Deterministic plans, geometry contracts and world-system integration. |
| World collisions | `openWorldSceneryCollisionIntegration.test.mjs`, `openWorldMountainCliffCollision.test.mjs`, `openWorldRoadsideCollision.test.mjs` | Collision proxy generation and source integration. |
| Terrain contact and LOD | `openWorldLandscapeApron.test.mjs`, `openWorldTerrainLod.test.mjs`, `wheelContactPhysics.test.mjs`, `openWorldTerrainPhysicsIntegration.test.mjs` | Shared triangle-consistent rendered height sampling, chunk coverage, LOD transitions/hysteresis, terrain-relative wheel compression, slope normals and player/QA sampler wiring. |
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

1. **World geography and density:** extend the new regional road hierarchy into authored terrain-following routes, meaningful settlements and discoverable destinations across more of the full map envelope. The current regional network is about 2.1 km across and is not yet terrain-height graded.
2. **Terrain traversability:** the regional landscape now uses one high-resolution terrain mesh that combines central relief and the broad apron; its triangle-consistent height sampler feeds the player vehicle and invisible QA fleet. Mountain-belt height collision, full-map heightfield continuity, water boundaries, and a unified static-world collision system still need to be integrated.
3. **Vehicle runtime:** inspect all four original GLBs in the actual browser; validate scale, ground contact, wheel pivots/axes, suspension travel and articulation before enabling wheel animation.
4. **Driving quality:** test braking, acceleration, drift initiation/release, surface changes, jumps, collisions, recovery and long sessions with repeatable telemetry.
5. **Visual world finish:** create distinctive art direction per destination, high-density but coherent vegetation/architecture, cinematic lighting, PBR surfaces, water, weather and atmosphere.
6. **PC performance:** profile CPU/GPU frame time, memory, draw calls, shadow/reflection costs, LOD and culling on representative PC hardware. Do not infer performance from source tests.
7. **World streaming integration:** coordinate terrain, vegetation, architecture, distant mountains and water representations under one explicit camera-distance/visibility and memory policy. Preserve collision and authoritative height sampling independently from render LOD.\n8. **Release confidence:** complete CI, browser playtest, map-switch/restart/pause regressions, asset validation and exact-commit deployment.

## Refresh the complete file-level map

From the repository root:

```sh
node scripts/generateProjectSystemMap.mjs
```

The generator scans all `src/`, `tests/`, `scripts/`, `docs/` and workflow files, follows local JavaScript imports from the main runtime entrypoints, and links tests to modules they directly import. It emits the complete module and test inventories so this map can be kept current as the project grows.


## Complete source module inventory

- `src/absController.js`
- `src/aerodynamicDownforce.js`
- `src/analytics.js`
- `src/antiRollBar.js`
- `src/apexModSystem.js`
- `src/brakeCooling.js`
- `src/brakeDistribution.js`
- `src/brakeThermals.js`
- `src/checkpointRecovery.js`
- `src/clutchThermals.js`
- `src/combinedSlip.js`
- `src/cornerKerbs.js`
- `src/destinationWindowGlow.js`
- `src/differentialLockMap.js`
- `src/driftRecovery.js`
- `src/driveTorqueDistribution.js`
- `src/engine.js`
- `src/engineCooling.js`
- `src/foliageTranslucency.js`
- `src/foliageWindUniforms.js`
- `src/frameTaskGuard.js`
- `src/gameSfx.js`
- `src/garagePersistence.js`
- `src/inputControls.js`
- `src/joystickControls.js`
- `src/lateralTireForces.js`
- `src/leafTranslucency.js`
- `src/macroDriftDrivingSystem.js`
- `src/main.js`
- `src/mapDistrictSystem.js`
- `src/mapLandmarkSystem.js`
- `src/mapStructureSystem.js`
- `src/mapTerrainSystem.js`
- `src/maps.js`
- `src/mobileAtmosphere.js`
- `src/mobileHeatHaze.js`
- `src/mobilePerformance.js`
- `src/mobileVehicleMaterials.js`
- `src/mobileVehicleReflections.js`
- `src/mobileVolumetricSmoke.js`
- `src/nightRoadMarkers.js`
- `src/openWorldArchitecture.js`
- `src/openWorldCoveragePlan.js`
- `src/openWorldDirectionGantries.js`
- `src/openWorldDiscoveries.js`
- `src/openWorldDiscoveryEcology.js`
- `src/openWorldDiscoveryLandmarkCollision.js`
- `src/openWorldDiscoveryLandmarks.js`
- `src/openWorldDiscoveryLandscape.js`
- `src/openWorldDiscoveryWildlife.js`
- `src/openWorldDistantMountains.js`
- `src/openWorldDrainageHeadwallCollision.js`
- `src/openWorldDriftFx.js`
- `src/openWorldEmergencyShoulders.js`
- `src/openWorldFleetAvoidance.js`
- `src/openWorldFleetRecovery.js`
- `src/openWorldFoliage.js`
- `src/openWorldGeology.js`
- `src/openWorldGrass.js`
- `src/openWorldGroundDetail.js`
- `src/openWorldGroundMoisture.js`
- `src/openWorldHeadlights.js`
- `src/openWorldLandscape.js`
- `src/openWorldLandscapeApron.js`
- `src/openWorldLighting.js`
- `src/openWorldLuminaires.js`
- `src/openWorldMist.js`
- `src/openWorldMountainBelt.js`
- `src/openWorldMountainCliffCollision.js`
- `src/openWorldMountainCliffTransitions.js`
- `src/openWorldMountainEcology.js`
- `src/openWorldMountainMeadows.js`
- `src/openWorldMountainRockStrata.js`
- `src/openWorldMountainStreamDetails.js`
- `src/openWorldMountainStreamPools.js`
- `src/openWorldMountainStreams.js`
- `src/openWorldMountainVegetation.js`
- `src/openWorldMountainWetRocks.js`
- `src/openWorldNightSky.js`
- `src/openWorldPoolRipples.js`
- `src/openWorldRetainingWallCollision.js`
- `src/openWorldRetainingWalls.js`
- `src/openWorldRoadCutBankCollision.js`
- `src/openWorldRoadCuttings.js`
- `src/openWorldRoadDrainage.js`
- `src/openWorldRoadEarthworks.js`
- `src/openWorldRoadInfrastructure.js`
- `src/openWorldRoadMarkingResponse.js`
- `src/openWorldRoadMarkings.js`
- `src/openWorldRoadReflectorCollision.js`
- `src/openWorldRoadReflectors.js`
- `src/openWorldRoadRipples.js`
- `src/openWorldRoadSafety.js`
- `src/openWorldRoadShoulders.js`
- `src/openWorldRoadWetness.js`
- `src/openWorldRoadsideCollision.js`
- `src/openWorldRoadsideLampCollision.js`
- `src/openWorldRunoffChannels.js`
- `src/openWorldSceneryCollision.js`
- `src/openWorldScenicStopCollision.js`
- `src/openWorldScenicStops.js`
- `src/openWorldShrubs.js`
- `src/openWorldStreamFlow.js`
- `src/openWorldStunts.js`
- `src/openWorldTerrain.js`
- `src/openWorldTerrainBlend.js`
- `src/openWorldTerrainRelief.js`
- `src/openWorldTestFleet.js`
- `src/openWorldTireSpray.js`
- `src/openWorldTraffic.js`
- `src/openWorldTrafficCollision.js`
- `src/openWorldTrafficLighting.js`
- `src/openWorldTreeSpecies.js`
- `src/openWorldWaterfallFlow.js`
- `src/openWorldWaterfallSpray.js`
- `src/openWorldWeather.js`
- `src/openWorldWildflowers.js`
- `src/openWorldWindDynamics.js`
- `src/pbrSurfaceProfiles.js`
- `src/pcAdaptiveResolution.js`
- `src/pcAtmosphereFog.js`
- `src/pcAtmosphereGrade.js`
- `src/pcCascadedShadows.js`
- `src/pcCinematicLighting.js`
- `src/pcGpuFrameTimer.js`
- `src/pcGraphicsControl.js`
- `src/pcHeatHaze.js`
- `src/pcHeatHazeEffect.js`
- `src/pcMetallicFlakes.js`
- `src/pcParallaxOcclusion.js`
- `src/pcPostProcessingConfig.js`
- `src/pcShadowFit.js`
- `src/pcTextureFiltering.js`
- `src/pcTyreContactShadows.js`
- `src/pcVehicleReflections.js`
- `src/pcVolumetricSmoke.js`
- `src/playerPreferences.js`
- `src/postProcessing.js`
- `src/qaExpectations.js`
- `src/raceProgression.js`
- `src/referencePropSystem.js`
- `src/referenceVehicleModels.js`
- `src/rivalAI.js`
- `src/roadCutGeology.js`
- `src/roadDelineators.js`
- `src/roadParallaxOcclusion.js`
- `src/roadsideInfrastructure.js`
- `src/roadsideLighting.js`
- `src/routeGateSystem.js`
- `src/routeRecovery.js`
- `src/routeSurvey.js`
- `src/sessionDiagnostics.js`
- `src/simBot.js`
- `src/skidMarks.js`
- `src/softGroundRutVisuals.js`
- `src/softGroundRuts.js`
- `src/startupDiagnostics.js`
- `src/steeringDynamics.js`
- `src/stuntScoring.js`
- `src/stuntSystem.js`
- `src/suspensionAlignment.js`
- `src/suspensionDamping.js`
- `src/suspensionGeometry.js`
- `src/suspensionStops.js`
- `src/terrainContact.js`
- `src/tireContactPatch.js`
- `src/tireDynamics.js`
- `src/tirePressureSetup.js`
- `src/tirePressureThermal.js`
- `src/tireService.js`
- `src/tireThermalGrip.js`
- `src/tireTreadDynamics.js`
- `src/tireWear.js`
- `src/trackMarkings.js`
- `src/trackRibbon.js`
- `src/trackSurfaceSystem.js`
- `src/transmissionCooling.js`
- `src/transmissionProtection.js`
- `src/transmissionShiftStrategy.js`
- `src/transmissionShiftTorque.js`
- `src/v8EngineAudio.js`
- `src/v8Powertrain.js`
- `src/vehicle3dPhysics.js`
- `src/vehicleAssetDiagnostics.js`
- `src/vehicleFitDiagnostics.js`
- `src/vehicleGrounding.js`
- `src/vehiclePBRDetailMaps.js`
- `src/vehiclePBRFinishes.js`
- `src/vehiclePBRMaterialBinding.js`
- `src/vehiclePBRPackageValidation.js`
- `src/vehicleRuntimeQuality.js`
- `src/vehicleWheelSegmentation.js`
- `src/viewCameras.js`
- `src/volumetricDriftSmoke.js`
- `src/wheelContactPhysics.js`
- `src/worldDriveQa.js`

## Complete regression test inventory

- `tests/absController.test.mjs`
- `tests/adventureSandbox.test.mjs`
- `tests/aerodynamicDownforce.test.mjs`
- `tests/airborneVehicle.test.mjs`
- `tests/antiRollBar.test.mjs`
- `tests/apexModSystem.test.mjs`
- `tests/brakeCooling.test.mjs`
- `tests/brakeDistribution.test.mjs`
- `tests/brakeThermals.test.mjs`
- `tests/brakingStability.test.mjs`
- `tests/clutchThermals.test.mjs`
- `tests/combinedSlip.test.mjs`
- `tests/destinationWindowGlow.test.mjs`
- `tests/differentialLockMap.test.mjs`
- `tests/driftRecovery.test.mjs`
- `tests/driftReleaseControl.test.mjs`
- `tests/driveTorqueDistribution.test.mjs`
- `tests/engine.test.mjs`
- `tests/engineCooling.test.mjs`
- `tests/foliageTranslucency.test.mjs`
- `tests/foliageWindUniforms.test.mjs`
- `tests/frameTaskGuard.test.mjs`
- `tests/gameSfx.test.mjs`
- `tests/garagePersistence.test.mjs`
- `tests/handlingRegressionMatrix.test.mjs`
- `tests/installReferenceVehicleAssets.test.mjs`
- `tests/joystick-touch.test.mjs`
- `tests/lateralTireForces.test.mjs`
- `tests/launchControl.test.mjs`
- `tests/leafTranslucency.test.mjs`
- `tests/mainScopeRegression.test.mjs`
- `tests/mobileAtmosphere.test.mjs`
- `tests/mobileHeatHaze.test.mjs`
- `tests/mobilePerformance.test.mjs`
- `tests/mobileVehicleAssets.test.mjs`
- `tests/mobileVehicleMaterials.test.mjs`
- `tests/mobileVehicleReflections.test.mjs`
- `tests/mobileVolumetricSmoke.test.mjs`
- `tests/naturalGroundTexture.test.mjs`
- `tests/neutralStickKeyboardFallback.test.mjs`
- `tests/nightRoadMarkers.test.mjs`
- `tests/openWorldArchitecture.test.mjs`
- `tests/openWorldCoveragePlan.test.mjs`
- `tests/openWorldDirectionGantries.test.mjs`
- `tests/openWorldDiscoveries.test.mjs`
- `tests/openWorldDiscoveryEcology.test.mjs`
- `tests/openWorldDiscoveryJournal.test.mjs`
- `tests/openWorldDiscoveryLandmarkCollision.test.mjs`
- `tests/openWorldDiscoveryLandmarks.test.mjs`
- `tests/openWorldDiscoveryLandscape.test.mjs`
- `tests/openWorldDiscoveryWildlife.test.mjs`
- `tests/openWorldDistantMountains.test.mjs`
- `tests/openWorldDrainageHeadwallCollision.test.mjs`
- `tests/openWorldDriftFx.test.mjs`
- `tests/openWorldEmergencyShoulders.test.mjs`
- `tests/openWorldFleetAvoidance.test.mjs`
- `tests/openWorldFoliage.test.mjs`
- `tests/openWorldGeology.test.mjs`
- `tests/openWorldGrass.test.mjs`
- `tests/openWorldGroundDetail.test.mjs`
- `tests/openWorldGroundMoisture.test.mjs`
- `tests/openWorldHeadlights.test.mjs`
- `tests/openWorldLandscape.test.mjs`
- `tests/openWorldLandscapeApron.test.mjs`
- `tests/openWorldLighting.test.mjs`
- `tests/openWorldLuminaires.test.mjs`
- `tests/openWorldMist.test.mjs`
- `tests/openWorldMountainBelt.test.mjs`
- `tests/openWorldMountainCliffCollision.test.mjs`
- `tests/openWorldMountainCliffTransitions.test.mjs`
- `tests/openWorldMountainEcology.test.mjs`
- `tests/openWorldMountainFoothills.test.mjs`
- `tests/openWorldMountainMeadows.test.mjs`
- `tests/openWorldMountainRockStrata.test.mjs`
- `tests/openWorldMountainStreamDetails.test.mjs`
- `tests/openWorldMountainStreamPools.test.mjs`
- `tests/openWorldMountainStreams.test.mjs`
- `tests/openWorldMountainVegetation.test.mjs`
- `tests/openWorldMountainWetRocks.test.mjs`
- `tests/openWorldNightSky.test.mjs`
- `tests/openWorldPhotoMode.test.mjs`
- `tests/openWorldPoolRipples.test.mjs`
- `tests/openWorldRetainingWallCollision.test.mjs`
- `tests/openWorldRetainingWalls.test.mjs`
- `tests/openWorldRoadClearance.test.mjs`
- `tests/openWorldRoadCutBankCollision.test.mjs`
- `tests/openWorldRoadCuttings.test.mjs`
- `tests/openWorldRoadDrainage.test.mjs`
- `tests/openWorldRoadEarthworks.test.mjs`
- `tests/openWorldRoadInfrastructure.test.mjs`
- `tests/openWorldRoadMarkingResponse.test.mjs`
- `tests/openWorldRoadMarkings.test.mjs`
- `tests/openWorldRoadReflectorCollision.test.mjs`
- `tests/openWorldRoadReflectors.test.mjs`
- `tests/openWorldRoadRipples.test.mjs`
- `tests/openWorldRoadSafety.test.mjs`
- `tests/openWorldRoadShoulders.test.mjs`
- `tests/openWorldRoadWetness.test.mjs`
- `tests/openWorldRoadsideCollision.test.mjs`
- `tests/openWorldRoadsideLampCollision.test.mjs`
- `tests/openWorldRunoffChannels.test.mjs`
- `tests/openWorldSceneryCollision.test.mjs`
- `tests/openWorldSceneryCollisionIntegration.test.mjs`
- `tests/openWorldScenicStopCollision.test.mjs`
- `tests/openWorldScenicStops.test.mjs`
- `tests/openWorldShrubs.test.mjs`
- `tests/openWorldStreamFlow.test.mjs`
- `tests/openWorldStunts.test.mjs`
- `tests/openWorldTerrain.test.mjs`
- `tests/openWorldTerrainBlend.test.mjs`
- `tests/openWorldTerrainRelief.test.mjs`
- `tests/openWorldTestFleet.test.mjs`
- `tests/openWorldTireSpray.test.mjs`
- `tests/openWorldTraffic.test.mjs`
- `tests/openWorldTrafficCollision.test.mjs`
- `tests/openWorldTrafficLighting.test.mjs`
- `tests/openWorldTreeSpecies.test.mjs`
- `tests/openWorldWaterfallFlow.test.mjs`
- `tests/openWorldWaterfallSpray.test.mjs`
- `tests/openWorldWeather.test.mjs`
- `tests/openWorldWildflowers.test.mjs`
- `tests/openWorldWindDynamics.test.mjs`
- `tests/pbrSurfaceProfiles.test.mjs`
- `tests/pcAdaptiveResolution.test.mjs`
- `tests/pcAtmosphereFog.test.mjs`
- `tests/pcAtmosphereGrade.test.mjs`
- `tests/pcCascadedShadows.test.mjs`
- `tests/pcCinematicLighting.test.mjs`
- `tests/pcGpuFrameTimer.test.mjs`
- `tests/pcGraphicsControl.test.mjs`
- `tests/pcHeatHaze.test.mjs`
- `tests/pcMetallicFlakes.test.mjs`
- `tests/pcParallaxOcclusion.test.mjs`
- `tests/pcPostProcessingConfig.test.mjs`
- `tests/pcShadowFit.test.mjs`
- `tests/pcTextureFiltering.test.mjs`
- `tests/pcTyreContactShadows.test.mjs`
- `tests/pcVehicleReflections.test.mjs`
- `tests/pcVolumetricSmoke.test.mjs`
- `tests/photoMode.test.mjs`
- `tests/photoModeControls.test.mjs`
- `tests/posthogAnalytics.test.mjs`
- `tests/rampSafety.test.mjs`
- `tests/referencePropSystem.test.mjs`
- `tests/referenceVehicleModels.test.mjs`
- `tests/referenceVehicles.test.mjs`
- `tests/repeatedDriftCycles.test.mjs`
- `tests/roadCutGeology.test.mjs`
- `tests/roadParallaxOcclusion.test.mjs`
- `tests/runtimeDiagnostics.test.mjs`
- `tests/softGroundRuts.test.mjs`
- `tests/startupDiagnostics.test.mjs`
- `tests/steeringDynamics.test.mjs`
- `tests/stuntIntegration.test.mjs`
- `tests/stuntScoring.test.mjs`
- `tests/suspensionAlignment.test.mjs`
- `tests/suspensionDamping.test.mjs`
- `tests/suspensionGeometry.test.mjs`
- `tests/terrainContact.test.mjs`
- `tests/tireContactPatch.test.mjs`
- `tests/tirePressureSetup.test.mjs`
- `tests/tirePressureThermal.test.mjs`
- `tests/tireService.test.mjs`
- `tests/tireThermalGrip.test.mjs`
- `tests/tireTreadDynamics.test.mjs`
- `tests/transmissionCooling.test.mjs`
- `tests/transmissionProtection.test.mjs`
- `tests/transmissionShiftStrategy.test.mjs`
- `tests/transmissionShiftTorque.test.mjs`
- `tests/v8EngineAudio.test.mjs`
- `tests/vehicle3dPhysics.test.mjs`
- `tests/vehicleAssetDiagnostics.test.mjs`
- `tests/vehicleFitDiagnostics.test.mjs`
- `tests/vehicleGrounding.test.mjs`
- `tests/vehiclePBRDetailMaps.test.mjs`
- `tests/vehiclePBRFinishes.test.mjs`
- `tests/vehiclePBRMaterialBinding.test.mjs`
- `tests/vehiclePBRPackageValidation.test.mjs`
- `tests/vehicleRuntimeQuality.test.mjs`
- `tests/vehicleWheelSegmentation.test.mjs`
- `tests/verifyReferenceVehicleAssetDelivery.test.mjs`
- `tests/verifyReferenceVehicleAssets.test.mjs`
- `tests/viewCameras.test.mjs`
- `tests/volumetricDriftSmoke.test.mjs`
- `tests/wheelContactPhysics.test.mjs`
- `tests/wheelGeometryDiagnostics.test.mjs`

## Documentation and build tooling

- `docs/BUILD_212_REFERENCE_MODEL_REPLACEMENT.md`
- `docs/BUILD_240_WHEEL_GEOMETRY_DIAGNOSTICS.md`
- `docs/CAMERA_VIEWS.md`
- `docs/MOBILE_VEHICLE_ASSET_PIPELINE.md`
- `docs/REFERENCE_GLB_WHEEL_CALIBRATION.md`
- `docs/VEHICLE_GLB_INSPECTION.md`
- `docs/VEHICLE_PBR_FINISHES.md`
- `docs/VEHICLE_PBR_MATERIAL_BINDING.md`
- `docs/VEHICLE_PBR_PACKAGE_INTAKE.md`
- `docs/VEHICLE_TEXTURE_PIPELINE.md`
- `docs/VEHICLE_WHEEL_NODE_RECOVERY.md`
- `scripts/createMobileVehicleAssets.mjs`
- `scripts/diagnoseReferenceVehicleWheels.mjs`
- `scripts/installReferenceVehicleAssets.mjs`
- `scripts/verifyReferenceVehicleAssetDelivery.mjs`
- `scripts/verifyReferenceVehicleAssets.mjs`
- `.github/workflows/jekyll-gh-pages.yml`
- `.github/workflows/mobile-assets.yml`
- `.github/workflows/pages.yml`
- `.github/workflows/static.yml`
- `.github/workflows/validate.yml`
- `.github/workflows/vehicle-geometry-diagnostics.yml`
- `.github/workflows/vehicle-regression.yml`
- `.github/workflows/vehicle-release-dispatch.yml`


## Regional road-network topology audit

- Every open-world road segment is converted to a graph edge from its authored centre and heading. Segment endpoints are clustered with a configurable 1.5 m tolerance using a spatial hash.
- The audit reports valid and malformed segment counts, endpoint clusters, connected components, largest component size, isolated segments, junctions and terminal endpoints.
- The report is attached to the existing SimBot fleet export as `roadNetworkAudit`; it is diagnostic only and never changes road geometry, collision or vehicle physics.
- A connected graph is not proof of drivable junction geometry: visual intersections, grade separation, lane continuity and collision alignment still require runtime validation.


## Road corridor terrain profile audit

- Each valid road is sampled at regular stations on both sides of its carriageway, from the road edge through a configurable lateral offset profile.
- The audit measures maximum lateral terrain grade, maximum shoulder relief and steep transition counts against the authoritative landscape-apron height sampler.\n- Each road and the full map report retain the worst measured transition with road index, left/right side, station, lateral interval and exact sampled world coordinates. The ChatGPT-ready fleet summary includes the global hotspot when present.
- Results are included in the existing QA fleet export as `roadCorridorAudit`. This is a read-only diagnostic; it does not deform terrain or alter road collision and vehicle physics.
- It is intended to reveal abrupt flat-apron boundaries and shoulder tie-in risks before implementing terrain grading. Bridge decks and tunnels require separate authored classification and are not inferred from height samples alone.


## Terrain-conforming roadside cut banks

- The roadside cut-bank geometry now samples the authoritative regional apron height at every inner toe, crest and outer berm vertex.
- This prevents the visual cut-bank mesh from using a fixed world-space base while the surrounding terrain changes elevation.
- The mesh remains outside the paved road corridor; the shared height sampler is identical to the player and QA terrain-contact surface.
- Road-cut collision generation remains driven by the same generated cut-bank plan. Non-finite terrain samples fall back to the prior zero-height datum for robustness.


## Road-to-terrain grade control

- The regional landscape apron applies a configurable roadside grade envelope after combining macro relief and central detail. The default cap is 0.18 vertical metres per horizontal metre, measured outward from the flat road-clearance strip; invalid limits are rejected.
- The cap preserves the existing indexed terrain mesh and exact piecewise-planar `heightAt` sampler, so player and QA tyre contact continue to sample the rendered surface. Quintic C2 fades remain in place for the outer and detail transitions.
- This is a procedural grade-limited tie-in, not surveyed road grading or authored per-road cut/fill. Bridges, tunnels, retaining-wall interfaces, drainage, and road longitudinal profiles still require distinct classification and validation. The 11-map automated test samples the grade envelope; visual inspection and target-PC profiling remain separate release gates.


## Terrain-aligned roadside drainage

- Culvert pipe centres and both concrete headwalls use the authoritative regional terrain sampler at each planned installation coordinate.
- The optional sampler preserves the legacy zero elevation for existing callers; non-finite samples fall back safely.
- Pipe and headwall elevation share one sampled value, while deterministic culvert selection and lateral bank placement remain unchanged.
- This is vertical placement alignment only; it does not claim hydraulic flow, engineered invert gradients or water simulation.


## Autonomous QA fleet frame-budget governor

- The scheduler estimates marginal production-physics cost from measured update duration and the number of probes actually stepped in that frame.
- Adaptive batches can fall to one probe instead of forcing a two-probe minimum, which previously made small mobile budgets impossible to meet after a spike.
- Reports expose the estimated per-probe cost and `singleStepOverBudget`, distinguishing an irreducible single-step cost from an oversized batch.
- This governor controls probe count, not the duration of one synchronous physics step. A single step can still exceed budget; worker offload or deeper engine profiling would be needed to remove that floor.
- Coverage remains measured from actual visited cells. A short run is expected to be incomplete; do not interpret allocated routes as visited coverage.


## Worker-backed autonomous QA fleet

- The 200-agent production-physics fleet is initialized and stepped in a dedicated ES-module Web Worker, isolating its synchronous physics work from the rendering/input main thread.
- The worker reconstructs the same deterministic 512-segment regional apron height field and 500 m biome surface tiles from the active map's road, relief and surface seeds. It also receives the exact static-collider set used by the main-thread fleet before this change.
- Main-to-worker frame deltas are coalesced into a single in-flight message and bounded to 0.75 s of pending simulation time. Excess time is counted as dropped rather than silently hidden; report execution metadata exposes worker/fallback mode and backlog.
- The worker returns a complete report and vehicle snapshot at initialization and at one-second simulation intervals. The existing 30-second localStorage persistence cadence and manual Settings exports continue to use the latest received snapshot.
- Browsers without module Worker support, or where worker creation fails, dynamically load the original fleet on the main thread as an explicit compatibility fallback. This fallback preserves function but does not provide main-thread isolation.
- Worker isolation improves main-thread responsiveness; it does not guarantee faster total fleet throughput. CPU contention, backlog, full-map coverage duration and target-PC performance still require browser/runtime measurements.

## Downhill-directed mountain stream currents and hydrology audit

- Each mountain stream path selects a downstream direction from its endpoint elevations and stores a per-vertex tangent vector oriented toward the lower outlet.
- Water-current shader highlights now travel along each stream's local downstream direction rather than using two unrelated global world-axis waves.
- `auditMountainStreamFlow` measures path length, net outlet drop, uphill segment count, maximum reverse grade and waterfall candidates. It flags missing downhill outlets and reverse grades above the configured limit.
- The audit is included with the map's existing road audits in the QA report and ChatGPT-ready summary. It is diagnostic; it does not claim a full hydrodynamic solver or reshape the mountain channel bed.
- Local uphill reversals remain visible as review flags rather than being hidden by the endpoint direction choice.


## Telemetry-driven QA recovery and report corrections

- The supplied domino report recorded two agents repeatedly trapped by avoidance: coverage-117 on sand near (-1408, 1121), and coverage-75 on dirt near (-1402, -1089). Reverse progress was being treated as the end of recovery, so neither agent was required to reach a safe local route waypoint.
- Recovery now uses reverse as an escape phase only. After sufficient reverse progress it selects a collision-checked, terrain-aware local rejoin waypoint and enters the route-rejoin phase. A successful recovery is counted only after the vehicle reaches that target; failed waypoint selection and unreachable outcomes remain explicit.
- Fleet telemetry adds recoverySuccessEvents and per-agent recoverySuccesses, separating recovery actions from completed rejoins.
- The legacy fleet-wide maxSlipAngle remains radians for compatibility; maxSlipAngleDegrees is now exported explicitly. Per-surface slip fields are degrees and now include explicit degree aliases.
- The ChatGPT summary reports mean and peak worker update costs separately, labels the most recent frame as last frame, includes high-slip surfaces and the top three incident agents with last recorded coordinates. This avoids treating a single peak as the typical update cost and makes hotspots actionable.
- In the supplied snapshot, mean worker update was 1.941 ms, peak 30 ms against a 2.5 ms budget, and last frame 17 ms against a 33 ms target. This is a mobile-profile browser observation, not a target-PC benchmark.
- The supplied snapshot contained 16,802 physics steps but only 256/2,500 measured coverage cells visited (10.24%). Route allocation is not counted as visited coverage; long-running sweeps are still needed to assess eventual completion.


## QA fleet worker snapshot budget

- The domino fleet telemetry showed a 30 ms peak update against a 2.5 ms mobile-profile budget. Inspection found the worker called `getReport()` on every physics message merely to read elapsed time. That rebuilt the full report (including per-agent records, coverage arrays, incident history and audit-facing metrics) many times per second, even though snapshots were sent only once per second. The main-thread fallback also rebuilt the report and mapped every vehicle after every 50 ms step.
- The worker now maintains its own elapsed-time accumulator from accepted physics deltas and only creates the full report/vehicle snapshot at the one-second publication cadence or on an explicit report request.
- Fleet `step()` supports `returnVehicles:false` for worker/fallback use, avoiding an unused 200-vehicle array allocation on every physics message while preserving the existing default return behaviour for other callers.
- The fallback path now uses the same one-second snapshot cadence and explicitly refreshes on report requests.
- Regression coverage checks one-second snapshot publication and the no-return-allocation path. This removes repeated report construction; it does not guarantee a hard 2.5 ms ceiling for a single physics probe or replace target-device profiling.


## Autonomous QA fleet phase-cost telemetry

- Fleet update time is now split into scheduler preparation (collider-index refresh, agent prediction and dynamic spatial-hash construction), production car-physics work, and any returned vehicle-array snapshot.
- Worker and main-thread fallback report snapshots are measured separately, including full report construction and the 200-agent vehicle-state copy. Snapshot timings are published in the report's performance block as last, mean, peak and count.
- Phase measurements use an independent profiling clock. They do not alter the physics clock, scheduler clock, agent time accumulation or player simulation.
- The ChatGPT-ready Settings summary includes a compact cost breakdown when the new fields are available; older saved reports remain readable and show missing phase values honestly.
- This instrumentation diagnoses where time is spent. It does not by itself reduce physics cost or guarantee the 2.5 ms budget; optimization should target the measured dominant phase and be verified with fresh browser telemetry plus target-PC profiling.


## Downhill mountain-water routing and per-map audit history

- Mountain streams no longer trace from the inner radial boundary all the way to the outer boundary. Both boundaries are faded to the same low datum, so that construction produced zero net outlet drop and could reverse uphill within a path.
- Each stream now selects a high interior source in its own angular sector, searches descending terrain-grid neighbours, and terminates at the first reachable inner or outer boundary. Route order is source-to-outlet; the water shader direction follows that route. The generator does not silently label an uphill boundary-to-boundary ribbon as a valid stream.
- The flow audit now includes source and outlet coordinates for each path. Uphill reversals and missing downhill outlets remain hard violations; waterfall candidates remain separately reported as physical steep-drop observations rather than being hidden by changing the threshold.
- Road-grade, road-network, road-corridor and water-network audit snapshots are persisted by destination ID in browser local storage and included in fleet exports. Switching maps no longer overwrites the only copy of the previous map's audit evidence.
- These checks are deterministic geometry-level tests. Visual stream-bank fit, hydrology, erosion, discharge and water-volume simulation remain separate future validation work.


## QA worker watchdogs, detector fidelity and hydrology audit

- Worker startup is bounded by a five-second watchdog. A silent module worker is terminated and replaced by the explicit main-thread fallback. Fallback initialization has its own timeout and reports `failed` with a reason rather than leaving the fleet indefinitely in `starting`.
- Mountain-stream search failures no longer render a guessed two-point route to a boundary. Failed routes are omitted from geometry, counted as unrouted paths and retained as audit violations. The all-map regression still requires four valid downhill outlets per destination.
- The per-map road and water audit ledger is surfaced in the readable ChatGPT summary and included in the export packet's map index, so cross-map audits are not collapsed into whichever map was last built.
- Stuck detection uses low speed and commanded throttle intent before avoidance scaling. Avoidance telemetry records requested obstacle risk separately from residual risk after steering selection. Surface slip records explicitly labeled degrees and radians while retaining legacy degree aliases.
- Automated checks do not replace a fresh browser run, visual water inspection or target-PC profiling.

## QA fleet export, watchdog cache boundaries and hydrology regression gate

- The browser-local QA report has two explicit export forms: a readable JSON packet with a map index and a lossless compact packet using a key dictionary plus run-length encoding for repeated telemetry arrays. Compact expansion reconstructs the original report fields; it is not lossy sampling.
- The ChatGPT-ready fleet summary reports current and historical map coverage, incidents, recovery outcomes, worker/fallback mode, dropped backlog, per-phase costs, surface slip extremes and persisted per-map road/water audit results. Missing measurements remain labelled as unrecorded.
- Cache invalidation is intentionally layered: the main entry's worker-bridge import carries both the phase-cost-telemetry and startup-watchdog tokens; worker/runtime imports carry the phase-cost token. Preserve both tokens when changing the bridge or worker startup lifecycle.
- The worker watchdog keeps startup bounded and switches to the explicit fallback when the module worker fails to become ready. Fallback initialization is also bounded and reports a failure reason instead of remaining indefinitely in a starting state.
- Mountain stream generation omits geometry for unroutable paths rather than inventing an outlet. Each of the eleven destination maps is regression-checked for four downhill outlets, zero uphill reversals and zero water-flow violations; flat-terrain negative coverage requires four unrouted paths and no rendered water geometry.
- Source-level regression, vehicle checks, original-GLB inspection and mobile asset generation passed for the merged QA export/cache integration. Automated checks do not replace live browser inspection of stream-bank fit, actual 200-agent coverage progress or target-PC performance.

## Distinct-sector autonomous QA coverage

- The 200-agent map sweep uses a rectangular 15 × 14 route-allocation grid, assigning each agent one distinct sector instead of repeating four sectors in the former 14 × 14 layout.
- The route planner accepts independent row and column counts; its default remains square for existing callers. The actual measured coverage grid remains a separate 50 × 50 structure and is populated only by observed agent visits, never by assigned routes.
- The player simulation remains isolated from the background fleet. The coverage planner cache key and entry HTML cache token are advanced together so clients do not retain the previous 14 × 14 route allocation.
- Regression coverage checks 200 unique sector IDs across all eleven destinations, deterministic plans, bounded path geometry, and the existing 50 × 50 observed-coverage contract.
- Allocation invariant: for the configured 15 × 14 plan, `cellId` is unique for every agent and each cell's X/Z bounds use their own axis resolution; the final route endpoints remain inside the assigned sector and within the 10 km world bounds.


## Worker throughput budget and round-trip telemetry

- The QA worker receives a separate compute budget from the main-thread fallback: 6 ms for mobile-class worker execution and 8 ms for PC worker execution. The existing conservative 2.5/4.5 ms budget remains in place for the main-thread fallback, so worker-only headroom is not applied to a render-thread simulation.
- The worker echoes the main-thread send timestamp with each completed step. The bridge records last, mean, peak and sample count for round-trip latency and includes it in the execution section of the compact ChatGPT summary.
- This is a bounded increase in worker-side scheduling capacity, not a guaranteed throughput improvement. It is intended to let the adaptive scheduler process more than one probe step per frame when measured per-step cost permits. A step that individually exceeds the budget still remains a single-step overrun and must be optimized separately.
- Structured-clone messaging copies ordinary objects between worker and page contexts; large snapshots therefore remain on the existing one-second/requested cadence rather than being sent on every physics tick. See MDN's [structured clone algorithm](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) and [transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) guidance.

## Original vehicle wheel isolation and PC articulation verification

- All four pinned full-resolution original GLBs are single combined meshes with asset-specific wheel-centre and tyre-cylinder calibration. The candidate detector now reuses the live connected-component seed selection and triangle-envelope clipping, and reports per-corner isolated triangle counts.
- The runtime recovery path centres each extracted wheel geometry at its own bounding-box centre and offsets the pivot by the inverse parent-space vector. This preserves the wheel's original static world pose while moving the spin axis onto the recovered geometry centre; the pivot's suspension base height follows the corrected centre.
- The pinned-asset Three.js harness verifies all 16 wheel nodes, triangle accounting, compact wheel bounds, zero residual pivot-centre offset, actual local-X vertex rotation, and unchanged chassis-mesh world transform during pivot spin. The current geometry/pivot report passes for Time-Attack, Outlaw, Kei and JDM.
- wheelIsolationVerified is enabled for the four original PC GLBs only after that real-asset runtime gate. The player loader therefore uses articulated PC wheels and retains its fail-closed static complete-GLB fallback if recovery fails at runtime.
- Mobile LOD articulation remains disabled until the reduced mobile meshes receive their own equivalent geometry and pivot verification. A browser-rendered visual review and target-PC performance benchmark remain separate follow-up checks; source-level geometry success is not presented as a measured FPS result.


## Live browser wheel-pivot validation gate

- Offline pinned-GLB verification remains necessary but is no longer the sole gate for PC wheel articulation. The browser loader runs the same pivot-isolation validator against the actual loaded Three.js scene before allowing wheel animation.
- The live gate checks each recovered wheel's local geometry centre, local-X spin response, stable world-space pivot centre and unchanged body-mesh world matrices while a temporary spin is applied and restored.
- If segmentation or live validation fails, the loader removes recovered wheel nodes, restores original body geometry, pivot positions and hidden child visibility, and loads the complete original GLB with static wheels. The vehicle remains usable; no unverified partial wheel rig is allowed to animate.
- Mobile LOD wheels remain static regardless of the full-resolution asset verification flag until the reduced meshes receive their own runtime gate.
- The pinned-asset runtime workflow calls the same validator used by the browser loader, so the offline test and live gate share one implementation. Browser visual review remains a separate final check for wheel placement, orientation and suspension appearance.

## Surface traction telemetry semantics

- The engine's current `wheelSlipRatio` is calculated as `max(0, requestedDriveForce / availableDrivenGrip - 1)`. It is a traction-demand deficit proxy used by the traction-control logic; it is not a kinematic longitudinal tire-slip ratio because the engine does not independently integrate wheel angular speed.
- QA samples and per-surface summaries now expose `tractionDemandRatio`, `meanTractionDemandRatio`, `maxTractionDemandRatio` and the explicit metric label `requested drive force / available driven grip`. Legacy `wheelSlipRatio`, `meanWheelSlipRatio` and `maxWheelSlipRatio` fields remain as compatibility aliases.
- The ChatGPT-ready summary calls this a traction-demand ratio and states that it is not measured wheel angular slip. Therefore the earlier sand/snow outliers should be interpreted as drive-force demand relative to available grip, not as a measured percentage of wheel spin. No surface-friction tuning is made from that misleading interpretation.
- A future physical wheel-slip metric requires an independently integrated wheel angular velocity and effective rolling radius, compared against longitudinal ground speed. This follows standard tire-dynamics definitions; see [Chalmers' Vehicle Dynamics Compendium](https://publications.lib.chalmers.se/records/fulltext/225751/local_225751.pdf) and [SAE-based slip-ratio definition](https://link.springer.com/article/10.1007/s11249-020-1273-5).

## Dynamic weather and wind-front integration

- Destination weather samples deterministic slow gust fronts, faster gust pulses, subtle directional shear and bounded turbulence.
- The evolving wind field drives rain and tire-spray transport, mist drift, and wind-responsive tree canopies, grass, shrubs and wildflowers.
- Mountain stream, pool and waterfall surface glints respond to the same wind direction and turbulence while preserving authored downhill current vectors.
- Wind remains a presentation/weather transport signal and does not inject unvalidated forces into player vehicle physics.

- PC volumetric cloud drift consumes the same physical wind-speed sample as rain and foliage, converted to a bounded world-space UV velocity. Cloud layers no longer treat a unit direction vector as metres-per-second drift.

## Rain impact splash visuals

- Rain now creates a bounded pool of expanding ground-impact rings around the player/camera. Each impact samples the authoritative rendered ground-height function, so splashes follow slopes instead of floating on a flat global plane.
- Spawn rate follows rain intensity; wind advects impact placement slightly, and each ring expands and fades before its pooled slot is reused. The 128-instance budget avoids per-impact mesh allocation and keeps rain disabled maps free of splash geometry.
- These are visual-only particles. They do not add collision bodies or change tyre/vehicle physics.


## PC height-integrated aerial perspective

- `src/pcHeightFog.js` adds an analytic exponential height-density integral to PC `MeshStandardMaterial` and `MeshPhysicalMaterial` shaders after the existing distance-fog stage. It handles instanced and batched world positions and uses a bounded fog-height profile, weather-responsive density and sun-aligned scattering.
- The effect reuses the existing HDR render path and adds no geometry, render pass or draw call. Existing linear distance fog remains the far-distance layer; height fog supplies a restrained near-ground veil.
- The state is created only on PC, registers existing and subsequently added scene materials, composes with the cascaded-shadow shader callback, and restores prior material callbacks on world disposal. Mobile rendering remains on its existing lightweight path.
- Node tests cover profile bounds, shader injection, uniforms and material lifecycle. Headless Chromium/WebGL smoke renders both Ultra clouds and the height-fog ground shader, verifies changed pixels and checks that fog adds no render call.
- Fog balance, banding, depth interaction and GPU cost still require visual inspection and representative target-PC profiling.
