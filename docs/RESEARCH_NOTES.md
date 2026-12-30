# MACRO DRIFT — Reference Repository Research Notes

These notes record transferable techniques, compatibility decisions and implementation status. References are used for engineering research; do not copy entire projects or third-party assets without checking their licenses and attribution requirements.

## Active renderer constraint

- Current delivery renderer: Three.js r160 / WebGL2.
- Apply WebGL2-compatible techniques to the active game.
- Retain the two TSL/WebGPU POM repositories for a future renderer migration; do not import their TSL code into the current WebGL2 build.
- Preserve the original four GLB vehicles, embedded maps, UVs and source colors.

## 1. Automotive paint — Faraz-Portfolio/demo-2025-car-paint

Reference: https://github.com/Faraz-Portfolio/demo-2025-car-paint

Relevant files inspected:
- `src/Carpaint/CarPaintMaterial.ts`
- `src/Carpaint/Voronoi.ts`
- `src/Carpaint/PSRD.ts`

Transferable techniques:
- 3D Voronoi/cellular flake distribution in world space, avoiding UV seams on curved body panels.
- Fresnel-weighted sparkle so flakes become more visible at grazing view angles.
- Distance fade/anti-shimmer control for sub-pixel flakes.
- PSRD periodic simplex noise with analytic gradients to perturb clearcoat normals and create a subtle orange-peel finish.
- Separate base paint, pearl and flake color layers rather than replacing the imported base-color texture.

MACRO DRIFT status:
- `src/pcMetallicFlakes.js` already implements world-space 3D cellular flakes, Fresnel response and clearcoat normal perturbation; it is applied to reflective PC vehicle materials.
- The current shader declares `pcFlakeThreshold` but does not consume it. The next paint pass should either wire the threshold into the flake response or remove the dead uniform after visual comparison.
- Current orange-peel perturbation uses a compact procedural sine field, not the reference's analytic PSRD gradient. Evaluate a derivative/gradient-based replacement without importing the whole unlicensed repository.
- Preserve imported GLB maps and colors. Apply only a restrained additive clearcoat/flake layer.
- No repository-level LICENSE file was present in the inspected tree; do not copy its full material/shader source. The bundled PSRD implementation carries its own MIT notice, which must be retained if any substantial code is reused.

## 2. Road relief and parallax — mfagerlund/parallax-mapping-demo

Reference: https://github.com/mfagerlund/parallax-mapping-demo

Relevant material inspected:
- `README.md`
- `index.html` WebGL2 shader implementation
- `texture-data.js` (bundled Poly Haven `rock_wall_10` material is separately identified as CC0)

Transferable techniques:
- Compare the quality/cost ladder: normal mapping, naive parallax, offset limiting, steep parallax, interpolated POM, silhouette POM and screen-space displacement.
- Use view-angle-adaptive sample counts: grazing rays receive more steps because they travel farther through the height field.
- Clamp the view-ray Z component to avoid unbounded UV offsets at grazing angles.
- Interpolate between the final two ray samples to remove visible layer banding.
- Sample the height field with explicit LOD during the non-uniform march, then sample albedo/normal with explicit gradients derived from the original UVs.
- Keep a real grayscale height field separate from albedo; do not silently treat arbitrary base-colour RGB as physical height.
- Silhouette POM and screen-space displacement are substantially more complex than interior POM and should not be substituted for the current renderer without a measured need.

MACRO DRIFT status:
- `src/pcParallaxOcclusion.js` already has adaptive layer counts, grazing-angle clamping and final-segment interpolation, but its height samples currently use implicit `texture2D` derivatives inside the march.
- The track material calls `configurePCParallaxOcclusion`, but the current asphalt material builder does not assign a dedicated `userData.pcHeightMap`; therefore the current POM path can remain inactive.
- `src/roadParallaxOcclusion.js` is not wired into the production road-material path and currently samples the albedo map as its height source. Do not treat it as the finished solution.
- Next implementation: generate or author a dedicated, tileable asphalt height texture; attach it as `pcHeightMap`; use explicit gradients/LOD for march samples; retain adaptive steps, interpolation and the grazing clamp; test the shader and inspect road surfaces at shallow camera angles.
- The repository's code license is MIT. Its bundled Poly Haven texture is CC0, separately from the code license.

## 3. WebGPU POM — promontis/threejs-pom

Reference: https://github.com/promontis/threejs-pom

Relevant file inspected:
- `src/pomMaterial.ts`

Transferable future techniques:
- Dedicated height texture and PBR map sampling at the marched UV.
- 24–40 adaptive layers and a five-step binary refinement pass.
- Explicit gradient sampling based on the starting UV derivatives.
- Live depth/repeat uniforms without rebuilding the node material.

Compatibility:
- This package uses Three.js TSL and `THREE.WebGPURenderer`; it requires Three.js >=0.180.0. The active game uses Three.js r160/WebGL2.
- Retain for a future WebGPU migration. Do not copy TSL imports into the current WebGL2 build.
- MIT license.

## 4. Silhouette/curved POM — SkyeShark/threejs-silhouette-pom

Reference: https://github.com/SkyeShark/threejs-silhouette-pom

Relevant file inspected:
- `ParallaxOcclusion.js`

Transferable future techniques:
- Coverage clipping for height-field silhouettes.
- Curved-surface sag integration and horizon trimming.
- Optional self-shadow rays and relief-aware shadow-map integration.
- Explicit LOD/gradient precautions around non-uniform march loops and alpha-test discard.

Compatibility:
- This implementation uses Three.js TSL/WebGPU and a newer Three.js pipeline. Its silhouette clipping, shadow-node and alpha-test integration are not a drop-in WebGL2 patch.
- Retain for future WebGPU migration; defer curved silhouette carving and self-shadowing until the renderer migration and shadow pipeline are ready.
- MIT license.

## Implementation order

1. Keep the existing PC automotive paint treatment, fix the unused flake-threshold uniform and validate clearcoat response on all four original GLBs.
2. Make road POM real and active: dedicated asphalt height map, explicit height-map binding, gradient-safe ray marching, adaptive samples, grazing safeguards and interpolated hit.
3. Inspect on-road materials at head-on and grazing angles, multiple distances and all weather states; watch for seams, swimming, aliasing and texture shimmer.
4. Keep silhouette POM, curved relief and POM self-shadowing deferred to a WebGPU/TSL migration.
5. Record shader compile/runtime validation and PC GPU cost before enabling the effect on every road material.
