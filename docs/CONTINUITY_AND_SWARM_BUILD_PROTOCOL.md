# MACRO DRIFT — Continuity, Swarm Build and Integration Protocol

**Last refreshed:** 2026-12-31  
**Canonical repository:** https://github.com/rishilcs26-creator/Micro-drift  
**Canonical branch:** `main`  
**Last verified feature merge:** `be8ec60abdb9fb2d10d332c8891ed89e5b092db8`

This repository, not a long ChatGPT transcript, is the durable source of truth. A new chat/developer must resume from this file and `docs/PROJECT_SYSTEM_MAP.md` without asking the user to repeat decisions.

## Product invariants
- Premium, full-scale open-world driving/drifting game; high-end PC visual fidelity/performance first, mobile secondary.
- Current delivery is Three.js/WebGL. Unreal migration is a later plan when Windows development is available; do not interrupt current delivery.
- Deliver complete integrated playable milestones, not disconnected tiny commits.
- Preserve four supplied original GLB cars and embedded materials. PC wheel articulation requires real-asset pivot/isolation validation; mobile vehicle LOD stays static until separately validated.
- Keep eleven destinations, full-scale terrain/roads, regional infrastructure, off-road traversal, weather, day/night, wildlife and discoveries coherent.
- Maintain `docs/PROJECT_SYSTEM_MAP.md`; regenerate with `node scripts/generateProjectSystemMap.mjs` and commit generator + generated map together.
- QA policy: autonomous exploration and testing vehicles are offline validation tools only. Do not instantiate a production gameplay QA fleet or test-car simulation. Keep offline CI/browser QA isolated from player runtime. Its 41 × 41 analytical biome-envelope survey is separate from route driving; it is not exact rendered terrain height or physical full-world collider traversal.

## Why progress appeared slow
At this snapshot the repository had **30 open pull requests**, including duplicate/overlapping feature branches. Several Actions workflows were queued/running; the recent height-fog effort had duplicate branches/PRs and repeated failed, cancelled and successful runs. This creates stale branch bases, duplicated CI cost, merge conflicts and context switching. The bottleneck is integration throughput and repeated rediscovery—not a shortage of feature ideas.

**New rule: parallelize implementation, centralize integration.** Swarm does not mean unlimited PRs.

## Swarm operating model
Use a small number of substantial independent lanes:
1. World scale/streaming: terrain, partitioning, road/architecture streaming, LOD, memory budgets.
2. Vehicle/handling: original GLBs, pivots, suspension, tyres, drivetrain, drifting, collision.
3. PC rendering: lighting, shadows, HDR, atmosphere, volumetric clouds, fog, reflections, PBR, vegetation/effects.
4. World content/simulation: roads/infrastructure, settlements, ecology, water, weather, wildlife/discoveries.
5. QA/performance: offline-only automated world/vehicle validation, deterministic regression coverage, and measured CPU/GPU/VRAM profiling. Never put QA fleets in production gameplay.

For each batch:
- Record one current `main` SHA and start all work from it.
- Assign disjoint file ownership. Shared high-contention files (`src/main.js`, `index.html`, shared shader hooks, project map) must be integrated sequentially, not overwritten by parallel lanes.
- Keep only a few active workstreams; prefer one integration PR per coherent milestone, not one PR per file.
- Combine changes on one integration branch, refresh against latest `main`, then run the full relevant checks.
- Batch related file changes into commits/trees where available; avoid serial one-file edits for every small change.
- Fix failed checks at source before rerunning; don't rerun unchanged failures.
- Close superseded duplicate PRs/branches after their work is integrated or explicitly abandoned.
- After merge, verify exact commit, Actions and Pages deployment. Queued/in-progress is not published.

## Bulk-build definition of done
1. Research notes: sources, alternatives, trade-offs and reasoned technique selection.
2. Implementation across affected modules, wired into runtime.
3. Regression tests for logic, lifecycle and integration contracts.
4. CPU/GPU/memory budgets and mobile fallback.
5. Updated system map, generator and handoff.
6. Green CI for exact head SHA.
7. Browser/runtime inspection for visual/physics claims; target-PC profiling for performance claims.
8. Report commit/PR, tests, known gaps and next cohesive milestone.

A module existing or unit tests passing is not proof of correct browser rendering, physical behaviour or target-PC performance.

## Research-first pipeline
For each major subsystem compare proven techniques from engines, technical talks, papers and shipped open-world games. Record problem/constraints, at least two approaches, quality/memory/CPU/GPU trade-offs, selection rationale, validation metric and source links. Prioritize world partitioning/streaming, terrain clipmaps/LOD, HLOD/instancing, culling, virtual texturing, advanced shadows, physically based atmosphere/volumetrics, temporal post-processing, tyre/suspension models and scalable autonomous testing. Never claim research or a technique is implemented until wired and tested.

## Conversation-length continuity
ChatGPT has finite context per conversation; game code cannot remove that platform limit. Make history nonessential:
- On continuation, read this file, `README.md`, `docs/PROJECT_SYSTEM_MAP.md`, current `main` SHA, open PRs and latest CI.
- Before ending a substantial session, update this file with main SHA, merged PRs, active branches, failed checks, test counts, risks and next batch.
- Store durable decisions/status here; never rely on conversational memory or claim background work continues.
- “Keep building”, “swarm it” and “bulk build” mean continue through implementation, integration, regression tests and validation—not stop at a plan or tiny patch.

## Current snapshot and recovery queue

- Main baseline for Build 583: `fd3d8dcedd7b106e8ef5f17ecb3a1d42b4aeccce` (Build 582 active-map rendered static-collider QA). Build 582 exact-head regression passed 1,504/1,504 and its exact-commit Pages deployment succeeded.
- Build 577 stream-bank collision and Build 576 road-delineator collision are merged and deployed. Build 579 regional road spatial QA, Build 580 shared terrain/tyre contact sampler and Build 582 live-world collider QA are preserved on main.
- Keep the active PR queue small. Inspect stale photo-mode, terrain, vehicle-wheel and visual branches for unique value before integration; do not blindly merge old branches or duplicate work.

Priority:
1. Finish Build 583 exact rendered-height and tyre-contact survey integration with exact-head regression.
2. Expand exact generated-collider and off-road traversal coverage beyond the currently selected destination.
3. Complete original-GLB wheel articulation with PC/mobile separation and validate all four supplied assets.
4. Complete coherent PC visual stack and inspect it in browser; benchmark target-PC GPU/CPU/VRAM.
5. Continue world collision and off-road traversal coverage across all eleven destinations.

## Validation and release
Documented suite:
```sh
node --test tests/*.test.mjs
```
Inspect actual workflow files and current Actions status. Only share a preview after Pages deployment for the exact merged commit is confirmed successful. Merge, queued workflows and in-progress deployment are not proof of publication.

---
Update this handoff and the living system map after every meaningful integration batch.


## Session update — 2026-12-31 (wheel-rig integrity batch)

