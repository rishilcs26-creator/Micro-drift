# MACRO DRIFT // Desk Rally

The original mobile-first miniature desk racing game: eleven selectable worlds, four garage builds, a 3D modification studio, player-controlled drifting, race progression and four adaptive camera modes.

## Controls

- **Mobile:** left thumbstick = throttle, brake/reverse and drift. Push up to accelerate, down to brake (hold down at low speed for reverse), and sideways to add drift/handbrake. Right thumb steering wheel = steering. Both thumbs work simultaneously.
- **Desktop:** W/S for speed, A/D or left/right arrows to steer, Space for drift/clutch-kick, E/Q or Shift/Ctrl for manual shifts, F for wind-up boost, and 1–4 or C for cameras.
- **Gearbox:** five forward gears, neutral and reverse; Auto-Sequential is the default and can be toggled to Manual with the on-screen gearbox control. Drift gear hold remains active in Auto-Sequential.
- **Other:** pause, recover, boost, car selection, eleven worlds, four cars and all four camera directors remain available.

The sandbox upload supplies the control scheme and HUD inspiration only. The original Macro Drift world, maps, garage, vehicles, race simulation and camera system remain the game.

Each of the four garage cars now has a distinct lofted body and cabin profile, plus formed wheel-arch lips. Track segments also receive centre dashes, raised edge markers and small reflectors as visual-only static geometry. Sustained player-controlled slides leave paired rear-tyre marks in a bounded instanced pool; the trails do not alter collision, grip or steering. The RECOVER control now finds the nearest route segment from the car's live position and resets it just behind that point, so getting stuck before the first checkpoint is recoverable. Recovery remains manual. The shared wheel pivots, fitment options and physics dimensions remain unchanged. This is a procedural modelling milestone, not yet a claim of exact reference-image fidelity or a substitute for bespoke imported production models.\n\n## Development
Run regression tests with `node --test tests/*.test.mjs`. GitHub Actions runs tests before Pages deployment.
