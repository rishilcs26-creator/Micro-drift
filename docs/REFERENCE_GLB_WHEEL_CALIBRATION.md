# Supplied GLB wheel calibration — Build 166

The four uploaded GLB files were parsed directly (GLB 2.0 JSON and binary chunks). The original assets each contain one mesh primitive and no named wheel nodes. Their geometry contains disconnected connected-components which form wheel assemblies.

Build 166 replaces quadrant-only guessing with measured, per-asset wheel-centre anchors. Component candidates are selected near each calibrated anchor; remaining component islands are assigned to the nearest wheel anchor in model-local X/Z space. The resulting wheel geometry is attached to the existing four steer/spin/suspension pivots. Front/rear identity is therefore preserved even when a model's longitudinal axis is rotated by 90 degrees.

## Source asset fingerprints and geometry

| Vehicle | SHA-256 | Vertices | Triangles | Connected components |
|---|---|---:|---:|---:|
| Time-Attack Hot Hatch | `f1cc33c02710eec3a7f88262441466f9c2cc212f3c2fffa117bf50ca0351477a` | 388,646 | 717,254 | 567 |
| Twin-Turbo Outlaw | `a7f291d36d4aa2ce550901c737418c89fecb1970a725e3f61d6cd44aa646d0e6` | 778,889 | 1,482,100 | 413 |
| Kei Drift Truck | `5940ac20aa42a2c078c5ecaa8deebd69eb14f0d1c4e7d3d92134adefd42fab02` | 360,523 | 663,578 | 556 |
| 90s JDM Drift Coupe | `89ed7668ee600592ca25a152ad1c5459631218dee1618921142213f5fac4415a` | 409,308 | 746,862 | 782 |

## Measured model-local wheel centres

Coordinates are ordered `[x, y, z]`, measured before the importer's uniform fit transform and before the root's optional 90-degree Y rotation.

### Time-Attack Hot Hatch

- Front-left: `[-0.3230, -0.0597, -0.1669]`
- Front-right: `[-0.2733, -0.0585, 0.1773]`
- Rear-left: `[0.3172, -0.0433, -0.1421]`
- Rear-right: `[0.2997, -0.0525, 0.1534]`

### Twin-Turbo Outlaw

- Front-left: `[-0.1740, -0.0587, 0.3152]`
- Front-right: `[0.1589, -0.0599, 0.3200]`
- Rear-left: `[-0.1558, -0.0443, -0.2161]`
- Rear-right: `[0.1534, -0.0425, -0.2212]`

### Kei Drift Truck

- Front-left: `[-0.2352, -0.0667, -0.1851]`
- Front-right: `[-0.2347, -0.0614, 0.1864]`
- Rear-left: `[0.2627, -0.0656, -0.1830]`
- Rear-right: `[0.2669, -0.0763, 0.1791]`

### 90s JDM Drift Coupe

- Front-left: `[-0.1736, -0.0749, 0.3013]`
- Front-right: `[0.1691, -0.0699, 0.3009]`
- Rear-left: `[-0.1744, -0.0629, -0.3204]`
- Rear-right: `[0.1792, -0.0574, -0.3046]`

## Runtime safeguards

- All four named calibration anchors must be finite three-component vectors.
- A wheel cluster must be detected for each anchor; otherwise the imported model is rejected and procedural vehicle geometry remains visible.
- Component assignment uses nearest-anchor distance rather than assuming local X/Z signs correspond to front/rear. This matters for the two rotated models.
- The topology pass remains PC-only; phone testing retains the procedural fallback.
- These calibrations identify the uploaded geometry but do not mean the binary files have been committed to `public/models/`. The loader will activate them only when matching GLBs are installed at the configured paths.

## Validation boundary

The asset fingerprints, accessor counts and anchor centres above were measured from the four uploaded GLBs. Automated tests use synthetic geometry to exercise the calibrated-axis logic. Browser visual verification and target-PC GPU/CPU benchmarking are still required before claiming in-game appearance or performance.
