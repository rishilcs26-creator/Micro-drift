"""Run inside Unreal Editor after compiling the MacroDrift C++ module."""
import unreal

LEVEL_PATH = "/Game/Maps/MacroDrift_AlpinePass"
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
unreal.log("Created MACRO DRIFT Alpine Pass: " + LEVEL_PATH)
