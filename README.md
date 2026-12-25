# MACRO DRIFT // Desk Rally

The original mobile-first miniature desk racing game: eleven selectable worlds, four garage builds, a 3D modification studio, player-controlled drifting, race progression and four adaptive camera modes.

## Controls

- **Mobile:** left half = speed and gears. Drag up for throttle, down to brake and continue down at a stop for reverse. Sharp vertical flicks shift gears. Double-tap then hold for launch control. Right half = steering and drift: drag left/right to steer, then pull slightly down while steering for drift/clutch-kick. Both thumbs work simultaneously.
- **Desktop:** W/S for speed, A/D or left/right arrows to steer, Space for drift/clutch-kick, E/Q or Shift/Ctrl for manual shifts, F for wind-up boost, and 1–4 or C for cameras.
- **Gearbox:** five forward gears, neutral and reverse; Auto-Sequential is the default and can be toggled to Manual with the on-screen gearbox control. Drift gear hold remains active in Auto-Sequential.
- **Other:** pause, recover, boost, car selection, eleven worlds, four cars and all four camera directors remain available.

The sandbox upload supplies the control scheme and HUD inspiration only. The original Macro Drift world, maps, garage, vehicles, race simulation and camera system remain the game.

Each of the four garage cars now has a distinct lofted body and cabin profile, plus formed wheel-arch lips. Track segments also receive centre dashes, raised edge markers and small reflectors as visual-only static geometry. Sustained player-controlled slides leave paired rear-tyre marks in a bounded instanced pool; the trails do not alter collision, grip or steering. The RECOVER control now finds the nearest route segment from the car's live position and resets it just behind that point, so getting stuck before the first checkpoint is recoverable. Recovery remains manual. The shared wheel pivots, fitment options and physics dimensions remain unchanged. This is a procedural modelling milestone, not yet a claim of exact reference-image fidelity or a substitute for bespoke imported production models.\n\n## Development
Run regression tests with `node --test tests/*.test.mjs`. GitHub Actions runs tests before Pages deployment.
