# MACRO DRIFT — Dynamic weather and lighting

Build 297 adds a native Unreal weather controller with five callable presets:
- Clear
- Overcast
- Mountain mist
- Rain
- Golden hour

Transitions interpolate directional-light intensity and colour, sun direction, skylight intensity, volumetric fog density/falloff/colour and cinematic bloom. Blend duration is configurable. This provides a shared lighting/atmosphere foundation for later road wetness, rain particles, cloud movement, wind, puddles and tyre spray integration.

The controller is an additive actor and must be placed in the generated Alpine Pass map. Its current presets change lighting and atmospheric parameters only; actual precipitation, wet-surface material response, cloud layers, thunder/audio and gameplay traction changes are not yet implemented. Unreal compile and in-editor visual validation remain unverified.
