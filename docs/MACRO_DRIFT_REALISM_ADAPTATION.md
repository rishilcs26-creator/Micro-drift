# MACRO DRIFT — realistic rendering adaptation

This document adapts the supplied generic Three.js realism guide to the actual MACRO DRIFT project. It is an engineering selection, not a wholesale import of its seven-file kit or its 100 prompts.

## Project facts that constrain the art direction

- PC is the primary quality target; mobile retains its own reduced quality path.
- The four supplied hero vehicles are single-mesh, single-material GLB scans. Each currently carries one embedded 2K base-colour atlas, with GLTF metallic factor 0 and roughness factor 0.9. That atlas contains body paint, glass, tyres, wheels and trim together.
- Therefore, globally setting metalness to 0.5, roughness to 0.3 and clearcoat to 1 would make rubber, glass and trim behave like car paint. Do not do that.
- Preserve the source GLB, UVs, embedded base-colour atlas, vehicle proportions and all existing physics. Do not attach unverified external PBR maps.
- Existing systems already cover HDR-style lighting, day/night, weather, fog, terrain LOD, puddle response, skidmarks, tyre spray, drift smoke, reflections, cascaded shadows, post-processing and extensive instanced scenery. Improve and connect these systems instead of importing parallel replacements.

## Adopted techniques

1. **Asset-native vehicle response.** Convert the PC copy of each imported GLB material to a physical material while preserving its embedded texture references and original metalness. Use restrained clearcoat, not a global metallic-paint preset. Add subtle lower-body road film and live wetness/dust response in the material shader.
2. **Correct environment reflections.** Bind the dynamic PC vehicle reflection probe after the asynchronous GLB has loaded, not only to the procedural placeholder that exists before the model arrives.
3. **Weather-grounded road surfaces.** Keep the existing weather-driven puddle shader and wet-road response. Improve local drainage, roughness transitions, wheel-track accumulation and reflection stability only where tests or runtime captures show a defect.
4. **One coherent lighting model.** Keep the game's day/night sun, hemisphere, fill, PC cinematic grade and cascaded shadows coherent. Avoid adding a second unrelated HDRI sun or duplicating fog.
5. **Real contact and motion.** Use measured wheel contacts for tyre shadows, skidmarks, spray and smoke. Wheel articulation remains fail-closed until each GLB passes runtime isolation checks.
6. **Large-scale environment first.** Improve terrain silhouettes, mountain layering, road cuttings, roadside structures and foliage distribution before spending budget on tiny props.
7. **Material scale and wear.** Use metre-scale texture tiling, restrained roughness/normal variation, tyre wear, road grime and weather response. Keep natural colours believable and avoid uniform saturation.
8. **Atmospheric depth.** Use weather- and time-of-day-driven fog, mist and light separation. Keep the car and immediate road readable; do not wash the foreground in grey.
9. **Cinematic post.** Retain selective bloom, restrained lens effects, HDR intermediate precision and ACES output. Avoid glowing road paint and clipped headlamps.
10. **PC scalability.** Keep high/ultra options for capable hardware, adaptive resolution and GPU timing. Benchmark the actual browser build on target PCs before claiming 50/60/90 FPS.

## Do not transplant from the generic guide

- Do not replace the game's renderer, camera, physics loop, control scheme or open-world architecture.
- Do not import the generic `Look`, `Mirror`, `Spray`, `car()`, `person()`, `sculpt()`, or one-file bundler as parallel systems.
- Do not force phone portrait screenshots or phone-size quality targets; MACRO DRIFT is PC-first.
- Do not replace the original vehicle GLBs with newly sculpted cars.
- Do not use generic global clearcoat/metalness values on the single shared vehicle atlas.
- Do not add arbitrary street props every fixed distance or non-interactive traffic without checking world density, collision, draw calls and existing instancing.
- Do not enable expensive effects on mobile simply because they look good on a PC.

## Validation gates

- Unit tests must verify original maps and material values remain intact, shader hooks compose, uniforms clamp, and PC-only conversion does not leak into mobile.
- Run the existing regression suite and inspect the exact changed commit.
- Verify all four GLBs in the browser with day, evening, night, dry, wet and dusty conditions. Inspect paint, glass, tyres, trim and wheel arches separately.
- Capture the same camera positions before/after; check for washed-out paint, excessive clearcoat, texture swimming, shader compile errors and reflection feedback.
- Benchmark CPU and GPU frame time, draw calls, triangles, texture memory and resolution scaling on actual PC hardware.
- No preview is published or shared until the exact merged commit has a successful GitHub Pages deployment.
