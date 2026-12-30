"""Create native, parameterized MACRO DRIFT surface materials in Unreal Editor.

Run this script inside Unreal Editor with the Material Editor scripting API enabled.
It creates authored material assets; it does not generate fake textures or screenshots.
"""
import unreal

ASSET_TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
MATERIAL_LIBRARY = unreal.MaterialEditingLibrary
MATERIAL_DIR = "/Game/MacroDrift/Materials"


def material_asset(name):
    path = MATERIAL_DIR + "/" + name
    existing = unreal.load_asset(path)
    if existing:
        MATERIAL_LIBRARY.delete_all_material_expressions(existing)
        return existing
    return ASSET_TOOLS.create_asset(
        name, MATERIAL_DIR, unreal.Material, unreal.MaterialFactoryNew()
    )


def vector_parameter(material, name, color, x, y):
    node = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionVectorParameter, x, y
    )
    node.set_editor_property("parameter_name", name)
    node.set_editor_property("default_value", color)
    return node


def scalar_parameter(material, name, value, x, y):
    node = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionScalarParameter, x, y
    )
    node.set_editor_property("parameter_name", name)
    node.set_editor_property("default_value", value)
    return node


def connect(source, output, target, input_name):
    if not MATERIAL_LIBRARY.connect_material_expressions(source, output, target, input_name):
        raise RuntimeError("Material graph connection failed: " + input_name)


def finish(material):
    MATERIAL_LIBRARY.recompile_material(material)
    if not unreal.get_editor_subsystem(unreal.EditorAssetSubsystem).save_loaded_asset(material, True):
        raise RuntimeError("Could not save material: " + material.get_path_name())
    unreal.log("Created MACRO DRIFT material: " + material.get_path_name())


# Road: explicit dry/wet color and roughness interpolation.
road = material_asset("M_Road_Asphalt")
dry = vector_parameter(road, "DryColor", unreal.LinearColor(0.045, 0.05, 0.058, 1.0), -700, -180)
wet = vector_parameter(road, "WetColor", unreal.LinearColor(0.018, 0.024, 0.031, 1.0), -700, 20)
wetness = scalar_parameter(road, "Wetness", 0.0, -700, 240)
color_lerp = MATERIAL_LIBRARY.create_material_expression(road, unreal.MaterialExpressionLinearInterpolate, -300, -120)
connect(dry, "", color_lerp, "A")
connect(wet, "", color_lerp, "B")
connect(wetness, "", color_lerp, "Alpha")
MATERIAL_LIBRARY.connect_material_property(color_lerp, "", unreal.MaterialProperty.MP_BASE_COLOR)
dry_rough = scalar_parameter(road, "DryRoughness", 0.78, -700, 460)
wet_rough = scalar_parameter(road, "WetRoughness", 0.19, -700, 640)
rough_lerp = MATERIAL_LIBRARY.create_material_expression(road, unreal.MaterialExpressionLinearInterpolate, -300, 480)
connect(dry_rough, "", rough_lerp, "A")
connect(wet_rough, "", rough_lerp, "B")
connect(wetness, "", rough_lerp, "Alpha")
MATERIAL_LIBRARY.connect_material_property(rough_lerp, "", unreal.MaterialProperty.MP_ROUGHNESS)
metallic = scalar_parameter(road, "Metallic", 0.06, -300, 760)
MATERIAL_LIBRARY.connect_material_property(metallic, "", unreal.MaterialProperty.MP_METALLIC)
finish(road)

# Shared ground, water, concrete and steel material graphs.
def simple_surface(name, color, roughness, metallic_value):
    material = material_asset(name)
    tint = vector_parameter(material, "Color", color, -400, -100)
    rough = scalar_parameter(material, "Roughness", roughness, -400, 120)
    metal = scalar_parameter(material, "Metallic", metallic_value, -400, 340)
    instance_variation = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionPerInstanceCustomData, -400, 560
    )
    instance_variation.set_editor_property("data_index", 0)
    instance_variation.set_editor_property("default_value", 1.0)
    varied_tint = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, -80, -80
    )
    connect(tint, "", varied_tint, "A")
    connect(instance_variation, "", varied_tint, "B")
    # Procedural terrain supplies its biome/slope palette through vertex colours.
    # Static-mesh instances without authored vertex colours retain the white default.
    vertex_color = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionVertexColor, -80, -260
    )
    vertex_tinted = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, 180, -100
    )
    connect(varied_tint, "", vertex_tinted, "A")
    connect(vertex_color, "", vertex_tinted, "B")
    MATERIAL_LIBRARY.connect_material_property(vertex_tinted, "", unreal.MaterialProperty.MP_BASE_COLOR)
    # Reuse the deterministic instance scalar for subtle surface-response variation.
    # Terrain vertex alpha carries biome-specific roughness; ordinary meshes
    # retain the white default vertex colour and therefore a neutral multiplier.
    vertex_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionComponentMask, 180, 360
    )
    vertex_roughness.set_editor_property("r", False)
    vertex_roughness.set_editor_property("g", False)
    vertex_roughness.set_editor_property("b", False)
    vertex_roughness.set_editor_property("a", True)
    connect(vertex_color, "", vertex_roughness, "Input")
    varied_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, -80, 180
    )
    connect(rough, "", varied_roughness, "A")
    connect(instance_variation, "", varied_roughness, "B")
    biome_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, 180, 180
    )
    connect(varied_roughness, "", biome_roughness, "A")
    connect(vertex_roughness, "", biome_roughness, "B")
    bounded_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionSaturate, 420, 200
    )
    connect(biome_roughness, "", bounded_roughness, "Input")
    MATERIAL_LIBRARY.connect_material_property(bounded_roughness, "", unreal.MaterialProperty.MP_ROUGHNESS)
    MATERIAL_LIBRARY.connect_material_property(metal, "", unreal.MaterialProperty.MP_METALLIC)
    finish(material)


