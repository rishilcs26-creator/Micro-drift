# Build 164 — Recovering real wheel assemblies from supplied GLBs

## Inspection findings

The four supplied vehicle files are each GLB 2.0 assets with one scene mesh/primitive and no separately named wheel nodes. The primitive is nevertheless made of disconnected indexed-triangle islands. A bounded union-find pass over the actual vertex indices identifies those islands without constructing a heavyweight face-adjacency graph.

| Vehicle | Vertices | Triangles | Disconnected components |
|---|---:|---:|---:|
| Time-Attack Hot Hatch | 388,646 | 717,254 | 567 |
| Twin-Turbo Outlaw | 778,889 | 1,482,100 | 413 |
| Kei Drift Truck | 360,523 | 663,578 | 556 |
| 90s JDM Drift Coupe | 409,308 | 746,862 | 782 |

## Recovery approach

- Determine the longitudinal and axle axes from each vehicle's import-axis correction.
- Measure each connected component's bounds, triangle count and position.
- Detect four low, compact, approximately circular component clusters at the vehicle's wheel corners. Cluster density is part of the confidence score so a large nearby fender island is less likely to be mistaken for a wheel.
- Move the recovered wheel triangles into compact independent BufferGeometry objects, preserving UVs, normals and the supplied material.
- Create named `frontLeftWheelNode`, `frontRightWheelNode`, `rearLeftWheelNode` and `rearRightWheelNode` meshes under the existing physics pivots.
- Keep the remaining triangles on the imported body mesh. The recovered nodes therefore inherit existing steering, wheel spin and suspension movement.
- Keep the procedural car visible if all four corners cannot be detected confidently.

## Runtime and asset status

The recovery code is integrated into the reference-model loader. The original GLB binaries are still not present in the repository's `public/models/` directory, so the GitHub Pages game cannot yet load these supplied models. The loader will retain the procedural fallback until those binaries are installed; this build does not claim the supplied vehicles are already visible in the live game.

The recovery algorithm is tested with synthetic combined-mesh fixtures for both standard and rotated longitudinal axes. Actual visual alignment and performance still require the GLBs to be served by the game and inspected on target PC hardware.
