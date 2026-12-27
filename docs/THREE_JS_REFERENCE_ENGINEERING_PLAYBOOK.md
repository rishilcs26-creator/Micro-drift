# Macro Drift — Three.js Reference Engineering Playbook

## Purpose

Use the four Unreal Engine repositories as engineering references while keeping Macro Drift browser-native in Three.js. They are not drop-in dependencies. Their component boundaries, simulation concepts and debugging workflows are the useful part; Unreal classes, Chaos APIs, Blueprint graphs and plugin-specific code must not be copied into the JavaScript runtime.

This playbook is an implementation guide for the full-scale migration. The existing playable build remains the recoverable baseline.

## What to learn from each reference

### ModularMovementComponent — chassis and tyre simulation

**Borrow these ideas**
- Treat the engine, gearbox, differential, suspension and each wheel as separate simulation responsibilities.
- Make tyre behaviour selectable/configurable rather than burying one curve in the vehicle update loop.
- Keep wheel contact and normal load as first-class data.
- Support multiple differential behaviours behind one interface.
- Expose live wheel, suspension and tyre telemetry for tuning.

**Three.js adaptation**
- Keep the physics core as pure JavaScript modules with no Three.js imports.
- Define a wheel state for each corner: contact point, contact normal, suspension travel/velocity, normal load, longitudinal slip, lateral slip, tyre temperature and wear.
- Define a tyre model interface so a simple brush/curve model can be used first and a Pacejka-style model can be introduced and validated later.
- Keep differential torque allocation separate from tyre force calculation.

**Do not copy blindly**
- A tire model name does not guarantee correct behaviour. Validate force curves, low-speed behaviour, combined slip and load sensitivity against controlled tests before selecting it.
- Avoid implementing a complex Pacejka model before the simpler model has a trustworthy test harness.

### UTC Chaos Vehicles Plugin — powertrain and mechanical detail

**Borrow these ideas**
- Explicit engine running/stalled state.
- Clutch engagement and slip.
- Gearbox state and gear-change transitions.
- Mechanical relationships that can be inspected and debugged.
- Physical movement of suspension and steering linkages as a visual layer.

**Three.js adaptation**
- Create independent engine, clutch, gearbox and differential modules with narrow inputs/outputs.
- Keep torque in Nm, angular speed in rad/s internally, rotational inertia in kg·m², and power in W (display kW).
- Compute wheel torque from engine torque × gear ratio × final drive × drivetrain efficiency, then divide it across driven wheels according to differential behaviour.
- Animate visible suspension arms, dampers, steering links and drive shafts from simulation state only after the underlying wheel kinematics are stable.

**Do not copy blindly**
- Do not add engine stalls, manual clutch gameplay or complex linkage animation before basic throttle response, shifting and braking are reliable.
- Keep presentation animation from feeding forces back into physics.

### Unreal-CommonVehicle — input, vehicle state and camera boundaries

**Borrow these ideas**
- A vehicle pawn has a clear input boundary.
- Engine state and gear changes are observable events.
- Camera and lighting controls are separate from the drivetrain.
- Common vehicle interfaces reduce duplicated per-car logic.

**Three.js adaptation**
- Preserve one input adapter for keyboard, touch and gamepad; convert all devices into the same normalized control frame.
- Keep vehicle simulation independent of input device and camera mode.
- Publish a stable vehicle telemetry snapshot for HUD, audio, camera and effects.
- Use event notifications for gear changes, engine start/stop, ABS activity and traction-control intervention.

**Do not copy blindly**
- Avoid tying a car's physics to a specific camera, HUD element or input widget.
- Do not let UI code mutate individual wheel forces or engine internals.

### UE5 AI Traffic — traffic behaviour (later milestone)

**Borrow these ideas**
- Traffic agents should reason about lanes, desired speed, following distance and junction intent.
- Traffic decision-making should be distinct from vehicle movement.
- A traffic vehicle should use the same vehicle dynamics as the player rather than teleporting along a path.

**Three.js adaptation**
- Build a road graph with directed lanes and junction connections.
- Let an AI controller produce throttle, brake and steering targets.
- Feed those targets through the same input/control adapter and vehicle physics used by the player.
- Add collision prediction, safe following distance and deterministic scenario tests before increasing traffic density.

**License caution**
- The repository was identified as using a modified non-commercial license. Do not reuse its code or assets in a commercial Macro Drift release without explicit permission or a separate commercial license. Reimplement general traffic concepts independently.

## Recommended Macro Drift architecture

Keep the physics core renderer-independent. Three.js should display the simulation, not define it.

```text
Input devices
  └─ Control adapter (throttle, brake, steer, handbrake, shift)
       └─ Vehicle simulation (fixed timestep)
            ├─ Powertrain
            │    ├─ Engine
            │    ├─ Clutch
            │    ├─ Gearbox
            │    └─ Differential
            ├─ Chassis
            │    ├─ Weight transfer
            │    ├─ Four suspensions
            │    └─ Four wheel contact patches
            ├─ Tyres
            │    ├─ Longitudinal force
            │    ├─ Lateral force
            │    ├─ Combined grip
            │    └─ Temperature / wear
            ├─ Brakes / ABS
            └─ Collision and environment
       └─ Immutable telemetry snapshot
            ├─ Three.js vehicle and wheel presentation
            ├─ Cameras
            ├─ HUD
            ├─ Audio
            └─ Effects / skid marks
```

## Migration order that minimises rework

