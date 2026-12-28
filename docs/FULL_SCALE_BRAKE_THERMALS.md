# Brake thermal integration stability

The single-corner thermal integrator uses the closed-form solution for constant
friction heat input and linear temperature-dependent cooling over each fixed
step. This avoids explicit-Euler overshoot and remains stable at extreme
cooling coefficients while preserving the ambient-temperature lower bound for
passive cooling.

The reported `coolingPowerW` is the instantaneous cooling rate at the beginning
of the step. `netHeatJ` is the exact integrated change in stored thermal
energy over the step. Friction heat is based on actual applied brake torque
magnitude multiplied by absolute wheel angular speed.

This thermal model remains isolated from the live engine until measured wheel
angular speeds and a single authoritative applied-brake-torque path are
available. The existing live engine has its own brake-temperature and fade
implementation; the new full-scale model must not be layered on top of it.
