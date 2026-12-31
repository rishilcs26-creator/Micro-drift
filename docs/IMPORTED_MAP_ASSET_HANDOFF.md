# Imported 3D map asset handoff

The nine uploaded 3MF files have been converted into centred, Y-up GLB files with named source layers and thematic vertex colours.

## Install into the repository

Upload the file `MACRO_DRIFT_9_imported_3D_maps.zip` to the repository root, keeping that exact filename. The automatic Pages workflow will extract it into `assets/imported-worlds/` and verify that all nine GLBs exist before publishing.

The game loader expects these files:

- `assets/imported-worlds/bigsur.glb`
- `assets/imported-worlds/agumbe.glb`
- `assets/imported-worlds/waikiki01.glb` through `waikiki07.glb`

The archive is approximately 34.8 MB compressed; the nine GLBs total approximately 116 MB uncompressed. Only the selected map is requested by the runtime.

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

- The GLBs preserve named terrain, water, vegetation, buildings, road, path and other source layers.
- The current runtime displays imported terrain, water, buildings and other thematic layers.
- Source `Roads` and `Paths & Trails` nodes remain hidden until their centreline and collision surfaces are reconciled with the live MSP road graph. Procedural roads remain drivable meanwhile.
- This conversion does not claim that source road collision, navigation or vehicle physics are already validated.
- Waikiki upload 7 contains source layer names including `Terrain Ice` and `Ski Trails & Lifts`. It is retained as its own upload, but its geographic identity should be checked before presenting it as confirmed Waikiki geography.
