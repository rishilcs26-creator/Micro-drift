# MACRO DRIFT — Original vehicle GLB import audit

Build 309 extends the Unreal Editor map-generation script with a source-vehicle import audit.

## Staging

Copy the four original GLB files into:

`Unreal/MacroDrift/Saved/VehicleImportStaging/`

Expected source files:
- `16d1b78d2c3e85729a66d387da247ff0.glb` — TimeAttack
- `5c17883cf70517e0ec16e0fef96c1622.glb` — Outlaw
- `3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb` — Kei
- `7b8515936074d45929f7c5eb3c9fba41.glb` — JDM

Run `Content/Python/create_macro_drift_alpine_pass.py` inside Unreal Editor after compiling the MacroDrift C++ module. Each source is imported into its own folder under `/Game/Vehicles/OriginalGLB/`; existing assets are not replaced. The script writes `Saved/VehicleImportAudit/original_glb_import_manifest.json` with the source audit and imported asset paths.

The source GLBs are not committed in this repository, and the import script has not yet been executed in Unreal Editor. Texture/material preservation must be checked in the resulting assets. Importing a GLB does not automatically produce a skeletal vehicle rig, correct wheel pivots, or a Chaos Vehicles setup. Those require a separate validated rigging and physics pass.
