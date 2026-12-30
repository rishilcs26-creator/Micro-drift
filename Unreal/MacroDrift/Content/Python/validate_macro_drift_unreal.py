"""Validate the native MACRO DRIFT Unreal level and capture a real editor screenshot.

Run inside Unreal Editor after compiling the MacroDrift module and opening
/Game/Maps/MacroDrift_AlpinePass. The screenshot is captured from the active
editor viewport; this script does not fabricate or synthesize an image.
"""
import json
import os
import unreal

PROJECT_DIR = unreal.Paths.project_dir()
OUTPUT_DIR = os.path.join(PROJECT_DIR, "Saved", "MacroDriftValidation")
os.makedirs(OUTPUT_DIR, exist_ok=True)
REPORT_PATH = os.path.join(OUTPUT_DIR, "validation_report.json")
SCREENSHOT_PATH = os.path.join(OUTPUT_DIR, "macro_drift_alpine_pass.png")

EXPECTED_ACTORS = {
    "MacroDriftWorldBuilder": "Native terrain, road, puddles, streams and bridge",
    "MacroDriftBiomeBuilder": "Alpine biome dressing",
    "MacroDriftRoadDetail": "Road shoulders and markings",
    "MacroDriftRoadSafety": "Roadside safety barriers",
    "MacroDriftWeatherController": "Dynamic lighting, weather, rain and cloud controls",
}

actors = unreal.EditorLevelLibrary.get_all_level_actors()
present = {}
for actor in actors:
    class_name = actor.get_class().get_name()
    if class_name in EXPECTED_ACTORS:
        present[class_name] = actor.get_name()

missing = [name for name in EXPECTED_ACTORS if name not in present]
report = {
    "map": unreal.EditorLevelLibrary.get_editor_world().get_path_name(),
    "expected_systems": EXPECTED_ACTORS,
    "present_actors": present,
    "missing_actors": missing,
    "screenshot_path": SCREENSHOT_PATH,
    "screenshot_captured": False,
}

if missing:
    with open(REPORT_PATH, "w") as report_file:
        json.dump(report, report_file, indent=2)
    raise RuntimeError("MACRO DRIFT Unreal validation failed; missing actors: " + ", ".join(missing))

if not unreal.EditorLevelLibrary.save_current_level():
    raise RuntimeError("Could not save the validated MACRO DRIFT level.")

try:
    unreal.AutomationLibrary.take_high_res_screenshot(1920, 1080, SCREENSHOT_PATH)
    report["screenshot_captured"] = os.path.isfile(SCREENSHOT_PATH)
except Exception as error:
    report["screenshot_error"] = str(error)

with open(REPORT_PATH, "w") as report_file:
    json.dump(report, report_file, indent=2)

unreal.log("MACRO DRIFT level validation report: " + REPORT_PATH)
if report["screenshot_captured"]:
    unreal.log("Real Unreal Editor screenshot captured: " + SCREENSHOT_PATH)
else:
    unreal.log_warning("Actor validation passed, but the editor viewport screenshot was not captured. Check screenshot_error in the report.")
