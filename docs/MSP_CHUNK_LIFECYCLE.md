# MSP Chunk Lifecycle — Build 595

## Scope
This module is the deterministic lifecycle scheduler for streamed world chunks. It deliberately does not own Three.js objects, collision records, terrain buffers or asset payloads; those systems consume its load/unload operations and retain their own disposal contracts.

## Lifecycle
`queued → loading → resident → unloading → removed`

- Load operations are bounded by a per-tick budget and resident-capacity limit.
- Queue order is deterministic: higher priority, shorter distance, then lexical chunk key.
- Every asynchronous operation carries a monotonically increasing token. Late completions after cancellation or replacement are rejected.
- Resident chunks can be pinned by active gameplay dependencies. Unload is deferred until all pins are released.
- A renewed request during unload schedules a fresh generation after the current payload is released.
- Snapshots are immutable and omit payload references.

## Integration boundary
The scheduler is an isolated, regression-tested foundation. It is not yet wired to Three.js terrain, architecture, vegetation, roads, collision or audio. Build 596 should integrate it first with a single streamed layer behind existing terrain LOD budgets, then expand only after lifecycle/disposal parity is demonstrated.

## Validation
`tests/mspChunkLifecycle.test.mjs` covers deterministic priority ordering, capacity, cancellation, stale completion rejection, pin/unpin, unload/reload races, immutable snapshots and invalid budgets.


## First streamed-layer integration — Build 599

- `src/mspTerrainLodLifecycle.js` connects the lifecycle scheduler to the existing 100 regional terrain LOD meshes per destination.
- Each active mesh has a stable `mapId:terrain:chunkId:lod:level` lifecycle key. A replacement generation is loaded before the old resident generation is released, using two spare resident slots alongside the 100 active chunks.
- Existing terrain LOD generation remains capped at two replacement builds per physics tick. The existing `applyTerrainChunk` callback remains the Three.js mesh/resource owner and disposes the replaced geometry; the scheduler owns state and tokens, not GPU payloads.
- Runtime diagnostics expose resident/loading/unloading counts through `terrainChunkLifecycle`. Tests cover initial residency, replacement ordering, failed replacement rollback and invalid capacities.
- Scope boundary: this manages terrain LOD mesh generations, not player-distance chunk streaming or other world layers. Roads, architecture, vegetation, collision and asset disposal remain separate integration stages.


## Spatial identity and deferred disposal — Build 600

- Terrain LOD generations use signed world coordinates from the shared MSP spatial contract: mapId:chunkX:chunkZ:terrain:lod:level. Chunk IDs are no longer treated as spatial identity.
- The mesh owner swaps in the new geometry and returns a disposer for the previous geometry. The lifecycle adapter releases the old resident generation before invoking that disposer.
- Existing 100-chunk terrain layout and two-spare transition capacity remain unchanged. The 128 m world chunk candidate remains experimental; terrain LOD's 1,000 m mesh chunks are a separate existing scale.
- Tests verify negative-coordinate key stability and that old geometry disposal occurs only after the predecessor lifecycle record is removed.