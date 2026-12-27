# Wet-road grip response model

`wetSurfaceGrip.js` maps a calibrated dry surface friction coefficient and normalized surface wetness to an effective grip coefficient. It is renderer-independent and can be consumed by the existing four-wheel contact/tyre simulation.

The first-order response is:

`muWet = muDry * (1 - (1 - retention) * wetness^exponent)`

Default saturated-film retention factors are deliberately conservative starting points, not measured tyre data. Asphalt, concrete, gravel, dirt and existing miniature-world material families receive separate defaults. Callers can override the retention factor and exponent for calibration.

## Model boundaries

- Wetness is clamped to [0, 1]; grip cannot become negative.
- At zero wetness, the calibrated dry grip is preserved exactly.
- At full wetness, the configured retention factor is reached.
- The model does not simulate standing-water depth, aquaplaning, drainage, tyre tread depth, temperature or speed-dependent water lift.
- Defaults must be calibrated against the actual vehicle/tyre/surface set before being described as realistic or used as final handling values.

## Integration status

This module is currently a tested physics foundation. It is not yet wired into `MacroDriftEngine` or the live weather/material controller. The next step is to provide a per-wheel wet-grip query from actual contact coordinates, then validate braking, cornering and combined-slip behaviour against dry baselines.
