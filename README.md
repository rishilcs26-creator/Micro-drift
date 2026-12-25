# MACRO DRIFT — Desk Rally

A mobile-first miniature desk-racing prototype. A stamped vermilion-and-cream wind-up tin buggy drives across a photoreal-inspired walnut desk environment.

## Play
Open the GitHub Pages site in a modern browser and rotate a phone to landscape.

- **Mobile steering:** phone tilt when a gyroscope reading is available; otherwise use the on-screen touch wheel.
- **Acceleration / braking:** hold the right-side accelerator and brake pedals.
- **Drift:** hold the handbrake while steering; steering alone does not trigger a drift.
- **Boost:** hold BOOST after building charge through a controlled handbrake drift.
- **Keyboard:** WASD or arrow keys to steer and accelerate/brake, Space or Shift for handbrake, E for boost, Esc to pause.

## Current implementation
- Three.js 0.160 scene with a warm miniature desk, paper circuit, desk props, directional lighting, shadows and chase camera.
- Custom deterministic JavaScript vehicle model in `src/engine.js`: torque curve, clutch slip, automatic gearbox, drive force, drag, braking, lateral grip, handbrake slip, boost charge and speed telemetry.
- Mobile pointer-captured controls designed to allow simultaneous accelerator and handbrake inputs without cancelling each other.
- Keyboard input, touch steering fallback, procedural Web Audio feedback, lap checkpoints and a three-lap finish state.
- Engine regression tests run in GitHub Actions before the Pages artifact is deployed.

## Technical notes
Three.js is loaded from jsDelivr through an import map. This prototype does **not** currently use Rapier, rigid-body prop collisions, rival AI, a garage system, or pooled drift-particle effects. Desk props are currently visual scenery rather than collidable objects. Static hosting requires internet access for the Three.js module and web fonts.

## Next milestones
1. Add track-edge and prop collision geometry rather than relying on a broad world boundary.
2. Implement independent wheel contact, suspension and tyre-force simulation.
3. Add a proper racing-line AI, rival vehicles, track selection and progression.
4. Expand vehicle and environment variety, audio layers and mobile performance profiling.
