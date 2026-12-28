# PBR material authoring and anti-tiling plan

## Approved offline authoring path

Use [Material Maker](https://github.com/RodZill4/material-maker) to author reusable seamless source materials. Its repository states that the tool and unspecified repository files use MIT; verify bundled third-party node graphs and community assets individually before shipping them.

Create a small, quality-controlled material set rather than downloading whole libraries:
- Solara Coast: sun-bleached asphalt, coastal concrete, weathered painted metal, sand.
- Vesper City: dark road asphalt, patched tarmac, concrete slabs, painted lane markings, curb stone.
- Aster Highlands: coarse asphalt, damp rock, forest soil, gravel shoulders.
- Redstone Basin: dry cracked asphalt, compacted dirt, canyon sandstone, loose gravel.
- Ironwater Port: worn concrete, industrial asphalt, painted steel, rusted metal.

## Texture map contract

Use consistent material folders and explicit color-space rules:
- `*_color`: base colour/albedo, sRGB.
- `*_normal_gl`: OpenGL tangent-space normal, linear; flip green only when source is DirectX.
- `*_roughness`, `*_metalness`, `*_ao`: linear data maps.
- `*_height`: optional linear height; reserve displacement for close-up geometry or offline baking.
- Pack AO/Roughness/Metalness into ORM only after confirming each source channel and material workflow. Convention: R=AO, G=roughness, B=metalness.

Start with 1K/2K maps for the browser build. Use 4K only for close-up hero surfaces after memory and bandwidth measurements. Avoid 8K runtime textures. Prefer JPG for opaque colour maps when appropriate; use PNG for data maps where compression artifacts would damage normals or roughness.

## Library and licensing checks

- [Poly Haven](https://polyhaven.com/) assets are CC0. `agmmnn/polydown` is MIT-licensed and supports selective resolution, format and map downloads; do not run its unfiltered all-library commands for this project.
- The [Poly Haven Blender add-on repository](https://github.com/Poly-Haven/polyhavenassets) is GPL-3.0 and its README currently describes paid access. It is not required; the asset library itself remains CC0.
- [ambientCG](https://ambientcg.com/) assets are CC0. `alvarognnzz/ambientcg-downloader` is a convenience downloader, not a game runtime dependency; its full-library 1K download alone can be very large.
- `nickfallon/textureSplat` is a useful shader reference, but verify the exact source license before copying. Its README explains that a seven-material diffuse+normal variant consumes 16 fragment samplers including two mix maps. That is too close to the WebGL minimum/commonly encountered limit for a safe default.
- `Kodewerfer/threejs-terrain-shading` is a proof of concept. Treat it as a technique reference and verify repository license and Three.js compatibility before reuse.
- `tuxalin/procedural-tileable-shaders` offers procedural noise functions. Check its repository license and individual source attribution before porting any GLSL.

## Runtime rendering strategy

1. Keep the existing MeshStandardMaterial/MeshPhysicalMaterial PBR path and its lighting/shadow/environment response.
2. First add anti-tiling to the ground/terrain layer, not every vehicle or prop material. Use world-space or triplanar sampling for terrain where UV seams and scale changes demand it.
3. Prefer a bounded two-to-four material blend for desktop. For mobile, use a two-layer blend or baked composite. Never assume 16 texture units are available after Three.js lighting, environment, shadow, normal, and postprocessing samplers are accounted for.
4. Use macro-scale stochastic variation (texture bombing/rotated tiles) plus low-frequency colour/roughness modulation. Preserve normal-map orientation when rotating tiles; naive random UV rotation can create visible lighting discontinuities.
5. Blend normals with a reoriented-normal method or a tested weighted blend, not a plain RGB average. Keep roughness and metalness in linear space.
6. Add distance-based detail reduction and anisotropic filtering where supported. Do not solve repetition by simply increasing texture resolution.
7. Weather wetness remains a separate uniform effect layered over the dry PBR material. Rain must not rewrite or recompile material shaders every frame.

## Validation gates

- Asset audit: license, source URL, resolution, map convention, color space, physical scale and file size.
- Shader tests: shader chunk compatibility with pinned Three.js r160, stable program cache key, no sampler overflow, correct map channel handling.
- Visual tests: close and distant road views, grazing angles, wet/dry comparison, region transitions, seams, normal-map orientation, low/medium/high quality.
- Performance: GPU frame time and texture memory on mobile-class hardware before enabling any multi-layer shader by default.
- Rollback: keep the existing asphalt material path available behind a material feature flag until browser visual acceptance.

## Current implementation status

The project currently has a wet-asphalt PBR extension, defaulting to dry-neutral values. No texture-splat, texture-bombing, or procedural-noise shader is integrated yet. This document is the adoption specification; the next runtime step should be an isolated, two-layer anti-tiling prototype with a low-sampler fallback, not a wholesale shader replacement.
