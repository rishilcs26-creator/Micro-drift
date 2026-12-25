# MACRO DRIFT — Desk Rally

A mobile-first miniature stunt-racing game. Drive a detailed wind-up tin racer across a photorealistic walnut desk, with the scale and atmosphere of cinematic macro photography.

## Art direction

- Hyper-realistic miniature materials: worn enamel, metal, brass, rubber, paper, wood, glass and fabric.
- Cinematic natural desk lighting, warm highlights, contact shadows and macro depth of field.
- Neon is a deliberate accent for special routes and challenge markers, not the default world palette.
- No handmade/craft aesthetic: environments should read as believable real-world objects photographed at miniature scale.

## Play

Open index.html through a static web host such as GitHub Pages, Netlify, or Vercel. Landscape orientation is recommended on phones.

- Touch: left/right steer, ▲ accelerate, DRIFT handbrake, BOOST spend wind-up charge.
- Keyboard: WASD or arrow keys to drive, Space/Shift to drift, E to boost, Esc to pause.

## Current prototype

- Three.js scene with warm macro-diorama lighting, shadows, desk details, paper track, ruler, book bridge and eraser ramp.
- Rapier 3D rigid-body physics for the buggy, dominoes and marbles.
- Arcade handling with lateral tyre grip, handbrake drift, chargeable boost and a close low chase camera.
- Surface-aware grip and speed response for paper, jute mat, brass ruler and walnut desk.
- Animated brass wind-up key and restrained neon route marker.
- Responsive touch HUD and keyboard support.
- Procedural Web Audio feedback; no external audio assets required.

## Tech

Three.js 0.160 via browser import map. Rapier 3D compatibility build via esm.sh. Static hosting with no build step; internet is needed to load CDN modules and fonts.

## Next milestones

1. Add checkpoint/lap system, time trial and reset-to-track flow.
2. Improve suspension, wheel visuals, drift trails, dust and impact particles.
3. Add detailed car models and selectable vehicle handling profiles.
4. Expand the desk into multiple themed diorama circuits and unlockable cars.
5. Add audio layers for tyre scrub, brass ratchet, marble impacts and miniature ambience.
