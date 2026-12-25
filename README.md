# MACRO DRIFT // ADVENTURE SANDBOX

A mobile-first, single-file 3D miniature driving sandbox built around gesture steering, organic drift physics, a five-speed sequential gearbox, adaptive camera directors and diegetic vehicle telemetry.

## Play

Open the [Adventure Sandbox](https://rishilcs26-creator.github.io/Micro-drift/). Rotate a phone to landscape for the intended experience. Tap once to start the engine and unlock audio.

- **Mobile:** left half controls analog throttle/brake/reverse and vertical flick shifts; right half controls steering and pull-down drift. Use two fingers for simultaneous driving and steering.
- **Keyboard:** W/S or Up/Down for throttle/brake, A/D or Left/Right to steer, E/Shift to upshift, Q/Ctrl to downshift, Space for clutch-kick/handbrake, F for boost, 1–4 or C to select cameras.
- **Mouse:** enable Mouse-Steer in the top pill; mouse X steers, left click accelerates, right click brakes/reverses, and the wheel shifts.
- **Gearbox:** toggle AUTO-SEQ / MANUAL in the top pill. The projected gear readout and in-world LED strip provide shift feedback.
- **Cameras:** Cockpit POV, Dynamic Chase, Adaptive Cinematic Director and Adaptive Action Director.

## Sandbox features

- Procedural walnut study desk, notebook-paper skid surface, charcoal sandpaper straight, eraser ramp and stacked-book landing, honey puddle, domino chain reactions and rolling marbles.
- Persistent rubber skid marks, surface-dependent grip, airborne/jump physics, wheel/suspension animation, drift scoring and wind-up boost.
- In-world gear projection, seven-segment-style shift LEDs, animated brass wind-up key, brake/reverse lamps and exhaust backfire.
- Procedural Web Audio engine with engine harmonics, turbo spool, blow-off flutter, limiter cut, reverse whine and surface/collision foley.
- Four adaptive camera directors, including cinematic letterboxing and action-camera impact trauma.

## Previous race build

The previous garage/map-selection race prototype is retained at [classic-race.html](https://rishilcs26-creator.github.io/Micro-drift/classic-race.html) as a fallback while the Adventure Sandbox becomes the main entry point.

## Development

The Adventure Sandbox is the single-file entry point in `index.html`; its pinned Three.js r160 module and RoomEnvironment are loaded through the import map. Regression tests run in GitHub Actions before GitHub Pages deployment:

```sh
node --test tests/*.test.mjs
```
