# MACRO DRIFT — Open World Motorsport

A landscape-first, full-scale open-world driving game built under the MSP (MACRO DRIFT Map System Project) architecture, targeting premium PC visuals and performance. Build 1270 adds deterministic, readable names to market storefronts using cached, outward-facing canvas sign faces inside the existing detailed architecture LOD groups. Build 600 gives terrain LOD generations stable signed world-coordinate keys and defers old geometry disposal until the lifecycle predecessor is released. Every destination now includes road-connected remote lookout, heritage-arch and ridge-observatory sites branching from its highland loop, eight additional scenic pull-offs on remote access trails, and mixed-use outer settlements. The optional discovery journal contains nineteen locations per destination, and the MSP architecture now manages terrain LOD chunk replacements through a deterministic lifecycle scheduler, each remote-trail lookout linked to its trail by a terrain-following paved access apron and lined with terrain-following reflective edge markers, with a dedicated 5.8 m drivable connector shared by road rendering, traffic and autonomous route QA. Explore expansive destinations, drive connected roads, discover natural landscapes, and take performance cars through a cinematic third-person world. Optional racing challenges sit alongside free driving rather than replacing it. Mobile compatibility is secondary to the PC-first quality target.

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

Autonomous QA agents and testing-car simulation are not part of production gameplay. Keep automated vehicle/world exploration in offline validation tools and CI only; never instantiate a QA fleet in the player's runtime or share test physics with the player. Production telemetry must remain bounded and non-invasive. Browser regression and source-contract tests do not replace visual inspection or target-PC CPU/GPU/VRAM profiling.
