# First Unreal environment — Alpine Pass

1. Install/enable Unreal Engine 5.6 and open `Unreal/MacroDrift/MacroDrift.uproject`.
2. Allow the C++ module to compile. Ensure Procedural Mesh Component and Python Editor Script Plugin are enabled.
3. In the Unreal Editor Output Log, run:
   `py "Content/Python/create_macro_drift_alpine_pass.py"`
4. Save the generated map at `/Game/Maps/MacroDrift_AlpinePass`. It contains full-scale procedural mountain terrain, a winding asphalt road, sun, skylight, sky atmosphere, volumetric fog and cinematic post processing.
5. Download `macro-drift-vehicle-models.zip` from the repository's `vehicle-models-v1` GitHub Release, extract it to a staging folder and import the four GLBs through Interchange. Preserve original source files and embedded textures.
6. Inspect scale, orientation, wheel pivots, ground clearance and collision before driving. The existing cube pawn is a bootstrap only; do not treat it as final vehicle physics.

This first map is a terrain/road foundation. Production materials, authored foliage/rocks/buildings, road markings, drainage, traffic, water and weather transitions require additional art and gameplay passes. Do not call the environment finished until captures demonstrate the agreed visual standard.
