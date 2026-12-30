# MACRO DRIFT — Continuity and Bulk-Build Protocol

**Canonical repository:** https://github.com/rishilcs26-creator/Micro-drift  
**Canonical branch:** `main`  
**Source of truth:** this repository and `docs/PROJECT_SYSTEM_MAP.md`, not a long chat transcript.

## Product invariants

- Premium, full-scale open-world driving and drifting game; high-end PC fidelity and performance are the primary target.
- Current implementation is Three.js/WebGL. Unreal Engine migration remains a later step when Windows development is available.
- Preserve the four supplied original GLB vehicles and embedded materials. Keep wheel articulation fail-closed until real-asset pivot isolation is validated.
- Maintain eleven distinct destinations, full-scale roads and terrain, off-road exploration, infrastructure, weather, day/night, ecology, water and discoveries.
- Deliver integrated, regression-tested milestones. A module existing or a unit test passing does not prove browser rendering, physics behaviour or target-PC performance.
- **The production 200-car autonomous QA fleet has been retired. Do not reintroduce test-car simulation, fleet workers, coverage ledgers or fleet telemetry unless explicitly requested again.** The player vehicle remains isolated from offline regression and on-demand browser diagnostics.

## Why bulk integration matters

The repository accumulated many overlapping branches and pull requests based on old main commits. That produced duplicate implementation, stale assumptions, repeated CI runs and merge conflicts. The goal is not to maximize the number of PRs; it is to maximize verified, integrated game progress per build cycle.

**Operating rule: parallelize independent work, serialize shared-file integration.**

## Work lanes

Use a small number of substantial work lanes that can progress independently:

1. **World and streaming:** terrain, spatial partitioning, roads, architecture HLOD, vegetation, memory budgets and map traversal.
2. **Vehicle simulation:** original GLBs, wheel pivots, suspension, tyres, drivetrain, braking, drifting and collision.
3. **PC rendering:** lighting, shadows, HDR, atmosphere, fog, reflections, PBR, vegetation and effects.
4. **World content:** settlements, roads and infrastructure, ecology, water, weather, wildlife and discoveries.
5. **Build and validation:** deterministic tests, browser shader compilation, performance instrumentation, deployment and repository hygiene.

Keep a single integration branch for each coherent milestone. Do not let parallel branches independently rewrite `src/main.js`, `index.html`, shared shader hooks or the system-map generator. Assign disjoint modules first, then integrate shared files sequentially against the latest main SHA.

## Bulk-build cycle

For each milestone:

1. Read this protocol, `docs/PROJECT_SYSTEM_MAP.md`, relevant tests and current main history.
2. Record the exact base SHA. Inspect open PRs for already-implemented or conflicting work before starting.
3. Research established techniques and compare alternatives where the decision affects world scale, rendering, physics or performance. Record sources and trade-offs in the system map when useful.
4. Implement a cohesive end-to-end feature across modules, runtime wiring, lifecycle/disposal and tests. Avoid cosmetic-only or one-file fragments when the feature needs integration.
5. Add regression coverage for algorithmic behaviour, invalid inputs, lifecycle, integration contracts and relevant performance budgets.
6. Run the full Node regression suite for integration candidates. Use focused CI workflows for specialized assets and browser shader checks.
7. Update `docs/PROJECT_SYSTEM_MAP.md` and `scripts/generateProjectSystemMap.mjs` together whenever architecture, dependencies, test ownership, workflows or roadmap change.
8. Open one integration PR, resolve conflicts against current main, and wait for checks on the exact final head SHA.
9. Merge only after required checks pass. Verify the exact resulting main SHA and successful GitHub Pages deployment before calling the build published.
10. Report what changed, exact commit/PR, tests, deployment state, known gaps and the next cohesive milestone.

## CI efficiency rules

- The full Node suite is the primary pull-request regression gate; do not run it redundantly in every specialized workflow.
- Specialized workflows should use narrow `paths` filters and run only their relevant focused tests or asset validation.
- Use workflow concurrency groups with cancellation for superseded branch runs where safe. Never cancel an in-progress production Pages deployment.
- Keep Pages deployment as a release gate: syntax checks, full regression tests, original vehicle package installation/verification and mobile LOD generation must succeed before publishing.
- Fix a failing check at its source before rerunning. Do not rerun unchanged failures or treat queued/running as success.
- Keep the repository's workflow files and dependency versions consistent. Avoid duplicate legacy deployment workflows; `.github/workflows/static.yml` is the automatic Pages deployer.

## Performance and quality gates

- Prioritize CPU, GPU, memory, draw calls, shader complexity, geometry density, LOD transitions, culling, batching and streaming budgets.
- Benchmark on representative PC hardware before claiming a performance target. Browser/iPhone validation is not a substitute for PC profiling.
- Keep mobile fallbacks functional without lowering the PC quality target.
- Validate world continuity, terrain-to-road transitions, slopes, collision, off-road traversal, map switching and restart/disposal.
- Validate shader changes in actual WebGL, not only through string assertions.
- Keep original vehicle assets and embedded materials intact; validate the four source GLBs and actual runtime wheel pivots.

## Current handoff

The current project architecture, module inventory, direct test relationships, destination roster, workflows, known gaps and roadmap live in `docs/PROJECT_SYSTEM_MAP.md`. Refresh it with:

```sh
node scripts/generateProjectSystemMap.mjs
```

The project is PC-first and fleet-free. Continue the next milestone from the current `main` SHA; do not revive stale fleet-based PRs or assume that older open PRs are still compatible.
