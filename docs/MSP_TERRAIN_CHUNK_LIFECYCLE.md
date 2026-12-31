# MSP Terrain Chunk Lifecycle — Build 599

## Runtime integration
The Build 595 generic lifecycle scheduler is now connected to the existing 100-chunk regional terrain LOD runtime. It tracks each terrain chunk by signed world coordinate plus terrain LOD generation, rather than relying on a transient array index alone.

## Ownership and transitions
- Initial terrain meshes are registered as resident after their geometry is applied.
- A replacement generation is admitted and marked resident before the previous generation is retired.
- The previous geometry is disposed only after its lifecycle record completes unloading.
- The player pins the current terrain chunk and available eight neighbours. Pins transfer across LOD replacement and prevent active terrain dependencies from being retired.
- The existing terrain planner remains authoritative for LOD decisions and retains its two-build, byte and wall-time budgets.

## Scope boundary
This manages terrain LOD generation replacement and active-neighbour ownership. It does not yet stream/unload entire distant world regions, or manage roads, buildings, vegetation, water, collision or navigation. Those layers need their own resource/disposal adapters and validation.

## Validation
The adapter tests cover stable signed chunk keys, resident registration, player pinning, replacement ordering, deferred disposal, failed replacement rollback and idempotent registration.