1. **Measure the assets.** Inspect each GLB's bounds, origin, wheel centres, axle positions, ground clearance and cockpit. Derive geometry from the assets; do not force a fictional spec to fit an unmeasured model.
2. **Lock the coordinate and unit contract.** Use metres, kilograms, seconds, newtons, Nm, radians and m/s internally. Choose one tyre-pressure unit at each API boundary and label it.
3. **Build a fixed-step simulation harness.** The physics must advance at a fixed timestep with an accumulator. Rendering may run at a different frame rate. Tests must be deterministic.
4. **Implement the smallest full-scale chassis.** Start with a single car, flat road, four wheel contact patches, suspension, weight transfer and a simple tyre model.
5. **Add powertrain modules.** Engine torque curve, clutch, gearbox, final drive and FWD/RWD/AWD torque routing. Validate each independently before integration.
6. **Add combined tyre forces and grip limits.** Test acceleration while cornering, braking while cornering, wheelspin, lock-up and surface transitions.
7. **Add thermal and wear systems.** Reuse the existing conceptual work, but retune in SI scale and verify that temperature/wear evolve at plausible rates.
8. **Integrate the Three.js presentation adapter.** Only now connect model transforms, wheel rotation, suspension animation, cameras, HUD, audio and VFX.
9. **Calibrate each car.** Use repeatable 0–100 km/h, 100–0 km/h, skidpad, slalom, steady-state corner, bump and surface-transition tests.
10. **Add AI traffic after player driving is stable.** AI should drive through the same control and physics path as the player.

## Existing Macro Drift modules to reuse carefully

| Existing module | Useful foundation | Full-scale migration concern |
|---|---|---|
| `src/engine.js` | Integrated player controls, powertrain flow, chassis state and telemetry | Default config is miniature-era (e.g. 1.15 kg, 1.35 m wheelbase); do not simply swap in full-scale mass |
| `src/tireDynamics.js` | Four-corner load distribution and load-sensitive grip | Recheck load transfer, roll/pitch geometry and grip curve with real dimensions |
| `src/wheelContactPhysics.js` | Independent four-wheel terrain/ramp contact | Contact compression is currently heuristic; replace/calibrate against suspension forces |
| `src/brakeDistribution.js`, `src/brakeThermals.js` | Brake balance and temperature/fade concepts | Recalibrate force, thermal mass, cooling and ABS for full-size brakes |
| `src/tireWear.js` | Per-wheel wear and temperature | Recalibrate heat generation/cooling and pressure units |
| `src/vehicle3dPhysics.js` | Ballistic airborne and landing logic | Separate general collision/ground contact from stunt-ramp-specific rules |
| `src/inputControls.js`, `src/joystickControls.js` | Shared normalized controls and touch support | Preserve the adapter; don't let device-specific logic enter physics |
| `src/viewCameras.js` | Existing camera modes | Consume telemetry only; keep camera response out of the force solver |

These are candidate foundations, not certified full-scale implementations. Their current tests protect existing behaviour; new full-scale tests must be added rather than weakening or deleting old tests.

## Required test gates

### Module-level tests
- Finite outputs for invalid input and bounded recovery from malformed state.
- Engine torque curve and power consistency.
- Clutch slip and engagement continuity.
- Gear ratio and shift direction correctness.
- Differential torque conservation.
- Per-wheel normal loads sum to vehicle weight on level ground.
- Tyre forces stay within the friction envelope and combined-slip limit.
- Suspension compression, rebound and wheel contact remain stable.

### Vehicle-level scenarios
- Straight-line acceleration and top-speed approach.
- Straight-line emergency braking and brake fade.
- Constant-radius skidpad in both directions.
- Slalom with repeatable steering input.
- Acceleration and braking while cornering.
- FWD, RWD and AWD traction comparisons.
- Dry-to-wet and asphalt-to-gravel transitions.
- Kerb/bump traversal and wheel unloading.
- 30/60/120 Hz render-rate equivalence with fixed-step physics.

### Release gate
Do not merge or deploy until the complete existing Node test suite, all new full-scale tests, browser driving smoke tests and visual acceptance pass. Never remove a failing test to make the build green. Keep the current main branch recoverable throughout migration.

## Free-tooling policy

Use the existing Node test runner, GitHub Actions, browser automation already used by the project, and Three.js. Do not introduce paid physics plugins or asset dependencies. If a library is considered later, check its licence, browser compatibility, bundle cost, maintenance status and whether it can be tested independently before adopting it.


## Integrated force solver — current prototype boundary

`src/fullScaleVehicleSolver.js` composes the current powertrain, four-wheel load estimator and combined-slip tyre model into one deterministic force evaluation. It reports wheel-level forces, chassis force sums, yaw moment, translational acceleration and yaw acceleration. It is deliberately not yet wired into the live `MacroDriftEngine`.

Current limitations that must be addressed before gameplay integration:
- This is a quasi-static wheel-force evaluator. It does not yet integrate wheel angular inertia, wheel spin-up, engine inertia, clutch energy/heat, suspension spring-damper motion or full 6-DOF chassis dynamics.
- Longitudinal tyre slip is currently derived from requested wheel torque/brake force and tyre stiffness. A later wheel rotational state must replace this demand-derived slip with measured contact-patch slip.
- The load-transfer estimator preserves total normal load and distributes lateral transfer proportionally between axles. It is a first-order approximation, not a complete roll-stiffness/anti-roll-bar model.
- The engine torque envelope and provisional vehicle data are design placeholders. Asset measurements and repeatable acceleration, braking and cornering calibration are still required.
- The APEX TCR drivetrain remains TBD; the solver intentionally rejects it rather than silently choosing a layout.

Do not interpret a passing unit test as proof of real-world handling fidelity. The tests verify deterministic contracts, force direction, torque routing, load conservation and friction bounds. Next work is wheel rotational dynamics, suspension forces, then fixed-step vehicle-state integration and scenario calibration.