simple_surface("M_AlpineGround", unreal.LinearColor(0.20, 0.28, 0.16, 1.0), 0.92, 0.0)
simple_surface("M_WaterSurface", unreal.LinearColor(0.025, 0.12, 0.17, 1.0), 0.16, 0.18)
simple_surface("M_Concrete", unreal.LinearColor(0.27, 0.29, 0.30, 1.0), 0.82, 0.0)
simple_surface("M_BridgeSteel", unreal.LinearColor(0.075, 0.09, 0.105, 1.0), 0.32, 0.62)



def layered_noise_surface(name, color_a, color_b, roughness_value, noise_scale):
    material = material_asset(name)
    # World-space coordinates keep the pattern scale continuous across
    # terrain sections and instanced rocks instead of restarting at each UV island.
    world_position = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionWorldPosition, -900, -100
    )
    scale = scalar_parameter(material, "PatternScale", noise_scale * 0.0001, -900, 120)
    scaled_position = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, -650, -100
    )
    connect(world_position, "", scaled_position, "A")
    connect(scale, "", scaled_position, "B")
    noise = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionNoise, -420, -100
    )
    connect(scaled_position, "", noise, "Position")
    noise.set_editor_property("quality", 2)

    # A second, broader world-space noise layer adds geological scale separation:
    # broad mineral clouds sit beneath the finer grain instead of one uniform octave.
    macro_scale = scalar_parameter(
        material, "MacroPatternScale", noise_scale * 0.000024, -900, 300
    )
    macro_position = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, -650, 260
    )
    connect(world_position, "", macro_position, "A")
    connect(macro_scale, "", macro_position, "B")
    macro_noise = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionNoise, -420, 260
    )
    connect(macro_position, "", macro_noise, "Position")
    macro_noise.set_editor_property("quality", 1)
    macro_blend = scalar_parameter(material, "MacroLayerBlend", 0.32, -420, 440)
    blended_noise = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionLinearInterpolate, -100, 40
    )
    connect(noise, "", blended_noise, "A")
    connect(macro_noise, "", blended_noise, "B")
    connect(macro_blend, "", blended_noise, "Alpha")

    low = vector_parameter(material, "LayerColorA", color_a, -420, -360)
    high = vector_parameter(material, "LayerColorB", color_b, -420, -560)
    layered_color = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionLinearInterpolate, -100, -200
    )
    connect(low, "", layered_color, "A")
    connect(high, "", layered_color, "B")
    connect(blended_noise, "", layered_color, "Alpha")
    MATERIAL_LIBRARY.connect_material_property(
        layered_color, "", unreal.MaterialProperty.MP_BASE_COLOR
    )
    # Let the same world-space mineral noise modulate micro-surface roughness.
    # The centered signal keeps the artist-authored mean while breaking up the
    # overly uniform response of large exposed rock, ice and snow surfaces.
    rough = scalar_parameter(material, "SurfaceRoughness", roughness_value, -100, 100)
    rough_variation = scalar_parameter(material, "RoughnessVariation", 0.08, -100, 280)
    noise_center = scalar_parameter(material, "RoughnessNoiseCenter", 0.5, -100, 460)
    centered_noise = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionSubtract, 160, 460
    )
    connect(noise, "", centered_noise, "A")
    connect(noise_center, "", centered_noise, "B")
    rough_delta = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionMultiply, 420, 420
    )
    connect(centered_noise, "", rough_delta, "A")
    connect(rough_variation, "", rough_delta, "B")
    varied_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionAdd, 650, 240
    )
    connect(rough, "", varied_roughness, "A")
    connect(rough_delta, "", varied_roughness, "B")
    bounded_roughness = MATERIAL_LIBRARY.create_material_expression(
        material, unreal.MaterialExpressionSaturate, 880, 240
    )
    connect(varied_roughness, "", bounded_roughness, "Input")
    MATERIAL_LIBRARY.connect_material_property(
        bounded_roughness, "", unreal.MaterialProperty.MP_ROUGHNESS
    )
    finish(material)


layered_noise_surface(
    "M_AlpineRockStrata",
    unreal.LinearColor(0.105, 0.12, 0.13, 1.0),
    unreal.LinearColor(0.31, 0.33, 0.34, 1.0),
    0.94, 5.5
)
layered_noise_surface(
    "M_HighAlpineBlueIce",
    unreal.LinearColor(0.035, 0.13, 0.19, 1.0),
    unreal.LinearColor(0.20, 0.43, 0.54, 1.0),
    0.27, 3.2
)
layered_noise_surface(
    "M_WindScouredSnow",
    unreal.LinearColor(0.46, 0.55, 0.61, 1.0),
    unreal.LinearColor(0.79, 0.86, 0.89, 1.0),
    0.91, 8.0
)



layered_noise_surface(
    "M_HighAlpineSnowdrift",
    unreal.LinearColor(0.43, 0.53, 0.60, 1.0),
    unreal.LinearColor(0.82, 0.88, 0.91, 1.0),
    0.93, 6.8
)
layered_noise_surface(
    "M_AlpineTalusScree",
    unreal.LinearColor(0.12, 0.13, 0.13, 1.0),
    unreal.LinearColor(0.34, 0.33, 0.30, 1.0),
    0.97, 12.0
)



layered_noise_surface(
    "M_AlpineCliffRock",
    unreal.LinearColor(0.075, 0.088, 0.095, 1.0),
    unreal.LinearColor(0.29, 0.31, 0.32, 1.0),
    0.95, 10.5
)

unreal.log("MACRO DRIFT authored surface material set is ready: " + MATERIAL_DIR)
