# Macro Drift — Independent Camera Angles

Macro Drift uses four independent camera controllers. They are not modes or presets inside a shared camera director. Each controller owns its own tracking state, orientation policy, framing, damping and impact response.

## ACTION
Low, aggressive rear three-quarter chase framing. It follows the car through corners, banks slightly with yaw rate and uses a wider speed-sensitive field of view.

## CLOSE
A dedicated short-arm, low rear camera. The shorter camera arm and tighter framing make the vehicle occupy more of the screen. It has its own heading tracking and impact response.

## STEADY
A higher rear-follow camera with independently damped position and heading, a level horizon and minimal shake.

## FIXED
A world-orientation-locked camera. Its position follows the vehicle's translation with damping, but its viewing direction remains anchored to the heading captured when FIXED was selected. The car can turn and drift across the frame while the camera follows its location without rotating to face its new heading.

## Controls
- Settings buttons: ACTION, CLOSE, STEADY, FIXED.
- Keyboard: 1 ACTION, 2 CLOSE, 3 STEADY, 4 FIXED.
- C cycles through the four angles.

Changing angle resets only the newly selected camera controller. It does not reset the car, engine, race, steering, throttle, brake, reverse or drift input.

## Implementation and QA
- Runtime implementation: src/viewCameras.js.
- Regression coverage: tests/viewCameras.test.mjs and tests/engine.test.mjs.
- Camera mode persistence is handled by src/playerPreferences.js.
- The legacy Dynamic Chase, Cockpit POV, Adaptive Cinematic and Adaptive Action camera modules have been removed. Legacy glance buttons, camera occlusion scan wiring and cinematic letterbox styling are not part of this camera system.

Automated tests verify controller separation, finite poses, fixed-orientation behaviour, independent switching and removal of the legacy implementation.
