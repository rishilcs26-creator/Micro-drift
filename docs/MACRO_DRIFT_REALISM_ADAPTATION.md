# MACRO DRIFT realism adaptation

This document adapts the external `make-it-realistic` guide from branch
`rishilcs26-creator-patch-17` to MACRO DRIFT. The guide is a useful art-direction
checklist and collection of standalone Three.js examples; it is not a drop-in
renderer or a replacement for the game's existing systems.

## Visual target

- High-end PC driving game with a large, full-scale world.
- Cinematic but physically legible lighting: a strong directional key, restrained
  fill, believable dark values, coherent sky/fog/reflections, and no excessive bloom.
- Road, terrain, rock, vegetation, glass, rubber and vehicle paint must read as
  different physical materials at driving distance and in close-up.
- Keep the original supplied GLB vehicles and their embedded texture assignments.
- Preserve handling, collision, route widths, wheelbase, vehicle scale and camera
  gameplay readability. Visual-only LOD must not change physics samples.
- Treat frame time, GPU time, memory and draw calls as constraints; do not claim
  target-PC performance without hardware benchmarking.

## What we reuse from the guide

| Guide ideas | MACRO DRIFT adaptation |
| --- | --- |
| 1, 2, 5, 11 — directional light, overcast balance, leaf transmission, photographed sky | Extend the existing day/night and weather lighting profiles. Never delete the game's live light rig or replace its world cycle with a fixed HDRI. |
| 7 — contact shade | Reuse terrain-conforming wheel contact shadows, CSM and SSAO. Keep contact effects anchored to actual wheel transforms. |
| 14, 18, 71–73, 76, 80 — atmospheric depth, haze, dust, weather, smoke and heat | Extend the existing height fog, mist, volumetric smoke, rain, spray and heat-haze systems. Keep particle pools bounded and effects surface/weather-aware. |
| 21, 23, 24, 27, 29, 31, 38 — road/ground life, terrain, tyre tracks, debris, rock, scan scale and dirt | Improve the current PBR road/terrain shaders and authored landscape plans. Use world-space scale and layered roughness/normal response; avoid texture repetition and floating decals. |
| 25–28 — grass, trees, ground clutter and undergrowth | Prefer species-aware instancing, terrain-aware placement, wind and LOD over thousands of independent meshes. Keep racing lines and sightlines clear. |
| 34–35, 40 — used metal, automotive paint and brushed steel | Preserve GLB material maps; add restrained PC clearcoat, anisotropy, flake and reflection response only where material semantics support it. Never turn every surface into metal or add sparkle to rubber/glass. |
| 41, 43–45, 74 — wet reflections, water and spray | Reuse road-puddle shaders, wetness response, road ripples and wheel-position spray. Effects must respond to weather, speed and actual contact. |
| 54–59, 67 — infrastructure, distant life, barriers and wildlife | Improve landmark readability and environmental variety with instancing and non-colliding scenery. Never add visual clutter to the driving corridor or unexpected colliders. |
| 81–90 — camera, lens, motion, colour and adaptive quality | Keep gameplay camera positions and readability. Use subtle speed-linked FOV/blur and camera spring only when they do not obscure the road; reserve strong depth of field and replay shots for non-driving moments. Preserve PC quality tiers and separate mobile budgets. |
| 91–94 — engine, tyre, wind and ambient sound | Extend existing engine, tyre, weather and ambience systems rather than layering duplicate audio loops. |

## Existing systems to extend, not duplicate

- Lighting and atmosphere: `openWorldLighting`, `pcCinematicLighting`,
  `pcAtmosphereGrade`, `pcAtmosphereFog`, `environmentalRealism`.
- PC image quality: `postProcessing`, `pcCascadedShadows`, `pcAdaptiveResolution`,
  `pcTextureFiltering`, `pcParallaxOcclusion`, `cinematicLens`.
- Vehicle materials/reflections: `pcMetallicFlakes`, `pcVehicleReflections`,
  and the original GLB material pipeline.
- Road and terrain: `pbrSurfaceProfiles`, `openWorldGroundDetail`,
  `openWorldRoadWetness`, `phase5Water`, `openWorldTerrainBlend`,
  `terrainStreamer`, `trackSurfaceSystem`.
- Contact and effects: `pcTyreContactShadows`, `skidMarks`,
  `driftEffects`, `openWorldTireSpray`, `pcVolumetricSmoke`,
  `pcHeatHazeEffect`.
- Environment: `openWorldTreeSpecies`, `openWorldGrass`,
  `openWorldGeology`, `openWorldArchitecture`, `openWorldTraffic`.

## Standalone-kit techniques we do not copy blindly

1. Do not replace the existing composer with the guide's `Look` renderer or
   create a second post-processing pipeline.
2. Do not delete the current sun, fill, CSM or dynamic weather lights to install
   one fixed sun/HDRI. Adapt the live lighting cycle.
3. Do not use its generic `car()`, `wheel()`, `steel()` or `plate()` geometry
   over the user's supplied vehicle GLBs. Original vehicle geometry and textures
   are authoritative.
4. Do not fetch remote textures/models at game runtime. Any external CC0 scan must
   be versioned, locally packaged, licence-checked and tested for loading size.
5. Do not apply one global material or colour grade to every surface. Rubber,
   asphalt, glass, painted metal, bare steel, foliage and soil need separate
   physically plausible responses.
6. Do not force cinematic depth-of-field or heavy motion blur during normal
   driving. Road visibility and steering judgement take priority.
7. Do not use the guide's blanket FPS claims as benchmarks. Validate with the
   game's CPU/GPU frame profiler on representative PC hardware.

## Validation gates

- Geometry: all four wheel assemblies must be isolated per supplied GLB; fenders,
  brakes, body panels, mirrors and trim must remain fixed. Ambiguous assets stay
  in the complete static-GLB fallback.
- Visual: compare the same start, cruising, hard-turn, wet-road, night and close
  vehicle views before/after. Inspect highlights, black levels, material scale,
  contact, horizon and LOD transitions.
- Runtime: no shader compile errors, missing assets, console exceptions, visible
  seams or physics changes. Test repeated world rebuild/disposal.
- Performance: measure CPU and GPU frame-time percentiles and memory at the same
  resolution/settings. Do not reduce PC fidelity to mobile budgets.
- Deployment: only call a build published after the exact merged commit's GitHub
  Pages deployment reports success.

## Sequencing

1. Finish and verify wheel isolation using the supplied GLBs.
2. Resume the premium PC visual roadmap: vehicle paint/reflections, road/terrain
   material fidelity, cinematic light/atmosphere, then richer environment detail.
3. Run visual and performance comparisons after each coherent integration.

The 100 prompts are a source of techniques, not a quota. We select only the
techniques that address an observed weakness and fit the current architecture.
