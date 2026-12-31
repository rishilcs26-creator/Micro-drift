# MACRO DRIFT — Open World Motorsport

**Latest architecture direction: MSP (MACRO DRIFT Map System Project).** The project is evolving into an integrated system for building, streaming, simulating and validating all eleven explorable destinations. The shared spatial foundation uses metre-based coordinates, deterministic chunk identities and per-layer seeds; chunk-size candidates remain experimental until measured. Existing Three.js world, vehicle and QA systems are preserved and migrated incrementally.

A landscape-first, full-scale open-world driving game targeting premium PC visuals and performance. Every destination now includes road-connected remote lookout, heritage-arch and ridge-observatory sites branching from its highland loop, eight additional scenic pull-offs on remote access trails, and mixed-use outer settlements. The optional discovery journal contains nineteen locations per destination, each remote-trail lookout linked to its trail by a terrain-following paved access apron and lined with terrain-following reflective edge markers, with a dedicated 5.8 m drivable connector shared by road rendering, traffic and autonomous route QA. Explore expansive destinations, drive connected roads, discover natural landscapes, and take performance cars through a cinematic third-person world. Optional racing challenges sit alongside free driving rather than replacing it. Mobile compatibility is secondary to the PC-first quality target.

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

The production runtime starts an isolated, time-sliced route QA fleet only while open-world mode is selected: 200 logical agents for each of eleven destinations (2,200 total). Agents use separate lazily-created physics engines and never share the player's engine. Desktop scheduling is bounded to an 8-step / 4 ms idle-time budget; mobile uses 2 steps / 1.5 ms, with a one-agent fallback above 24 ms average frame time. Versioned checkpoints use browser local storage; telemetry is not uploaded to a server. The fleet rotates six deterministic driving profiles (line-follow, high-speed, drift-entry, off-road-probe, road-shoulder and slalom) across every destination's generated regional arterials, distributor loops, destination streets and settlement access roads. It uses each ribbon's authored width for lane tracking, off-road probes and recovery. In addition to route driving, the fleet analytically samples a deterministic 41 × 41 biome-envelope grid across the full 10 km × 10 km map, recording estimated height, local slope and authored surface tiles. When an open-world destination is built, its 200 QA agents query that map's actual static collision broadphase through an independent query cursor and sample the same regional heightfield and surface-aware tyre ground-contact callbacks used by the player. The exact ground-contact sampler now feeds each selected-map QA vehicle's four-wheel suspension physics, while the macro height sampler feeds the engine's terrain-grade response. Per-agent telemetry records macro height, tyre-contact height and their micro-profile offset at the vehicle position. Checkpointed telemetry distinguishes rendered-world collision steps and rendered ground-contact survey steps from route-only and analytical biome work. Only the currently built destination receives these exact samplers at a time; the other ten destinations remain route/analytical survey tests until selected. This still does not constitute simultaneous all-map physical traversal or target-PC performance validation. The fleet supplements, but does not replace, the offline Node regression suite, explicit browser diagnostics or target-PC profiling.


## Collision diagnostics

The runtime diagnostic snapshot includes static collision broadphase counts, grid occupancy, global overflow and skipped malformed records. These metrics help locate collision-density or invalid-geometry regressions; they do not prove that every visible object has a correct collider or that vehicle collision response feels correct in-browser.
