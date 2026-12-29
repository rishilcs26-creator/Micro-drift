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

## Offline calibration check

The supplied binary files were independently parsed and the same four-quadrant component-cluster scoring was evaluated against their actual indexed geometry. Four distinct wheel anchors were recovered from each upload:

| Vehicle | Local-space wheel anchor centres (x, y, z) |
|---|---|
| Time-Attack Hot Hatch | (-0.323, -0.060, -0.167), (-0.273, -0.058, 0.177), (0.317, -0.043, -0.142), (0.300, -0.053, 0.153) |
| Kei Drift Truck | (-0.235, -0.067, -0.185), (-0.235, -0.061, 0.186), (0.263, -0.066, -0.183), (0.267, -0.076, 0.179) |
| Twin-Turbo Outlaw | (-0.156, -0.044, -0.216), (0.153, -0.043, -0.221), (-0.174, -0.059, 0.315), (0.159, -0.060, 0.320) |
| 90s JDM Drift Coupe | (-0.174, -0.063, -0.320), (0.179, -0.057, -0.305), (-0.174, -0.075, 0.301), (0.169, -0.070, 0.301) |

Centres are geometry-local, before the 90-degree import correction on the Hot Hatch and Kei Truck. They are cluster-derived pivots, not pre-existing named GLTF nodes. This offline check confirms that the supplied geometry has four separable wheel assemblies; it is not a substitute for a browser render or a target-PC benchmark.

## Build 165 hardening

- Declare the cloned model and chassis root explicitly in the ES-module loader. The earlier undeclared identifiers could throw at runtime before wheel recovery completed.
- Skip the topology-heavy model import on mobile so the phone test path retains procedural wheels and avoids large GLB downloads and component-analysis work.
- Reset the active four-wheel animation list before a garage vehicle swap, preventing stale wheel references from being animated against the new suspension state.

## Runtime and asset status

The recovery code is integrated into the reference-model loader. The original GLB binaries are still not present in the repository's `public/models/` directory, so the GitHub Pages game cannot yet load these supplied models. The loader will retain the procedural fallback until those binaries are installed; this build does not claim the supplied vehicles are already visible in the live game.

The recovery algorithm is tested with synthetic combined-mesh fixtures for both standard and rotated longitudinal axes. Actual visual alignment and performance still require the GLBs to be served by the game and inspected on target PC hardware.
