# Vehicle Livery Foundation — Implementation Notes

## Current implementation

`src/vehicleLivery.js` is a data-only layer. It deliberately imports no Three.js objects and does not alter the live garage or driving physics.

It provides:
- Versioned per-vehicle finish data for body paint, secondary paint, glass tint and wheel finish.
- PBR parameter bounds for metallic, roughness and clearcoat values.
- Stable decal IDs and source-graphic IDs.
- Explicit panel targets supplied by a vehicle capability manifest.
- Panel-local position, rotation, scale and projection normal.
- Angle limit, opacity, tint, mirroring and layer order.
- Deterministic validation, duplicate rejection and layer sorting.

`tests/vehicleLivery.test.mjs` covers defaults, immutability, panel/graphic rejection, duplicate IDs, transform bounds, PBR clamps and legacy/missing state.

`src/vehiclePanelSlots.js` now discovers only explicitly authored mesh slots (`panel:<stable-id>` or `userData.vehiclePanelId`). Generic groups and unnamed body meshes are never accepted as decal targets. Duplicate slot IDs are excluded rather than resolved arbitrarily. The module also exposes a max-angle surface-normal filter for decal projection. `tests/vehiclePanelSlots.test.mjs` covers nested scene graphs, Three-style traversal, duplicate IDs and projection-angle boundaries.

## Important scene-graph audit result

The current `makeCar()` implementation in `src/main.js` creates top-level groups named `bodywork`, `aero`, `engineBay` and `exhausts`. The main body shell and cabin are generated as broad loft meshes (`sculpted-stamped-body` and `sculpted-cabin-roof`); the windshield/glass is a separate simple box. The bodywork group does not yet expose individually authored hood, roof, door, fender and bumper panel meshes.

Therefore, a safe panel manifest cannot yet be truthfully populated for the existing cars. Treating the entire `bodywork` group as one decal target would allow projection across unrelated geometry and would not meet the livery acceptance criteria.

## Deliberately not integrated yet

- No decal geometry is attached to the live cars.
- No new garage controls or persistence fields are exposed yet.
- No existing performance build data is changed.
- No shared materials are recoloured by the livery layer.

These are intentional safety boundaries, not missing test coverage.

## Next implementation gates

1. Split or annotate one representative car's visible body panels with stable semantic mesh IDs while preserving the current silhouette and wheel/physics pivots.
2. Add semantic panel nodes to one hero vehicle, then build its capability manifest with `buildVehiclePanelManifest`; unsupported panels must remain unavailable.
3. Prototype one race number and one stripe on a single authored panel using panel-local transforms and the max-angle surface filter.
4. Verify decals remain attached during vehicle replacement, body animation and showroom rotation; test disposal after repeated garage entry/exit.
5. Add backward-compatible per-vehicle livery persistence only after the real capability manifest is available.
6. Integrate paint controls with per-vehicle/per-panel material ownership; prove cosmetic choices cannot mutate performance stats or another vehicle's materials.

The current browser driving smoke test and the existing full-scale physics tests remain mandatory gates. PC is the visual target; mobile remains compatibility smoke coverage only.
