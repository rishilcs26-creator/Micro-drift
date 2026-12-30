# MACRO DRIFT — Open World Motorsport

A landscape-first, full-scale open-world driving game targeting premium PC visuals and performance. Explore expansive destinations, drive connected roads, discover natural landscapes, and take performance cars through a cinematic third-person world. Optional racing challenges sit alongside free driving rather than replacing it. Mobile compatibility is secondary to the PC-first quality target.

## Game direction

- **Free drive:** full-size roads, buildings, bridges, terrain and distant horizons. The optional circuit mode is being aligned with the same world-scale art direction.
- **Driving:** player-controlled acceleration, braking, reverse, steering, handbrake drifting, boost and recovery.
- **Camera:** road-level third-person chase framing, with additional cockpit and cinematic camera modes.
- **Worlds:** eleven destinations, including Alpine Valley, Coastal Expressway, Canyon Switchbacks, Midnight Forest and Mountain Frontier.
- **Garage:** four performance builds, vehicle tuning and a 3D workshop.
- **Presentation:** cinematic motorsport, luxury automotive and performance-technology interface styling.
- **PC-first:** prioritize high-end PC rendering quality, scalable effects, detailed environments and measured target-hardware performance. Mobile touch controls and reduced-geometry vehicle LODs remain secondary compatibility paths.

## Controls

- **Mobile:** landscape orientation. Use the left on-screen joystick for driving and steering; use the right-side drift control, handbrake, boost, reverse and recovery controls as shown in the HUD.
- **Desktop:** W/S for speed, A/D or arrow keys to steer, Space for drift, E/Q or Shift/Ctrl for shifting, F for boost, and 1–4 or C for camera modes.

## Project continuity and build workflow

For continuation across long development sessions, read [`docs/CONTINUITY_AND_SWARM_BUILD_PROTOCOL.md`](docs/CONTINUITY_AND_SWARM_BUILD_PROTOCOL.md) first, then the [living project system map](docs/PROJECT_SYSTEM_MAP.md). These files record the current architecture, integration rules, validation requirements and next build queue.

## Development and validation

Run the automated regression suite with:

```sh
node --test tests/*.test.mjs
```

The GitHub Actions validation workflow runs syntax checks and the Node test suite without deploying. GitHub Pages is the production preview host and deploys from `main`; Netlify is not part of this workflow.

The current environment and vehicle systems are under active development. Browser shader compilation, GPU profiling and iPhone performance need device-level validation before any 60 FPS or final-quality claim is made.


## Autonomous open-world QA fleet

Each of the 11 open-world maps provisions 200 independent test cars. Their deterministic off-road sweeps cover a 14×14 route grid across the full 10 km × 10 km map, while a separate 50×50 telemetry grid records cells actually visited. The fleet exercises world geometry and agent-to-agent collisions without entering the player's collision physics. QA reports are retained in this browser and can be exported from the in-game QA intel panel; they are not automatically uploaded to a remote service.


Autonomous QA recovery is physical rather than a route-clock teleport: a stuck probe first attempts a controlled reverse manoeuvre, then uses a locally collision-checked waypoint to rejoin its coverage sweep. Repeated failures are recorded as recovery failures and active unreachable probes; they remain at the blocked region and retry later, preserving evidence that the terrain could not be traversed.


Local QA recovery waypoint scoring is terrain-aware: candidate connectors are sampled for grade and surface traversal cost. Steep connectors above the configured grade limit are rejected, while rougher surfaces are assigned a modest additional cost so the fleet prefers feasible, lower-risk rejoin routes without excluding off-road exploration.