- Main integration commit: `7d97ce87c690b4b0d322d1c1fef78e9dc1f00b53` (PR #738, squash merge).
- Strengthened `src/vehicleWheelRuntimeValidation.js` to fail closed on repeated wheel names, repeated wheel-object references, and distinct wheel meshes sharing one rotating pivot. This prevents an ambiguous wheel rig from being accepted as independently articulated; the existing loader fallback preserves the complete static original GLB when the rig gate fails.
- Added regression cases in `tests/vehicleWheelRuntimeValidation.test.mjs`; bumped the runtime import cache key and matching HTML/test contracts to `build-243-unique-wheel-pivot-gate`.
- Exact PR head `2479d41e41dec56bd21a4bf56db6d53137d38047` passed **Validate game code**, **Focused vehicle runtime regression**, and **Reference vehicle geometry diagnostics** (Actions runs #52896208075, #52896208044, #52896208035). The real-GLB diagnostic workflow downloaded and verified the pinned originals, generated per-car candidate reports, and passed actual four-wheel recovery/pivot-isolation verification.
- GitHub Pages deployment for merge commit `7d97ce87c690b4b0d322d1c1fef78e9dc1f00b53` was queued at handoff update; do not claim publication until its exact-run conclusion is success.
- Next: keep the integration queue small; continue diagnosing any residual visual wheel-part rotation only from per-car diagnostics and runtime evidence. Do not weaken the isolation gate or claim target-PC performance without profiling.


## Session update — 2026-12-31 (vegetation LOD exclusivity)

- Branch: `build/476-vegetation-lod-exclusive-representation`.
- Fixed an initialization edge case in `src/openWorldVegetationVisibility.js`: a newly registered detailed vegetation batch now immediately hides its far-density proxy, preventing both representations from rendering before the first budgeted distance sweep.
- Added a regression in `tests/openWorldVegetationVisibility.test.mjs` that deliberately starts the proxy visible and verifies the factory establishes the exclusive detailed-mode invariant.
- This is a bounded visual correctness fix; it does not alter distance thresholds, hysteresis, collision geometry, or the per-frame visibility update budget.
- Validate the exact branch head with the full game-code workflow before merging. Keep the PC-first rendering roadmap and target-hardware benchmark requirement unchanged.

## Session update — 2026-12-31 (terrain LOD sample integrity)

- PR #740 passed the exact-head Validate game code workflow and was squash-merged as `c9d7da5558a68fdc925049feff2e23f1223154d3`. The vegetation LOD factory now hides far-density proxies immediately, preserving exclusive detailed/proxy visibility before the first distance sweep.
- Follow-on branch: `build/477-terrain-heightfield-finite-sampling`.
- Terrain LOD chunk generation now rejects non-finite authoritative height samples instead of writing NaN/Infinity into GPU vertex buffers.
- Terrain LOD state is committed only after replacement chunk geometry builds successfully. A failed rebuild therefore remains pending/retryable and cannot falsely mark an unbuilt LOD as active.
- Regression coverage checks invalid initial samples and a transient runtime sampler failure followed by successful retry.
- Validate the exact PR head and merge only after the full workflow succeeds. Do not claim target-PC performance without hardware profiling.


## Session update — 2026-12-31 (terrain LOD diagnostics)

- PR #741 passed exact-head full validation and was squash-merged as `e4140d83ac87b4a368c6a6e5343eab22d9fcd30b`.
- The corresponding terrain LOD module is wired into `src/main.js`: 100 regional chunks, four levels, player-centred budgeted rebuilds (two chunks per simulation tick), and replacement geometry disposal. This is runtime integration, not merely a standalone planner.
- Build 478 adds immutable terrain LOD diagnostics: active chunk counts per level, pending replacements, estimated active/desired GPU buffer bytes, queued replacement buffer footprint and maximum per-chunk buffer footprint. These are estimates of geometry attribute/index buffers, not total GPU residency or driver allocations.
- Main Pages deployment for the previous merged commit `c9d7da5558a68fdc925049feff2e23f1223154d3` is confirmed successful. PR #741 merge commit still requires its own Pages deployment check.
- Next: use the diagnostics to establish per-map terrain geometry budgets and verify transitions in browser runtime; do not claim measured GPU performance from byte estimates.


## Session update — 2026-12-31 (Build 478 merged; release recovery)

- PR #742, `Build 478: Add terrain LOD memory and queue diagnostics`, passed the exact-head Validate game code workflow (#52897830396) and was squash-merged to main as `a4367c367e4a814002260b49f9bfb31fc1cef981`.
- `src/openWorldTerrainLod.js` now reports immutable per-level chunk counts, pending replacement count, active and desired geometry-buffer estimates, queued replacement allocation footprint and maximum per-chunk footprint. These count typed-array position/index storage only, not total GPU residency.
- The living system map now records the diagnostics and their limitations. Keep the player-centred rebuild cap (two chunks per simulation tick) until per-map measurements and browser profiling justify a change.
- Release recovery: Pages run #52897688503 for Build 477 commit `e4140d83ac87b4a368c6a6e5343eab22d9fcd30b` passed all preparation steps (including original vehicle model install, full Node tests, Pages setup and artifact upload) but failed at the final `Deploy to GitHub Pages` action. The cause is not exposed by the job summary; do not infer a root cause or claim publication. Build 478's merge is now the latest main change; verify its own exact-commit Pages run before sharing any preview.
- Next engineering batch: measure per-map terrain LOD geometry budgets using the new stats, audit the 11-destination height sampler/streaming lifecycle, and keep system map plus continuity handoff synchronized. Then continue world/visual work in cohesive, validated batches.


## Session update — 2026-12-31 (Build 480 live terrain runtime telemetry)

- Build 479 / PR #743 passed full Validate game code run #52898115087 and was squash-merged as `d9a58aa3e9a92fc1548cbb6ed70d12bdf9f47e2a`.
- GitHub Pages deployment for Build 478 main commit `a4367c367e4a814002260b49f9bfb31fc1cef981` completed successfully in run #52898027142. The prior Build 477 deployment failure is superseded by this successful newer-main deployment; do not retroactively describe Build 477 itself as deployed.
- Build 480 adds a read-only `terrainLod` record to `window.__macroDriftRuntime.snapshot()`, including active map ID, planner counts/typed-array memory estimates, actual scene mesh count and mesh parity. The pure bridge is covered by dedicated regression tests.
- Next: run full validation on exact PR head; then browser QA must traverse all 11 destinations and verify queue convergence and scene mesh parity before making runtime correctness claims. Geometry bytes remain an estimate, not measured VRAM.


## Session update — 2026-12-31 (Build 481 actual terrain geometry audit)

- Build 480 / PR #744 passed exact-head full validation run #52898389774 and was squash-merged as `c096c6e1f39b75d64458c0b19a3302f4f123e2d2`.
- Pages deployment for that exact merged commit is queued as run #52898499354; it is not yet confirmed published.
- Build 481 extends terrain runtime telemetry to sum actual position/index typed-array byte lengths on registered chunk meshes and flag missing attributes/index buffers or planner/scene count mismatch. It keeps these actual buffer totals distinct from planner estimates and does not present them as total VRAM.
- Next: exact-head full validation, then inspect the Pages deployment for Build 480. Browser traversal and hardware profiling remain separate required gates.


## Session update — 2026-12-31 (Build 482 terrain scene topology parity)

- Build 481 / PR #745 passed exact-head full validation run #52898594846 and merged as `63131b32986f60ae90be17b22bd60da19447f8c8`.
- Build 482 validates per-chunk scene geometry against the planner's current LOD, rather than relying only on aggregate mesh count. It detects stale topology after LOD rebuilds and unknown chunk IDs.
- Build 481 Pages deployment is queued/running under the push triggered by its merge; verify exact commit deployment before sharing a preview.
- Next: full exact-head validation for Build 482, then assess browser traversal instrumentation and all-destination coverage.


## Session update — 2026-12-31 (Build 483 terrain LOD neighbour continuity)

- Build 482 / PR #746 passed exact-head validation run #52898929273 and merged as `0e1db8c72b1097e64c36a2bc4062bdc2eddea6b6`.
- GitHub Pages deployment for exact Build 482 merge commit completed successfully in run #52898997330.
- Build 483 adds active and desired terrain LOD neighbour-edge audits: adjacent pair totals, greater-than-one-level discontinuity counts, and maximum adjacent LOD delta. This reveals local LOD jumps that aggregate memory and mesh-count parity cannot detect.
- The default 8×8 test layout must maintain at most one LOD level between each edge-neighbour; a deliberately coarse layout verifies that the diagnostic surfaces larger jumps.
- This remains a topology diagnostic, not proof of crack-free visual output. Keep the existing skirts and treat visual seam inspection and target-PC benchmarking as separate gates.


## Session update — 2026-12-31 (Build 484 terrain LOD adjacency health)

- Build 483 / PR #748 passed full exact-head Validate game code run #52899291969 and merged as `ed438a87b9655ce44440edb9ab9ed5119d3be3ef`.
- Build 484 converts neighbour-edge audit counters into explicit runtime QA health flags for adjacency coverage, active LOD continuity, and desired LOD continuity.
- Health requires complete expected square-grid edge coverage and no adjacent LOD jump greater than one level. Coarse layouts remain visible as unhealthy in tests; no runtime clamping is silently applied.
- Next: validate exact Build 484 head, then continue improving streaming/scene QA and destination coverage. Verify Pages deployment against exact merged commits before presenting previews.


## Session update — 2026-12-31 (Build 485 eleven-destination terrain soak)

- Build 484 / PR #749 passed exact-head full validation run #52899486507 and merged as `b9eaee4d70e5d0d909b8eb2a247acdab856761ba`.
- Build 483 / PR #748 merged as `ed438a87b9655ce44440edb9ab9ed5119d3be3ef`; exact merged commit Pages deployment #52899425562 completed successfully.
- Build 485 reintroduces the eleven-destination terrain soak on the current mainline after the earlier PR #747 became non-mergeable due to its stale base. The original exact-head regression run #52899065700 passed; the soak is now being revalidated against Build 484 adjacency-health telemetry.
- Build 485 checks bounded two-chunk-per-tick route traversal, live scene topology, geometry buffers, 100-chunk destination coverage, queue convergence and settled planner memory totals.
- This remains Node-level integration coverage, not browser visual traversal or target-PC benchmarking. Merge only after the new exact head passes full validation.


## Session update — 2026-12-31 (Build 487 resumable QA fleet)

- Build 486's initial full validation run #52899797952 exposed a test expectation issue in the callback-failure case; the scheduler's round-robin behavior continued as designed. A focused correction was made on the original branch, but that branch became non-mergeable against main.
- Build 487 recreates the fleet work from current main and extends it with versioned checkpoints, exact configuration/order validation, caller-controlled agent-state serialization/restoration, persisted per-agent telemetry/coverage, and min/max scheduling fairness indicators.
- Checkpoint tests verify cursor and state continuity, coverage/counter restoration, and rejection of incompatible map/agent layouts.
- Checkpoints are explicit serializable data only; no implicit browser persistence or automatic background simulation is enabled. Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 488 terrain geometry byte budget)

- Build 488 adds a byte-aware terrain rebuild budget alongside the existing per-tick chunk count cap.
- Candidate geometry typed-array sizes are estimated before allocation; oversized candidates are deferred and affordable candidates can still progress.
- Added regression coverage for actual returned geometry byte totals, deferred high-detail work, eventual queue convergence and invalid byte-budget inputs.
- The byte budget is a construction-side typed-array cap, not a total GPU/renderer memory guarantee. Validate on exact PR head before merge.


## Session update — 2026-12-31 (Build 489 live terrain byte-budget integration)

- Build 488 merged as `932574a9f60da4c42d98f20e4d1e922a113ab23e` after exact-head full validation run #52900348050 passed.
- Build 489 wires the new byte-aware terrain LOD scheduler into the live open-world physics update with a shared immutable cap of two chunk builds and 96 KiB of new typed-array geometry per physics step.
- Runtime QA snapshots now report the active build budget with live terrain geometry, topology and adjacency telemetry.
- The 96 KiB cap permits two current maximum-detail chunk builds (about 84.6 KB combined); it is an allocation bound, not a total GPU or frame-time guarantee.
- Validate exact PR head and verify the resulting Pages deployment before describing the integrated runtime build as published.


- Build 489 first exact-head validation run #52900504172 found one stale source-contract assertion in `tests/openWorldTerrainPhysicsIntegration.test.mjs`, which still expected the previous inline `{maxBuilds:2}` call. The runtime now correctly passes the shared `OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET` constant. The assertion is being updated to verify both the shared constant wiring and its two-build/96-KiB values; full validation must rerun on the corrected exact head.


- The source-contract assertion has now been updated to match the shared immutable budget constant and explicitly verify the two-build/96-KiB configuration. A literal escaped newline introduced during the first edit was also corrected. The next full validation run must target this final branch head.


## Session update — 2026-12-31 (Build 490 all-destination terrain byte-budget soak)

- Build 489 merged as `e8ee0b70226bbe5546f9da17740c76948be5449c` after corrected exact-head validation run #52900657167 passed.
- Build 489's exact merged commit Pages deployment run #52900744369 is queued/in progress; do not describe it as published until deployment completes successfully.
- Build 490 adds eleven-destination route traversal using the actual live 2-build / 96 KiB typed-array geometry budget, measuring every returned batch and checking runtime telemetry, scene topology, buffer integrity and queue convergence.
- This is Node-level planner/scene-registry integration coverage, not browser visual traversal or target-PC benchmarking.


## Session update — 2026-12-31 (Build 491 QA fleet checkpoint storage)

- Build 490 passed exact-head full validation run #52900811798 and merged as `7b341f97d3475a6bf8e641d693f62c01ff3d5288`.
- Build 490's exact merged commit Pages deployment run #52900890744 is queued; verify its final deployment action before describing it as published.
- Build 489 merged as `e8ee0b70226bbe5546f9da17740c76948be5449c` and its exact commit Pages deployment run #52900744369 completed successfully.
- Build 491 adds an explicit, injected-storage adapter for saving/loading/clearing versioned QA fleet checkpoints, with schema validation and corrupted-data handling.
- Persistence is opt-in through host calls; no background writes or automatic QA fleet activation occur.


## Session update — 2026-12-31 (Build 492 persisted QA fleet resume integration)

- Build 491 passed exact-head full validation run #52900967920 and merged as `c637789975e857f654b1bc1ab566170885d44713`.
- Build 492 adds an end-to-end test spanning fleet execution, checkpoint serialization, injected storage, state restoration and repeated resume cycles.
- Build 490 exact merged commit deployment run #52900890744 is still being checked; Build 491's deployment for its exact merge commit should also be confirmed before claiming publication.


## Session update — 2026-12-31 (Build 493 QA checkpoint storage size guard)

- Build 492 passed exact-head full validation run #52901119724 and merged as `825aebcf2f8ac659ac68bbf66f2e92e4818f9265`.
- Build 493 bounds serialized QA fleet checkpoints to a configurable 4 MiB default, rejecting oversized data before storage writes and testing invalid limits and no-write behavior.
- Build 490 exact merged commit Pages deployment run #52900890744 completed successfully.
- Build 491 exact merged commit Pages deployment run #52901031467 is in progress; verify its final result before claiming publication.
- Build 492 exact merged commit Pages deployment run #52901195710 is pending.


## Session update — 2026-12-31 (Build 494 deep QA checkpoint schema validation)

- Build 493 adds a configurable 4 MiB default serialized checkpoint limit and rejects oversized saves before storage writes; exact-head validation run #52901282984 passed and PR #759 merged as `936f45d287198c71f1ee2f450533796b304fbf8a`.
- Build 494 strengthens checkpoint validation: unique ordered map IDs, exact per-map agent cardinality/order, finite/nonnegative telemetry fields, valid coverage arrays, cursor/step consistency and aggregate step/error consistency.
- Build 493 exact merged commit Pages deployment run #52901347411 is queued; verify final deployment success before describing it as published.


- Build 494 first exact-head validation run #52901453996 exposed a stale test fixture: the oversized-checkpoint case replaced the complete agent array with one agent, which correctly failed the new cardinality invariant before reaching the byte-size assertion. The fixture now preserves all expected agents while enlarging one serialized agent state; rerun full validation on the corrected head.


- Build 494 first exact-head validation run #52901453996 caught a test-fixture issue: the oversized-checkpoint test replaced the full agent array with a single record, so the new cardinality validator correctly rejected it before reaching the size guard. The fixture now preserves all agent records and ordering while enlarging one serialized state payload; the full suite must rerun on the corrected head.


## Session update — 2026-12-31 (Build 495 read-side checkpoint size guard)

- Build 494 passed exact-head full validation run #52901597573 with all 1,304 regression tests passing and merged as `4cd3c38d68b9bca1c915b47a3bd6201455db586e`.
- Build 495 closes the read-side gap in the checkpoint storage limit: oversized persisted strings are rejected before JSON parsing, custom adapters returning non-string data fail clearly, and `has()` performs a single read.
- Added regression coverage for oversize stored data and one-read `has()` semantics. Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 496 QA fleet wall-time budget)

- Build 495 passed exact-head validation run #52901747892 with all 1,306 regression tests passing and merged as `03e16709403e717fa2120b4d5d162a75765c7709`.
- Build 496 adds an optional injected-clock wall-time budget alongside the existing deterministic max-step cap. The scheduler checks the deadline between indivisible agent callbacks, reports elapsed time and soft-budget overruns, and preserves round-robin cursor progression.
- The default remains step-count-only. No production fleet is automatically activated and no player physics engine is shared. Full exact-head validation is required.


- The default QA fleet clock now prefers monotonic `performance.now()` where available, with `Date.now()` as a compatibility fallback; callers can inject their own clock for deterministic tests and host-specific scheduling.

 
## Session update — 2026-12-31 (Build 497 direct checkpoint restore gate)

- Added scheduler-side deep validation for direct checkpoint injection, not just persisted checkpoint-store usage.
- Validate fleet identity and cardinality, ordered agent records, cursor/step consistency, aggregate totals, counter bounds and unique coverage before restoring agent state.
- Regression tests prove invalid records are rejected before any restore callback executes and valid checkpoint resume remains equivalent.
- The QA fleet remains isolated and opt-in; no live player engine coupling or automatic 2,200-agent runtime is enabled.


## Session update — 2026-12-31 (Build 498 per-agent QA telemetry snapshots)

