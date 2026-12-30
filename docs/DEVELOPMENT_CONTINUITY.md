# MACRO DRIFT — Development Continuity

This repository is the durable source of truth for development. Long chat histories are not a reliable project database. Every new work session should resume from the repository, current main commit, pull requests, CI and deployment evidence.

## Product constraints

- Premium PC-first open-world driving game. Three.js remains the active implementation; Unreal migration is deferred until a Windows development environment is available.
- Preserve the four original textured GLB vehicles, their physics, wheel geometry and handling.
- Build complete, cohesive milestones across maps, rendering, vehicles and gameplay; do not count isolated code additions as finished features.
- The former 200-car autonomous QA fleet has been removed completely. Do not reintroduce background test-car workers, fleet telemetry, fleet panels or coverage ledgers.
- Keep ordinary offline regression tests and explicit on-demand diagnostics.
- Never share a preview until GitHub Pages deployment for the exact merged commit is confirmed successful.
- Never claim target-PC FPS or GPU performance without representative hardware measurements.

## Session-start protocol

1. Read this file, `docs/PROJECT_SYSTEM_MAP.md` and `docs/ENGINEERING_ROADMAP.md` if present.
2. Check the latest `main` commit, open PRs, changed files, required checks and latest GitHub Pages deployment.
3. Verify whether previous-session changes are merged, pending, failed or deployed; do not infer state from old chat messages.
4. Select the highest-value end-to-end milestone and define acceptance criteria before editing.
5. Work in a feature branch; integrate related changes together and avoid duplicate competing PRs.

## Research-to-implementation protocol

For each reference repository supplied by the user:

1. Record its URL, inspected commit/ref, date and relevant files in `docs/RESEARCH_NOTES.md`.
2. Extract concrete transferable methods: world partitioning, streaming, LOD/HLOD, terrain generation, road networks, physics, rendering, batching, memory management, profiling or QA.
3. Explain architecture differences and adapt the technique to the active Three.js codebase instead of copying incompatible code.
4. Implement the selected method in the production runtime, add regression tests and update the living system map.
5. Record the outcome, limitations and next implementation step. Research is not complete until it changes an implementation decision or produces verified code.

## Engineering workstreams

- **World building:** full-scale map geography, regional roads, settlements, terrain, mountains, water, architecture, vegetation and off-road routes.
- **Streaming and performance:** terrain chunk LOD, architecture HLOD, vegetation batches, culling, memory budgets and near-player prioritized work.
- **Vehicle engineering:** original GLB intake, grounding, wheel articulation, tyres, suspension, powertrain, braking and drift handling.
- **PC visuals:** lighting, shadows, reflections, PBR, atmosphere, weather, volumetrics, water, tire effects and GPU profiling.
- **Integration and validation:** test suite, asset validation, browser runtime inspection, PC benchmarks, PR review and Pages deployment.

Each workstream must identify its owned modules, interfaces, dependencies and tests. Shared orchestration files such as `src/main.js` need one integration owner.

## Definition of done

A milestone is complete only when:
- Production runtime integration is present.
- Existing vehicle assets and player behaviour are preserved.
- Targeted and full regression tests pass.
- CI validates the exact candidate commit.
- Browser/runtime behaviour is inspected; unobserved behaviour is labelled unverified.
- Performance is measured on target PC hardware when available, otherwise the missing benchmark is explicit.
- `docs/PROJECT_SYSTEM_MAP.md`, roadmap, known risks and build log are updated.
- PR is merged and, when a preview is shared, Pages deployment for that exact merge commit succeeds.

## Current checkpoint

- Active repository: `rishilcs26-creator/Micro-drift`.
- Active feature branch: `build/fleet-free-mountain-world-release`.
- Current main base when this checkpoint was authored: `d9a04f2409d4df4e3a467a786bb5ce1c9e659a47`.
- The current feature branch removes the former autonomous fleet source modules, tests, runtime worker, render/update path and Settings export panel.
- The world upgrade adds a road-aware 384 × 64 mountain heightfield, a shared mountain/apron height sampler, terrain-grade gravity in player physics, triangle-consistent ecology placement and pooled ground-aligned rain splashes.
- Regional roads extend approximately 4.32 km from centre; the full 10 km × 10 km envelope still needs more authored outer settlements, secondary roads, landmarks and traversable off-road geography.
- The last observed full validation for the feature branch passed before the final documentation-count refresh. Recheck CI for the exact current head before merging.
- Browser visual validation and target-PC performance benchmarks have not yet been performed for this candidate.

## End-of-session handoff

Update this file or the build log with:
- Date and exact commit SHA.
- Milestone and changed modules.
- Tests and CI links with exact conclusions.
- Browser/runtime checks and hardware benchmarks.
- PR, merge and deployment state.
- Remaining blockers and the next end-to-end implementation action.
