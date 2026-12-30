"""Import original vehicle GLBs and create the first native MACRO DRIFT map.
Run in Unreal Editor after compiling the MacroDrift C++ module.
Stage all original .glb files under Unreal/MacroDrift/Saved/VehicleImportStaging/.
"""
import os
import glob
import json
import unreal

PROJECT_DIR = unreal.Paths.project_dir()
STAGING_DIR = os.path.join(PROJECT_DIR, "Saved", "VehicleImportStaging")
VEHICLE_DEST = "/Game/Vehicles/OriginalGLB"
IMPORT_REPORT_DIR = os.path.join(PROJECT_DIR, "Saved", "VehicleImportAudit")
IMPORT_REPORT_PATH = os.path.join(IMPORT_REPORT_DIR, "original_glb_import_manifest.json")
EXPECTED_VEHICLES = {
    "16d1b78d2c3e85729a66d387da247ff0.glb": "TimeAttack",
    "5c17883cf70517e0ec16e0fef96c1622.glb": "Outlaw",
    "3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb": "Kei",
    "7b8515936074d45929f7c5eb3c9fba41.glb": "JDM",
}
LEVEL_PATH = "/Game/Maps/MacroDrift_AlpinePass"

# Import every staged original GLB with Unreal's registered glTF/Interchange factory.
# Source files remain untouched; imported content is kept in its own folder.
glb_paths = sorted(glob.glob(os.path.join(STAGING_DIR, "*.glb")))
os.makedirs(IMPORT_REPORT_DIR, exist_ok=True)
found_names = {os.path.basename(path) for path in glb_paths}
missing_sources = [name for name in EXPECTED_VEHICLES if name not in found_names]
import_manifest = {"staging_directory": STAGING_DIR, "expected_original_vehicles": EXPECTED_VEHICLES, "missing_sources": missing_sources, "imports": [], "note": "Original GLB source files remain unchanged; embedded materials and textures are handled by the installed Unreal glTF/Interchange importer."}
if not glb_paths:
    unreal.log_warning("No GLB files found in " + STAGING_DIR + "; vehicle import is pending.")
else:
    asset_tools = unreal.AssetToolsHelpers.get_asset_tools()
    for source_path in glb_paths:
        filename = os.path.basename(source_path)
        vehicle_name = EXPECTED_VEHICLES.get(filename, os.path.splitext(filename)[0])
        destination = VEHICLE_DEST + "/" + vehicle_name
        task = unreal.AssetImportTask()
        task.filename = source_path
        task.destination_path = destination
        task.destination_name = vehicle_name
        task.automated = True
        task.save = True
        task.replace_existing = False
        asset_tools.import_asset_tasks([task])
        imported_paths = list(task.imported_object_paths)
        if not imported_paths: raise RuntimeError("GLB import failed: " + source_path)
        import_manifest["imports"].append({"source_file": filename, "vehicle_name": vehicle_name, "asset_paths": imported_paths, "imported_asset_count": len(imported_paths)})
        unreal.log("Imported original vehicle GLB: " + filename + " -> " + ", ".join(imported_paths))
import_manifest["imported_vehicle_names"] = [entry["vehicle_name"] for entry in import_manifest["imports"]]
import_manifest["all_four_originals_present"] = len(missing_sources) == 0 and all(name in import_manifest["imported_vehicle_names"] for name in EXPECTED_VEHICLES.values())
with open(IMPORT_REPORT_PATH, "w") as report_file: json.dump(import_manifest, report_file, indent=2)
unreal.log("Original vehicle import audit: " + IMPORT_REPORT_PATH)
if missing_sources: unreal.log_warning("Original GLB sources still missing from staging: " + ", ".join(missing_sources))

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
