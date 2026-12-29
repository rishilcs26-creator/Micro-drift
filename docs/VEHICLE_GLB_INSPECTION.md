# Supplied vehicle GLB inspection — Build 163

The four user-supplied GLBs were inspected directly before import.

| Vehicle | File size | Triangles | Vertices | Meshes | Materials | Texture |
|---|---:|---:|---:|---:|---:|---|
| Time-Attack Hot Hatch | 21.99 MB | 717,254 | 388,646 | 1 | 1 | 2048×2048 JPEG base colour |
| Twin-Turbo Outlaw | 43.86 MB | 1,482,100 | 778,889 | 1 | 1 | 2048×2048 JPEG base colour |
| Kei Drift Truck | 20.63 MB | 663,578 | 360,523 | 1 | 1 | 2048×2048 JPEG base colour |
| 90s JDM Drift Coupe | 23.30 MB | 746,862 | 409,308 | 1 | 1 | 2048×2048 JPEG base colour |

## Import findings

- All four are GLB 2.0 files with one scene node, one mesh primitive, one material and one embedded JPEG texture.
- The Time-Attack Hot Hatch and Kei Drift Truck use a longitudinal X axis and receive a 90° Y-axis import correction to align with the game's forward Z axis.
- The Twin-Turbo Outlaw and 90s JDM Drift Coupe already use the game's longitudinal Z axis.
- No separately named wheel nodes were present. Wheel geometry is therefore not independently addressable for suspension animation or replacement.
- The files expose a base-colour map only; dedicated normal, roughness and metalness maps were not found.
- The Outlaw exceeds 1.4 million triangles and needs distance-based LODs before use as a broad traffic asset.

## Integration status

Diagnostics and axis calibration are implemented in the loader. The source GLBs are not yet committed to `public/models`; the current GitHub connector supports text/base64 Git objects but does not provide a safe local-binary streaming upload path for these four large files. The game must continue using its procedural fallback until the GLB binaries are installed through a binary-capable repository upload workflow and the combined-wheel issue is resolved.