- Build 497 / PR #765 merged as 2dd222eea2bcf4a0cb50ea15abcb7da30ee3ad48; exact-commit Pages deployment run #52902346801 completed successfully, including original vehicle model installation and deployment.
- Build 498 adds an on-demand immutable per-agent telemetry snapshot. It preserves stable map/agent ordering, exposes diagnostic counters and a sanitized copy of the last sample. Agent state and arbitrary callback fields are not exposed.
- Regression tests cover stable ordering, nested immutability, state/payload isolation and callback-error summaries. Validate the exact branch head before merge.
- Next: build isolated route/scenario adapters that consume these snapshots and exercise real terrain/road/handling APIs without sharing or mutating the live player engine. The 2,200 slots remain capacity infrastructure, not active simulation.


## Session update — 2026-12-31 (Build 499 checkpoint-store telemetry integrity)

- Build 498 / PR #766 passed exact-head full validation run #52902594106 and merged as `167a6e6e2b0c5ec62381a6f32dc71baeae2b46df`.
- Build 498's exact-commit Pages deployment is run #52902660202; its deployment workflow was queued at the time of this update and must be checked to completion.
- Build 499 carries the missing Build 496 checkpoint-store validation onto the current mainline: per-agent error, non-finite and off-road counters are bounded by completed steps, and coverage IDs must be unique on save and load.
- This closes the persisted-store gap while preserving the direct restore gate. Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 500 QA checkpoint recovery)

- Added a last-known-good backup record to the explicit QA fleet checkpoint storage adapter.
- `loadResult()` exposes primary-versus-backup recovery status while `load()` remains backward-compatible.
- Corrupt primary data falls back only to a separately validated, size-bounded backup; invalid primary data cannot overwrite a known-good backup.
- Clear removes both records. Added recovery, interrupted-primary, backup-preservation and clear-path regressions.
- The store still uses an injected storage adapter and does not silently enable browser persistence. Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 502 terrain buffer-content audit)

- Build 500 QA checkpoint backup/recovery support merged to main as `02f0aa6cbcfe85b4834d26c1f58fcf9fb1c45b51` (PR #769).
- Build 500 terrain buffer audit initially passed 1,315/1,316 tests. The only failure was a fixture using an unsigned integer index array that cannot represent negative/fractional values.
- Build 502 rebases the terrain audit onto the new mainline and corrects the fixture by using a Float32Array for the malformed-index case. The complete regression suite must pass on the exact new head before merge.
- The audit remains read-only; the production QA fleet is not activated.


## Session update — 2026-12-31 (Build 503 terrain GPU buffer type validation)

- Added explicit runtime checks for supported terrain geometry typed-array classes.
- Position arrays must be Float32Array; index arrays must be Uint8Array, Uint16Array or Uint32Array. Unsupported classes are counted independently and invalidate the geometry-integrity flag.
- Regression coverage exercises unsupported Float64 position and Float32 index arrays while retaining existing malformed-value and out-of-range tests.
- This is a structural compatibility check, not a browser GPU upload or visual correctness claim. Full exact-head validation is required.


## Session update — 2026-12-31 (Build 504 QA checkpoint write-failure safety)

- Added fault-injection regressions for failure while creating the recovery backup and failure while replacing the primary checkpoint.
- A backup write failure must stop the save before primary replacement. A primary write failure must leave the previous primary intact, with the backup also preserved.
- Documented the write-order guarantee and the limitation that durability still depends on the injected storage provider.
- Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 505 PC GPU timer sample ordering)

- Audited the PC asynchronous GPU frame timer used by adaptive render resolution.
- Found that polling multiple completed queries in reverse order assigned each result in turn, allowing the oldest sample to overwrite the newest measurement.
- Updated polling to select the newest valid completed sample while draining and releasing all completed queries.
- Added a regression with distinct GPU durations for two simultaneously available queries and verified later polls do not roll the sample backwards.
- Full exact-head validation is required before merge.


- Follow-up hardening: `poll()` now emits only fresh completed GPU samples and returns null while queries remain pending. The historical `lastFrameMs` remains readable, but is not replayed into the adaptive-resolution controller on every animation frame.


## Session update — 2026-12-31 (Build 506 PC adaptive-resolution state integrity)

- Added a single state-normalization path for the PC adaptive-resolution controller.
- Before consuming a GPU sample or resetting a profile, the controller now repairs non-finite pixel ratio/target/EMA values, inverted scale bounds, invalid scale, and damaged sample/hysteresis/cooldown counters.
- Added regressions for corrupted state recovery and profile reset with inverted bounds. Existing sustained-pressure and headroom hysteresis tests remain unchanged.
- Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 507 PC cascaded-shadow integrity)

- Hardened PC cascaded-shadow light intensity against NaN, positive/negative Infinity and negative values.
- Constructor setup uses a finite fallback for invalid initial intensity; subsequent live updates fail closed to zero, while valid non-negative intensities are preserved.
- Added regression tests for invalid and valid sun intensity plus per-cascade shadow-map disposal across profile changes and teardown.
- Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 508 QA checkpoint safe-integer schema)

- Consolidated the checkpoint safe-integer validation lane onto current main after Build 507.
- The schema now validates safe-integer per-agent steps/errors/non-finite/off-road/collision counts, scheduler totals, cursor and agent layout.
- Added explicit aggregate-overflow detection: individually safe agent step counts must not sum beyond Number.MAX_SAFE_INTEGER.
- Expanded invalid-case coverage for totalErrors, per-agent errors/non-finite/off-road counters and aggregate overflow.
- This supersedes the earlier narrower Build 506 checkpoint-counter branch; require full exact-head validation before merge.


## Session update — 2026-12-31 (Build 509 direct QA fleet restore precision gate)

- Hardened the direct in-memory `checkpointData` validation path, not just the optional persistence adapter.
- All saved scheduler and agent counters now require non-negative safe integers; collision counts reject fractions and unsafe magnitudes.
- Aggregate step/error sums must remain safe integers. Invalid data is rejected before restore callbacks run.
- Added direct-object regressions for unsafe scheduler/per-agent counters, fractional/unsafe collisions and aggregate precision overflow, explicitly asserting zero restore callbacks.
- This closes the direct-restore bypass left by store-only hardening. Full exact-head validation is required before merge.


## Session update — 2026-12-31 (Build 510 PC cascaded-shadow lifecycle)

- Rebased the cascaded-shadow lifecycle hardening onto the current mainline after the original parallel PR conflicted with newer integration.
- Teardown is idempotent and best-effort across all cascade maps, CSM resources, material callback restoration and original sun visibility/cast-shadow state.
- Calls after disposal are guarded. The first cleanup exception is preserved and rethrown after remaining cleanup attempts.
- Full exact-head regression validation is required before merge. Unit tests do not replace browser/GPU inspection.


## Session update — 2026-12-31 (Build 511 PC vehicle-reflection teardown)

- Hardened dynamic vehicle reflection-probe disposal to continue after camera removal or individual material restoration failures.
- Every material binding restoration is attempted; the binding map is cleared; cube render-target disposal is attempted; state is reset; then the first cleanup error is rethrown.
- Added fault-injection regressions for camera removal and material restoration failures.
- Full exact-head validation is required before merge. Node lifecycle tests are not browser GPU-driver leak proof or target-PC profiling.


## Session update — 2026-12-31 (Build 512 PC reflection capture restoration)

- Hardened the dynamic vehicle reflection capture transaction: vehicle visibility and renderer shadow auto-update restoration now run independently.
- Capture errors remain the primary error; if capture succeeds but restoration fails, the first restoration error is surfaced after all restoration attempts.
- Added two fault-injection regressions, including simultaneous GPU capture and visibility-restoration failures.
- Full exact-head regression validation is required before merge. Browser/GPU inspection and target-PC profiling remain separate.


## Session update — 2026-12-31 (Build 513 PC performance runtime telemetry)

- Added a bounded immutable PC graphics telemetry snapshot and exposed it through `window.__macroDriftRuntime.snapshot().pcPerformance`.
- Captures GPU timer support and latest completed GPU frame time, selected graphics profile, effective renderer pixel ratio, adaptive scale, target/averaged GPU frame time and budget counters.
- Unavailable GPU samples remain null; renderer access is guarded; malformed state is clamped.
- Added deterministic unit tests. Full exact-head CI is required before merge; runtime GPU values still require browser/target-PC observation.


## Session update — 2026-12-31 (Build 514 terrain scene-buffer accounting parity)

- Added exact reconciliation between scene-resident terrain position/index typed-array bytes and planner active geometry-buffer estimates.
- Snapshot exposes signed accounting drift and a strict parity flag; geometry health fails closed when actual bytes diverge.
- Added positive and negative drift regressions. This is typed-array accounting, not total GPU/VRAM residency or target-PC performance evidence.
- Full exact-head regression validation is required before merge.


## Session update — 2026-12-31 (Build 515 terrain LOD scheduler observability)

- Added immutable last-update scheduling diagnostics to terrain planner stats: requested candidates, successful chunk rebuilds, estimated geometry bytes, byte-budget skips, deferred candidates and configured build limits.
- Infinite budgets serialize as `null` with an explicit unlimited flag for JSON-safe snapshots.
- Added tests for byte-budget deferrals and zero-work convergence snapshots.
- These are CPU-side typed-array allocation estimates; no GPU residency or PC frame-time claim is implied.
- Full exact-head regression validation is required before merge.


## Session update — 2026-12-31 (Build 516 terrain LOD budget-stall diagnostics)

- Added explicit byte-budget stall detection when pending terrain rebuilds exist but zero candidates fit.
- Exposes the smallest deferred geometry allocation estimate so operators can tune the configured byte allowance with evidence.
- Added regressions for stalled and recovered states; no automatic budget escalation is performed.
- Full exact-head regression validation required before merge.


## Session update — 2026-12-31 (Build 517 terrain neighbour LOD relaxation)

- Added grid-neighbour relaxation after distance/hysteresis sampling, ensuring desired adjacent chunks differ by at most one LOD level.
- Existing build and byte budgets still control scene convergence; nearest chunks remain first in the candidate ordering.
- Added tests for desired continuity, eventual active continuity and preserving highest detail at the player chunk.
- Full exact-head validation required before merge; runtime performance needs target-PC profiling.


## Build 518 — Terrain wall-time scheduling

- Terrain LOD rebuild scheduling now combines three independent guards: maximum builds per physics tick, maximum new geometry-buffer bytes, and an optional soft wall-time allowance.
- The live open-world configuration sets a 3 ms soft allowance. Each chunk build remains synchronous and indivisible, so one build can exceed the budget; no hard real-time or target-PC performance guarantee is implied.
- Deferred work remains in the desired queue and is reconsidered on subsequent updates. The scheduler reports elapsed time and work deferred by the wall-time gate.
- Regression coverage uses an injected deterministic clock for budget deferral, no-start and invalid-input cases.


- Follow-up hardening: wall-time accounting now starts before desired-candidate collection, so grid scans and neighbour relaxation are included in the soft allowance. Injected clock readings must be finite; backward readings are clamped to the last observed value to preserve monotonic elapsed-time accounting.
- Added regressions for non-finite clocks and backward-clock clamping. A single synchronous chunk remains indivisible and can overrun the allowance.


- Exact-boundary correction: the wall-time exceeded flag now reflects whether candidates were actually deferred by the time cap, not only whether elapsed time was strictly greater than the allowance. A regression covers the exact-equality boundary.


## Build 519 — Linear-time terrain LOD neighbour relaxation

- Desired terrain LOD continuity uses a bounded typed-array ring queue instead of repeated full-grid scans.
- A chunk is re-enqueued only when a neighbour reduction changes its desired LOD. Membership flags cap queue storage at the chunk count.
- Added a full 20×20 grid regression for long-distance propagation and complete adjacency health.
- Runtime performance benefit remains to be measured on target PC hardware.


## Build 520 — Vegetation visibility wall-time budget

- Vegetation visibility updates now have independent item-count and soft wall-time caps. The live loop allows up to 128 batch checks and 0.75 ms per physics tick.
- At least one batch is processed per non-empty slice to guarantee forward progress; deferred batches retain round-robin order.
- Runtime snapshot includes the current vegetation batch count, cursor and latest slice diagnostics.
- Deterministic tests cover wall-time deferral, cursor fairness, backward clock handling and invalid budgets. One visibility update remains indivisible and can overrun the soft allowance.


## Build 520 — Reusable terrain LOD relaxation workspace

- Terrain neighbour relaxation now reuses a bounded ring queue and membership flags allocated once per planner instead of allocating typed arrays on every physics tick.
- The initial update seeds the complete grid once; later updates seed only chunks whose hysteresis-adjusted desired LOD changed, then propagate to affected neighbours.
- Runtime scheduler stats expose relaxation visits, enqueues, peak pending work and fixed queue capacity. Regression coverage verifies initial continuity, no-op stationary updates, movement propagation and capacity bounds.
- CPU allocation/work reduction is algorithmic; browser frame-time and garbage-collection improvements require target-PC profiling.


