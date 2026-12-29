# Vehicle PBR package intake — Build 169

## What the four uploaded ZIPs contain

All four archives use the `AITextured PBR Texture Generator` manifest, schema version 1, and declare albedo, normal, roughness, ambient occlusion, metallic, height and ORM maps. The ORM manifest defines R = AO, G = roughness, B = metallic. Each manifest says `normal_map_convention: Not verified` and sets the generator metallic parameter to 0.

Image dimensions:
- Three packages: 2688 × 1512.
- One package: 1344 × 756.

Visual inspection of the albedo images shows complete miniature-car product/turntable photographs with workshop backgrounds, not conventional flattened UV texture atlases. The normal, roughness and other maps share the same image framing. Therefore, matching dimensions alone does not establish that these maps correspond to the GLB's UV coordinates. The archives also do not identify which of the four named GLB vehicles each package belongs to.

## Safe integration gate

`src/vehiclePBRPackageValidation.js` validates:
- Complete required map declarations.
- Supported ORM channel metadata.
- Explicit OpenGL or DirectX normal-map convention.
- Explicit UV-layout verification for the exact target vehicle.
- Exact vehicle identity match.
- Consistent dimensions across map images.

A package is rejected until UV compatibility and vehicle identity are explicitly confirmed. The ORM pixel helper preserves the declared AO / roughness / metallic channel order.

## Current installation state

These four generated packages are not yet bound to the GLB vehicles in the game. Applying them as ordinary UV textures now would project the photographed turntable scene across the car mesh and produce incorrect results. Their normal convention is also unverified, and the generator reports a metallic parameter of zero.

The original four GLBs remain absent from `public/models/`. Build 169 is an asset-validation safeguard, not a claim that the cars or these PBR maps have been installed. Next required work is to obtain UV-unwrapped maps generated against each exact GLB (or establish a tested projection workflow), confirm the normal convention, and then install the binaries through a reliable asset path.