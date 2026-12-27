# Weather-to-surface integration

## Current foundation

- `weatherSurfaceState.js` provides deterministic, frame-rate-independent rain accumulation and drying.
- `wetSurfaceMaterial.js` provides stable PBR shader uniforms for roughness and subtle darkening.
- `weatherSurfaceController.js` bridges one weather state to multiple registered surface uniform sinks. It supports late registration, independent unregister, reset propagation and disposal.
- The controller is renderer-neutral; it accepts a callback or an object exposing `setWetness(value)`.

## Integration contract

1. Create one controller for the active world/weather session.
2. Register each asphalt/concrete material's wet-surface effect controller under a stable unique surface ID.
3. Drive rain intensity from the weather system and advance wetness with the simulation's bounded frame delta.
4. Unregister surfaces before disposing/rebuilding their materials or streamed world chunks.
5. Dispose the controller when the world session ends.
6. Keep wetness at zero when weather is dry; do not alter tyre grip until visual and physical surface-state ownership is explicitly unified.

## Important current limitation

The controller and material shader are tested foundations, but the live game loop does not yet own a weather controller, and road-material wetness is not yet driven by gameplay weather. Existing asphalt wetness remains neutral by default. The next integration step must identify every material creation/disposal path and the actual weather/UI ownership before wiring it into the live scene.

## Validation

The controller tests cover synchronization across multiple surfaces, late registration, unregister, reset, invalid input and disposal. Full CI and browser smoke tests must pass on the final feature-branch head before merge/deployment.
