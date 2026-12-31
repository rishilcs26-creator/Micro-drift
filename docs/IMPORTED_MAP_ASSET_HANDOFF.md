# Imported 3D map asset handoff

The nine uploaded 3MF files are packaged as centred GLB files with named source layers and thematic vertex colours. Runtime applies the source-to-world transform: source millimetres to metres at 6.25 m per source unit, and source Z-up to game Y-up.

## Install into the repository

The repository currently contains `MACRO_DRIFT_9_imported_3D_maps_25MB.zip` at its root. The automatic Pages workflow extracts it into `assets/imported-worlds/` and verifies that all nine GLBs exist before publishing. The automatic Pages workflow will extract it into `assets/imported-worlds/` and verify that all nine GLBs exist before publishing.

The game loader expects these files:

- `assets/imported-worlds/bigsur.glb`
- `assets/imported-worlds/agumbe.glb`
- `assets/imported-worlds/waikiki01.glb` through `waikiki07.glb`

The current archive is approximately 19.72 MB compressed; the nine GLBs total approximately 116 MB uncompressed. Only the selected map is requested by the runtime.

## Conversion summary

| Map ID | Source | Triangles | Ground footprint | Max model elevation |
|---|---|---:|---:|---:|
| `bigsur` | Big Sur Highway 1 | 618,524 | 1,000 × 667 m | 218 m |
| `agumbe` | Agumbe | 239,184 | 1,000 × 1,000 m | 158 m |
| `waikiki01` | Waikiki original | 360,016 | 1,000 × 667 m | 157 m |
| `waikiki02` | Waikiki upload 2 | 1,075,882 | 1,000 × 667 m | 141 m |
| `waikiki03` | Waikiki upload 3 | 1,065,960 | 1,000 × 667 m | 304 m |
| `waikiki04` | Waikiki upload 4 | 1,043,646 | 1,000 × 667 m | 254 m |
| `waikiki05` | Waikiki upload 5 | 277,482 | 1,000 × 667 m | 78 m |
| `waikiki06` | Waikiki upload 6 | 278,946 | 1,000 × 667 m | 21 m |
| `waikiki07` | Waikiki upload 7 | 819,036 | 1,000 × 1,000 m | 233 m |

## Runtime integration boundary

- The runtime converts each imported root with a -90° X rotation and uniform 6.25 scale before adding it to the scene. The source GLB accessors were inspected: horizontal coordinates span about 160 source units and vertical coordinates occupy source Z, matching the manifest's 1,000 m footprint and Z-up source conversion.
- The runtime keeps every mesh in the imported GLB renderable, including the original `Base`, `Roads` and `Paths & Trails` layers. It records per-layer mesh and triangle counts in startup diagnostics.
- The original GLB road and trail surfaces are rendered from source geometry. They are not yet registered as authoritative tyre-contact or collision surfaces; the live MSP road graph and procedural collision remain the physics authority until coordinate alignment and wheel-contact validation are complete.
- The root transform now aligns the imported source coordinate system and scale with the documented world footprint. Procedural terrain and source terrain may still overlap; map-by-map height and visual alignment checks are required before claiming exact restoration or physics parity.
- Waikiki upload 7 contains source layer names including `Terrain Ice` and `Ski Trails & Lifts`. It remains a separate supplied upload; its geographic identity should be checked before presenting it as confirmed Waikiki geography.
