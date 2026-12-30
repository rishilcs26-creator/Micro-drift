# MACRO DRIFT — Dynamic weather and lighting

Build 297 adds a native Unreal weather controller with five callable presets:
- Clear
- Overcast
- Mountain mist
- Rain
- Golden hour

Transitions interpolate directional-light intensity and colour, sun direction, skylight intensity, volumetric fog density/falloff/colour and cinematic bloom. Blend duration is configurable. This provides a shared lighting/atmosphere foundation for later road wetness, rain particles, cloud movement, wind, puddles and tyre spray integration.

The Rain preset also activates a bounded pool of 850 instanced rain streaks that follows the player view and updates at a capped 30 Hz cadence. This is a first precipitation visual, not a complete storm simulation: localized puddles, authored wet-asphalt shader detail, cloud layers, thunder/audio and gameplay traction changes are not yet implemented. Build 301 also aligns each rain streak with its wind-advected fall vector, so stronger crosswind changes both drift and visible streak angle. Build 300 adds a rain-coupled road material response: wetness is blended over time, darkens the road tint and lowers the roughness parameter when the loaded material exposes it. The current engine basic-shape fallback may not expose every parameter, so final specular response still requires an authored asphalt material and Unreal visual validation. Build 299 adds a Blueprint-callable directional wind control with bounded speed/gust inputs; rain streaks now drift with a low-frequency gust field and recycle when they leave the local volume. This is particle advection only, not a full atmospheric wind simulation. Build 302 adds 28 irregular, terrain-conforming procedural puddle patches distributed along the generated mountain road. They are hidden and reduced in scale while dry, then reveal and expand as rain-driven road wetness rises. These are first-pass geometric water patches using the engine fallback material, not a final authored water shader: reflections, ripples, runoff and physically based water response still require dedicated materials and in-editor tuning. The controller is an additive actor and must be placed in the generated Alpine Pass map. Unreal compile and in-editor visual validation remain unverified.
