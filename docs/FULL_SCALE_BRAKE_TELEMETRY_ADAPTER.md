# Live telemetry to brake thermal adapter

`stepBrakeThermalSystemFromLiveTelemetry(system, telemetry)` accepts only
explicit measured wheel angular speeds and actual applied per-wheel brake
torque magnitudes, in the live engine's RL, FL, RR, FR order. It maps them to
the thermal system's FL, FR, RL, RR order before stepping.

The adapter intentionally does not accept pedal input as a substitute for
brake torque. Wheel angular speed remains signed; the thermal model uses its
absolute value only when calculating friction heat. Vehicle speed must be
finite and non-negative, and the timestep must be finite and positive.

This is a tested integration seam, not a live-engine connection: the current
engine must still expose authoritative per-wheel applied brake torque and
measured angular velocity before a production caller can use it. Do not
synthesize either signal from pedal position or guessed wheel motion.
