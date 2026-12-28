# Full-scale wheel-order bridge

The live engine currently stores wheel arrays in this order:

- index 0: rear-left (RL)
- index 1: front-left (FL)
- index 2: rear-right (RR)
- index 3: front-right (FR)

The isolated full-scale wheel, brake, and thermal systems use:

- index 0: front-left (FL)
- index 1: front-right (FR)
- index 2: rear-left (RL)
- index 3: rear-right (RR)

`fullScaleWheelOrder.js` provides explicit forward and inverse array mappings
and a named telemetry mapper. It intentionally does not create wheel angular
speed or applied brake torque where the live engine does not yet expose them.

Do not connect the thermal controller to pedal input or guessed torque. A
future integration must first establish actual per-corner brake torque and
measured wheel angular speed, preserve the live engine's existing braking
authority until the replacement is validated, and apply fade only once.
