# MSP World Foundations — Build 596

## Purpose
This implementation establishes a shared deterministic spatial contract for all eleven existing destinations. It preserves authored roads, terrain, collision, rendering and vehicle simulation while giving future streaming layers a common map and chunk identity.

## Coordinate contract
- Units are metres; X is east-positive, Z is north-negative, and Y is elevation/up.
- The authored map centre is the origin.
- The current playable terrain envelope remains ±5,000 m on X and Z.
- Map identities are derived from the existing MAPS registry; no duplicate hand-authored map list is introduced.

## Chunk identity
- Signed integer X/Z chunk coordinates use mathematical floor, including negative boundaries.
- Stable keys use mapId:chunkX:chunkZ; descriptors include bounds, eight neighbours and deterministic per-layer 32-bit seeds.
- 64, 128, 256 and 500 m are exposed as experiments. 128 m is not a production decision.
- Existing 500 m terrain planning tiles remain unchanged until representative benchmarks justify a migration.

## Runtime integration
The isolated 2,200-logical-agent QA fleet derives its 10 km envelope and 500 m terrain planning tile from this configuration and records the deterministic chunk identity at each agent sample. The QA fleet remains isolated from player physics. This is spatial ownership/telemetry integration, not streamed chunk rendering or all-map exact collider traversal.

## Validation
The dedicated tests cover all eleven map identities, coordinate boundaries, stable keys, eight-neighbour topology, deterministic layer seeds, immutability and invalid input. Full Node CI is required on the exact PR head.
