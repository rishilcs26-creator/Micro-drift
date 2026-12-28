# Brake thermal fade torque contract

`applyBrakeThermalFade()` is the narrow boundary between thermal state and
brake torque authority. It accepts four requested non-negative brake torque
magnitudes and four per-corner effectiveness factors, both in FL, FR, RL, RR
order, and returns the once-scaled applied torque magnitudes.

Effectiveness is clamped to [0, 1]. Invalid torque magnitudes and non-finite
factors are rejected. Inputs are not mutated.

This helper is deliberately separate from the live engine. When integrated,
the brake path must pass the original unscaled request here exactly once and
use only `appliedBrakeTorquesNm` downstream. Do not multiply by effectiveness
again in the wheel-rotation step or any other brake layer. Thermal telemetry
must be driven by actual applied brake torque, not the pre-fade request.
