# Macro Drift — Approved Driving Camera System

The game has four selectable driving perspectives, switchable at any time with **1–4**, **C**, the top-left camera pill, or Settings. Each controller owns its own spring and response state. Switching never changes vehicle physics or player input.

## F1 — Dynamic Chase
Low road-level trailing perspective with a stable horizon and natural speed-sensitive FOV. It blends chassis heading with actual velocity only while moving forward, guards against reversing the camera around the car, and gently counter-swings during a drift so the car and exit line remain visible. Throttle, braking, boost and airborne state produce restrained distance and height adjustments.

## F2 — Cockpit POV
Driver-seat eye position with proportionate forward framing, steering/slip look-to-apex capped near 35 degrees, subtle spring-damped G-force seat movement, and 35% chassis roll / 65% horizon lock. Speed and boost affect FOV gently.

## F3 — Adaptive Cinematic Director
Smooth ground-level chase and side compositions based on drift intensity. Shot changes use dwell time and spring damping rather than abrupt cuts. A 2.39:1 letterbox is enabled only in this mode; high tabletop views are excluded.

## F4 — Adaptive Action Director
Low action framing with restrained orbit, Dutch roll and isolated impact trauma. Drift, boost and jumps gradually adjust distance, height and FOV while preserving road-level perspective.

## QA
- Runtime: src/viewCameras.js.
- Regression and 40-second engine simulation: tests/viewCameras.test.mjs.
- Engine integration regression: tests/engine.test.mjs.
- Mode persistence: src/playerPreferences.js.
- Full suite must report zero failures and zero skipped tests before deployment.
