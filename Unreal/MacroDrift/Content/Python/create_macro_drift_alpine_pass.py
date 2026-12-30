"""Import original vehicle GLBs and create the first native MACRO DRIFT map.
Run in Unreal Editor after compiling the MacroDrift C++ module.
Stage all original .glb files under Unreal/MacroDrift/Saved/VehicleImportStaging/.
"""
import os
import glob
import unreal

PROJECT_DIR = unreal.Paths.project_dir()
STAGING_DIR = os.path.join(PROJECT_DIR, "Saved", "VehicleImportStaging")
VEHICLE_DEST = "/Game/Vehicles/OriginalGLB"
LEVEL_PATH = "/Game/Maps/MacroDrift_AlpinePass"

# Import every staged original GLB with Unreal's registered glTF/Interchange factory.
# Source files remain untouched; imported content is kept in its own folder.
glb_paths = sorted(glob.glob(os.path.join(STAGING_DIR, "*.glb")))
if not glb_paths:
    unreal.log_warning("No GLB files found in " + STAGING_DIR + "; map generation will continue.")
else:
    asset_tools = unreal.AssetToolsHelpers.get_asset_tools()
    tasks = []
    for source_path in glb_paths:
        task = unreal.AssetImportTask()
        task.filename = source_path
        task.destination_path = VEHICLE_DEST
        task.automated = True
        task.save = True
        task.replace_existing = False
        tasks.append(task)
    asset_tools.import_asset_tasks(tasks)
    for task in tasks:
        if not task.imported_object_paths:
            raise RuntimeError("GLB import failed: " + task.filename)
        unreal.log("Imported source vehicle: " + task.filename)

if not unreal.EditorLevelLibrary.new_level(LEVEL_PATH):
    raise RuntimeError("Could not create " + LEVEL_PATH)

builder_class = unreal.load_class(None, "/Script/MacroDrift.MacroDriftWorldBuilder")
if not builder_class:
    raise RuntimeError("Compile MacroDriftWorldBuilder before generating the map.")

builder = unreal.EditorLevelLibrary.spawn_actor_from_class(
    builder_class, unreal.Vector(0.0, 0.0, 0.0), unreal.Rotator(0.0, 0.0, 0.0)
)
if not builder:
    raise RuntimeError("Failed to place the native environment builder.")

if not unreal.EditorLevelLibrary.save_current_level():
    raise RuntimeError("Could not save generated level.")
biome_class = unreal.load_class(None, "/Script/MacroDrift.MacroDriftBiomeBuilder")
if not biome_class:
    raise RuntimeError("Compile MacroDriftBiomeBuilder before generating the biome.")

biome = unreal.EditorLevelLibrary.spawn_actor_from_class(
    biome_class, unreal.Vector(0.0, 0.0, 0.0), unreal.Rotator(0.0, 0.0, 0.0)
)
if not biome:
    raise RuntimeError("Failed to place the alpine biome builder.")

road_detail_class = unreal.load_class(None, "/Script/MacroDrift.MacroDriftRoadDetail")
if not road_detail_class:
    raise RuntimeError("Compile MacroDriftRoadDetail before generating road details.")

road_detail = unreal.EditorLevelLibrary.spawn_actor_from_class(
    road_detail_class, unreal.Vector(0.0, 0.0, 0.0), unreal.Rotator(0.0, 0.0, 0.0)
)
if not road_detail:
    raise RuntimeError("Failed to place the road detail builder.")

road_safety_class = unreal.load_class(None, "/Script/MacroDrift.MacroDriftRoadSafety")
if not road_safety_class:
    raise RuntimeError("Compile MacroDriftRoadSafety before generating road safety infrastructure.")

road_safety = unreal.EditorLevelLibrary.spawn_actor_from_class(
    road_safety_class, unreal.Vector(0.0, 0.0, 0.0), unreal.Rotator(0.0, 0.0, 0.0)
)
if not road_safety:
    raise RuntimeError("Failed to place the road safety builder.")

weather_class = unreal.load_class(None, "/Script/MacroDrift.MacroDriftWeatherController")
if not weather_class:
    raise RuntimeError("Compile MacroDriftWeatherController before generating weather controls.")

weather = unreal.EditorLevelLibrary.spawn_actor_from_class(
    weather_class, unreal.Vector(0.0, 0.0, 0.0), unreal.Rotator(0.0, 0.0, 0.0)
)
if not weather:
    raise RuntimeError("Failed to place the dynamic weather controller.")

if not unreal.EditorLevelLibrary.save_current_level():
    raise RuntimeError("Could not save the map with biome dressing.")
unreal.log("Created MACRO DRIFT Alpine Pass with native terrain, road, lighting, biome, markings, safety barriers and dynamic weather: " + LEVEL_PATH)