## Build 521 — Atomic vegetation representation transitions

- Detailed vegetation and far-density proxy visibility changes are treated as one logical transition.
- A failed scene-object setter triggers best-effort rollback; logical batch state remains unchanged so a later visibility sweep can retry.
- Fault-injection tests cover proxy-write failure, restoration of the detailed mesh, successful retry and preservation of the original error when rollback itself fails.
- The source is merged only after exact-head validation; visual behaviour and target-PC performance still require runtime inspection/benchmarking.


## Build 522 — Safe spatial instance partitioning

- Spatial instance cell indices must remain safe integers after world-coordinate division; otherwise partitioning fails clearly instead of silently creating imprecise keys.
- Regression coverage includes both coordinate signs and the outer safe-integer boundary.
- Refresh the project map and runtime module key; validate exact head before merging.


### Build 522 integration extension

- The safe cell-index invariant applies to both vegetation instance partitioning and architecture HLOD cells.
- Keep coordinate division, key construction and boundary tests consistent across both spatial systems; do not allow a single subsystem to silently accept imprecise cell coordinates.


### Build 523 — scene resource ownership

- During scene rebuild, collect unique geometry and material references before disposal so shared resources are released exactly once.
- Preserve shared singleton geometry such as the unit-box primitive.
- Do not dispose textures opportunistically from scene traversal: texture ownership may cross GLTF and material caches. Add texture teardown only with explicit ownership/ref-count semantics and regression coverage.
- Keep renderer/canvas lifetime separate from per-map scene resource lifetime.


### Build 524 — live vehicle resource ownership

- Treat a detached vehicle subtree as one disposal scope. Never dispose each child independently when geometry/material instances may be shared across wheels, body panels, glass, or interior meshes.
- Route live vehicle replacement through the same deduplicating disposal entry point used for world rebuilds.
- Preserve shared primitive geometry and leave GLTF texture lifetime to explicit asset-cache ownership rules.


## Build 526 — destination differentiation and terrain fidelity

The world system must not treat eleven destinations as palette variants of one repeated procedural layout. `openWorldDestinationProfiles.js` now defines unique road topology and landform identity for every map. The regional road builder dispatches ten destinations into their own road grammars while retaining Alpine Valley's existing valley-loop topology. Terrain sampling and near-field LOD density have been increased, and distant mountain geometry is parameterized by each destination's relief profile.

Validation requirements: run the complete regression suite and exact-head GitHub Actions checks; inspect the generated road topology for all eleven destinations; verify road connectivity, spawn alignment and road-to-terrain clearance; verify that destination-specific materials, ecology and settlement assets visually reinforce each profile; verify no unacceptable frame-time or memory regression on target PC hardware. Do not publish preview links until the exact merged commit's GitHub Pages deployment succeeds. Source-level profile differentiation alone does not establish final visual quality.


## Build 526 — merged and published

- Exact-head validation succeeded for `7f3be53aef810a268ec5cecdef4246b4f8ed3783`.
- Squash-merged to `main` as `c7846ed522bdf8dd1215a8b0ba18bdbace26b0ed`.
- GitHub Pages deployment run `52910437384` completed successfully. This confirms publication, not visual inspection or target-PC benchmarking.

## Build 527 — destination ground materials (in progress)

- Branch: `build/527-destination-ground-surface-materials`.
- Select destination-authored ground albedo/normal/roughness profiles and apply them to the existing shared blended-ground material to avoid additional terrain draw calls.
- Regression coverage added for all eleven destination profiles and safe fallback.
- Exact-head validation passed for `d2da1a6a280baed74f98519a864d354bf3f9cc78`; merged as `b14a3559d8098a183d82643e6d627755383f8c8c`; Pages deployment `52910959958` succeeded.


## Build 527 — merged; deployment pending

- Exact-head validation passed for `d2da1a6a280baed74f98519a864d354bf3f9cc78`.
- Squash-merged as `b14a3559d8098a183d82643e6d627755383f8c8c`; GitHub Pages deployment is in progress. Do not report publication until the exact commit deployment succeeds.

## Build 528 — road ribbon geometry integrity (in progress)

- Branch: `build/528-road-ribbon-geometry-integrity`.
- Added all-eleven-destination generated ribbon geometry coverage, including settlement connectors. Checks finite buffers, UVs, valid indices and non-degenerate triangles.
- Exact-head CI will identify whether the current mesh generator produces invalid joins or triangle strips. This is an investigation gate, not a claim that the all-map road visual defect is solved.


## Build 528 — generated road ribbon geometry gate

- Exact-head full regression validation passed on `b8da7571951e5ca1f20c6c3f55794dbbdd7c5e60` (run `52911220605`).
- Merged PR #819 as `d7efb014a0fdaea298014387113cdc719ec37fcb`.
- Pages deployment run `52911318308` is queued at handoff; publication must be confirmed against this exact merge commit.
- Geometry checks passed, but the follow-up source audit identified a separate vertical placement defect: road meshes were below the regional terrain LOD surface.

## Build 529 — road/terrain vertical clearance (in progress)

- Branch: `build/529-road-surface-terrain-clearance`.
- The terrain LOD renders at `heightAt(x,z)` (zero in road corridors), while the road stack used negative Y offsets. That puts asphalt and its shoulders under the terrain mesh.
- Added a stepped positive elevation profile for open-world earthwork, emergency shoulder, shoulder and asphalt; legacy circuit offsets remain unchanged.
- Regression tests cover the elevation stack and main-scene wiring. Exact-head CI, road intersection review and deployed visual confirmation are still pending.


## Build 529 — road/terrain vertical clearance merged

- Exact-head validation passed on `1cc5bba4e1cddaeba45686299fb3e72a5e9569b9` (run `52911467328`): syntax check and full regression suite succeeded.
- PR #820 merged as `1f61ef8af1776d41c9d283960224ef94629694ce`.
- Exact-commit Pages run `52911550466` is queued/in progress at this handoff; do not call it published until success.
- Source audit confirmed road ribbon layers were below the terrain LOD surface in the road-clearance corridor; Build529 raises the open-world road stack and preserves legacy circuit offsets.

## Build 530 — destination-specific architecture (in progress)

- Branch: `build/530-distinct-destination-architecture`.
- Eleven unique architectural styles now feed the existing instanced architecture renderer: Alpine lodge, coastal modern, canyon adobe, old-growth cabin, lakeside chalet, sunset Mediterranean, redwood timber, heritage brick, industrial port, plains farmstead and frontier stone lodge.
- Destination profile is passed into the architecture planner; tests cover unique styles, palettes, deterministic plan identity and fallback.
- Exact-head validation passed on `32905fb90c9945ab6da5d437ee67c44e73e6cd65` (run `52912149473`); merged as `0aea3bb091e2476d202d19c88fa29102ab2e6282`. Exact-commit Pages deployment run `52912212669` succeeded.


## Build 531 — destination tree silhouettes (in progress)

- Branch: `build/531-destination-tree-silhouettes`.
- Added destination-specific canopy shape families, radii/heights and trunk proportions for all eleven maps, while retaining the existing regional leaf palettes and instanced rendering.
- Main scene now constructs canopy geometries and instance heights from the selected biome profile.
- Exact-head validation passed on `ca48683adf17f4a2fdd30041be5bcc9b30c16dfe` (run `52912494172`); merged as `cb012e25cbefe0b5a8b3532745442bb26649481a`. Exact-commit Pages deployment run `52912634187` succeeded. Browser visual inspection and target-PC foliage performance measurement remain pending.


## Build 532 — road surface clearance audit (in progress)

- Branch: `build/532-road-surface-clearance-audit`.
- Samples every road centreline and both edges against the same authoritative apron height sampler used to construct regional terrain LOD.
- Reports per-layer minimum vertical clearance for earthwork, emergency shoulder, shoulder and asphalt; exposes violations in runtime snapshot and persistent per-map audit history.
- Exact-head validation is pending. This is a verification/diagnostics layer, not a claim of browser visual confirmation.


## Build 532 — road-to-terrain clearance audit integrated

- Main advanced to `17466bad8ca8b9365205e94af438df9f7f47763c` with PR #828, adding live road-surface clearance auditing. The high-detail terrain branch is based on this newer main and preserves that audit.

## Build 529 — budget-compatible high-detail terrain (in progress)

- Branch: `build/529-high-detail-terrain-latest-main`.
- Rebased from the latest main after road clearance audit integration so no current road or world-content work is lost.
- Increase near-field LOD to 128/64/32/16; raise the rebuild byte budget to 1664 KiB while retaining the 3 ms wall-time and two-build caps.
- Include generated normal buffers in geometry-byte accounting and live telemetry. The prior 96 KiB budget was smaller than one 64-segment chunk's position/index buffers.
- Add direct regression for 128-segment promotion and all-destination convergence under the production budget. Exact-head CI and target-PC profiling are required before merge.

- Build 533 rebases the Build 532 terrain shader integration onto the latest main because concurrent integration advanced main after PR #833's green exact-head CI. Build 532's exact validation passed on `47d79279bbd811bd85eb706580a8c03784d478cd`; this new branch requires its own exact-head validation.


## Build 533 — destination ground variation integrated

- Main advanced to `da3e4fae772bcb22478327c27e1e204a1864ee40` through PR #835, connecting destination-authored macro variation to the shared PBR ground shader. This teardown branch is based on that latest main.

## Build 534 — skinned-mesh skeleton resource teardown merged and published

- Branch: `build/534-skeleton-teardown-current-main`.
- Rebased from the latest main after terrain material variation integration so current world visuals remain intact.
- Extend deduplicated scene teardown to release shared skeleton resources and bone textures once; add failure and invalid-reference coverage.
- Exact-head regression validation required before merge; GPU-driver memory release and target-PC runtime impact still require browser/hardware verification.

- Exact-head validation passed for `927b5e8f1dff74377ba5bb6435d568d4c9753a02`; merged as `6df1422f6f67853979d7eba03f71201b8c803069`; GitHub Pages deployment run `52913717918` succeeded.

- Exact-head validation passed for `927b5e8f1dff74377ba5bb6435d568d4c9753a02`; merged as `6df1422f6f67853979d7eba03f71201b8c803069`; GitHub Pages deployment run `52913717918` succeeded.

- Build 536 rebases the PC-tiered PBR texture work onto latest main after concurrent integration advanced the base again. Previous exact-head validation passed on `4480682403132afe9e06f977fe04e194b0912e52`, but this new head requires fresh validation.


## Build 533 — biome ground-cover visuals merged

- Exact-head syntax and full regression validation passed on `786b7bfcef76823b827eaf9c083618c073b761d0` (run `52914149166`).
- PR #849 merged as `b2aa88b46255c848ea3d763c74504fad55d6f61e`.
- Exact-commit Pages deployment run `52914232862` is queued/in progress at this handoff; do not report publication until it succeeds.
- The change differentiates regional grass colour families and blade silhouettes while retaining instancing and the existing wind shader. Browser visual inspection and target-PC profiling remain pending.


## Build 542 — destination facade release integration

- Reapplies the eleven destination-specific facade window families on the latest main release head.
- Keeps ribbon, panoramic, punched, vertical, clerestory, bay, corner, arched, industrial, farm and slit glazing systems, including shared-material frames, lintels, sills, mullions and entry portals.
- Preserves destination palette identity through architecture LOD cells and the existing instanced static-box batcher.
- Exact-head CI is required before merge; runtime visual review and target-PC performance profiling remain outstanding.


## Build 540 — near-field terrain resolution integration

- Rebased the 256-segment terrain fidelity work onto the latest mainline after facade-system integration.
- The nearest 1 km terrain chunk tier is 256 segments, with `[256,128,64,32]` levels. Per-tick geometry byte ceiling is 4.5 MiB; two-build and 3 ms wall-time caps remain in place.
- Terrain planner accepts up to 256 segments; tests cover the 257×257 highest-detail grid and shared height sampler. Exact-head regression validation is required before merge. Runtime visual inspection and target-PC CPU/VRAM benchmarking remain outstanding.


## Hotfix 534 — road surface elevation initialization

- User reported `3D START ERROR: Cannot access 'roadSurfaceLevels' before initialization`.
- Root cause confirmed in `src/main.js`: `roadSurfaceLevels` was declared with `const` after the earthwork and emergency shoulder branches, but those branches already read `.earthwork` and `.emergencyShoulder`. This is a temporal-dead-zone ReferenceError and aborts scene startup.
- Hotfix branch `hotfix/534-road-surface-levels-tdz` moves the single per-road profile initialization directly below `const path=roadPaths[i]`, before every use. Regression test verifies ordering for earthwork, emergency shoulder, shoulder and asphalt.
- Must pass exact-head syntax and full regression validation before merge; then verify Pages deployment for exact merged SHA. Do not offer a preview until deployment succeeds.


