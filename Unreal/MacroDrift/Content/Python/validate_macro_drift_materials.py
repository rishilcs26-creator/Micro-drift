"""Validate generated MACRO DRIFT Unreal material assets inside Unreal Editor.

Run after create_macro_drift_materials.py. This checks real loaded .uasset
materials and their parameter expressions; it does not fabricate asset results.
"""
import json
import os
import unreal

MATERIALS = {
    "M_Road_Asphalt": {"DryColor", "WetColor", "Wetness", "DryRoughness", "WetRoughness", "Metallic"},
    "M_AlpineGround": {"Color", "Roughness", "Metallic"},
    "M_WaterSurface": {"Color", "Roughness", "Metallic"},
    "M_Concrete": {"Color", "Roughness", "Metallic"},
    "M_BridgeSteel": {"Color", "Roughness", "Metallic"},
}
REQUIRED_EXPRESSION_CLASSES = {
    "M_AlpineGround": {"MaterialExpressionVertexColor", "MaterialExpressionComponentMask"},
}
ROOT = "/Game/MacroDrift/Materials"
OUTPUT_DIR = os.path.join(unreal.Paths.project_dir(), "Saved", "MacroDriftValidation")
os.makedirs(OUTPUT_DIR, exist_ok=True)
REPORT_PATH = os.path.join(OUTPUT_DIR, "material_validation_report.json")

report = {"material_directory": ROOT, "materials": {}, "missing_assets": [], "failures": []}
for asset_name, required_parameters in MATERIALS.items():
    asset_path = ROOT + "/" + asset_name
    material = unreal.load_asset(asset_path)
    if not material:
        report["missing_assets"].append(asset_path)
        continue

    expressions = material.get_editor_property("expressions")
    found_parameters = set()
    found_expression_classes = set()
    for expression in expressions:
        class_name = expression.get_class().get_name()
        found_expression_classes.add(class_name)
        if class_name in ("MaterialExpressionScalarParameter", "MaterialExpressionVectorParameter"):
            found_parameters.add(str(expression.get_editor_property("parameter_name")))

    missing_parameters = sorted(required_parameters - found_parameters)
    required_classes = REQUIRED_EXPRESSION_CLASSES.get(asset_name, set())
    missing_expression_classes = sorted(required_classes - found_expression_classes)
    report["materials"][asset_name] = {
        "asset_path": asset_path,
        "expression_count": len(expressions),
        "found_parameters": sorted(found_parameters),
        "missing_parameters": missing_parameters,
        "found_expression_classes": sorted(found_expression_classes),
        "missing_expression_classes": missing_expression_classes,
    }
    if missing_parameters:
        report["failures"].append(asset_name + ": missing " + ", ".join(missing_parameters))
    if missing_expression_classes:
        report["failures"].append(asset_name + ": missing expression classes " + ", ".join(missing_expression_classes))

report["passed"] = not report["missing_assets"] and not report["failures"]
with open(REPORT_PATH, "w") as output:
    json.dump(report, output, indent=2)

unreal.log("MACRO DRIFT material validation report: " + REPORT_PATH)
if not report["passed"]:
    raise RuntimeError(
        "MACRO DRIFT material validation failed; missing assets: "
        + ", ".join(report["missing_assets"])
        + "; graph failures: " + "; ".join(report["failures"])
    )
unreal.log("MACRO DRIFT material assets and required parameter expressions validated.")
