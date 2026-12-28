# Full-scale brake thermal model

`src/fullScaleBrakeThermals.js` adds a renderer-independent, SI-based thermal
state step for one brake assembly and a separate temperature-dependent
effectiveness curve.

- Friction heat is based on applied brake torque multiplied by absolute wheel
  angular speed, so reverse rotation still dissipates positive energy.
- Heat transfer into the assembly is configurable.
- Cooling combines a baseline convection term with a vehicle-speed airflow term.
- Brake effectiveness remains at full value below the fade threshold, then
  smoothly falls to a configurable floor.
- The state step uses a bounded fixed timestep and validates thermal capacity.

This is a tunable lumped thermal model, not a disc/pad finite-element model.
It does not yet model rotor geometry, pad compounds, front/rear thermal
coupling, brake fluid boiling, transient pad temperature, ducts, or per-corner
hardware calibration. The helper is isolated and is not connected to the live
vehicle solver or controls. Integration must use measured wheel angular speed
and actual brake torque, and must avoid applying fade twice if another brake
layer already scales torque.