## Build 535 — destination road PBR merged

- Exact-head validation passed for `4bbc58c597dec355e53b008a34f753d1edadeabf` (run `52915078417`); PR #862 merged as `78eebe43c6c148379507f5b5be1d2dc709503ba4`.
- Exact-commit Pages deployment run `52915197253` succeeded; Build535 is published.
- Each destination now uses its own asphalt roughness, normal-map strength and texture repeat while retaining the existing road tint and shared material path.

## Build 536 — destination water materials (in progress)

- Branch: `build/536-destination-water-materials`.
- Water colour, roughness, opacity, pool ripple response, bank/shore/rock colours, foam and waterfall response now come from destination profiles.
- Existing stream/pool/cascade geometry and shared shader paths are retained. Exact-head regression, browser visual inspection and target-PC performance checks are pending.


## Build 536 — destination water materials merged

- Exact-head syntax and full regression validation passed for `24a02baadcd935a70b35735060cf347dca796708` (run `52915421281`).
- PR #868 merged as `a380dca36d57ebc6a77ece19028eb718f0cadb43`.
- Exact-commit Pages deployment run `52915496286` is pending at this handoff; do not report publication until it succeeds.
- The eleven destination profiles now control pool/waterfall colour, roughness, opacity, ripple response and bank/shore/foam colours. Visual browser inspection and target-PC profiling remain outstanding.


## Session update — Build 548

- Build 535 asphalt profiles are on main via PR #862 (`78eebe43c6c148379507f5b5be1d2dc709503ba4`), exact validation passed and Pages run `52915197253` succeeded.
- A follow-up review found the first profile integration dropped the prior `bumpScale:.028`. Restored both bump and normal scales directly on main in commit `8821696059e8a544682d7275235feedfb2ed08ab`; deployment run `52915420935` was in progress at the last check.
- Build 548 adds the full-regression guard for that compatibility requirement. Exact-head CI pending.
- Destination water material profiles were integrated concurrently in PR #868; preserve that latest mainline work. The 256-segment terrain tier is already integrated via PR #859.


## Session update — Build 549 terrain albedo identity

- Build 548 asphalt bump-scale regression guard merged via PR #870 as `96d7afd357295c53586875591cee4ccded27e6e2`; exact-head full regression run `52915612296` passed. Pages deployment run `52915698607` was queued at the last check.
- Build 549 branch `build/549-destination-terrain-albedo-tints` adds eleven subtle destination-specific ground albedo tints to the existing shared terrain PBR shader, with bounded blend strengths and no new texture/material/mesh/draw-call allocation. It retains world-space procedural breakup and wetness tinting.
- Build 549 exact-head CI pending; runtime visual inspection and target-PC profiling remain required.


## Build 537 — water Fresnel response merged

- Exact-head syntax and full regression validation passed for `0e41f54f5fae940f7b9ea6d895d849b030345f4a` (run `52915995964`).
- PR #873 merged as `a9a85a23aa86669162b61ae206b673e2103dba69`.
- The exact-merge Pages attempt `52916113855` failed; the subsequent deployment for main commit `07bb8d33db1b586c8894f053ea8f0c62ae90367e` succeeded and includes Build537.
- Added destination-tinted Fresnel response to existing pool and waterfall shaders. Browser/WebGL compilation and target-PC visual/performance checks remain pending.


## Build 538 — regional atmosphere distances (in progress)

- Branch: `build/538-destination-atmosphere-profiles`.
- The open-world scene now selects destination-specific fog near/far distances while preserving map-authored fog colour and existing weather/day-night/PC height-fog modulation.
- Exact-head regression, browser visual inspection and target-PC performance checks are pending.


## Build 538 — regional atmosphere distances merged

- Exact-head syntax and full regression validation passed for `b16a3263555b8d7be74dc7b07447afac5c75c360` (run `52916328526`).
- PR #876 merged as `b23c54d87cfd5c133385afca33ae3bb985e217af`.
- Exact-commit Pages deployment run `52916446841` is queued; do not report publication until a successful deployment is confirmed.
- Destination-specific fog distances now shape aerial perspective while retaining map fog colours and weather/day-night/PC fog modulation. Browser visual inspection and target-PC profiling remain pending.


## Build 546 — sub-grid terrain microrelief rebased

- Reapply the analytic terrain residual to the latest mainline after atmospheric-depth integration.
- The first full regression run exposed a maximum-height assertion that did not include the newly bounded 1.15 m microrelief allowance; the assertion now includes the existing 13 m detail allowance plus 1.15 m residual.
- Exact-head full regression validation is required. Runtime visual appearance and target-PC performance remain unverified.


## Build 550 — destination-specific architectural massing (rebased v3)

- Rebased destination-authored massing profiles onto the latest main after Build 546 sub-grid terrain, Builds 537/538 water and atmosphere work, and Build 549 terrain albedo.
- Eleven distinct building identities scale footprints/heights before clearance placement and add style-specific upper volumes, wings, columns, roof monitors and supports through the existing static-box batching path.
- Corrected the architecture regression test's inserted line break and aligned its cache-key assertion with the Build 546 architecture module.
- Exact-head full regression validation is required. Browser visual review and target-PC CPU/GPU/instance-count profiling remain outstanding.


## Build 551 — road-surface startup cache delivery safeguard (rebased)

- Reconfirmed Build 534 is present in main: the per-road elevation profile is initialized immediately after selecting the road path and before all four mesh-layer consumers.
- The Build 534 hotfix changed src/main.js but left the main.js URL unchanged in index.html and classic-race.html. A browser/CDN may therefore continue reusing a cached pre-fix entry module.
- Add a fresh entrypoint cache token to both launch pages and a regression test for both URLs. Exact-head full regression validation and exact merged-commit Pages deployment are required before declaring publication.
- If the same ReferenceError persists after a fresh entrypoint load, request the complete console stack trace; current main.js source has only one declaration and all four uses follow it.


## Build 551 — engineered bridge portal trusses

- Extends overhead bridge portals with shallow upper chords, vertical webs, mirrored diagonal braces and destination-colour markers.
- All new truss members remain above the configured 5.2 m traffic clearance and reuse the static scenery box batcher; existing bridge pier collision circles and support offsets are unchanged.
- Added deterministic geometry, input-validation, clearance and main-runtime integration tests. Exact-head full regression validation, browser visual review and target-PC profiling are required before completion.


## Build 539 — destination mountain geology merged and published

- Exact-head syntax and full regression validation passed on `2ad024c5a8d3bef24bdfcc6279476d0d2fe1f593` (run `52917139441`).
- PR #890 merged as `76f4de31c3e9e11a283dd461c456b56b753dbc41`; exact-commit Pages deployment run `52917237722` succeeded.
- Per-destination peak widths, ridge/foothill geology and mountain/rock/cliff palettes are now active.

## Build 540 — destination mountain ecology merged

- Exact-head syntax and full regression validation passed for `80c93205ed91e93aac5085eb6dbcb6fcfc2e94f5` (run `52917820961`).
- PR #900 merged as `32a4f5f5297519de870d1c11904624a32963db3f`.
- Exact-commit Pages deployment run `52917908351` is waiting/queued; do not report publication until success.
- Mountain ecology now varies conifer/broadleaf/scrub population, meadow density and foliage palettes across all eleven maps. Browser visual inspection and target-PC performance checks remain pending.


## Build 562 — core-world-first startup recovery

- Startup failure was being obscured: `bind()` and `renderModificationStudio()` ran before `buildWorld()`, while the launch handler was already installed by `bind()`. If either optional setup threw, a later Start tap replaced the useful boot error with a generic world-not-ready guard.
- Build 562 establishes scene/renderer/player/clock first, binds launch controls independently, then treats UI, garage studio and sim-bot UI setup as fail-soft optional layers.
- Runtime snapshots expose readiness, missing resources, boot stage and original boot error/stack. A launch attempt cannot hide the root boot failure behind a generic message.
- Exact-head regression suite and Pages deployment are required before declaring the repair live.


## Session update — Build 563 landforms after startup recovery

- Build 562 core-world-first startup recovery merged as PR #907, commit `5f34fbd79a3cf3666725421836b76b72debfe9e0`; exact-head full regression run `52918684826` passed. Exact Pages deployment is pending.
- Build 562 landform work is rebased onto the post-recovery mainline. It preserves startup ordering and boot-error stack reporting while adding eleven distinct terrain macro shapes and the final roadside grade clamp after microrelief.
- The initial landform test failure measured 0.272 m/m against the configured 0.18 roadside limit; the final sampler clamps against interpolated road distance. Microrelief frequency and road fade were softened; detail-extent regression accounts for the 1.15 m bounded residual.
- Build 563 exact-head validation pending. Browser map-to-map visual inspection and target-PC CPU/VRAM profiling remain required.


## Build 565 — roadside geology placement scaling

- Geology outcrop placement previously scanned every accepted rock for every candidate. Replace the quadratic spacing pass with a deterministic 3×3 spatial-hash neighbourhood query at the minimum-spacing cell size.
- Preserve sorted candidate order and the exact greedy spacing rule, while exposing candidate/check counts for build-time profiling.
- Ensure a zero rock budget emits no candidates. Run focused and full exact-head regression before merge.


## Build 565 — mountain profile startup scope repair

- Rebased the startup hotfix onto the latest mainline after roadside geology placement optimization.
- Root cause: `const mountainProfile` was declared inside a nested map-specific block and later consumed by mountain belt, rock strata and cliff generation outside that block, aborting world construction. Move it to `buildWorld()` scope and assign before all downstream property reads.
- Add a lexical-scope regression and fresh cache token to both entrypoints. Exact-head full regression and exact-commit Pages deployment required; do not claim the live game launches until the user confirms.


## Build 566 — road-surface elevation scope hardening

- Rebased the road startup hotfix onto latest main after Build 565 mountain-profile scope repair and spatially hashed roadside geology.
- Move the road elevation profile before road-path iteration and rename every use to `roadSurfaceElevation`. This removes the old identifier completely and makes the profile available before any earthwork, emergency shoulder, shoulder or asphalt ribbon is constructed.
- Add declaration-before-loop and four-consumer regression coverage; append a fresh cache token to both launch entrypoints. Exact-head full regression and exact-commit Pages deployment are required before asking the user to retest.


## Build 566 — grade continuity and geology QA hardening (latest main)

- Rebased the Build 564 neighbour-grade relaxation onto the latest main after Build 565 roadside-geology and mountain-profile startup repairs. Preserves Build 563 destination profiles, widened fades, startup recovery and the existing spatial geology index.
- Adds a bounded ring queue to relax the shared terrain vertex field and rewrites final mesh Y positions before terrain mesh construction. Exact per-axis grid-edge and sampled local-grade tests are included.
- Adjusts the dense roadside geology test input so it reliably generates candidate rejection and exercises the spatial hash; retains bounded neighbour-comparison and minimum-spacing checks.
- Exact-head full regression CI is required. No target-PC performance claim is made until build-time, memory and frame-time profiling is performed.


### Build 566 startup-scope follow-up

- The road-surface elevation profile was still declared inside the road-path loop in mainline. Moved it to parent `buildWorld()` scope before iteration, renamed all consumers to `roadSurfaceElevation`, and removed `roadSurfaceLevels` entirely.
- Corrected regression assertions to verify parent-scope ordering and absence of the old identifier; refreshed both launch entrypoint cache URLs.
- Exact-head full regression and exact merged-commit Pages deployment required. Do not claim live startup until user confirmation.


## Build 568 — road-band grade relaxation (mountain-preserving)

- Replace the global grade-relaxation variant with a bounded road influence band so distant mountains keep their authored steepness.
- Relax the grid with a 48% safety grade near roads, transitioning to a permissive 3 m/m outside the 220–320 m band; exact road-envelope sampling and vertex clamps use the same safety budget.
- Expand spatial-index coverage to the full influence band and add strict local-grade, mesh-envelope and grid-edge regressions. Exact-head CI and Pages deployment required before release.


## Build 568 — domain-warped fBm refinement on current road-band main

- Rebased the fBm landform refinement onto the merged mountain-preserving road-band grade implementation. Does not reintroduce global terrain flattening or alter the strict near-road envelope.
- Adds deterministic integer-hash value noise, three-octave fBm and a 170 m low-frequency domain warp; retains each destination's macro profile and adds a subtle bounded residual.
- World-space-only sampling preserves deterministic values across matching chunk boundaries. Existing road-band grade relaxation remains the final safety constraint.
- Refreshes the nested landform, apron, main module and both entrypoint cache keys. Adds deterministic/bounded/continuity/multi-octave regression coverage.
- Exact-head full regression CI required. Target-PC world-build time, memory/VRAM and frame-time profiling remains outstanding.


