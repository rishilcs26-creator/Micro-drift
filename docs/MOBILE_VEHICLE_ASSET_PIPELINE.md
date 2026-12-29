# Mobile vehicle asset pipeline

The four pinned source GLBs remain the high-detail PC hero assets in `/models/`.
During the GitHub Pages packaging workflow, `scripts/createMobileVehicleAssets.mjs`
creates a separate `/models/mobile/` set using glTF Transform's mesh simplifier.

- Target geometry ratio: 35% of source vertices, with a 0.005 normalized error limit.
- Source assets are checksum-verified before generation and are never overwritten.
- Each generated file is checked for a valid GLB v2 header and length.
- If simplification fails or produces an invalid/non-smaller file, the original GLB is copied as a safe fallback.
- Touch devices request the mobile path. Desktop devices continue using the original high-detail GLBs.
- Mobile wheel extraction is attempted on the reduced asset. If the four wheel islands cannot be recovered confidently, the full imported model remains visible with static wheels rather than reverting to a procedural placeholder.

The generated LODs are a delivery optimization, not a claim of measured iPhone frame rate.
Real-device checks are still required for load time, memory pressure, wheel motion and sustained frame rate.
