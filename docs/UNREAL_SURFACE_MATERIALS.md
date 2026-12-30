# MACRO DRIFT — Authored surface materials

Build 310 adds `Content/Python/create_macro_drift_materials.py`. Run it inside Unreal Editor with the Material Editor scripting API available. It creates and saves parameterized native Material assets under `/Game/MacroDrift/Materials/`:

- `M_Road_Asphalt`: dry/wet base-colour interpolation, a wetness control, dry/wet roughness controls and metallic response.
- `M_AlpineGround`: parameterized ground colour and roughness.
- `M_WaterSurface`: parameterized water tint, roughness and metallic response.
- `M_Concrete`: parameterized bridge concrete.
- `M_BridgeSteel`: parameterized steel colour, roughness and metallic response.

The world builder now prefers these assets for road, ground, puddles, streams, bridge deck and railings, while retaining an engine fallback if the assets have not yet been generated. The road wetness controller drives the authored material's `Wetness` parameter.

These are authored parameterized material graphs, not scanned PBR texture sets or a finished water simulation. Water transparency/refraction, normal maps, flow, foam, puddle breakup, asphalt microdetail and Unreal visual tuning remain future work. The script has not yet been executed in Unreal Editor, so the assets do not exist in the repository until generated and saved there.
