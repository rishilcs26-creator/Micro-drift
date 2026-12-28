# Full-scale aerodynamic load model

`src/fullScaleAerodynamics.js` provides a renderer- and engine-independent SI-unit
aerodynamic evaluator. It returns signed longitudinal drag, total/front/rear
downforce, dynamic pressure, bounded ride-height ground-effect scaling, and
crosswind side-force/yaw-moment estimates.

The evaluator is deliberately not wired into the live vehicle force loop yet.
That integration must apply drag at the chassis centre of mass, distribute
downforce to the four tyre normal loads without double-counting static weight,
and apply side force/yaw moment at a physically meaningful centre of pressure.
Vehicle-specific CdA, ClA, aero balance, side area, and pressure-centre data
must be measured or explicitly calibrated; defaults are provisional.

The model does not yet include pitch-sensitive aero maps, underfloor stall,
front/rear ride-height coupling, active aero, cooling drag, turbulence, or
transient wind gusts. Ground effect is a bounded tuning approximation, not CFD.
