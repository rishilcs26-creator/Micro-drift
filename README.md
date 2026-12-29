# MACRO DRIFT — Open-World Motorsport

A full-scale open-world driving game with a dual-track development workflow.

## Platform strategy

- Primary target: Windows PC. Unreal Engine 5 is the production path for the downloadable game, high-fidelity rendering, physics and packaged builds.
- Rapid preview: Three.js. The existing browser game remains available for quick gameplay iteration, input checks and regression testing while systems are ported to Unreal.
- The Three.js preview is not the final PC graphics or performance benchmark. Unreal packaging, target-hardware profiling and visual validation are separate release gates.

## Game direction

- Free drive: full-size roads, buildings, bridges, terrain and distant horizons. Optional challenges support free exploration rather than dominate it.
- Driving: acceleration, braking, reverse, steering, handbrake drifting, boost and recovery.
- Camera: road-level third-person chase framing, with additional cockpit and cinematic camera modes.
- Worlds: expansive destinations with natural landscapes and connected roads.
- Garage: performance builds, vehicle tuning and a 3D workshop.
- Presentation: cinematic motorsport, luxury automotive and performance-technology styling.

## Three.js browser preview

Open the current GitHub Pages preview: https://rishilcs26-creator.github.io/Micro-drift/

Run the browser regression suite:

~~~sh
node --test tests/*.test.mjs
~~~

## Unreal Engine PC project

Open Unreal/MacroDrift/MacroDrift.uproject in Unreal Engine 5.6 or compatible later UE5. The initial C++ project is a foundation for the first PC vertical slice, with a temporary physics/camera test pawn and PC rendering defaults.

See docs/UNREAL_PC_VERTICAL_SLICE.md for setup, vehicle import, Chaos Vehicle migration, packaging and benchmark gates.

The Unreal scaffold has not yet been compiled or packaged in this repository automation environment. Do not interpret its presence as a tested downloadable Windows build.

## Development and validation

Run the automated regression suite with:

~~~sh
node --test tests/*.test.mjs
~~~

GitHub Actions validation runs syntax checks and the Node test suite. GitHub Pages remains the browser preview host. Netlify is not part of this workflow.
