# Build 266 — Continuous tyre skidmarks

A fixed-capacity world-space ribbon mesh represents tyre deposits. Preallocated typed arrays and per-wheel continuity state keep the geometry bounded; a ring cursor overwrites the oldest segments.

## Runtime contract
- Consume the existing simulation drift/slip signal and wheel visual transforms; never feed marks into collision, suspension, traction or terrain sampling.
- Place marks from wheel world positions projected onto the active terrain height sampler.
- Break continuity when slip stops, the vehicle becomes airborne, the scene is rebuilt, or a contact jump exceeds the configured gap.
- Asphalt, wet surfaces and loose terrain use distinct deposit tints and opacity.
- Opacity is recomputed from base alpha and absolute age, avoiding frame-rate-dependent repeated multiplication.
- Geometry is depth-tested, double-sided, depth-write disabled, and rendered at order 3.
- The bounded 3,072-segment default is a starting budget, not a measured performance guarantee.

## Current limitations
The driving model exposes a vehicle-level wheel-slip ratio rather than four independent per-wheel slip values or physical raycast contact records. The visual effect therefore uses the existing vehicle slip signal and wheel pivot world positions projected to the terrain sampler. It does not claim per-wheel telemetry or a full tyre-contact simulation.
