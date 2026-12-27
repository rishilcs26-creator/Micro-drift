# Weather-driven road material integration

The live game now uses one deterministic weather controller for both tyre grip
and asphalt material response.

- The fixed simulation tick advances the shared weather state.
- The physics engine samples wetness at each wheel's world-space contact query.
- Asphalt materials register their wetness uniforms with the same controller.
- Track-ribbon material clones register independently because Three.js material
  cloning does not preserve the custom shader callback.
- Disposing a registered material unregisters its sink; this prevents removed
  map materials from accumulating in the weather controller.

Rain remains neutral by default. This integration does not invent an automatic
rain event or add a new weather UI. Existing runtime/debug rain-intensity access
sets the weather controller's rain input.

The current weather model is a first-order wetting/drying approximation. It
does not yet model puddle topology, drainage, tyre spray, aquaplaning, or
spatially varying rainfall. The present weather input is region-wide; the
physics API already supports per-wheel wetness callbacks so local weather and
surface-state sampling can be added later without changing tyre force ownership.
