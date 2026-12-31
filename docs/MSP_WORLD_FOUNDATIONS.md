# MSP World Foundations — Build 594

## Purpose
This first implementation slice establishes a shared, deterministic spatial contract for the existing eleven destinations. It does not replace their authored routes, terrain planners, rendering, collision or vehicle simulation.

## Coordinate contract
- Units are metres.
- Ground plane: X is east-positive, Z is north-negative; Y is elevation/up.
- The world origin is the map's authored centre.
- The existing playable terrain envelope is represented as ±5,000 m on X and Z.
- Map identity is the existing `MAPS` key and stable `map.id`; no second destination registry is authored by hand.

## Chunk identity
- Chunk coordinates are signed integer X/Z grid coordinates relative to the world origin.
- Chunk identity is `mapId:chunkX:chunkZ`; negative coordinates use mathematical floor, including exact negative boundaries.
- Every chunk descriptor includes deterministic bounds, eight neighbour identities and a layer-specific deterministic 32-bit seed.
- 128 m is an initial experiment only. The module exposes 64, 128, 256 and 500 m candidates; benchmark before selecting a production size.
- Terrain's existing 500 m planning tiles remain independent until a measured streaming integration justifies changing them.

## Integration boundary
The isolated world-drive QA runtime now derives its terrain envelope, terrain planning tile size and per-agent chunk identity from this contract. Its existing generated road ribbons, exact selected-map collision/ground-contact sampling, checkpoint lifecycle and separate player physics remain intact.

## Validation
`tests/mspWorldFoundation.test.mjs` covers all eleven destination identities, coordinate boundaries, stable IDs, neighbours, deterministic layer seeds, immutability and invalid inputs. This is foundational data-contract coverage, not proof of visual chunk streaming or target-PC performance.
