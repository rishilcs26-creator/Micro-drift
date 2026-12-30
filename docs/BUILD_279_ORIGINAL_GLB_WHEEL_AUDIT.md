# Original GLB wheel-isolation audit — Build 279

## Scope and result

The four original GLB files in the project file library were read as binary GLB 2.0 assets. Their SHA-256 fingerprints match the values previously recorded in the vehicle calibration documentation. Each asset was inspected at triangle level using the current per-vehicle calibrated wheel centres, connected-component topology, and the current conservative wheel-cylinder clipping rules.

**Static geometry partition: PASS for all four assets.** Each file produced four distinct wheel seed components, each retaining more than 36 triangles after clipping. The retained wheel triangles and the rejected-to-body triangles form a complete, non-overlapping partition of the original triangle index stream.

This is not a browser/runtime articulation pass. The original binaries are not currently present in the GitHub repository's `models/` directory, so the deployed game cannot yet load these exact assets from their configured paths. No `wheelIsolationVerified` flags have been enabled. Runtime steering, spin, suspension, and visual inspection of every non-wheel part remain gated.

## Measured geometry

| Vehicle | Vertices | Total triangles | Connected components | Wheel candidates |
|---|---:|---:|---:|---:|
| Time Attack | 388,646 | 717,254 | 567 | 64 |
| Outlaw | 778,889 | 1,482,100 | 413 | 53 |
| Kei | 360,523 | 663,578 | 556 | 60 |
| JDM | 409,308 | 746,862 | 782 | 73 |

| Vehicle | Rear-left | Rear-right | Front-left | Front-right | Body triangles |
|---|---:|---:|---:|---:|---:|
| Time Attack | 8,184 | 6,615 | 4,864 | 11,300 | 686,291 |
| Outlaw | 27,980 | 16,933 | 9,882 | 16,544 | 1,410,761 |
| Kei | 7,242 | 7,392 | 5,204 | 5,575 | 638,165 |
| JDM | 5,438 | 6,617 | 3,323 | 5,790 | 725,694 |

Values in wheel columns are the triangles retained by the wheel envelope, not the full connected-component seed size. Triangles rejected by the envelope remain with the body mesh.

## Safeguards retained

- Four distinct calibrated anchors are required.
- Only the four selected seed components are eligible for articulation; nearby candidate components are not automatically swept into a wheel.
- Every triangle assigned to a wheel must have all three vertices inside that wheel's calibrated cylinder.
- Rejected triangles remain on the original body geometry.
- The complete original GLB remains the fallback if runtime wheel recovery fails.
- The source GLB material and embedded texture assignments are preserved.

## Next verification gate

Install the exact binaries at the configured repository asset paths using a binary-capable upload path, then run the actual Three.js loader in-browser. Verify each car separately under steering, wheel spin, suspension travel, braking, and airborne motion. Inspect the fenders, brake calipers, arches, bodywork, and underbody for unintended rotation. Only then enable the corresponding per-vehicle articulation flag.

Machine-readable measurements and exact asset fingerprints are in [reference-vehicle-wheel-isolation-audit.json](reference-vehicle-wheel-isolation-audit.json).

## Additional normal-direction evidence — Build 280

The original GLB `NORMAL` accessors were also inspected. For each retained wheel triangle vertex, the audit measured the absolute alignment between the vertex normal projected into the wheel's longitudinal/vertical plane and the radial direction from that wheel's calibrated centre.

| Vehicle | Wheel | Mean | Median |
|---|---|---:|---:|
| Time Attack | Rear-left | 0.963 | 0.995 |
| Time Attack | Rear-right | 0.769 | 0.818 |
| Time Attack | Front-left | 0.893 | 0.923 |
| Time Attack | Front-right | 0.746 | 0.797 |
| Outlaw | Rear-left | 0.727 | 0.837 |
| Outlaw | Rear-right | 0.713 | 0.830 |
| Outlaw | Front-left | 0.759 | 0.880 |
| Outlaw | Front-right | 0.782 | 0.885 |
| Kei | Rear-left | 0.974 | 0.986 |
| Kei | Rear-right | 0.978 | 0.993 |
| Kei | Front-left | 0.951 | 0.966 |
| Kei | Front-right | 0.884 | 0.949 |
| JDM | Rear-left | 0.784 | 0.910 |
| JDM | Rear-right | 0.754 | 0.876 |
| JDM | Front-left | 0.578 | 0.606 |
| JDM | Front-right | 0.736 | 0.843 |

This provides an additional wheel-surface shape signal for the isolated seeds. It does not prove that all nearby brake or trim islands are correctly classified, and it does not replace visual runtime testing. The JDM front-left has the weakest radial-normal signature and should receive particular scrutiny in the eventual in-browser validation.
