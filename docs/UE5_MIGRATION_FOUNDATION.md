# MACRO DRIFT — Unreal Engine 5 migration foundation

## Status

This is the first native UE5 project foundation, created alongside the existing
Three.js implementation. It is not yet a playable migration and has not been
compiled by UnrealBuildTool or opened in Unreal Editor. The current automation
environment exposes GitHub source-control and JavaScript test tools, but no
Unreal Engine installation, UBT, UAT, or Windows packaging runner.

## Migration principles

1. Preserve the current Three.js project as a reference and fallback until the
   Unreal build is demonstrably playable.
2. Preserve supplied vehicle GLBs and embedded materials. Never destructively
   edit original source assets.
3. Rebuild vehicle physics natively around Chaos Vehicles, with per-vehicle
   wheel, suspension, tire and drivetrain calibration. Never infer wheel
   articulation from proximity alone.
4. Rebuild the open world with World Partition, Data Layers, HLODs, Nanite
   where appropriate, PCG for scalable environment dressing, and physically
   based landscape and road materials.
5. Use Lumen, Virtual Shadow Maps, TSR and scalable quality tiers as the initial
   PC rendering direction. Hardware ray tracing remains optional until
   supported-hardware profiling proves its value.
6. Keep gameplay physics independent of visual LOD, foliage and cosmetic effects.
7. Validate packaged Windows builds and real frame-time data before publishing
   a test preview or claiming performance.

## Project structure

- Source/MacroDrift: native game module and asset-independent game mode.
- Config: PC rendering baseline and project identity.
- Content/Vehicles: reserved for imported original vehicle assets.
- Content/Worlds: reserved for partitioned destination maps.
- Content/Vehicle/Physics: reserved for Chaos vehicle setup assets.
- Content/Environment: reserved for landscape, road, foliage, weather and destination assets.

## Staged implementation

### UE5-001 — native project foundation (this change)
Project descriptor, C++ game/editor targets, module, base game mode, initial
renderer configuration and migration contract.

### UE5-002 — vehicle import and validation
Import each original GLB without modifying source files; audit scale, axes,
materials, wheel pivots and collision. Produce a per-vehicle import report and
visual review. No vehicle becomes drivable until wheel and suspension setup is
verified independently.

### UE5-003 — first drivable vehicle
Implement a Chaos Vehicles pawn, four-wheel configuration, input mapping,
camera rig, transmission and drift tuning. Validate steering, suspension,
contact and stability on a controlled test track.

### UE5-004 — PC environment slice
Create a representative full-scale road and landscape slice with material
layers, landscape collision, PCG dressing, lighting, sky and weather. Keep
collision and physics deterministic while visual streaming changes.

### UE5-005 — integrated vertical slice
Connect garage selection, vehicle spawning, chase and cockpit cameras, audio,
surface response, drift effects and save/configuration flow.

### UE5-006 — packaged Windows preview
Build and launch a Development package first, then a Shipping candidate.
Capture logs, crash reports and frame-time profiles. A preview is shareable only
after the exact build is produced and smoke-tested. Pixel Streaming is a later
optional delivery route and requires separate hosting/GPU infrastructure.

## Build environment requirement

A compatible Unreal Engine 5 installation, matching Visual Studio toolchain,
Windows SDK and sufficient disk space are required for native compilation and
packaging. The project descriptor intentionally does not pin an engine minor
version; select the installed UE5 version when opening the project, then record
the exact engine version and validate all enabled plugins before locking it.