## Build 569 — false-negative world readiness repair

- Rebased onto the latest mainline, including domain-warped fBm terrain work.
- Exact reported failure traced to a malformed missing-resource array: only the first conditional was spread; the remaining empty arrays counted as three missing entries, so readiness always returned false. The runtime snapshot repeated the same bug.
- Shared pure readiness helper now drives both the launch gate and telemetry. It does not bypass resource checks or the explicit world-ready flag.
- Four unit tests cover complete world, actual missing resources, no phantom array entries and world-ready confirmation. Both game entrypoint URLs are refreshed.


## Build 567 — autonomous map-wide QA fleet runtime

- Activates the previously isolated fleet scheduler after successful world boot. It provisions 200 logical agents per destination across all eleven maps (2,200 total) and creates each `MacroDriftEngine` lazily on its first scheduled step.
- The player engine is never passed into the fleet. Agents use the production physics engine and track colliders, route-following, deterministic off-road excursions, recovery and per-agent coverage/collision/handling telemetry.
- Idle scheduler uses a 4 ms desktop budget with 8 steps per idle tick, reduced to 2 agents/1.5 ms on mobile and 2 agents while the player is actively driving. Work stops on pagehide; it does not run an unbounded background loop.
- Checkpoints are persisted in browser local storage with primary/backup recovery. Telemetry is not uploaded to a backend. If browser storage is unavailable or over quota, the fleet continues in memory and reports the persistence error.
- Exact-head regression and deployment are required. Target-PC profiling and long-duration fleet soak tests remain outstanding; do not claim a performance result before measurement.


## Build 570 — adaptive QA fleet frame-pressure governor

- Extends the autonomous QA fleet with a validated `getStepBudget` callback and a `lastStepBudget` diagnostic field.
- On mobile, average frame pressure above 24 ms throttles the fleet to one agent per idle callback. Otherwise mobile remains capped at two; desktop retains two while driving and eight while idle, always within the scheduler's 4 ms/1.5 ms wall-time budget.
- This governor only changes QA workload and does not alter the player's physics timestep. Callback errors or invalid values fall back to a safe clamped budget.
- Exact-head full regression and Pages deployment required; benchmark frame pacing on target PC hardware before tuning further.


## Build 572 — open-world-only QA fleet scheduling

- Keep 200 isolated QA agents per destination and all six deterministic driving profiles, but start/resume the fleet only while `activeGameMode === 'openWorld'`; stop scheduling immediately when the player selects race mode.
- Centralize lifecycle in `syncQaFleetRuntime()`, call it at boot after the render loop is established and on every game-mode change, and retain lazy engine allocation, Build 570 adaptive frame-pressure budgets, local checkpoint persistence and pagehide cleanup.
- Refresh both HTML entrypoint module URLs and add regressions for initial mode, mode switching, race-mode stop, six-profile integration and the 200-agent-per-destination invariant.
- Audit scope clarification: current agents exercise authored route geometry and periodic nearby off-road probes, not the complete 10 km × 10 km generated world or every terrain/settlement/scenery collider. Full-world exploration and collision coverage remain an explicit follow-up milestone; do not describe route-corridor telemetry as exhaustive map coverage.


## Build 573 — full-world biome survey coverage

- Extend each isolated map QA agent with a deterministic survey index. Across the 200 agents on a destination, survey indices advance in 200-cell strides through a 41 × 41 serpentine grid spanning -5,000 m to +5,000 m on both axes.
- Nine complete agent sweeps cover all 1,681 survey cells per destination. Coverage uses the existing checkpointed per-agent coverage arrays with a distinct `terrain:` namespace, and map telemetry reports terrain survey cells separately from route-corridor cells.
- Samples include a deterministic destination landform height estimate, finite-difference slope estimate and authored 500 m terrain surface tile. This is an analytical biome-envelope survey, not exact rendered terrain height or a physical collision traversal; never overstate it as full-world vehicle/collider QA.
- Survey work is performed inside the existing time-sliced QA step, keeps the player engine isolated, and retains the Build 570 adaptive idle budget. Unit and runtime regressions verify deterministic grid order and full 1,681-cell convergence.
- Refresh the fleet scheduler, runtime module, main module and both HTML entrypoint cache keys. Exact-head CI and Pages deployment required; benchmark on target PC hardware before tuning.


## Build 574 — crossing-aware road graph audit

- Fix endpoint-only road connectivity: detect at-grade X crossings and endpoint-to-interior T joins, merge intersecting road components and expose intersection diagnostics.
- Add focused X/T crossing, isolated-island, tolerance and invalid-segment regressions.
- Require zero malformed road segments and a single connected component for each of the eleven generated open-world destinations.
- Limitation: road records lack vertical layer metadata, so all geometric crossings are treated as at-grade; future bridges/tunnels need explicit elevation/layer semantics. Browser junction inspection and target-PC profiling remain separate validation tasks.


## Build 575 — all-map road/terrain integration QA

- Reuse the existing 11-destination 10 km terrain build regression and run the authoritative road-grade, road-surface-clearance and road-corridor audits against each generated map.
- Gate on zero longitudinal grade/crossfall violations, zero earthwork/shoulder/asphalt clearance violations, and roadside lateral grade ≤ 0.35 for every road corridor.
- Preserve the exact 512-segment shared terrain build used by the current broad regression and do not weaken its 10 km coverage assertions.
- Browser visual inspection, physical vehicle driving and target-PC performance profiling remain separate proof requirements.


## Build 576 — full-scale road delineator collision integration

- Audit finding: `buildRoadDelineators()` emitted visible posts outside the road shoulder but main runtime explicitly classified them as scenery-only. Their bases/posts were absent from the open-world static collision grid.
- Build one deterministic `createRoadDelineatorPlan(trackData.roads)` per destination and pass that exact immutable array to both mesh construction and the existing bounded road-reflector collision adapter.
- In open-world mode only, convert up to 160 posts into 0.24 m collision circles. Reset on every map rebuild and add circles to the static spatial broadphase; classic race collision behaviour is unchanged.
- Harden the planner: integer nonnegative budgets, positive finite minimum spacing and correct empty output for `maxPosts: 0`.
- Add regressions for exact coordinate parity, one-plan rendering, three mesh components per post, zero-budget/invalid-input handling, open-world-only wiring, map reset and broadphase insertion. Refresh both entrypoint cache tokens.
- Preserve Build 573's 2,200-agent route fleet and 41 × 41 analytical biome survey, Build 574's crossing-aware topology audit and Build 575's all-map road-terrain continuity audits. These analytical samples do not claim exact rendered terrain or full physical collider coverage.
- Exact-head full regression and exact-commit Pages deployment required. Browser collision feel and target-PC profiling remain unverified until inspected on a real browser/PC.


## Build 577 — mountain stream water-edge collision continuity

- Audit finding: rendered mountain-stream banks and stream rocks had collision coverage, but the water-edge bank ribbons themselves were absent from the static player collision broadphase. A car could therefore cross the visible inner stream boundary without a matching horizontal collision boundary.
- Add immutable per-path `bankRanges` to the exact `createMountainStreamDetailPlan()` result. Ranges are expressed in vertex indices, matching the `bankPositions` buffer, so disconnected streams cannot be joined by false segments.
- Build bounded capsules along both inner water-edge rails, plus start/end bank caps per path. Defaults use a 0.32 m radius and a 512-segment cap; invalid ranges and non-finite vertices are skipped safely.
- Wire the colliders from the same stream detail plan used to render bank geometry, reset on every map rebuild, and insert segments into the existing static spatial grid. No new rigid bodies or per-frame work are introduced.
- Add tests for per-path range integrity, exact inner-edge coordinate matching, disconnected path isolation, endpoint caps, malformed input, caps, open-world lifecycle and cache refresh.
- Exact-head full regression and exact-commit Pages deployment required. Visual/physical stream-crossing feel and target-PC profiling remain unverified until browser/PC inspection.


## Build 578 — surface-aware autonomous driving swarm

- Fixed QA fidelity gap: simulated agents previously always stepped on synthetic `rubber` regardless of destination or off-road tile. QA engines now receive each map's deterministic 500 m terrain surface sampler via `surfaceAt`, with the authored map off-road material as fallback.
- Engine wheel contacts can exercise local terrain material grip, tire and suspension response rather than a constant high-grip surface. Per-agent telemetry records material beneath the vehicle and distinct wheel-contact material names/count when the engine snapshot exposes them.
- Added all-destination regression coverage for sampler availability, recognized surface labels and map-specific fallback materials. The fleet remains 200 logical agents per destination, idle-time sliced, lazily simulated, persisted locally and isolated from player physics.
- Remaining limitation: analytical terrain survey and route-corridor movement are not equivalent to continuous physical exploration of every off-road terrain tile. No target-PC performance claim is made without hardware benchmarking.


## Build 577 — collision broadphase observability

- Add invalid-record and overflow counters to the static collision spatial grid. Records with non-finite coordinates are counted and skipped; colliders exceeding the configured cell budget are retained in the global lists and counted separately.
- Add `getCollisionSpatialGridStats()` for immutable, on-demand diagnostics: cell count, segment/circle counts, cell references, mean/max occupancy, global overflow, invalid records, cell size and query count.
- Publish this under `window.__macroDriftRuntime.snapshot().collisionBroadphase`. It is computed only on snapshot requests and does not run inside the frame loop.
- Add regression tests for normal occupancy, malformed inputs, global overflow, null grids and immutable stats. Refresh the grid import and both HTML entrypoint cache tokens.
- This improves observability of the static broadphase; it does not replace in-browser collision driving tests or target-PC profiling.


## Build 580 — shared open-world ground-contact sampler

- Extract `sampleOpenWorldGroundHeight` composition into a pure tested factory. Tyre contact height remains the authoritative macro terrain sampler plus the established surface-specific micro profile.
- Use live callbacks for active game mode and current macro sampler so map rebuilds cannot capture a stale/null heightfield function.
- Keep rendered terrain LOD sampling `apron.heightAt`; micro profile is intentionally limited to wheel-contact response and does not alter the rendered mesh.
- Add regression tests for macro+micro composition, per-surface sampling, dynamic heightfield replacement, classic-race isolation, invalid coordinates and production engine wiring. Refresh both entrypoint cache tokens.
- Current main contains Build 576 delineator collision, Build 577 stream-bank collision and broadphase diagnostics, and Build 578 surface-aware QA. Build 578 exact-head regression passed; its mainline deployment is tracked separately.
- Exact-head full regression and exact-commit Pages deployment required for Build 580. Browser tyre feel and target-PC profiling remain unverified.


## Build 579 — regional map bulk-build and spatial QA

- Replace the quadratic road intersection broad phase with a deterministic 128 m spatial hash, expanded segment AABBs, deduplicated/sorted candidates, exact narrow-phase intersections and a >64-cell long-segment fallback.
- Replace repeated per-POI road endpoint reconstruction and temporary `map()` allocations with precomputed centreline segments/AABBs and exact-distance pruning. Preserve the nearest-road metric and expose placement counters.
- Add stress tests for 1,200 separated roads and long-segment crossings, plus a real all-eleven-destination geometry/connectivity integration test.
- Rebase on current mainline after the parallel integration wave; require full Node CI and exact-commit Pages deployment before publication.
- Outstanding: bridge/tunnel layer semantics, actual browser map-to-map visual review, full-world physical collision QA and target-PC build-time/VRAM profiling.


## Build 582 — autonomous QA against the live world's static collider grid

- The 2,200-agent fleet previously used only `buildTrackGeometry(map).colliders`; it did not exercise the full static world collider index assembled by `buildWorld()`.
- Add `createCollisionSpatialGridQueryView()` so the selected map's QA agents share immutable grid cells/global collider arrays but receive their own `queryEpoch` and `lastSeen` WeakMap. This keeps player and QA broadphase deduplication state isolated without duplicating the large index.
- Runtime adds `setMapCollisionQuery()` and `clearMapCollisionQueries()`. The selected open-world map's static grid is bound after all world colliders are built; stale map queries are cleared at every rebuild. QA engines also retain their authored route rail colliders.
- Tag samples as `rendered-world-static-grid` versus `route-geometry`; persist per-agent `worldCollisionSteps` in checkpoints and expose per-map world-collision agent/step counts separately from total collision events.
- Add regression coverage for query-view isolation, route-rail preservation, map binding/clearing, telemetry, checkpoint backward compatibility and main runtime wiring.
- Scope boundary: only the currently built/selected open-world map has its rendered static grid bound at a time. Other destination agents remain route/analytical survey tests until that destination is built; the fleet never claims simultaneous full generated-collider coverage across all eleven maps.
- Exact-head full regression and exact-commit Pages deployment required. Target-browser collision feel and target-PC frame/memory profiling remain unverified.


