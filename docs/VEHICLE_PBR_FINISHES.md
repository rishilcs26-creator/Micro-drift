# Build 211 — reference vehicle PBR finish profiles

The four original GLBs now receive per-vehicle automotive clear-coat response after their wheel assemblies are recovered.

## Runtime treatment
- Body material: restrained metallic response, high clear coat, low clear-coat roughness and increased environment reflection intensity.
- Recovered wheel assemblies: independent material clones with a satin, higher-roughness finish. Wheel treatment never mutates the shared body material.
- The embedded GLB base-colour map and UVs are preserved. No texture is stretched, repacked or silently replaced.
- Profiles are vehicle-specific and bounded; diagnostics record body/wheel material counts and the selected values.

## Uploaded PBR package status
The four uploaded archives were inspected. Their albedo/normal/roughness/AO/metallic/height maps are image-space maps derived from turntable photographs (2688×1512, with one 1344×756 package), not verified UV atlases. Each manifest also says its normal-map convention is unverified. Applying these images to the GLB UVs would create projection artifacts, so the authored maps remain staged and are not falsely reported as bound. The existing UV/identity/normal-convention gate remains mandatory.

This build uses the uploaded references to guide the automotive finish treatment while retaining the original embedded textures. Full authored-map integration still requires UV-matched maps for each exact mesh.
