# MICRO-DRIFT — Desk Rally

A mobile-first miniature stunt-racing prototype. A stamped vermilion-and-cream wind-up tin buggy races across a giant walnut desk.

## Play
Open index.html through a static web host such as GitHub Pages, Netlify, or Vercel. Landscape orientation is recommended on phones.

- Touch: left/right steer, ▲ accelerate, DRIFT handbrake, BOOST spend wind-up charge.
- Keyboard: WASD or arrow keys to drive, Space/Shift to drift, E to boost, Esc to pause.

## Current prototype
- Three.js scene with warm macro-diorama lighting, shadows, desk details, paper track, ruler, book bridge and eraser ramp.
- Rapier 3D rigid-body physics for the buggy, dominoes and marbles.
- Arcade handling with lateral tyre grip, handbrake drift, chargeable boost and chase camera.
- Responsive touch HUD and keyboard support.
- Procedural Web Audio feedback; no external audio assets required.

## Tech
Three.js 0.160 via browser import map. Rapier 3D compatibility build via esm.sh. Static hosting with no build step; internet is needed to load CDN modules and fonts.

## Next milestones
1. Add lap/checkpoint system, time trial and reset-to-track flow.
2. Improve suspension, wheel visuals, drift trails, dust and impact particles.
3. Add richer miniature foley, music and sound mixing.
4. Expand the desk into multiple themed diorama circuits and unlockable cars.


## Current update
- Two rival cars run waypoint-style AI with Rapier dynamic rigid bodies and can physically collide with the player and props.
- Garage presets change body paint and select engine or tyre-grip tuning.
- Procedural Web Audio layers a synthesized engine tone over a quiet ambient synth music bed.
- Speed-reactive screen streaks enhance motion; chase camera, fog and vignette provide cinematic focus cues.
- Collision response is rigid-body based; handling remains arcade-accessible rather than a full suspension-and-wheel simulation.
