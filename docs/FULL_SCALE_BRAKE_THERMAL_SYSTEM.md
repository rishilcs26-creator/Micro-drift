# Four-corner brake thermal state owner

`createBrakeThermalSystem()` owns four independent brake temperature states
in FL, FR, RL, RR order and advances each through the lumped thermal model.

The step accepts per-corner brake torque magnitudes and signed wheel angular
speeds, then returns per-corner temperatures, heat input, cooling and brake
effectiveness. Reset and disposal are explicit. Malformed telemetry values are
sanitised; malformed array lengths fail clearly.

**Integration contract:** this controller reports effectiveness but does not
modify brake torque. The live solver must apply the factor exactly once to
requested brake torque. Use actual applied brake torque and measured wheel
angular speed, not pedal position or road speed as a substitute. Avoid sharing
thermal state between corners. This controller is still isolated from the live
engine pending wheel-dynamics integration and brake torque authority review.