## Build 583 — exact rendered ground-contact survey

- Upgrade the 41 × 41 QA survey to compare two distinct signals: the exact active destination regional heightfield (`openWorldTerrainHeightSampler`) and the player's surface-aware tyre ground-contact height (`sampleOpenWorldGroundHeight`). Record the actual authored surface classification alongside both values.
- The runtime uses live sampler callbacks stored per map, so a terrain rebuild can replace them without rebuilding or retaining stale survey plans. `clearMapTerrainSamplers()` runs at world-build start; `setMapTerrainSampler()` binds the selected map only after its apron/mountain height sampler is ready.
- Other destinations continue using deterministic biome-envelope estimates until selected. This preserves the 2,200-agent fleet and avoids building eleven million-point heightfield plans concurrently.
- Persist per-agent `renderedTerrainSteps`, expose per-map rendered-ground-contact agent/step counts, and preserve compatibility with older schema-v1 checkpoints that do not contain the new counter.
- Add regressions for macro/contact separation, finite sampling, source labels, live sampler replacement/clearing, telemetry/checkpoint persistence and main-engine wiring. Refresh runtime, fleet and both entrypoint cache keys.
- Exact-head full regression and exact-commit Pages deployment required. This is analytical sampling of the exact active height/contact callbacks, not 3D off-road vehicle traversal or simultaneous exact coverage of all eleven maps. Browser tyre feel and target-PC profiling remain unverified.


## Build 584 — exact terrain contact in QA vehicle physics

- Build 583 supplied the selected destination's live macro height, tyre ground-contact height and surface samplers to the 41 × 41 QA survey. The follow-up closes the remaining gap: QA vehicle physics now receives `terrainHeightAt` from `groundContactHeightAt` and `terrainGradeAt` from `heightAt`, matching the player's engine inputs.
- Record macro terrain height, tyre ground-contact height and the micro-profile offset at each QA vehicle position. These values are projected into per-agent telemetry separately from the survey grid estimates and per-wheel surface names.
- Keep the existing map-scoped sampler lifecycle; after `clearMapTerrainSamplers()` the QA engine falls back to its normal synthetic/base terrain input and the analytical survey source. No extra physics agents are created and the player's engine remains isolated.
- Extend regression coverage to assert exact callback identity in engine controls, exact sampled telemetry values, clear/revert behavior and existing survey/checkpoint compatibility. Exact-head full regression and exact-commit Pages deployment are release gates; browser suspension feel and target-PC profiling remain outstanding.


## Build 587 — generated-road QA with live colliders and exact terrain contact

- Route the isolated QA fleet over every generated open-world ribbon. Closed loops wrap; open connectors are driven in both directions. Distribute 200 agents per destination across ribbons and use each ribbon's real width for lane keeping, probes, off-road classification and recovery. Persist route identity.
- Combine generated-road routes with the selected map's actual rendered static collision grid while preserving compact route-rail collision geometry. The fleet receives an independent query cursor over shared immutable broadphase data; separate query epochs/WeakMaps prevent it from mutating player query state or duplicating the full grid.
- Bind the selected destination's exact macro heightfield, tyre ground-contact height and surface callbacks to the QA engines. Pass exact tyre-contact height into four-wheel suspension and macro height into chassis terrain-grade response. Record macro height, tyre-contact height and micro-profile offset at each QA vehicle position.
- Clear old map collision and terrain bindings at each world rebuild, then bind the newly built destination. Only the currently built destination has full live rendered-collider and exact rendered-ground QA at a time; the other ten continue generated-road and analytical survey coverage until selected.
- Preserve surface-aware tyre physics, six profiles, 2,200 logical agents, adaptive idle scheduling, local checkpoints and player isolation. Add all-eleven-map route tests plus live-grid isolation/binding/clearing, exact ground sampler, physics callback, telemetry and checkpoint regressions.
- Exact-head full regression and Pages deployment required. Physical collision feel and target-PC performance remain unverified until browser/PC inspection.


## Build 582 — connected remote exploration and mixed-use settlements (2026-12-31)

- Cleanly ported onto current main `49074749c87cccc46da09bd46105bceffd4775c3` after the older Build 582 PR branch became stale against main.
- Adds 8 remote access trails and 1 continuous highland loop per destination (88 trails and 11 loops across all 11 destinations).
- Adds 8 outer settlement fabrics per destination. Each fabric contains 1 main street, 2 cross streets, 1 market lane and 4 perimeter gateways, for 64 connected local street paths per destination (704 total).
- Adds 4 mixed-use districts per settlement (residential, market, workshop and farmstead), for 352 district placements across the eleven destinations.
- Extends the existing architecture planner with dedicated residential, market, workshop and farmstead building programs. Existing road-clearance placement, destination palettes, streamed LOD and architecture collision pipeline remain authoritative.
- Added deterministic planner and all-eleven-destination integration tests, including exact gateway-to-perimeter endpoint connectivity.
- Meshy reports 115 credits but zero model downloads remaining on the Free plan. fal's connected account currently reports a billing block. No generated GLB can currently be exported into the game repository through those asset connectors; this batch therefore uses the connected GitHub engineering workflow and existing procedural Three.js architecture pipeline.
- GitHub Actions syntax and full regression must pass on the exact final PR head. Browser rendering, collider traversal and target-PC performance are still outstanding.


## Build 589 — remote landmark network and destination architecture

- Baseline: main `65098f8faf8a34af90968b1bef052dd60c7eea6b` (Build 582 map expansion on top of Build 587 QA).
- Integration branch: `build/589-remote-landmark-network`.
- Added `src/openWorldLandmarkNetwork.js`: three deterministic landmark access branches per destination, anchored to exact vertices on the remote highland loop. The branch paths are shared as rendered ribbons and road descriptors, so QA route planning consumes them automatically.
- Added destination-specific landmark architecture programs for lookout, heritage arch and observatory forms. They are carried through the existing district/architecture pipeline, LOD cells and full building-collider planner; no separate frame-loop or physics path was introduced.
- Added `tests/openWorldLandmarkNetwork.test.mjs` for deterministic geometry, loop endpoint identity, all-eleven-map integration, architecture placement and rendered box emission.
- Updated main-module cache tokens, entrypoint cache busting, README and the living system map.
- PR #1016 passed exact-head Validate game code run #52933431051 with 1,523/1,523 tests passing and zero failures; it was squash-merged as `be8ec60abdb9fb2d10d332c8891ed89e5b092db8`.
- The exact merged commit's GitHub Pages deployment run #52933542238 completed successfully. Published game: https://rishilcs26-creator.github.io/Micro-drift/.
- Browser-visible landmark silhouette review, collider traversal and target-PC frame/VRAM profiling remain outstanding; passing source tests and deployment do not prove those runtime properties.
## Build 590 — remote trail lookout discoveries integrated with landmark network (2026-12-31)

- Baseline: current mainline after Build 589 remote landmark network (`be8ec60abdb9fb2d10d332c8891ed89e5b092db8`); the earlier Build 589 lookout branch was not merged because main advanced and the two Build 589 streams diverged.
- New branch: `build/590-lookout-discoveries-integrated-landmark-network`.
- Added `src/openWorldRemoteTrailDiscoveryStops.js`, placing one deterministic scenic pull-off beside each of the eight remote access trails. Search samples the full usable ribbon, both sides and several roadside offsets, with clearance against districts and existing discovery stops.
- Existing three inner and eight outer-settlement discovery IDs remain stable; eight named remote lookout IDs append for nineteen discoveries per destination.
- Integrated the new stops into the current mainline's existing remote landmark network, and expanded landmark journal, scenery, guardrail/sign and plinth collision coverage to nineteen sites.
- Added all-eleven-destination placement, deterministic placement, discovery identity/title, landmark geometry and collision footprint regressions. Updated both entrypoints, QA runtime map cache, README, generator, living architecture map and continuity notes.
- Exact-head GitHub Actions is the next gate. Browser visual inspection, full-map collision traversal and representative PC frame/VRAM profiling remain unverified.


## Build 592 — remote lookout access aprons (2026-12-31)

- Branch: `build/592-remote-lookout-access-aprons`, based on merged Build 591 commit `2277402492dae2bff93d66b4509bf1f839dda54e`.
- Extended each remote lookout stop with its exact trail anchor, trail width and access gap; added `src/openWorldRemoteLookoutAccessPads.js` to derive one short perpendicular access apron per remote lookout.
- Integrated ground-height-sampled asphalt segments and edge strips into the selected map's existing scenic-stop render pass. The aprons visually bridge each access trail to its lookout deck and add no per-frame simulation or extra vehicle physics.
- Added deterministic geometry and engine-wiring tests; refreshed both game entrypoint cache keys.
- Exact-head CI, browser inspection of slopes and wheel contact, and target-PC profiling remain pending.


## Build 593 — remote trail reflective delineators (2026-12-31)

- Branch: `build/593-remote-trail-reflective-delineators`, based on merged Build 592 commit `c20330d0fb6b253b21b6203143157ffc4f253c11`.
- Added `src/openWorldRemoteTrailReflectors.js` to select all eight remote scenic access trails and generate paired reflective edge posts at deterministic 48 m spacing, with a bounded 256-post remote-trail budget per destination.
- Merged remote posts with the existing regional-road reflector instancing batches and expanded the shared reflector collision budget to 512 so the visual posts remain represented in static vehicle collision queries.
- Added all-eleven-map deterministic coverage tests for each trail, both sides, marker budgets and matching collision proxies; refreshed both entrypoint cache keys.
- Exact-head CI and target-PC/night visual review remain pending.


## Build 594 — terrain-following road reflectors (2026-12-31)

- Branch: `build/594-terrain-following-road-reflectors`, based on merged Build 593 commit `ad15db4de705806017ae7f7c5cc89680d545819f`.
- Updated the shared regional and remote reflector instance pass to sample `sampleOpenWorldGroundHeight(post.x, post.z)` per post and place both the post base and reflective face relative to the exact active terrain/contact height.
- Preserved the existing instanced batches and horizontal collision proxies; no per-frame reflector simulation was introduced.
- Refreshed both entrypoint cache keys and added source-level regression coverage. Exact-head CI, steep-grade browser inspection and target-PC rendering/performance review remain pending.


## Build 595 — drivable remote lookout access integration (2026-12-31)

- Branch: `build/595-lookout-route-integration`, merged into main as `ccd4936d62636525ae9a36e0330d373feaa41e0c`.
- Added `src/openWorldRemoteLookoutAccessRoutes.js`, producing one 5.8 m drivable connector from each of the eight remote scenic trail centrelines to its corresponding lookout deck.
- Integrated all 88 connectors (eight per destination across eleven destinations) into the authoritative road descriptors and ribbon graph. Road rendering, road-envelope terrain shaping, markings, roadside infrastructure, ambient traffic and autonomous route QA share the same route data.
- Moved scenic discovery planning into `buildOpenWorldGeometry` so the renderer and QA runtime consume the same deterministic nineteen-stop plan instead of independently rebuilding it.
- Exact-head GitHub Actions validation passed: 1,542 Node regression tests, zero failures; `node --check` passed for `src/main.js` and `src/maps.js`.
- GitHub Pages deployment for merge commit `ccd4936d62636525ae9a36e0330d373feaa41e0c` is pending. Do not share a preview URL until that exact commit's deployment succeeds.
- Remaining validation: browser traversal of all eight lookout connectors per destination, slope/wheel-contact fit, collision feel, and target-PC CPU/GPU/frame-time/VRAM profiling.


## Session update — 2026-12-31 (Build 595 MSP chunk lifecycle)

- Baseline: main 5b51386ce529005f2223b760ee8b9f70d64b352a (Build 595 documentation baseline after the scheduler merge).
- PR #1026, Build 595 deterministic MSP chunk lifecycle scheduler, was exact-head validated by GitHub Actions run #52936353756: full node --test tests/*.test.mjs suite passed with 1,543 tests and zero failures.
- Squash-merged commit: 3cd07174f85f81f1e5505d62aa159696048beb27.
- Added src/mspChunkLifecycle.js: deterministic queued/loading/resident/unloading/removed lifecycle, priority-distance-key ordering, per-tick load/unload budgets, active capacity, generation tokens that reject stale async completions, dependency pin/unpin, and safe unload/reload races.
- Added tests/mspChunkLifecycle.test.mjs and docs/MSP_CHUNK_LIFECYCLE.md. The scheduler is a tested foundation only; it is not yet wired to Three.js terrain, roads, architecture, vegetation, collision or asset disposal.
- Next integration slice: wire one streamed layer behind existing terrain LOD budgets, preserve current resource ownership/disposal, and prove queue convergence, scene parity and no stale references before extending to other layers.
- Exact merged-commit Pages deployment must be checked independently; passing PR CI does not itself prove publication.

