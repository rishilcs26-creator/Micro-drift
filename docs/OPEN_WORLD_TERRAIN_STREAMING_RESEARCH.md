# Open-world terrain and streaming research

This review translates the supplied repositories into a staged plan for Aurelia. The project remains a fictional authored world; real-world map data is not a requirement.

## Reference assessment

| Reference | Useful engineering idea | Decision for Macro Drift |
| --- | --- | --- |
| [Horizon County](https://github.com/Uttkarshchambiyal/horizon-county) | Browser-first driving game, connected districts, road network, vehicle/camera/gameplay feature set, static asset delivery | Study as a close product and architecture comparison. Reuse no code or assets without checking each license and provenance. Preserve our own physics and world identity. |
| [NASA 3DTilesRendererJS](https://github.com/NASA-AMMOS/3DTilesRendererJS) | Hierarchical tilesets, screen-space-error LOD, asynchronous tile loading, visibility and memory management | Keep as a future optional adapter if the world needs externally authored city-scale 3D tiles. Not a core dependency for the fictional handcrafted Aurelia map. |
| [World Explorer](https://github.com/axieyangb/world-explorer) | Large-area streamed vector/elevation data, worker-based preparation, chunk grids, horizon skirt, quality governor | Learn streaming/performance patterns only. Its global geospatial stack, real-world data services and broad simulation scope are unnecessary for our initial driving world. |
| [Geo-Three](https://github.com/ApiceFlow/geo-map-ThreeJS) | Quadtree tile subdivision, camera-distance/LOD thresholds, provider abstraction, CPU vs GPU terrain displacement | Reference only. It is a geospatial tile renderer, not a drop-in authored-world terrain system; providers may require API keys and terms. |
| [Terrain Lab](https://github.com/YosanAI/terrain-lab) | Deterministic seeds, heightfield generation, erosion, worker cancellation, parameterized algorithms, testable terrain exports | Strong offline content-authoring inspiration. Generate Aurelia terrain offline or in workers, then bake/cache results for runtime. |
| [Three.js open-world streaming skill](https://github.com/nicksonthc/ghibli-threejs/blob/main/skills/threejs-open-world-streaming/SKILL.md) | One canonical terrain-height/water-distance model, seamless chunk normals, deterministic scatter, near/far detail pools, snapped camera-following water, stable shadow focus | Adapt selectively. Keep the single-source-of-truth terrain query and chunk boundary tests; do not adopt its river/boat-specific world design or painterly far-detail look. |

## Target architecture

1. **Canonical world queries** — define deterministic `terrainHeight(x,z)`, `surfaceAt(x,z)`, road corridor queries and optional water signed-distance queries. Roads, wheel contact, vegetation placement, collision proxies and chunk meshes must ask the same world model.
2. **Authored macro layout** — region boundaries, road splines, elevation envelopes, landmark pads and keep-out zones are authored first. Procedural terrain fills between them; it must not randomly deform the road network after roads are authored.
3. **Chunked runtime terrain** — stream fixed-size chunks around the player, with shared edge samples and overlap rows for matching normals. Load nearest/highest-priority chunks first, cap builds per frame, cancel obsolete work, and dispose geometry/materials/textures when chunks leave the retention ring.
4. **Deterministic population** — seed scatter by world-cell coordinates, not traversal order. Chunk load order must not move trees, rocks, grass or roadside props. Use instancing and distance tiers.
5. **Collision/render separation** — visual terrain may use dense GPU displacement; physics and wheel raycasts need a stable CPU/query representation or simplified collision mesh. Shader-only height offsets must never be invisible to vehicle contact.
6. **Streaming budget** — separate visible, prefetch and unload radii; add hysteresis to prevent churn. Use a bounded worker queue and memory budget, and keep low/medium/high quality profiles for mobile and desktop.

## New code in this increment

`src/weatherSurfaceState.js` introduces a pure deterministic wetness state. It uses the exact closed-form solution of a simple wetting/drying differential equation, so one 12-second update and 120 updates of 0.1 seconds produce the same result. Rain intensity is normalized; wetness remains in [0,1]. This is not yet connected to the live game loop or asphalt materials. Integration must define per-surface wetness response and ensure weather time pauses with the game.

## Integration gates

- Do not add 3D Tiles, Geo-Three, or a geospatial provider until a concrete world-data need exists and licensing/API costs are understood.
- Do not add a runtime terrain package before the reproducible build foundation exists.
- Build terrain authoring and chunk tests first: shared border positions/normals, deterministic seeds, height continuity, chunk cancellation, disposal and memory ceilings.
- Keep player vehicle collision queries deterministic and independent of render LOD.
- Preserve the existing CDN/import-map runtime until a separately pinned build pipeline is proven equivalent.
