# Build 170 — validated vehicle PBR material binding

The reference vehicle loader now accepts an optional `pbrTexturePackage` object. It is deliberately opt-in: no authored maps are bound unless the package manifest, vehicle identity, UV compatibility, normal convention and image dimensions pass the Build 169 validator.

## Package object

The loader option has this shape:

```js
{
  manifest,             // generator manifest
  textures: {
    albedo, normal, roughness,
    ambient_occlusion, metallic, height
  },                    // six THREE.Texture instances
  textureInfo: {
    vehicleId,           // exact REFERENCE_VEHICLE_MODELS key
    uvLayoutVerified: true,
    dimensions: {
      albedo: [width, height],
      normal: [width, height],
      roughness: [width, height],
      ambient_occlusion: [width, height],
      metallic: [width, height],
      height: [width, height]
    }
  }
}
```

## Binding behavior

- Albedo uses sRGB; normal, roughness, AO, metallic and height use non-colour texture space.
- Normal convention is respected: DirectX maps invert the green direction through the material normal scale.
- AO UVs are populated from the existing UV attribute when a mesh does not have a separate UV2 attribute.
- Height is used as a conservative bump map, avoiding displacement geometry expansion on high-triangle vehicle meshes.
- Metallic and roughness maps use Three.js physical-material slots.
- The caller owns the texture objects; the binder does not dispose them.
- Validation failure leaves materials unchanged and returns a diagnostic reason.

## Current asset status

The four uploaded archives remain unbound. Their normal convention is marked unverified, and their albedo images look like complete studio turntable photographs rather than UV atlases. The source GLBs are still not present in `public/models/`. This build establishes the tested material-binding path for future correctly authored maps; it does not claim those packages are installed or that the cars are live in the preview.