## Build 598 — MSP world foundations integrated with current mainline (2026-12-31)

- Baseline: current mainline after Build 595 remote lookout access-route integration and MSP chunk lifecycle scheduler merge (`7d6b4a21222a01ce9a9cdc334004c291059fa528`).
- Added `src/mspWorldFoundation.js`: one metre-based X/Z/Y coordinate contract derived from the existing eleven-map `MAPS` registry, stable signed chunk keys, deterministic bounds, eight neighbours and layer-specific 32-bit seeds. 64/128/256/500 m are benchmark candidates; 128 m remains experimental.
- Wired the isolated QA runtime to shared world configuration and exposed `worldChunkKey`, `worldChunkX` and `worldChunkZ` through agent telemetry. Existing generated-road routes, exact selected-map collision/ground sampling, checkpoint lifecycle and separate player physics remain intact.
- Kept the already merged `src/mspChunkLifecycle.js` scheduler as an isolated foundation; it is not yet wired to Three.js world layers or asset disposal. A later integration must adopt it one layer at a time.
- Added all-eleven-map foundation and telemetry regressions; refreshed both entrypoint cache keys and living architecture documentation. Exact-head CI is pending.


## Build 599 — MSP terrain LOD lifecycle integration (2026-12-31)

- Branch: `build/599-terrain-lod-chunk-lifecycle-integration`, based on merged Build 598 commit `e0648d13e5be5bc9c020705b35d48e6529dee747`.
- Added `src/mspTerrainLodLifecycle.js` to connect the MSP scheduler to the existing 100 regional terrain LOD meshes per destination. Every active mesh is tracked under a stable map/chunk/LOD key.
- LOD replacement is transactional at the mesh boundary: request/load the new generation, apply the existing `applyTerrainChunk` callback (which owns Three.js geometry replacement/disposal), mark the new generation resident, then release the old lifecycle record. Two spare resident slots allow safe overlap with the 100 active chunks.
- Existing terrain geometry build budget remains two replacements per physics tick. Runtime diagnostics expose active, resident, queued, loading and unloading counts.
- Tests cover initial residency, LOD replacement, failed replacement preserving the previous resident record and invalid capacities. This is not yet player-distance chunk streaming and does not wire roads/architecture/vegetation/collision into the scheduler.
- Exact-head CI and browser map-switch/terrain-seam review remain pending.


## Session update — 2026-12-31 (Build 600 spatial terrain LOD identity)

- Baseline: main a611e41f9de8ce13a04c08b5a37012b075860f89 (Build 599 terrain LOD lifecycle integration, exact Pages run #52938727668 successful; full suite 1,563/1,563).
- Terrain LOD lifecycle keys now derive signed world coordinates using the shared MSP world foundation, then append terrain layer and LOD generation. Transient chunk array indices are no longer treated as spatial identity.
- The Three.js terrain mesh owner now swaps new geometry and returns a disposer for the previous geometry. The lifecycle adapter invokes that disposer only after the previous resident generation has been released.
- Existing 1,000 m terrain LOD chunks, 100-chunk layout, two-spare transition capacity and per-tick two-build/byte/wall-time budgets are unchanged. The 128 m MSP chunk candidate remains experimental.
- Added tests for negative signed chunk keys and deferred disposal after lifecycle release. Exact-head CI is pending.
- Next: validate and merge only on green full suite; then measure actual resident terrain memory and begin one additional world layer with independent disposal ownership.

## Session update — 2026-12-31 (Build 600 complete; Build 601 road graph)

- Build 600 / PR #1034 passed exact-head full validation run #52940091107: 1,566 tests passed, zero failures. Squash merge: ca20cbd62208e44b4888e522b5cc27117df39b90. Exact-commit Pages run #52940234591 completed successfully.
- Terrain LOD generations now use signed world-coordinate chunk keys from the shared MSP spatial contract and include layer plus LOD generation identity. Old geometry disposal occurs only after the previous lifecycle record is released. Existing 1,000 m terrain LOD chunks and 128 m experimental world chunk candidate remain distinct.
- Build 601 branch: msp/road-graph-build-601. Added src/mspRoadGraph.js, a deterministic road graph with endpoint clustering, spatial-hash X/T intersection splitting, road metadata, connected-component diagnostics, nearest-node lookup and Dijkstra routing.
- Build 601 is a pure graph foundation. Minimap, traffic, player navigation and autonomous QA route assignment are not yet wired to it. Exact-head full CI is pending.

## Session update — 2026-12-31 (Build 601 merged; Build 602 runtime graph integration)

- Build 601 / PR #1035 passed exact-head validation run #52940795485: 1,573 tests passed, zero failures. Squash merge: 04e38e0e0135a985ba2ec4b5b161bf1e8c963f46. Exact-commit Pages run #52941017295 was pending at handoff time.
- Added src/mspRoadGraph.js: deterministic endpoint clustering, spatial-hash at-grade X/T intersection splitting, road-kind/width metadata, connected components, nearest-node lookup and Dijkstra routing. Four-way intersections are counted as one graph node rather than six pair intersections.
- Build 602 branch: msp/road-graph-runtime-build-602. The selected open-world map now builds the graph from its generated centreline segments and exposes immutable topology plus graph build duration in runtime diagnostics.
- Runtime graph construction is not proof of minimap, player navigation, traffic or QA routing integration; those remain separate work. Measure startup cost on representative PC hardware before claiming performance.

## Rebuild handoff — 2026-12-31

- Main baseline before rebuild: `91f14189f45360575578a68a9ac1a4066cabeb97`; exact-head Pages workflow #1732 succeeded, including all Node tests, original vehicle installation, nine imported map package installation, deployment and original GLB HTTP delivery verification.
- Active rebuild branch: `rebuild/stable-runtime-foundation`.
- User requested a complete codebase rebuild while preserving existing physics, cars and maps. Replace unstable orchestration and integration in controlled stages; do not delete protected assets or rewrite vehicle physics/map content.
- First foundation refactor: `src/runtimeBootSequence.js` coordinates ordered critical/optional startup stages; `src/main.js` uses it for world build, UI, garage, SimBot and frame-loop startup. The HTML head's literal escaped newline before the manifest link was corrected.
- Not complete: the 4,135-line `src/main.js` remains a monolithic owner of world construction, state, vehicle presentation, input, simulation and rendering. Continue extracting these boundaries in coherent slices with behaviour-preserving integration tests. Do not merge or share a preview until exact-head full regression and deployment succeed.


## Rebuild cache boundary — 2026-12-31

- The main module script URL now carries `rebuild-stable-runtime-foundation-1`, ensuring clients do not keep the previous monolithic startup module after the boot-coordinator and imported-heightfield extraction.
- Preserve this explicit entrypoint cache invalidation for subsequent rebuild slices; each material main-module change should update the token in the same integration commit.


## Rebuild continuation — frame lifecycle

- Latest rebuild head before this continuation: `d3dc70df3b3c66fb19004dc8b5b77d9cd4eb7eb2`.
- Full suite at prior head `71d144360e7e44d548b43295e2f6f28ecc6f27f1` had one failing imported-road corridor regression. Root cause was half-segment projection normalized by full segment length squared; fixed in `1e38536be4ff910672f44c20eaf93c90bc5784b5`.
- Extracted requestAnimationFrame lifecycle into `src/runtimeFrameScheduler.js`; physics and rendering callback remains in `main.js`.
- Added generation-token invalidation so queued callbacks from a stopped scheduler cannot revive or duplicate the loop after restart. Updated the main module cache token.
- Next: run complete tests on the exact latest head; continue extracting vehicle simulation orchestration and presentation without altering `MacroDriftEngine` physics or map source assets.


## Session update — 2027-01-01 (settlement infrastructure and policy correction)

- Latest repository main changes include Build356 settlement curbside drainage planning and runtime geometry integration, plus the README correction that autonomous QA fleets are not production gameplay. Offline validation only; no test-car fleet in the player's runtime.
- Build356 runtime integration commit: `7fee75d104b91832c45dc4268baf13ae31605b2d`. Its Pages workflow passed, including original vehicle GLB delivery verification. Subsequent commits add the drainage planner, regression tests and living-map documentation; the latest Pages workflow must be checked before claiming that complete source revision is published.
- Build355 PR #1180 passes its exact-head regression suite, but remains open and requires reconciliation with current main before merge.
- Recent delivered environment work: terrain-coloured mountain surface, modular outer-settlement pavements and curbs, street lamps, pedestrian benches/bins, and Build356 curbside drainage. Build355 adds settlement wayfinding signs but is not merged.
- Product completion estimate is a qualitative planning estimate, not a measured metric. Major remaining work includes destination-specific world content and landmark completeness, full PC visual/lighting/weather polish, original-GLB wheel articulation validation, gameplay/UI integration, and target-PC performance and browser runtime validation.
- Next cohesive environment milestone: enrich settlement building frontage and public-realm variety (storefronts, doors/windows, parking, fences and roadside barriers) using existing architecture and static batching; preserve road collision and player vehicle systems.


## Session update — 2027-01-02 (Build 1269–1270 settlement wayfinding)

- Canonical baseline before this batch: `2fd6da765c74bb57a3f1c0628b36cbc0c585758c` (Build 1269).
- PR #1269, dedicated front-facing outer-settlement landmark sign artwork, was squash-merged as `2fd6da765c74bb57a3f1c0628b36cbc0c585758c`. Exact-commit GitHub Pages deployment run #53285211533 (run 1928) completed successfully.
- PR #1270, deterministic readable commercial storefront signage, was validated and squash-merged as `36a63e7ad840c34d4ca6b6b9185a51468e325d7a`.
- Build 1270 assigns stable shop labels from district identity and renders each label on one outward-facing CanvasTexture plane over the existing storefront fascia. Sign materials are cached by label; sign faces remain inside the existing detailed architecture LOD group. Building collision, distant silhouette proxies, awnings, glazing and vehicle simulation are unchanged.
- Exact-head Validate game code run #53285490822 passed all syntax checks and the complete Node regression suite: **2,227 passed, 0 failed**.
- Pages deployment for exact Build 1270 merge commit `36a63e7ad840c34d4ca6b6b9185a51468e325d7a` must be checked independently before sharing the refreshed preview.
- Remaining visual gate: close-range browser/target-PC review of shop sign readability and front-face orientation across all eleven destinations; no target-PC GPU/performance claim is made.
- Next cohesive priority: resume original-GLB wheel articulation and residual rotating-part diagnosis using per-car pivot/isolation diagnostics; preserve the fail-closed rig gate and verify all four supplied original assets. Then continue the PC visual stack and all-destination collision/off-road traversal validation.


## Session update — 2027-01-02 (Build 1271 wheel-pivot visual isolation)

- Baseline: Build 1270 merge `36a63e7ad840c34d4ca6b6b9185a51468e325d7a`.
- Build 1271 strengthens `validateReferenceVehicleWheelRig`: every recovered wheel's unique pivot subtree is inspected for visible mesh descendants that would rotate with the tyre.
- Unexpected visible pivot meshes now fail the runtime rig gate with their names. The recovered wheel node is allowed, as is the existing intentional `heat-responsive-brake-ring`; hidden procedural wheel meshes and their hidden descendants remain ignored.
- Added regression fixtures for unwanted visible mesh rejection, brake-ring compatibility and hidden subtree handling. Updated the `referenceVehicleModels.js` validator import cache token and `main.js` module cache token.
- This check targets one concrete failure mode behind reports of extra rotating parts: unrelated visible mesh objects left attached to a wheel pivot. It does not prove every source GLB is clean, and it does not claim the original visual issue is fixed until all four original assets pass the live validator and browser visual inspection.
- PR #1271 merged into `main` as `6116919897d9c0c37333dd558e8fcb4be7bf0f28`.
- Exact-head full validation run #53285871010 passed syntax checks and the complete regression suite: **2,230 passed, 0 failed**. Focused vehicle runtime run #53285870874 passed.
- Exact-head original-GLB geometry diagnostics run #53285870882 passed for all four cars: recovery PASS, pivot isolation PASS, alignment PASS; all four wheel-node pivot offsets measured 0.00000. Diagnostic artifacts are retained under run #53285870882 (artifact 18461071410).
- Pages deployment for Build 1271 is a separate pending verification gate. No preview link should be refreshed until the deployment for `6116919897d9c0c37333dd558e8fcb4be7bf0f28` succeeds.
- Next: run the exact four-asset wheel runtime verifier and inspect its attached JSON report; if the gate flags any asset, inspect the named offending pivot mesh and fix the ownership/hide list rather than broadening the allowlist. Then browser-test all four cars through steering, suspension and wheel spin.
