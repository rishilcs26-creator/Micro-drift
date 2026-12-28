# Macro Drift — Full-Scale Driving Migration

## Engineering reference guide

The detailed Three.js adaptation of the four Unreal reference projects—including module boundaries, migration order, existing code reuse, test gates and licensing cautions—is documented in [THREE_JS_REFERENCE_ENGINEERING_PLAYBOOK.md](./THREE_JS_REFERENCE_ENGINEERING_PLAYBOOK.md). Use it as the implementation guide; do not add Unreal Engine plugins to this browser project.

## Week 1 foundation decision

The current playable project remains the recoverable baseline. Its active MacroDriftEngine is calibrated around miniature-era configuration values (for example, a default mass of 1.15 and wheelbase of 1.35 m). Those values must not be silently reinterpreted as full-size vehicle values.

The migration began with a separate, data-only SI specification layer. A runtime adapter now maps those targets into the existing engine's world-unit scale. The four uploaded GLBs are now the selected garage cars; procedural cars remain available as an asynchronous-load fallback. Garage IDs, saved builds and controls are preserved; SI masses are never passed directly as legacy engine mass values.

## Provisional vehicle targets

| Existing garage ID | Concept | Mass | Wheelbase | Power | Torque | Drivetrain |
|---|---|---:|---:|---:|---:|---|
| kei | Kestrel K | 1,180 kg | 2.45 m | 125 kW | 210 Nm | FWD |
| jdm | Vanta R | 1,420 kg | 2.62 m | 245 kW | 380 Nm | RWD |
| outlaw | Outlaw GT | 1,680 kg | 2.82 m | 330 kW | 610 Nm | RWD |
| timeAttack | APEX TCR | 1,280 kg | 2.68 m | 265 kW | 420 Nm | TBD |

These are original fictional design targets, not verified specifications for the uploaded GLB models. The APEX drivetrain is intentionally undecided. All four specifications are provisional until GLB geometry, proportions, axle placement, wheelbase, track width and cockpit suitability are inspected.

## Unit policy

- Distance: metres (m)
- Time: seconds (s)
- Mass: kilograms (kg)
- Force: newtons (N)
- Torque: newton-metres (Nm)
- Power: kilowatts (kW)
- Speed: metres per second internally; kilometres per hour for presentation
- Angles: radians internally
- Gravity: metres per second squared (m/s²)
- Tyre pressure: one explicitly selected unit system per API; never mix PSI and kPa

## Migration safeguards

1. Keep SI specifications separate from engine-native world-unit tuning; only the tested runtime adapter may translate between them.
2. Preserve the original GLB files; perform orientation, centring and 2.2-world-unit length normalization at runtime. Do not invent wheel pivots that are absent from the source meshes.
3. Preserve the four current garage IDs and asset filenames for save compatibility.
4. Keep the current main branch and miniature build recoverable.
5. Calibrate each car using measurable acceleration, braking, skidpad, slalom and speed tests.
6. Expand the current adapter in stages; do not claim full SI vehicle simulation until wheel forces, axle torque, suspension and chassis dynamics are validated against physical targets.
7. Do not deploy until the entire required test suite, browser validation and visual acceptance pass.

## Current runtime integration

- The four uploaded GLBs are loaded through Three.js GLTFLoader with MeshoptDecoder. The original files are retained in `assets/vehicles/` and mapped by the existing full-scale spec `assetSlot` fields.
- `createFullScaleVehicleRuntimeConfig()` maps mass, wheelbase, track width, wheel radius, centre-of-gravity height, torque, speed ceiling and braking into the current engine's world-unit scale.
- The live engine uses vehicle-specific wheel contact spacing, radius, centre-of-gravity height and chassis load-transfer geometry scaled to the imported model footprint. FWD/RWD profiles apply a driven-axle traction factor based on provisional static axle load; AWD uses both axles. `TBD` remains explicit and uses a neutral traction factor until the drivetrain is verified.
- The existing simulation is still a hybrid/legacy dynamics model, not yet a fully SI-consistent rigid-body vehicle solver. The new runtime mapping is a staged bridge, not a claim of final simulator fidelity.
- Browser smoke exposes the active vehicle physics profile and verifies that the selected GLB loads with normalized bounds. The four source meshes are monolithic, so wheel spin/steer is not visually articulated yet.

## Next engineering steps

- Visually compare all four imported models against the existing garage silhouettes and verify front/rear orientation in the running scene.
- Build reduced LODs for lower-power devices while retaining the full-detail PC assets.
- Split or re-author wheel geometry with independent steering/spin pivots; keep physical contact points authoritative.
- Add semantic body-panel and accessory slots so paint and customisation affect the imported models.
- Continue per-car acceleration, braking, skidpad and slalom calibration; drivetrain and physical targets remain provisional.
- Finish browser validation, including the outstanding rain/wetness smoke-test failure, before any merge or deployment.
