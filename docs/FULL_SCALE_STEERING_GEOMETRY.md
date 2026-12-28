# Full-scale steering geometry

`src/fullScaleSteeringGeometry.js` calculates front-left and front-right
steering angles from a centre steering input, wheelbase, track width and
Ackermann percentage. Positive angles steer left. The result includes turn
radius and path curvature; optional toe offsets are applied per wheel.

The helper is isolated and is not yet wired into the live engine. The current
engine's wheel contact and steering conventions must be reconciled before
integration so steering signs, wheel order, yaw direction and visual wheel
pivots remain consistent. Ackermann is primarily a low-speed geometric
approximation; tyre slip angles and compliance dominate at higher speeds.

No steering rack ratio, caster, KPI, scrub radius, trail, bump steer, steering
compliance, or speed-dependent Ackermann map is represented yet. Vehicle
alignment values remain provisional until the imported car models and wheel
hardpoints are inspected.
