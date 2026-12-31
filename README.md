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


## QA and performance policy

The production runtime starts an isolated, time-sliced route QA fleet only while open-world mode is selected: 200 logical agents for each of eleven destinations (2,200 total). Agents use separate lazily-created physics engines and never share the player's engine. Desktop scheduling is bounded to an 8-step / 4 ms idle-time budget; mobile uses 2 steps / 1.5 ms, with a one-agent fallback above 24 ms average frame time. Versioned checkpoints use browser local storage; telemetry is not uploaded to a server. The fleet rotates six deterministic driving profiles (line-follow, high-speed, drift-entry, off-road-probe, road-shoulder and slalom) across every destination's generated open-world road ribbons, distributing agents across regional arterials, distributor loops, destination streets and settlement access roads. QA cars build a 256-segment macro terrain apron from the same destination landform and road geometry, then use the shared macro-plus-surface-specific micro ground-contact sampler for wheel height, slope and tyre-material response. Off-road probes extend beyond the flat road-clearance envelope to sample natural terrain. The fleet also samples a 41 × 41 biome grid from that macro heightfield. This is lower-resolution QA terrain than the 1,024-segment rendered terrain and does not physically traverse every off-road cell; generated scenery/bridge/barrier collision coverage remains incomplete. The fleet supplements, but does not replace, the offline Node regression suite, explicit browser diagnostics or target-PC profiling.


## Collision diagnostics

The runtime diagnostic snapshot includes static collision broadphase counts, grid occupancy, global overflow and skipped malformed records. These metrics help locate collision-density or invalid-geometry regressions; they do not prove that every visible object has a correct collider or that vehicle collision response feels correct in-browser.
