# Live weather control

The Settings screen exposes a rain-intensity slider for exercising the shared
weather-to-road pipeline. It defaults to zero rain and changes the existing
weather controller input; it does not create a separate visual-only weather
state.

The simulation advances the controller on its fixed update path. The same
wetness state is sent to registered asphalt material uniforms and sampled by
the vehicle's per-wheel surface-wetness callback. The Settings readout reports
the evolving surface wetness, not just the selected rain intensity.

This is an engineering/debug control, not a finished weather forecast or
dynamic storm director. Rainfall is currently region-wide. Localised weather,
wind, puddle geometry, drainage, spray and aquaplaning remain future work.
