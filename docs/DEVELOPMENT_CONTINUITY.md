# MACRO DRIFT — Development Continuity and Execution Protocol

> Purpose: make project continuity independent of chat length. This file is a durable hand-off contract for every development session. The repository, merged commits, CI and deployment status are authoritative; chat summaries are not.

## Product constraints

- Premium PC-first open-world driving game; Three.js remains the active delivery platform.
- Unreal migration is deferred until a Windows development environment is available.
- Preserve the four original textured/PBR GLB cars. Do not substitute, downgrade or silently alter their source assets.
- Preserve vehicle physics, wheel/suspension behaviour and existing game systems while improving them.
- Work in substantial, cohesive system milestones. Do not equate isolated commits or added tests with a finished player-visible feature.
- Do not announce a preview as updated until GitHub Pages deployment for the exact merged commit is successful.
- Keep the 200-agent-per-map QA fleet isolated from player simulation and time-sliced for performance.

## Session-start protocol

At the beginning of every new development session:

1. Read this file and `docs/PROJECT_SYSTEM_MAP.md`.
2. Read the latest merged commit on `main`, the latest relevant CI runs, open PRs and their changed-file lists.
3. Inspect the current runtime entry points and the relevant tests before editing. Treat old chat statements as historical until checked against GitHub.
4. Reconcile the active work ledger below with actual branch/PR/CI state. Mark stale work as stale; never infer completion from a branch existing.
5. Select one highest-value end-to-end milestone and define its acceptance criteria before coding.

## Research-to-implementation protocol

For every user-supplied reference repository:

1. Record its exact URL, commit/ref inspected, date inspected and relevant paths in `docs/RESEARCH_NOTES.md`.
2. Extract the transferable technique: algorithm, data structures, scheduling, streaming/LOD strategy, memory model, rendering method, physics model or test methodology.
3. Explain differences between the reference architecture and MACRO DRIFT; do not copy incompatible code blindly.
4. Write an adaptation decision and measurable acceptance criteria.
5. Implement the technique in a feature branch, add targeted regression tests, integrate with the real runtime and benchmark where hardware/runtime access permits.
6. Record outcome, limitations and follow-up work. A research note without an implementation decision is not a completed research task.

## Parallel engineering lanes

Parallelize independent system boundaries, not arbitrary file edits:

- World scale and streaming: terrain, roads, architecture, vegetation, water and world partition/LOD.
- Vehicle simulation and assets: GLB import, wheel isolation, suspension, tyre forces, powertrain and drift handling.
- PC rendering: lighting, shadows, reflections, atmosphere, volumetrics, materials, GPU timing and adaptive quality.
- Autonomous QA: coverage planning, off-road traversal, collision/handling probes, telemetry, recovery and reporting.
- Build, integration and release: shared API contracts, test orchestration, PR review, deployment verification and performance gates.

Every lane must declare owned files/modules, public interfaces, dependencies, tests and integration owner. Avoid simultaneous edits to shared orchestration files such as `src/main.js` unless explicitly coordinated. Merge compatible work in dependency order; resolve overlapping PRs rather than allowing duplicate competing implementations to accumulate.

## Definition of done

A milestone is complete only when all applicable checks pass:

- Implementation is wired into the production runtime, not merely added as an unused module.
- Existing behaviour and protected assets are preserved.
- Targeted tests and the full regression suite pass.
- Asset/build validation and CI pass for the exact candidate commit.
- Runtime behaviour is inspected; shader/GPU/device claims are marked unverified if not measured.
- Performance impact is measured on representative target PC hardware when available; otherwise record the missing benchmark explicitly.
- Documentation, system map, known risks and next milestone are updated.
- PR is reviewed and merged through the agreed feature-branch workflow.
- If a preview is shared, GitHub Pages deployment for that exact merged commit is confirmed successful.

## Durable status and reporting

Maintain these companion documents as they are created:
- `docs/PROJECT_STATE.md`: current verified state, exact commit, active milestone, blockers and next actions.
- `docs/ENGINEERING_ROADMAP.md`: prioritized end-to-end milestones and dependencies.
- `docs/RESEARCH_NOTES.md`: reference repositories and applied techniques.
- `docs/BUG_REGISTRY.md`: reproducible defects, root cause, fix and verification.
- `docs/PERFORMANCE.md`: PC budgets, benchmark methodology and measured results.
- `docs/BUILD_LOG.md`: integrated builds, commits, CI and deployment evidence.

Never invent a status, test result, runtime observation, benchmark or deployment success. Use explicit labels: PLANNED, IN PROGRESS, MERGED, CI VERIFIED, RUNTIME VERIFIED, BENCHMARKED, DEPLOYED.

## Initial repository checkpoint (2026-12-31)

- Repository: `rishilcs26-creator/Micro-drift`; active branch: `main`.
- Main HEAD observed: `39d1b263e7b3298e466047c24039ea35c0887280`.
- Latest observed commit: `Add weather-driven PC volumetric cloud rendering (#695)`.
- The existing living system map is `docs/PROJECT_SYSTEM_MAP.md`; it is substantial and should be maintained, not replaced.
- README documents 11 destinations, four original cars, 200 QA agents per map, a 14×14 planned off-road sweep and a 50×50 measured-visit grid. These are documented system contracts, not proof of current runtime completion.
- The system map's recorded inventory is 197 JavaScript source modules and 190 Node test files; regenerate the inventory before relying on these counts.
- At checkpoint, recent validation, vehicle regression and asset diagnostic workflows were still pending/in progress. Recheck their current status before relying on this snapshot.
- At checkpoint, open PRs included #700 (dynamic weather/wind fronts), #699 (continuous QA coverage ledger), #698 and #696 (similar PC aerial-perspective work), #697 (live wheel-pivot gate), #655 (terrain-conforming drainage), #645 (architecture streaming), #635 (ground-cover streaming), #625 (mountain terrain/physics) and #621 (terrain resolution). Reconcile overlap, stale branches and CI before adding more work.
- Prior session notes reported that original-car wheel geometry and pivot work had been integrated recently, but actual garage/player runtime presentation still requires explicit verification. Do not assume a successful automated test proves visual correctness.

## Current-session hand-off template

Update this section at the end of each substantial session:

- Date/time:
- Exact base/head commit:
- Milestone:
- Changed modules and interfaces:
- Tests run and results:
- CI run links and conclusions:
- Runtime/device checks:
- Performance measurements:
- PR/merge/deployment state:
- Remaining blockers:
- Next end-to-end action:
