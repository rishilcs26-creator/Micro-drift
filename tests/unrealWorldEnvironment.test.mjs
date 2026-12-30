import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Unreal world builder creates full-scale terrain and road meshes', () => {
  const header = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
  assert.match(header, /WorldExtent = 18000\.0f/);
  assert.match(source, /BuildTerrain\(\)/);
  assert.match(source, /BuildRoad\(\)/);
  assert.match(source, /CreateMeshSection_LinearColor/);
  assert.match(source, /CalculateTangentsForMesh/);
  assert.match(source, /SampleRoadCenter/);
});

test('native environment includes a cinematic PC lighting stack', () => {
  const source = read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
  for (const token of ['UDirectionalLightComponent', 'USkyLightComponent', 'USkyAtmosphereComponent',
    'UExponentialHeightFogComponent', 'SetVolumetricFog(true)', 'UPostProcessComponent',
    'BloomIntensity', 'AEM_Histogram']) assert.ok(source.includes(token), token);
});

test('full-game migration inventory distinguishes planned ports from completed work', () => {
  const inventory = read('../docs/UNREAL_MIGRATION_INVENTORY.md');
  assert.match(inventory, /JavaScript\/Three\.js modules cannot be copied into a UE project/);
  assert.match(inventory, /Chaos Vehicles/);
  assert.match(inventory, /World Partition/);
  assert.match(inventory, /MetaSounds/);
  assert.match(inventory, /not yet all ported/);
});

test('all current JavaScript source modules are registered for native Unreal migration', () => {
  const manifest = JSON.parse(read('../Unreal/MacroDrift/Config/migration_inventory.json'));
  assert.equal(manifest.source_module_count, 198);
  assert.equal(manifest.modules.length, 198);
  assert.ok(manifest.modules.every((entry) => entry.native_status === 'reference_only'));
  assert.ok(manifest.implemented_in_build_293.some((entry) => entry.includes('MacroDriftWorldBuilder')));
});

test('road wetness is clamped and drives a runtime material response',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/SetRoadWetness/);
 assert.match(source,/FMath::Clamp\(Wetness, 0\.0f, 1\.0f\)/);
 assert.match(source,/FMath::Lerp\(0\.78f, 0\.19f, CurrentRoadWetness\)/);
 assert.match(source,/SetScalarParameterValue\(TEXT\("Wetness"\), CurrentRoadWetness\)/ );
 assert.match(source,/SetScalarParameterValue\(TEXT\("WetRoughness"\), Roughness\)/);
});


test('rain-responsive puddle patches are generated along the road and follow wetness',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/RoadPuddles/);
 assert.match(source,/BuildRoadPuddles\(\)/);
 assert.match(source,/constexpr int32 PuddleCount = 28/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\) \+ 29\.0f/);
 assert.match(source,/CalculateTangentsForMesh\(Vertices, Triangles, UVs, Normals, Tangents\)/);
 assert.match(source,/SetVisibility\(CurrentRoadWetness > 0\.015f/);
 assert.match(source,/SetRelativeScale3D\(FVector\(PuddleScale, PuddleScale, 1\.0f\)\)/);
});


test('Unreal alpine watercourses build three meandering terrain-conforming stream meshes',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineStreams/);
 assert.match(header,/BuildAlpineStreams/);
 assert.match(source,/constexpr int32 StreamCount = 3/);
 assert.match(source,/constexpr int32 Samples = 180/);
 assert.match(source,/ValleyY = FMath::Sin\(X \* 0\.00042f\) \* 1150\.0f/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\) \+ FlowLift/);
 assert.match(source,/CalculateTangentsForMesh\(Vertices, Triangles, UVs, Normals, Tangents\)/);
 assert.match(source,/SetScalarParameterValue\(TEXT\("Roughness"\), 0\.18f\)/);
});


test('Unreal alpine road bridge builds a collision-enabled arched deck and five piers',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeDeck/);
 assert.match(header,/BridgePiers/);
 assert.match(header,/BuildRoadBridge/);
 assert.match(source,/constexpr float SpanRise = 235\.0f/);
 assert.match(source,/BridgeDeck->SetCollisionEnabled\(ECollisionEnabled::QueryAndPhysics\)/);
 assert.match(source,/constexpr int32 PierCount = 5/);
 assert.match(source,/Pier->SetCollisionEnabled\(ECollisionEnabled::QueryAndPhysics\)/);
 assert.match(source,/TEXT\("\/Engine\/BasicShapes\/Cube\.Cube"\)/);
});


test('alpine bridge has two continuous collision-enabled steel railings',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeRailings/);
 assert.match(source,/for \(int32 RailSide = 0; RailSide < 2; \+\+RailSide\)/);
 assert.match(source,/const FVector Up = FVector::UpVector \* 72\.0f/);
 assert.match(source,/Rail->CreateMeshSection_LinearColor/);
 assert.match(source,/Rail->SetCollisionEnabled\(ECollisionEnabled::QueryAndPhysics\)/);
 assert.match(source,/SetScalarParameterValue\(TEXT\("Metallic"\), 0\.62f\)/);
});


test('Unreal editor validation script checks native actors and captures viewport evidence',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/validate_macro_drift_unreal.py');
 assert.match(script,/EXPECTED_ACTORS/);
 assert.match(script,/MacroDriftWorldBuilder/);
 assert.match(script,/MacroDriftWeatherController/);
 assert.match(script,/get_all_level_actors/);
 assert.match(script,/take_high_res_screenshot\(1920, 1080, SCREENSHOT_PATH\)/);
 assert.match(script,/screenshot_captured/);
 assert.match(script,/validation_report\.json/);
});

test('Unreal Editor material authoring script creates parameterized road water ground concrete and steel graphs',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 for(const material of ['M_Road_Asphalt','M_AlpineGround','M_WaterSurface','M_Concrete','M_BridgeSteel']) assert.ok(script.includes(material),material);
 assert.match(script,/MaterialExpressionLinearInterpolate/);
 assert.match(script,/DryColor/);
 assert.match(script,/WetColor/);
 assert.match(script,/Wetness/);
 assert.match(script,/MP_ROUGHNESS/);
 assert.match(script,/recompile_material/);
 assert.match(script,/save_loaded_asset/);
});


test('Unreal Editor material validation checks generated assets and required parameter graphs',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/validate_macro_drift_materials.py');
 for(const name of ['M_Road_Asphalt','M_AlpineGround','M_WaterSurface','M_Concrete','M_BridgeSteel']) assert.ok(script.includes(name),name);
 assert.match(script,/get_editor_property\("expressions"\)/);
 assert.match(script,/required_parameters/);
 assert.match(script,/REQUIRED_EXPRESSION_CLASSES/);
 assert.match(script,/MaterialExpressionVertexColor/);
 assert.match(script,/MaterialExpressionComponentMask/);
 assert.match(script,/found_expression_classes/);
 assert.match(script,/missing_expression_classes/);
 assert.match(script,/missing_assets/);
 assert.match(script,/material_validation_report\.json/);
 assert.match(script,/raise RuntimeError/);
});


test('three alpine waterfall ribbons are generated with curved double-sided flow surfaces',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineWaterfalls/);
 assert.match(header,/BuildAlpineWaterfalls/);
 assert.match(source,/BuildAlpineWaterfalls\(\)/);
 assert.match(source,/constexpr int32 FallCount = 3/);
 assert.match(source,/constexpr int32 Segments = 28/);
 assert.match(source,/const float Curl = FMath::Sin/);
 assert.match(source,/DropHeight = 520\.0f/);
 assert.match(source,/Triangles\.Add\(A \+ 2\); Triangles\.Add\(A \+ 1\); Triangles\.Add\(A\)/);
 assert.match(source,/AlpineWaterfalls\.Add\(Fall\)/);
});


test('three terrain-conforming waterfall plunge pools are generated with radial ripple profiles',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/WaterfallPools/);
 assert.match(header,/BuildWaterfallPools/);
 assert.match(source,/BuildWaterfallPools\(\)/);
 assert.match(source,/constexpr int32 PoolCount = 3/);
 assert.match(source,/constexpr int32 RadialSegments = 40/);
 assert.match(source,/const float Ripple = 1\.0f/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\) \+ 17\.0f/);
 assert.match(source,/WaterfallPools\.Add\(Pool\)/);
});


test('bridge receives eight transverse expansion joint strips with metallic material',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeExpansionJoints/);
 assert.match(source,/constexpr int32 JointCount = 8/);
 assert.match(source,/BridgeExpansionJoints\.Reset\(\)/);
 assert.match(source,/JointMaterial->SetScalarParameterValue\(TEXT\("Metallic"\), 0\.72f\)/);
 assert.match(source,/JointTriangles\.Add\(0\)/);
 assert.match(source,/BridgeExpansionJoints\.Add\(Joint\)/);
});


test('waterfall outlets receive irregular terrain-conforming foam apron rings',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/WaterfallFoam/);
 assert.match(header,/BuildWaterfallFoam/);
 assert.match(source,/constexpr int32 FoamCount = 3/);
 assert.match(source,/constexpr int32 Segments = 36/);
 assert.match(source,/const float Lobe = 1\.0f/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\) \+ 25\.0f/);
 assert.match(source,/WaterfallFoam\.Add\(Foam\)/);
});


test('arched bridge receives diagonal cross-bracing on both sides',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeCrossBraces/);
 assert.match(source,/constexpr int32 BraceBays = 10/);
 assert.match(source,/const FVector Endpoints\[2\]\[2\]/);
 assert.match(source,/Brace->SetWorldRotation\(Delta\.Rotation\(\)\)/);
 assert.match(source,/BridgeCrossBraces\.Add\(Brace\)/);
});


test('bridge expansion-joint source has valid line breaks and deck has segmented steel girders',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeGirders/);
 assert.match(source,/constexpr int32 GirderBays = 18/);
 assert.match(source,/constexpr int32 GirderCount = 4/);
 assert.match(source,/BridgeGirders\.Add\(Girder\)/);
 assert.equal(source.includes('\\n'),false,'C++ source must not contain escaped newline text');
});


test('arched bridge steel railings receive regenerated vertical baluster posts',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> BridgeRailingPosts/);
 assert.match(source,/constexpr int32 RailingPostCount = 37/);
 assert.match(source,/for \(int32 SideIndex = 0; SideIndex < 2; \+\+SideIndex\)/);
 assert.match(source,/PostTransform\(FRotator::ZeroRotator/);
 assert.match(source,/BridgeRailingPosts->AddInstanceWorldSpace\(PostTransform\)/);
});


test('bridge railing balusters use one instanced component rather than dozens of individual draw components',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/UInstancedStaticMeshComponent> BridgeRailingPosts/);
 assert.match(source,/NewObject<UInstancedStaticMeshComponent>\(this\)/);
 assert.match(source,/constexpr int32 RailingPostCount = 37/);
 assert.match(source,/BridgeRailingPosts->AddInstanceWorldSpace\(PostTransform\)/);
 assert.match(source,/BridgeRailingPosts->DestroyComponent\(\)/);
});


test('arched bridge receives instanced drainage scupper grates along both deck edges',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeScupperGrates/);
 assert.match(source,/constexpr int32 ScupperStations = 18/);
 assert.match(source,/BridgeScupperGrates->AddInstanceWorldSpace\(GrateTransform\)/);
 assert.match(source,/BridgeScupperGrates->DestroyComponent\(\)/);
});


test('bridge structural braces and girders use instanced components rather than per-segment actors',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> BridgeCrossBraces/);
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> BridgeGirders/);
 assert.match(source,/BridgeCrossBraces->AddInstanceWorldSpace\(BraceTransform\)/);
 assert.match(source,/BridgeGirders->AddInstanceWorldSpace\(GirderTransform\)/);
 const braceRegion=source.slice(source.indexOf('constexpr int32 BraceBays'),source.indexOf('// Four longitudinal steel girders'));
 const girderRegion=source.slice(source.indexOf('constexpr int32 GirderBays'),source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting'));
 assert.doesNotMatch(braceRegion,/NewObject<UStaticMeshComponent>/);
 assert.doesNotMatch(girderRegion,/NewObject<UStaticMeshComponent>/);
});


test('arched bridge adds instanced transverse under-deck cross beams',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/BridgeCrossBeams/);
 assert.match(source,/constexpr int32 CrossBeamCount = 17/);
 assert.match(source,/BridgeCrossBeams->AddInstanceWorldSpace\(BeamTransform\)/);
 assert.match(source,/BridgeCrossBeams->DestroyComponent\(\)/);
});


test('waterfall plunge pools use layered radial surface ripples instead of a single flat fan',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const poolRegion=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallPools()'),source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallFoam()'));
 assert.match(poolRegion,/constexpr int32 RippleRings = 5/);
 assert.match(poolRegion,/const float RippleLift = FMath::Sin\(RipplePhase\)/);
 assert.match(poolRegion,/for \(int32 Ring = 1; Ring < RippleRings; \+\+Ring\)/);
 assert.match(poolRegion,/Pool->CreateMeshSection_LinearColor/);
});


test('waterfall plunge pools receive lightweight instanced splash spray accents',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const foamRegion=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallFoam()'),source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()'));
 assert.match(header,/WaterfallSpray/);
 assert.match(foamRegion,/constexpr int32 DropletsPerPlume = 24/);
 assert.match(foamRegion,/WaterfallSpray->AddInstanceWorldSpace\(DropletTransform\)/);
 assert.match(foamRegion,/WaterfallSpray->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});


test('cinematic alpine lighting adds cool skylight fill and bounded volumetric depth',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/SetVolumetricScatteringIntensity\(0\.8f\)/);
 assert.match(source,/SetLowerHemisphereColor/);
 assert.match(source,/SetIndirectLightingIntensity\(1\.1f\)/);
 assert.match(source,/SetStartDistance\(9000\.0f\)/);
 assert.match(source,/SetVolumetricFogViewDistance\(24000\.0f\)/);
 assert.match(source,/SetVolumetricFogExtinctionScale\(0\.72f\)/);
 assert.match(source,/SetVolumetricFogScatteringDistribution\(0\.25f\)/);
});


test('alpine road corridor receives paired instanced terrain-conforming rock outcrops',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineRockOutcrops/);
 assert.match(header,/void BuildAlpineRockOutcrops\(\)/);
 assert.match(source,/BuildAlpineRockOutcrops\(\);/);
 assert.match(source,/constexpr int32 RockStations = 48/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\)/);
 assert.match(source,/AlpineRockOutcrops->AddInstanceWorldSpace\(RockTransform\)/);
 assert.match(source,/AlpineRockOutcrops->SetCollisionEnabled\(ECollisionEnabled::QueryAndPhysics\)/);
});


test('alpine corridor gains terrain-following layered conifer trunks and canopies',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineConiferTrunks/);
 assert.match(header,/AlpineConiferCanopies/);
 assert.match(source,/BuildAlpineConifers\(\);/);
 assert.match(source,/constexpr int32 TreeStations = 34/);
 assert.match(source,/constexpr int32 CanopyLayers = 3/);
 assert.match(source,/SampleTerrainHeight\(GroundPoint\.X, GroundPoint\.Y\)/);
 assert.match(source,/AlpineConiferCanopies->AddInstanceWorldSpace\(FTransform\(Yaw/);
});


test('alpine roadside understory adds terrain-following instanced groundcover without collision',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineUnderstory/);
 assert.match(source,/BuildAlpineUnderstory\(\);/);
 assert.match(source,/constexpr int32 GroundcoverStations = 116/);
 assert.match(source,/for \(int32 Cluster = 0; Cluster < 3; \+\+Cluster\)/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\)/);
 assert.match(source,/AlpineUnderstory->AddInstanceWorldSpace\(ClusterTransform\)/);
 assert.match(source,/AlpineUnderstory->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});


test('alpine forest gains terrain-following fallen timber with a shared non-blocking instance component',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineFallenTimber/);
 assert.match(source,/BuildFallenTimber\(\);/);
 assert.match(source,/constexpr int32 LogCount = 54/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\)/);
 assert.match(source,/AlpineFallenTimber->AddInstanceWorldSpace\(LogTransform\)/);
 assert.match(source,/AlpineFallenTimber->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});


test('alpine conifer canopies receive deterministic per-instance wind sway at runtime',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/virtual void Tick\(float DeltaSeconds\) override/);
 assert.match(header,/TArray<FTransform> AlpineCanopyRestTransforms/);
 assert.match(header,/TArray<float> AlpineCanopyWindPhases/);
 assert.match(source,/PrimaryActorTick\.bCanEverTick = true/);
 assert.match(source,/void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind\(float DeltaSeconds\)/);
 assert.match(source,/AlpineCanopyRestTransforms\.Add\(CanopyTransform\)/);
 assert.match(source,/AlpineCanopyWindPhases\.Add\(Phase \* 0\.37f \+ float\(Layer\) \* 1\.19f\)/);
 assert.match(source,/UpdateInstanceTransform\(Index, Animated, true, false, true\)/);
});


test('alpine foliage and fallen timber use distance-based instance culling for PC scene scalability',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/AlpineConiferCanopies->SetCullDistances\(18000, 52000\)/);
 assert.match(source,/AlpineUnderstory->SetCullDistances\(6500, 19000\)/);
 assert.match(source,/AlpineFallenTimber->SetCullDistances\(9000, 26000\)/);
});


test('alpine instance families receive deterministic per-instance material variation',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const material=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 for(const name of ['AlpineRockOutcrops','AlpineConiferTrunks','AlpineConiferCanopies','AlpineUnderstory','AlpineFallenTimber']){
  assert.match(source,new RegExp(name+'->SetNumCustomDataFloats\\(1\\)'));
  assert.match(source,new RegExp(name+'->SetCustomDataValue'));
 }
 assert.match(material,/MaterialExpressionPerInstanceCustomData/);
 assert.match(material,/data_index", 0/);
 assert.match(material,/MP_BASE_COLOR/);
 assert.match(material,/MaterialExpressionVertexColor/);
 assert.match(material,/vertex_tinted/);
 assert.match(material,/connect\(varied_tint, "", vertex_tinted, "A"\)/);
 assert.match(material,/connect\(vertex_color, "", vertex_tinted, "B"\)/);
 assert.match(material,/connect_material_property\(vertex_tinted, "", unreal\.MaterialProperty\.MP_BASE_COLOR\)/);
 assert.match(material,/varied_roughness/);
 assert.match(material,/connect\(instance_variation, "", varied_roughness, "B"\)/);
 assert.match(material,/MP_ROUGHNESS/);
 assert.match(material,/MaterialExpressionSaturate/);
 assert.match(material,/bounded_roughness/);
 assert.match(material,/connect\(varied_roughness, "", bounded_roughness, "Input"\)/);
 assert.match(material,/connect_material_property\(bounded_roughness, "", unreal\.MaterialProperty\.MP_ROUGHNESS\)/);
 assert.match(material,/MaterialExpressionComponentMask/);
 assert.match(material,/vertex_roughness\.set_editor_property\("a", True\)/);
 assert.match(material,/connect\(vertex_color, "", vertex_roughness, "Input"\)/);
 assert.match(material,/connect\(varied_roughness, "", biome_roughness, "A"\)/);
 assert.match(material,/connect\(vertex_roughness, "", biome_roughness, "B"\)/);
 assert.match(material,/connect\(biome_roughness, "", bounded_roughness, "Input"\)/);
});


test('wind-reactive canopy batches instance transform changes into one render-state refresh',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind');
 const end=source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineUnderstory',start);
 const wind=source.slice(start,end);
 assert.match(wind,/UpdateInstanceTransform\\(Index, Animated, true, false, true\\)/);
 assert.match(wind,/MarkRenderStateDirty\\(\\)/);
 assert.ok(wind.indexOf('MarkRenderStateDirty()')>wind.indexOf('UpdateInstanceTransform'));
});


test('alpine terrain vertex colours stratify exposed rock and high-altitude snow by slope',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const float GradientX = \(SampleTerrainHeight\(WX \+ Step, WY\) - SampleTerrainHeight\(WX - Step, WY\)\) \/ \(2\.0f \* Step\)/);
 assert.match(source,/const float GradientY = \(SampleTerrainHeight\(WX, WY \+ Step\) - SampleTerrainHeight\(WX, WY - Step\)\) \/ \(2\.0f \* Step\)/);
 assert.match(source,/FMath::SmoothStep\(0\.24f, 0\.92f/);
 assert.match(source,/const FLinearColor ExposedRock/);
 assert.match(source,/const float SnowBlend = FMath::SmoothStep\(0\.76f, 0\.98f, AltitudeBlend\)/);
 assert.match(source,/FMath::Lerp\(Stratified, FLinearColor\(0\.72f, 0\.78f, 0\.82f, 1\.0f\), SnowBlend\)/);
 assert.match(source,/const float MineralGrain = FMath::Sin/);
 assert.match(source,/const float FineGrain = FMath::Sin/);
 assert.match(source,/const float MineralStrength = 1\.0f \+ MineralGrain \* 0\.045f \+ FineGrain \* 0\.018f/);
 assert.match(source,/const FLinearColor Mottled = Stratified \* MineralStrength/);
 assert.match(source,/FMath::Lerp\(Mottled, FLinearColor/);
 assert.match(source,/const float GroundRoughness = FMath::Lerp\(0\.96f, 0\.82f, SlopeBlend\)/);
 assert.match(source,/TerrainColour\.A = FMath::Lerp\(GroundRoughness, 0\.68f, SnowBlend\)/);
 assert.match(source,/Colours\.Add\(TerrainColour\)/);
});


test('waterfall pools build broken-up shallow foam around the outer waterline',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const float FoamEdge = FMath::SmoothStep\(0\.68f, 1\.0f, RadialAlpha\)/);
 assert.match(source,/const float FoamBreakup = 0\.72f \+ 0\.28f \* FMath::Sin\(Angle \* 9\.0f/);
 assert.match(source,/const float FoamTint = FoamEdge \* FoamBreakup \* 0\.24f/);
 assert.match(source,/const float WaterRoughness = FMath::Lerp\(0\.88f, 0\.98f, FoamEdge \* FoamBreakup\)/);
 assert.match(source,/Colours\.Add\(FLinearColor\(0\.12f \+ FoamTint/);
});


test('waterfall pools combine concentric ripples with a directional flow wave',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const float FlowRipple = FMath::Sin\(Angle \* 2\.0f - RadialAlpha \* 12\.0f/);
 assert.match(source,/FMath::Sin\(RipplePhase\) \* 1\.35f \+ FlowRipple \* 0\.72f/);
 assert.match(source,/const float RippleLift = \(FMath::Sin\(RipplePhase\)/);
});


test('waterfall foam sheets gain multi-frequency edge breakup and variable opacity',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/0\.035f \* FMath::Sin\(Angle \* 13\.0f/);
 assert.match(source,/const float FoamBreakup = 0\.5f \+ 0\.5f \* FMath::Sin\(Angle \* 5\.0f/);
 assert.match(source,/const float InnerOpacity = FMath::Lerp\(0\.24f, 0\.52f, FoamBreakup\)/);
 assert.match(source,/const float OuterOpacity = FMath::Lerp\(0\.28f, 0\.76f, FoamBreakup\)/);
 assert.match(source,/const float FoamBrightness = FMath::Lerp\(0\.88f, 1\.0f, FoamBreakup\)/);
});


test('waterfall spray plumes taper droplet scale and drift with height while distance culling',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/WaterfallSpray->SetCullDistances\(9000, 26000\)/);
 assert.match(source,/const float HeightAlpha = FMath::Frac\(float\(Droplet\) \* 0\.414214f \+ 0\.17f\)/);
 assert.match(source,/const float PlumeSpread = FMath::Lerp\(0\.62f, 1\.0f, HeightAlpha\)/);
 assert.match(source,/const float WindDrift = HeightAlpha \* \(38\.0f \+ 14\.0f \* float\(PlumeIndex\)\)/);
 assert.match(source,/FMath::Lerp\(1\.0f, 0\.72f, HeightAlpha\)/);
});


test('alpine streams gain terrain-conforming paired instanced stone banks with distance culling',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineStreamBankStones/);
 assert.match(header,/void BuildAlpineStreamBanks\(\)/);
 assert.match(source,/BuildAlpineStreamBanks\(\);/);
 assert.match(source,/constexpr int32 BankStations = 72/);
 assert.match(source,/AlpineStreamBankStones->SetCullDistances\(11000, 30000\)/);
 assert.match(source,/AlpineStreamBankStones->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\)/);
 assert.match(source,/AlpineStreamBankStones->AddInstanceWorldSpace\(StoneTransform\)/);
 assert.match(source,/AlpineStreamBankStones->SetCustomDataValue\(Instance, 0/);
});


test('three alpine streams receive sparse terrain-following riparian reed clumps',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RiparianReeds/);
 assert.match(header,/void BuildRiparianReeds\(\)/);
 assert.match(source,/BuildRiparianReeds\(\);/);
 assert.match(source,/constexpr int32 ReedStations = 54/);
 assert.match(source,/RiparianReeds->SetCullDistances\(7000, 19000\)/);
 assert.match(source,/RiparianReeds->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const float Height = 42\.0f/);
 assert.match(source,/SampleTerrainHeight\(Point\.X, Point\.Y\)/);
 assert.match(source,/RiparianReeds->AddInstanceWorldSpace\(ReedTransform\)/);
});


test('alpine streams gain terrain-sampled wet gravel margins on both banks',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineStreamWetMargins/);
 assert.match(header,/void BuildAlpineStreamWetMargins\(\)/);
 assert.match(source,/BuildAlpineStreamWetMargins\(\);/);
 assert.match(source,/constexpr int32 Samples = 180/);
 assert.match(source,/const float OuterWidth = InnerWidth \+ 48\.0f/);
 assert.match(source,/SampleTerrainHeight\(Inner\.X, Inner\.Y\)/);
 assert.match(source,/SampleTerrainHeight\(Outer\.X, Outer\.Y\)/);
 assert.match(source,/Margin->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/Dynamic->SetScalarParameterValue\(TEXT\("Roughness"\), 0\.64f\)/);
 assert.match(source,/AlpineStreamWetMargins\.Add\(Margin\)/);
});


test('alpine stream channels receive sparse flow-aligned riffle highlights',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineStreamRiffles/);
 assert.match(header,/void BuildAlpineStreamRiffles\(\)/);
 assert.match(source,/BuildAlpineStreamRiffles\(\);/);
 assert.match(source,/constexpr int32 RiffleStations = 36/);
 assert.match(source,/AlpineStreamRiffles->SetCullDistances\(6500, 18000\)/);
 assert.match(source,/AlpineStreamRiffles->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const FVector Forward = \(After - Before\)\.GetSafeNormal2D\(\)/);
 assert.match(source,/AlpineStreamRiffles->AddInstanceWorldSpace\(RiffleTransform\)/);
});


test('wet gravel margin topology stitches each bank independently',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const int32 A = Sample \* 4/);
 assert.match(source,/const int32 Bank = A \+ Edge \* 2/);
 assert.match(source,/const int32 NextBank = Bank \+ 4/);
});


test('waterfall impact zones receive distance-culled instanced mist plumes',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> WaterfallImpactMist/);
 assert.match(header,/void BuildWaterfallImpactMist\(\)/);
 assert.match(source,/BuildWaterfallImpactMist\(\);/);
 assert.match(source,/constexpr int32 MistPuffsPerFall = 42/);
 assert.match(source,/WaterfallImpactMist->SetCullDistances\(8000, 21000\)/);
 assert.match(source,/WaterfallImpactMist->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const float HeightAlpha = float\(Puff % 7\) \/ 6\.0f/);
 assert.match(source,/WaterfallImpactMist->AddInstanceWorldSpace\(MistTransform\)/);
});


test('waterfall impact zones receive sparse upward splash droplets',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> WaterfallImpactDroplets/);
 assert.match(header,/void BuildWaterfallImpactDroplets\(\)/);
 assert.match(source,/BuildWaterfallImpactDroplets\(\);/);
 assert.match(source,/constexpr int32 DropletsPerFall = 28/);
 assert.match(source,/WaterfallImpactDroplets->SetCullDistances\(7500, 19000\)/);
 assert.match(source,/WaterfallImpactDroplets->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const float Lift = 34\.0f/);
 assert.match(source,/WaterfallImpactDroplets->AddInstanceWorldSpace\(DropletTransform\)/);
});


test('waterfall impact effects anchor to sampled terrain fall height',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const FVector Impact\(Top\.X, Top\.Y, TopZ - DropHeight\)/);
});


test('waterfall pool rims receive terrain-seated instanced stone clusters',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> WaterfallPoolRimStones/);
 assert.match(header,/void BuildWaterfallPoolRimStones\(\)/);
 assert.match(source,/BuildWaterfallPoolRimStones\(\);/);
 assert.match(source,/constexpr int32 StonesPerPool = 34/);
 assert.match(source,/WaterfallPoolRimStones->SetCullDistances\(9500, 26000\)/);
 assert.match(source,/WaterfallPoolRimStones->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const float TerrainZ = SampleTerrainHeight\(Position\.X, Position\.Y\)/);
 assert.match(source,/WaterfallPoolRimStones->AddInstanceWorldSpace\(Transform\)/);
});


test('plunge pools receive sparse flow-biased whitewater surface flecks',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> PlungePoolWhitewaterFlecks/);
 assert.match(header,/void BuildPlungePoolWhitewaterFlecks\(\)/);
 assert.match(source,/BuildPlungePoolWhitewaterFlecks\(\);/);
 assert.match(source,/constexpr int32 FlecksPerPool = 46/);
 assert.match(source,/PlungePoolWhitewaterFlecks->SetCullDistances\(7000, 18500\)/);
 assert.match(source,/PlungePoolWhitewaterFlecks->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/const float WakeBias = FMath::Lerp\(-0\.18f, 0\.34f/);
 assert.match(source,/PlungePoolWhitewaterFlecks->AddInstanceWorldSpace/);
});


test('high alpine snowdrifts are stratified by elevation and terrain slope',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> HighAlpineSnowdrifts/);
 assert.match(header,/void BuildHighAlpineSnowdrifts\(\)/);
 assert.match(source,/BuildHighAlpineSnowdrifts\(\);/);
 assert.match(source,/constexpr int32 GridSamples = 27/);
 assert.match(source,/if \(GroundZ < 820\.0f\) continue/);
 assert.match(source,/if \(Slope > 0\.72f\) continue/);
 assert.match(source,/HighAlpineSnowdrifts->SetCullDistances\(16000, 42000\)/);
 assert.match(source,/HighAlpineSnowdrifts->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/HighAlpineSnowdrifts->AddInstanceWorldSpace/);
});


test('alpine talus scree is distributed across elevated moderate-to-steep slopes',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineTalusScree/);
 assert.match(header,/void BuildAlpineTalusScree\(\)/);
 assert.match(source,/BuildAlpineTalusScree\(\);/);
 assert.match(source,/constexpr int32 GridSamples = 25/);
 assert.match(source,/GroundZ < 300\.0f \|\| GroundZ > 1180\.0f/);
 assert.match(source,/Slope < 0\.34f \|\| Slope > 1\.25f/);
 assert.match(source,/AlpineTalusScree->SetCullDistances\(14500, 38000\)/);
 assert.match(source,/AlpineTalusScree->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/AlpineTalusScree->AddInstanceWorldSpace/);
});


test('alpine rock strata shelves follow contour lines across exposed slopes',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineRockStrata/);
 assert.match(header,/void BuildAlpineRockStrata\(\)/);
 assert.match(source,/BuildAlpineRockStrata\(\);/);
 assert.match(source,/constexpr int32 GridSamples = 29/);
 assert.match(source,/Slope < 0\.42f \|\| Slope > 1\.18f/);
 assert.match(source,/const float ContourYaw = FMath::RadiansToDegrees\(FMath::Atan2\(-GradientX, GradientY\)\)/);
 assert.match(source,/for \(int32 Layer = 0; Layer < 3; \+\+Layer\)/);
 assert.match(source,/AlpineRockStrata->SetCullDistances\(18000, 46000\)/);
 assert.match(source,/AlpineRockStrata->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/AlpineRockStrata->AddInstanceWorldSpace/);
});


test('cinematic alpine lighting adds softer solar source and restrained color grade',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/Sun->SetSourceAngle\(0\.72f\)/);
 assert.match(source,/Sun->SetAtmosphereSunLight\(true\)/);
 assert.match(source,/SetVolumetricScatteringIntensity\(1\.05f\)/);
 assert.match(source,/SetVolumetricFogScatteringDistribution\(0\.42f\)/);
 assert.match(source,/SetVolumetricFogAlbedo\(FColor\(184, 202, 218, 255\)\)/);
 assert.match(source,/bOverride_ColorSaturation = true/);
 assert.match(source,/ColorSaturation = FVector4\(1\.04f, 1\.02f, 0\.98f, 1\.0f\)/);
 assert.match(source,/bOverride_ColorContrast = true/);
 assert.match(source,/WhiteTemp = 5900\.0f/);
});


test('wind-scoured snow streaks align to prevailing wind on gentle high alpine terrain',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> WindScouredSnowStreaks/);
 assert.match(header,/void BuildWindScouredSnowStreaks\(\)/);
 assert.match(source,/BuildWindScouredSnowStreaks\(\);/);
 assert.match(source,/constexpr int32 GridSamples = 31/);
 assert.match(source,/GroundZ < 850\.0f/);
 assert.match(source,/if \(Slope > 0\.62f\) continue/);
 assert.match(source,/const FVector PrevailingWind\(0\.86f, -0\.51f, 0\.0f\)/);
 assert.match(source,/WindScouredSnowStreaks->SetCullDistances\(17000, 44000\)/);
 assert.match(source,/WindScouredSnowStreaks->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/WindScouredSnowStreaks->AddInstanceWorldSpace/);
});


test('high alpine blue ice exposures are stratified by elevation and slope',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> HighAlpineBlueIce/);
 assert.match(header,/void BuildHighAlpineBlueIce\(\)/);
 assert.match(source,/BuildHighAlpineBlueIce\(\);/);
 assert.match(source,/constexpr int32 GridSamples = 33/);
 assert.match(source,/GroundZ < 1040\.0f/);
 assert.match(source,/Slope < 0\.16f \|\| Slope > 0\.86f/);
 assert.match(source,/HighAlpineBlueIce->SetCullDistances\(19000, 48000\)/);
 assert.match(source,/HighAlpineBlueIce->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/HighAlpineBlueIce->AddInstanceWorldSpace/);
});


test('authored alpine rock, blue ice and wind-scoured snow materials are wired to world components',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const materialScript=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(source,/M_AlpineRockStrata\.M_AlpineRockStrata/);
 assert.match(source,/M_HighAlpineBlueIce\.M_HighAlpineBlueIce/);
 assert.match(source,/M_WindScouredSnow\.M_WindScouredSnow/);
 assert.match(materialScript,/def layered_noise_surface\(/);
 assert.match(materialScript,/unreal\.MaterialExpressionNoise/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_AlpineRockStrata"/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_HighAlpineBlueIce"/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_WindScouredSnow"/);
 assert.match(materialScript,/MaterialExpressionLinearInterpolate/);
});


test('high alpine snowdrift and talus components use dedicated authored material assets',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const materialScript=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(source,/M_HighAlpineSnowdrift\.M_HighAlpineSnowdrift/);
 assert.match(source,/M_AlpineTalusScree\.M_AlpineTalusScree/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_HighAlpineSnowdrift"/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_AlpineTalusScree"/);
});


test('alpine cliff outcrops use dedicated layered rock material',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const materialScript=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(source,/M_AlpineCliffRock\.M_AlpineCliffRock/);
 assert.match(materialScript,/layered_noise_surface\(\s*"M_AlpineCliffRock"/);
});


test('alpine weather transitions expose a clamped control and smoothly blend fog, sun, skylight and grade',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/SetAlpineWeatherIntensity\(float Intensity\)/);
 assert.match(source,/TargetWeatherIntensity = FMath::Clamp\(Intensity, 0\.0f, 1\.0f\)/);
 assert.match(source,/CurrentWeatherIntensity, TargetWeatherIntensity, DeltaSeconds, 0\.22f/);
 assert.match(source,/SetFogDensity\(FMath::Lerp\(0\.0065f, 0\.018f, Weather\)\)/);
 assert.match(source,/SetIntensity\(FMath::Lerp\(100000\.0f, 42000\.0f, Weather\)\)/);
 assert.match(source,/SetVolumetricFogExtinctionScale\(FMath::Lerp\(0\.72f, 1\.65f, Weather\)\)/);
 assert.match(source,/PostProcess->Settings\.ColorSaturation = FMath::Lerp/);
 assert.match(source,/UpdateAlpineWeather\(DeltaSeconds\)/);
});


test('alpine storm intensity gradually drives road wetness and puddle response without per-frame material churn',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const float RainSoak = FMath::SmoothStep\(0\.12f, 0\.82f, Weather\)/);
 assert.match(source,/FMath::Abs\(CurrentRoadWetness - RainSoak\) > 0\.018f/);
 assert.match(source,/SetRoadWetness\(RainSoak\)/);
});


test('storm weather intensifies alpine canopy gust speed and sway amplitude',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/const float StormWind = FMath::Lerp\(1\.0f, 1\.85f, CurrentWeatherIntensity\)/);
 assert.match(source,/\) \* StormWind;/);
 assert.match(source,/\* StormWind;/);
});


test('alpine terrain height includes four soft meandering tributary erosion channels',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/float DrainageCut = 0\.0f/);
 assert.match(source,/Channel < 4/);
 assert.match(source,/FMath::SmoothStep\(175\.0f, 520\.0f, Valley\)/);
 assert.match(source,/FMath::Exp\(-FMath::Square\(Distance \/ 92\.0f\)\)/);
 assert.match(source,/return Broad \+ Ridge \+ Detail \+ ValleyCut \* 1450\.0f - DrainageCut/);
});


test('alpine stream materials respond to weather intensity with throttled water tint and roughness updates',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineStreamMaterials/);
 assert.match(source,/AlpineStreamMaterials\.Add\(Dynamic\)/);
 assert.match(source,/CurrentStreamStormResponse - Weather\) > 0\.012f/);
 assert.match(source,/const FLinearColor StormWater/);
 assert.match(source,/SetScalarParameterValue\(TEXT\("Roughness"\),\s*FMath::Lerp\(0\.18f, 0\.32f, Weather\)\)/);
});


test('road puddles still follow wetness when optional road dynamic material is unavailable',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::SetRoadWetness(float Wetness)');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::',start+10);
 const method=source.slice(start,end);
 assert.match(method,/if \(RoadDynamicMaterial\)/);
 assert.match(method,/if \(RoadPuddles\[Index\]\)/);
 assert.ok(method.indexOf('if (RoadDynamicMaterial)') < method.indexOf('const float PuddleScale'));
 assert.match(method,/SetVisibility\(CurrentRoadWetness > 0\.015f, true\)/);
});


test('high-end PC terrain geometry defaults to a denser grid with an explicit scalability ceiling',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/ClampMin="64", ClampMax="320"/);
 assert.match(header,/int32 TerrainResolution = 241/);
 assert.match(source,/FMath::Clamp\(TerrainResolution, 64, 320\)/);
 assert.match(source,/Vertices\.Reserve\(N \* N\)/);
 assert.match(source,/Triangles\.Reserve\(\(N - 1\) \* \(N - 1\) \* 6\)/);
});


test('alpine terrain gains altitude-masked multi-scale rock microrelief without changing valley drainage',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('float AMacroDriftWorldBuilder::SampleTerrainHeight');
 const end=source.indexOf('\nFVector AMacroDriftWorldBuilder::SampleRoadCenter',start);
 const sampler=source.slice(start,end);
 assert.match(sampler,/const float RockMask = FMath::SmoothStep\(260\.0f, 820\.0f, BaseHeight\)/);
 assert.match(sampler,/const float RibField = FMath::Sin/);
 assert.match(sampler,/const float RibDetail = FMath::Sin/);
 assert.match(sampler,/const float FineRockGrain = FMath::Sin/);
 assert.match(sampler,/return BaseHeight \+ RockRelief/);
 assert.match(sampler,/DrainageCut = FMath::Max\(DrainageCut, Incision\)/);
});


test('layered alpine materials use continuous world-space noise coordinates rather than local UV islands',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(script,/MaterialExpressionWorldPosition/);
 assert.match(script,/scaled_position/);
 assert.match(script,/connect\(world_position, "", scaled_position, "A"\)/);
 assert.match(script,/connect\(scaled_position, "", noise, "Position"\)/);
 assert.doesNotMatch(script,/connect\(uv, "", scaled_uv, "A"\)/);
});


test('alpine rock relief intensity and elevation threshold are exposed as bounded editor controls',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineRockReliefStrength = 1\.0f/);
 assert.match(header,/AlpineRockReliefElevationStart = 260\.0f/);
 assert.match(header,/ClampMax="2\.0"/);
 assert.match(source,/FMath::Clamp\(AlpineRockReliefElevationStart, 0\.0f, 3000\.0f\)/);
 assert.match(source,/FMath::Clamp\(AlpineRockReliefStrength, 0\.0f, 2\.0f\)/);
});


test('layered alpine PBR materials derive bounded roughness variation from world-space noise',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(script,/RoughnessVariation/);
 assert.match(script,/RoughnessNoiseCenter/);
 assert.match(script,/MaterialExpressionSubtract/);
 assert.match(script,/MaterialExpressionMultiply/);
 assert.match(script,/MaterialExpressionAdd/);
 assert.match(script,/MaterialExpressionSaturate/);
 assert.match(script,/connect\(centered_noise, "", rough_delta, "A"\)/);
 assert.match(script,/connect\(bounded_roughness, "", unreal\.MaterialProperty\.MP_ROUGHNESS\)/);
});


test('layered alpine materials combine broad and fine world-space noise for geological color variation',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_materials.py');
 assert.match(script,/MacroPatternScale/);
 assert.match(script,/MacroLayerBlend/);
 assert.match(script,/macro_noise/);
 assert.match(script,/blended_noise/);
 assert.match(script,/connect\(world_position, "", macro_position, "A"\)/);
 assert.match(script,/connect\(macro_position, "", macro_noise, "Position"\)/);
 assert.match(script,/connect\(blended_noise, "", layered_color, "Alpha"\)/);
 assert.match(script,/connect\(noise, "", centered_noise, "A"\)/);
});


test('cinematic alpine fog and bloom expose bounded editor art-direction controls',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/AlpineFogDensity = 0\.0065f/);
 assert.match(header,/AlpineFogStartDistance = 9000\.0f/);
 assert.match(header,/AlpineVolumetricFogViewDistance = 24000\.0f/);
 assert.match(header,/CinematicBloomIntensity = 0\.24f/);
 assert.match(source,/SetFogDensity\(FMath::Clamp\(AlpineFogDensity/);
 assert.match(source,/SetStartDistance\(FMath::Clamp\(AlpineFogStartDistance/);
 assert.match(source,/SetVolumetricFogViewDistance\(FMath::Clamp\(AlpineVolumetricFogViewDistance/);
 assert.match(source,/BloomIntensity = FMath::Clamp\(CinematicBloomIntensity/);
});


test('storm fog response derives from the editable clear-weather atmosphere controls',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/StormFogDensityBoost = 0\.0115f/);
 assert.match(header,/StormFogStartDistanceScale = 0\.2f/);
 assert.match(header,/StormFogExtinctionScale = 1\.65f/);
 assert.match(source,/BaseFogDensity = FMath::Clamp\(AlpineFogDensity/);
 assert.match(source,/BaseFogDensity \+ StormFogDensityBoost/);
 assert.match(source,/BaseFogStart = FMath::Clamp\(AlpineFogStartDistance/);
 assert.match(source,/BaseFogStart \* FMath::Clamp\(StormFogStartDistanceScale/);
 assert.match(source,/FMath::Clamp\(AlpineVolumetricFogViewDistance/);
 assert.match(source,/FMath::Clamp\(StormFogExtinctionScale/);
});


test('storm foliage gusts have bounded art controls and scale with weather intensity',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineUnderstory',start);
 const wind=source.slice(start,end);
 assert.match(header,/StormGustStrength = 0\.28f/);
 assert.match(header,/StormWindSpeedBoost = 0\.85f/);
 assert.match(header,/AlpineGustPeriod = 0\.31f/);
 assert.match(wind,/Weather \* FMath::Clamp\(StormWindSpeedBoost/);
 assert.match(wind,/Weather \* FMath::Clamp\(StormGustStrength/);
 assert.match(wind,/FMath::Clamp\(AlpineGustPeriod/);
 assert.match(wind,/MarkRenderStateDirty\(\)/);
});


test('alpine foliage transform updates use a bounded configurable cadence',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineUnderstory',start);
 const wind=source.slice(start,end);
 assert.match(header,/AlpineFoliageUpdateRate = 45\.0f/);
 assert.match(header,/FoliageWindUpdateAccumulator = 0\.0f/);
 assert.match(wind,/FMath::Clamp\(AlpineFoliageUpdateRate, 15\.0f, 120\.0f\)/);
 assert.match(wind,/FoliageWindUpdateAccumulator < UpdateInterval/);
 assert.match(wind,/WindDeltaSeconds \* StormWind/);
 assert.match(wind,/MarkRenderStateDirty\(\)/);
});


test('alpine snow distribution uses editable elevation, transition width and slope retention',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::BuildTerrain');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineRockOutcrops',start);
 const terrain=source.slice(start,end);
 assert.match(header,/AlpineSnowlineElevation = 1380\.0f/);
 assert.match(header,/AlpineSnowlineBlendWidth = 375\.0f/);
 assert.match(header,/AlpineSnowSlopeReduction = 0\.48f/);
 assert.match(terrain,/FMath::Clamp\(AlpineSnowlineElevation, 0\.0f, 5000\.0f\)/);
 assert.match(terrain,/FMath::Clamp\(AlpineSnowlineBlendWidth, 100\.0f, 3000\.0f\)/);
 assert.match(terrain,/FMath::Clamp\(AlpineSnowSlopeReduction, 0\.0f, 1\.0f\)/);
 assert.match(terrain,/const float SnowBlend = SnowElevationBlend \* SnowSlopeRetention/);
});


test('terrain generation caches a one-cell height halo and reuses it for central-difference gradients',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::BuildTerrain');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineRockOutcrops',start);
 const terrain=source.slice(start,end);
 assert.match(terrain,/const int32 SampleStride = N \+ 2/);
 assert.match(terrain,/HeightSamples\.SetNumUninitialized\(SampleStride \* SampleStride\)/);
 assert.match(terrain,/SampleY = -1; SampleY <= N/);
 assert.match(terrain,/SampleX = -1; SampleX <= N/);
 assert.match(terrain,/const float H = HeightSamples\[SampleIndex\]/);
 assert.match(terrain,/HeightSamples\[SampleIndex \+ 1\] - HeightSamples\[SampleIndex - 1\]/);
 assert.match(terrain,/HeightSamples\[SampleIndex \+ SampleStride\] - HeightSamples\[SampleIndex - SampleStride\]/);
 assert.doesNotMatch(terrain,/SampleTerrainHeight\(WX [+-] Step/);
});


test('foliage wind cadence retains fractional accumulator remainder across ticks',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineUnderstory',start);
 const wind=source.slice(start,end);
 assert.match(wind,/FoliageWindUpdateAccumulator = FMath::Min\(/);
 assert.match(wind,/FoliageWindUpdateAccumulator < UpdateInterval/);
 assert.match(wind,/FoliageWindUpdateAccumulator - UpdateInterval/);
 assert.doesNotMatch(wind,/FoliageWindUpdateAccumulator = 0\.0f/);
});


test('terrain visuals and driving collision use separate mesh resolutions',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> TerrainCollision/);
 assert.match(source,/GeneratedTerrainCollision/);
 assert.match(source,/Terrain->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/TerrainCollision->SetCollisionProfileName\(TEXT\("BlockAll"\)\)/);
 assert.match(source,/const int32 CollisionN = FMath::Clamp\([\s\S]*?FMath::RoundToInt\(float\(N\) \* CollisionScale\), 64, 192\)/);
 assert.match(source,/Terrain->CreateMeshSection_LinearColor\(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false\)/);
 assert.match(source,/TerrainCollision->CreateMeshSection\(0, CollisionVertices, CollisionTriangles/);
 assert.match(source,/CollisionTangents, true\)/);
});


test('terrain collision density is editor-tunable and safely bounded',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TerrainCollisionResolutionScale = 0\.5f/);
 assert.match(source,/FMath::Clamp\(TerrainCollisionResolutionScale, 0\.25f, 1\.0f\)/);
 assert.match(source,/FMath::RoundToInt\(float\(N\) \* CollisionScale\)/);
 assert.match(source,/FMath::Clamp\([\s\S]{0,120}64, 192\)/);
});


test('collision grid spans the full terrain bounds with consistent triangle winding',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('if (TerrainCollision)');
 const end=source.indexOf('\nvoid AMacroDriftWorldBuilder::BuildAlpineRockOutcrops',start);
 const collision=source.slice(start,end);
 assert.match(collision,/const float CollisionStep = \(WorldExtent \* 2\.0f\) \/ float\(CollisionN - 1\)/);
 assert.match(collision,/const float WX = -WorldExtent \+ X \* CollisionStep/);
 assert.match(collision,/const float WY = -WorldExtent \+ Y \* CollisionStep/);
 assert.match(collision,/CollisionTriangles\.Add\(A\); CollisionTriangles\.Add\(B\); CollisionTriangles\.Add\(C\)/);
 assert.match(collision,/CollisionTriangles\.Add\(B\); CollisionTriangles\.Add\(D\); CollisionTriangles\.Add\(C\)/);
 assert.match(collision,/TerrainCollision->ClearAllMeshSections\(\)/);
});


test('road surface sampling is editor-configurable and uses a high-fidelity default',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/RoadSurfaceResolution = 720/);
 assert.match(source,/const int32 Samples = FMath::Clamp\(RoadSurfaceResolution, 240, 2048\)/);
 assert.match(source,/Vertices\.Reserve\(Samples \* 2\)/);
 assert.match(source,/Road->CreateMeshSection_LinearColor\(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, true\)/);
});


test('road banking follows signed curvature with bounded editor controls',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/RoadBankingStrength = 1\.0f/);
 assert.match(header,/RoadMaximumBankAngleDegrees = 8\.0f/);
 assert.match(source,/const float SignedCurvature = BeforeTangent\.X \* AfterTangent\.Y - BeforeTangent\.Y \* AfterTangent\.X/);
 assert.match(source,/FMath::Clamp\(SignedCurvature \* FMath::Clamp\(RoadBankingStrength, 0\.0f, 3\.0f\), -MaxBankRadians, MaxBankRadians\)/);
 assert.match(source,/FMath::Tan\(BankAngle\)/);
});


test('road shoulders are terrain-following, bank-matched and independently drivable',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> RoadShoulders/);
 assert.match(header,/RoadShoulderWidth = 220\.0f/);
 assert.match(source,/GeneratedRoadShoulders/);
 assert.match(source,/RoadShoulders->bUseAsyncCooking = true/);
 assert.match(source,/const float ShoulderWidth = FMath::Clamp\(RoadShoulderWidth, 50\.0f, 600\.0f\)/);
 assert.match(source,/SampleTerrainHeight\(P\.X, P\.Y\) \+ 24\.0f \+ BankOffsets\[Point\]/);
 assert.match(source,/RoadShoulders->CreateMeshSection_LinearColor\(0, ShoulderVertices, ShoulderTriangles/);
 assert.match(source,/ShoulderTangents, true\)/);
});


test('road edge markings follow road banking with mirrored winding and no collision',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> RoadEdgeMarkings/);
 assert.match(header,/RoadEdgeMarkingWidth = 18\.0f/);
 assert.match(source,/GeneratedRoadEdgeMarkings/);
 assert.match(source,/RoadEdgeMarkings->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/SampleTerrainHeight\(P\.X, P\.Y\) \+ 26\.0f \+ BankOffset/);
 assert.match(source,/if \(Edge == 0\)[\s\S]*?MarkTriangles\.Add\(A\); MarkTriangles\.Add\(A \+ 1\); MarkTriangles\.Add\(C\)/);
 assert.match(source,/RoadEdgeMarkings->CreateMeshSection_LinearColor\(0, MarkVertices, MarkTriangles/);
 assert.match(source,/ApplySurfaceMaterial\(RoadEdgeMarkings, FLinearColor\(0\.82f, 0\.84f, 0\.80f\), 0\.62f\)/);
});


test('alpine roadside barriers are bank-aware, art-directable, instanced and non-blocking',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierPosts/);
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierBeams/);
 assert.match(header,/RoadBarrierSpacing = 420\.0f/);
 assert.match(header,/RoadBarrierCoverage = 0\.72f/);
 assert.match(source,/BuildRoadSafetyBarriers\(\);/);
 assert.match(source,/RoadBarrierPosts->DestroyComponent\(\)/);
 assert.match(source,/RoadBarrierBeams->DestroyComponent\(\)/);
 assert.match(source,/FMath::Clamp\(RoadBarrierSpacing, 200\.0f, 800\.0f\)/);
 assert.match(source,/FMath::Clamp\(RoadBarrierCoverage, 0\.0f, 1\.0f\)/);
 assert.match(source,/const float BankOffset = Lateral \* FMath::Tan\(Bank\)/);
 assert.match(source,/RoadBarrierPosts->AddInstanceWorldSpace/);
 assert.match(source,/RoadBarrierBeams->AddInstanceWorldSpace/);
 assert.match(source,/Component->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/Component->SetCullDistances\(18000, 52000\)/);
});


test('reflective roadside delineators follow the banked road and use culled instancing',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadDelineatorPosts/);
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadDelineatorReflectors/);
 assert.match(header,/RoadDelineatorSpacing = 680\.0f/);
 assert.match(source,/BuildRoadDelineators\(\);/);
 assert.match(source,/FMath::Clamp\(RoadDelineatorSpacing, 300\.0f, 1200\.0f\)/);
 assert.match(source,/Offset \* FMath::Tan\(Bank\)/);
 assert.match(source,/RoadDelineatorPosts->AddInstanceWorldSpace/);
 assert.match(source,/RoadDelineatorReflectors->AddInstanceWorldSpace/);
 assert.match(source,/Component->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/Component->SetCullDistances\(12000, 42000\)/);
});


test('roadside drainage swales follow the road bank with bounded terrain-conforming profiles',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> RoadsideDrainage/);
 assert.match(header,/RoadDrainageWidth = 180\.0f/);
 assert.match(header,/RoadDrainageDepth = 18\.0f/);
 assert.match(source,/BuildRoadsideDrainage\(\);/);
 assert.match(source,/FMath::Clamp\(RoadDrainageWidth, 80\.0f, 360\.0f\)/);
 assert.match(source,/FMath::Clamp\(RoadDrainageDepth, 4\.0f, 45\.0f\)/);
 assert.match(source,/const float ChannelProfile = Point == 1 \? -Depth : 0\.0f/);
 assert.match(source,/Offsets\[Point\] \* FMath::Tan\(Bank\)/);
 assert.match(source,/RoadsideDrainage->CreateMeshSection_LinearColor\(0, Vertices, Triangles/);
 assert.match(source,/RoadsideDrainage->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/RoadsideDrainage->SetCastShadow\(false\)/);
});


test('roadside drainage component is constructed and responds to rain wetness',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> RoadDrainageDynamicMaterial/);
 assert.match(source,/RoadsideDrainage = CreateDefaultSubobject<UProceduralMeshComponent>\(TEXT\("GeneratedRoadsideDrainage"\)\)/);
 assert.match(source,/RoadsideDrainage->SetupAttachment\(Terrain\)/);
 assert.match(source,/const bool bRoadSurface = Mesh == Road \|\| Mesh == RoadEdgeMarkings \|\| Mesh == RoadsideDrainage/);
 assert.match(source,/if \(Mesh == RoadsideDrainage\) RoadDrainageDynamicMaterial = Dynamic/);
 assert.match(source,/if \(RoadDrainageDynamicMaterial\)[\s\S]*?SetScalarParameterValue\(TEXT\("Wetness"\), DrainageWetness\)/);
 assert.match(source,/SetScalarParameterValue\(TEXT\("WetRoughness"\), FMath::Lerp\(0\.72f, 0\.24f, DrainageWetness\)\)/);
});

 
test('roadside runoff ribbons follow both drainage troughs and respond to wet weather',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> RoadsideRunoff/);
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> RoadsideRunoffDynamicMaterial/);
 assert.match(source,/RoadsideRunoff = CreateDefaultSubobject<UProceduralMeshComponent>\(TEXT\("GeneratedRoadsideRunoff"\)\)/);
 assert.match(source,/BuildRoadsideRunoff\(\);/);
 assert.match(source,/const float ChannelCenter = Sign \* \(BaseLateral \+ ChannelWidth \* 0\.5f\)/);
 assert.match(source,/const float HalfWaterWidth = ChannelWidth \* 0\.22f/);
 assert.match(source,/const float Z = SampleTerrainHeight\(Point\.X, Point\.Y\) \+ 24\.0f[\s\S]*?- ChannelDepth \+ 3\.5f/);
 assert.match(source,/RoadsideRunoff->CreateMeshSection_LinearColor/);
 assert.match(source,/RoadsideRunoff->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/RoadsideRunoff->SetVisibility\(CurrentRoadWetness > 0\.055f, true\)/);
 assert.match(source,/RoadsideRunoffDynamicMaterial->SetScalarParameterValue\(TEXT\("Roughness"\)/);
});

 
test('road drainage inlet grates are bank-aware, instanced and non-blocking',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadDrainageGrates/);
 assert.match(source,/RoadDrainageGrates = CreateDefaultSubobject<UInstancedStaticMeshComponent>\(TEXT\("GeneratedRoadDrainageGrates"\)\)/);
 assert.match(source,/BuildRoadDrainageGrates\(\);/);
 assert.match(source,/RoadDrainageGrates->ClearInstances\(\)/);
 assert.match(source,/constexpr int32 InletCount = 9/);
 assert.match(source,/constexpr int32 BarsPerInlet = 5/);
 assert.match(source,/const float ChannelCenter = Sign \* \(BaseLateral \+ ChannelWidth \* 0\.5f\)/);
 assert.match(source,/ChannelCenter \* FMath::Tan\(Bank\) - ChannelDepth \+ 8\.0f/);
 assert.match(source,/const FRotator Rotation = Forward.Rotation\(\)/);
 assert.match(source,/RoadDrainageGrates->AddInstanceWorldSpace/);
 assert.match(source,/RoadDrainageGrates->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/RoadDrainageGrates->SetCullDistances\(14000, 38000\)/);
});

 
test('alpine rockfall catch fences use terrain and road-bank conforming instanced supports',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> AlpineRockfallFences/);
 assert.match(source,/BuildAlpineRockfallFences\(\);/);
 assert.match(source,/constexpr int32 Stations = 42/);
 assert.match(source,/const float FenceLateral = HalfRoad \+ Shoulder \+ 560\.0f/);
 assert.match(source,/const float GroundZ = SampleTerrainHeight\(Foot\.X, Foot\.Y\) \+ 24\.0f/);
 assert.match(source,/const float Height = FenceHeight \* \(0\.18f \+ float\(Cable\) \* 0\.22f\)/);
 assert.match(source,/AlpineRockfallFences->AddInstanceWorldSpace/);
 assert.match(source,/AlpineRockfallFences->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(source,/AlpineRockfallFences->SetCullDistances\(16000, 46000\)/);
});

 
test('rockfall catch fences include a dense terrain-following wire-net panel mesh',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UProceduralMeshComponent> AlpineRockfallNetPanels/);
 assert.match(source,/BuildAlpineRockfallNetPanels\(\);/);
 assert.match(source,/const float FenceLateral = HalfRoad \\+ Shoulder \\+ 900\\.0f/);
 assert.match(source,/constexpr int32 Stations = 96/);
 assert.match(source,/constexpr int32 SpanCells = 6/);
 assert.match(source,/constexpr int32 HeightCells = 6/);
 assert.match(source,/const auto AddWire = \[&Vertices, &Triangles, &UVs, &Colours\]/);
 assert.match(source,/AlpineRockfallNetPanels->CreateMeshSection_LinearColor/);
 assert.match(source,/AlpineRockfallNetPanels->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});

 
test('road shoulders use weather-responsive asphalt edge-blend material',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> RoadShoulderDynamicMaterial/);
 assert.match(source,/Mesh == RoadShoulders/);
 assert.match(source,/if \(Mesh == RoadShoulders\) RoadShoulderDynamicMaterial = Dynamic/);
 assert.match(source,/const float ShoulderWetness = FMath::SmoothStep\(0\.08f, 0\.82f, CurrentRoadWetness\)/);
 assert.match(source,/RoadShoulderDynamicMaterial->SetScalarParameterValue\(TEXT\("WetRoughness"\), FMath::Lerp\(0\.86f, 0\.32f, ShoulderWetness\)\)/);
 assert.match(source,/RoadShoulderDynamicMaterial->SetVectorParameterValue\(TEXT\("WetColor"/);
});

 
test('roadside safety barriers include tapered terminal treatments at corridor ends',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierTerminals/);
 assert.match(source,/BuildRoadBarrierTerminals\(\);/);
 assert.match(source,/constexpr float TerminalLength = 360\.0f/);
 assert.match(source,/for \(int32 Step = 0; Step < 3; \+\+Step\)/);
 assert.match(source,/const float Along = DirectionSign \* TerminalLength \* Alpha/);
 assert.match(source,/RoadBarrierTerminals->AddInstanceWorldSpace/);
 assert.match(source,/RoadBarrierTerminals->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});

 
test('road asphalt uses a three-row crowned cross-section with matching shoulder crossfall',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(source,/Vertices\.Reserve\(Samples \* 3\)/);
 assert.match(source,/const float CrownDrop = HalfRoad \* 0\.015f/);
 assert.match(source,/Vertices\.Add\(FVector\(Center\.X, Center\.Y, SampleTerrainHeight\(Center\.X, Center\.Y\) \+ 24\.0f\)\)/);
 assert.match(source,/const int32 A = I \* 3/);
 assert.match(source,/for \(int32 Strip = 0; Strip < 2; \+\+Strip\)/);
 assert.match(source,/const float CrossfallDrop = FMath::Abs/);
 assert.match(source,/const float CrownDrop = \(RoadWidth \* 0\.5f - FMath::Abs\(Offset\)\) \* 0\.015f/);
});

 
test('road puddles conform to the crowned and banked asphalt surface',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadPuddles()');
 const end=source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreams()',start);
 const puddles=source.slice(start,end);
 assert.match(puddles,/const float SignedCurvature/);
 assert.match(puddles,/const float CrownDrop = \(HalfRoad - FMath::Abs\(Lateral\)\) \* 0\.015f/);
 assert.match(puddles,/Lateral \* FMath::Tan\(BankAngle\) - CrownDrop/);
 assert.match(puddles,/SamplePuddleSurfaceZ\(PuddleCenter\)/);
 assert.match(puddles,/SamplePuddleSurfaceZ\(Point\)/);
});

 
test('roadside swales and runoff continue crowned-road crossfall beyond the shoulder',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const drainageStart=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadsideDrainage()');
 const runoffStart=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadsideRunoff()',drainageStart);
 const gratesStart=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadDrainageGrates()',runoffStart);
 const drainage=source.slice(drainageStart,runoffStart);
 const runoff=source.slice(runoffStart,gratesStart);
 assert.match(drainage,/const float CrossfallDrop = \(FMath::Abs\(Offsets\[Point\]\) - RoadWidth \* 0\.5f\) \* 0\.015f/);
 assert.match(drainage,/Bank\) - CrossfallDrop \+ ChannelProfile/);
 assert.match(runoff,/const float CrossfallDrop = \(FMath::Abs\(Offset\) - RoadWidth \* 0\.5f\) \* 0\.015f/);
 assert.match(runoff,/Bank\) - CrossfallDrop - ChannelDepth/);
});

 
test('drainage grate bars follow the crowned shoulder and swale elevation',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadDrainageGrates()');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ApplySurfaceMaterial',start);
 const grates=source.slice(start,end);
 assert.match(grates,/const float CrossfallDrop = \(FMath::Abs\(ChannelCenter\) - RoadWidth \* 0\.5f\) \* 0\.015f/);
 assert.match(grates,/ChannelCenter \* FMath::Tan\(Bank\) - CrossfallDrop - ChannelDepth/);
});

 
test('localized puddle accumulation preserves mesh positions and varies per catchment',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const wetStart=source.indexOf('void AMacroDriftWorldBuilder::SetRoadWetness(float');
 const puddleStart=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadPuddles()',wetStart);
 const wet=source.slice(wetStart,puddleStart);
 const buildStart=puddleStart;
 const buildEnd=source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreams()',buildStart);
 const build=source.slice(buildStart,buildEnd);
 assert.match(wet,/const float Catchment = 0\.62f \+ 0\.38f/);
 assert.match(wet,/const float LocalWetness = FMath::Clamp/);
 assert.match(wet,/Puddle->SetRelativeScale3D\(FVector::OneVector\)/);
 assert.match(wet,/Cast<UMaterialInstanceDynamic>\(Puddle->GetMaterial\(0\)\)/);
 assert.match(wet,/VisibilityThreshold/);
 assert.match(build,/Puddle->SetRelativeScale3D\(FVector::OneVector\)/);
 assert.doesNotMatch(wet,/SetRelativeScale3D\(FVector\(PuddleScale/);
});

 
test('road wetness accumulates and dries at separate tunable rates',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float RoadWetnessAccumulationRate = 0\.75f/);
 assert.match(header,/float RoadWetnessDryingRate = 0\.16f/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/RainSoak > CurrentRoadWetness/);
 assert.match(weather,/RoadWetnessAccumulationRate/);
 assert.match(weather,/RoadWetnessDryingRate/);
 assert.match(weather,/FMath::FInterpTo\(\s*CurrentRoadWetness, RainSoak/);
 assert.match(weather,/SetRoadWetness\(UpdatedRoadWetness\)/);
});

 
test('storm weather grades exposure, bloom and vignette through cinematic controls',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float StormExposureBias = -0\.35f/);
 assert.match(header,/float StormBloomScale = 0\.72f/);
 assert.match(header,/float StormVignetteBoost = 0\.12f/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/bOverride_AutoExposureBias = true/);
 assert.match(weather,/AutoExposureBias = FMath::Lerp/);
 assert.match(weather,/bOverride_BloomIntensity = true/);
 assert.match(weather,/BloomIntensity = FMath::Clamp\(CinematicBloomIntensity/);
 assert.match(weather,/bOverride_VignetteIntensity = true/);
 assert.match(weather,/VignetteIntensity = FMath::Clamp\(Weather/);
});

 
test('storm weather broadens the directional sun source for softer shadows',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float StormSunSourceAngleDegrees = 1\.65f/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/Sun->SetSourceAngle\(FMath::Lerp\(0\.72f/);
 assert.match(weather,/StormSunSourceAngleDegrees/);
});

 
test('standing-water pools remain static render-only components',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadPuddles()');
 const end=source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreams()',start);
 const puddles=source.slice(start,end);
 assert.match(puddles,/Puddle->SetMobility\(EComponentMobility::Static\)/);
 assert.match(puddles,/Puddle->SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(puddles,/Puddle->SetCanEverAffectNavigation\(false\)/);
 assert.match(puddles,/Puddle->SetCastShadow\(false\)/);
 assert.doesNotMatch(puddles,/SetMobility\(EComponentMobility::Movable\)/);
});

 
test('puddle activation uses hysteresis to avoid wetness-threshold chatter',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::SetRoadWetness(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::BuildRoadPuddles()',start);
 const wet=source.slice(start,end);
 assert.match(wet,/const float Hysteresis = 0\.012f/);
 assert.match(wet,/const bool bCurrentlyVisible = Puddle->IsVisible\(\)/);
 assert.match(wet,/VisibilityThreshold - Hysteresis/);
 assert.match(wet,/VisibilityThreshold \+ Hysteresis/);
 assert.match(wet,/if \(bShouldBeVisible != bCurrentlyVisible\)/);
});

 
test('road edge markings receive live wet-weather material response',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> RoadMarkingDynamicMaterial/);
 assert.match(source,/if \(Mesh == RoadEdgeMarkings\) RoadMarkingDynamicMaterial = Dynamic/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::SetRoadWetness(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::SetAlpineWeatherIntensity',start);
 const wet=source.slice(start,end);
 assert.match(wet,/if \(RoadMarkingDynamicMaterial\)/);
 assert.match(wet,/SetScalarParameterValue\(TEXT\("Wetness"\), CurrentRoadWetness\)/);
 assert.match(wet,/FMath::Lerp\(0\.48f, 0\.12f, MarkingWetness\)/);
 assert.match(wet,/FMath::Lerp\(0\.02f, 0\.16f, MarkingWetness\)/);
});

 
test('road delineator lenses receive a retained weather-responsive surface material',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> RoadDelineatorReflectorMaterial/);
 assert.match(source,/if \(Component == RoadDelineatorReflectors\)/);
 assert.match(source,/RoadDelineatorReflectorMaterial = Material/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::SetRoadWetness(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::SetAlpineWeatherIntensity',start);
 const wet=source.slice(start,end);
 assert.match(wet,/if \(RoadDelineatorReflectorMaterial\)/);
 assert.match(wet,/FMath::Lerp\(0\.28f, 0\.42f, ReflectorWetness\)/);
 assert.match(wet,/RoadDelineatorReflectorMaterial->SetVectorParameterValue\(TEXT\("BaseColor"\), LensTint\)/);
});


test('alpine weather scene updates run at an editable bounded cadence without dropping elapsed time',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float AlpineWeatherUpdateRate = 30\.0f/);
 assert.match(header,/float AlpineWeatherUpdateAccumulator = 0\.0f/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/FMath::Clamp\(AlpineWeatherUpdateRate, 10\.0f, 60\.0f\)/);
 assert.match(weather,/AlpineWeatherUpdateAccumulator \+= FMath::Clamp\(DeltaSeconds, 0\.0f, 0\.25f\)/);
 assert.match(weather,/if \(AlpineWeatherUpdateAccumulator < UpdateInterval\) return/);
 assert.match(weather,/const float WeatherDeltaSeconds = AlpineWeatherUpdateAccumulator/);
 assert.match(weather,/AlpineWeatherUpdateAccumulator = FMath::Fmod\(AlpineWeatherUpdateAccumulator, UpdateInterval\)/);
 assert.match(weather,/CurrentWeatherIntensity, TargetWeatherIntensity, WeatherDeltaSeconds/);
 assert.match(weather,/CurrentRoadWetness, RainSoak, WeatherDeltaSeconds/);
});


test('alpine canopy wind preserves elapsed time and fractional cadence at uneven frame rates',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineUnderstory()',start);
 const wind=source.slice(start,end);
 assert.match(wind,/FoliageWindUpdateAccumulator \+= FMath::Clamp\(DeltaSeconds, 0\.0f, 0\.25f\)/);
 assert.match(wind,/if \(FoliageWindUpdateAccumulator < UpdateInterval\) return/);
 assert.match(wind,/const float WindDeltaSeconds = FoliageWindUpdateAccumulator/);
 assert.match(wind,/FoliageWindUpdateAccumulator = FMath::Fmod\(FoliageWindUpdateAccumulator, UpdateInterval\)/);
 assert.match(wind,/FoliageWindTime \+= WindDeltaSeconds \* StormWind/);
 assert.doesNotMatch(wind,/UpdateInterval \* 2\.0f/);
});


test('alpine stream turbidity has a delayed art-directable storm response',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float AlpineStreamTurbidityStart = 0\.32f/);
 assert.match(header,/float AlpineStreamTurbidityEnd = 0\.88f/);
 assert.match(header,/float AlpineStreamStormRoughness = 0\.32f/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/FMath::SmoothStep\(TurbidityStart, TurbidityEnd, Weather\)/);
 assert.match(weather,/CurrentStreamStormResponse - StreamTurbidity/);
 assert.match(weather,/FMath::Lerp\(0\.18f, StormRoughness, StreamTurbidity\)/);
 assert.match(weather,/FMath::Lerp\(0\.16f, 0\.04f, StreamTurbidity\)/);
});


test('alpine stream riffle foam gains a restrained storm response',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> AlpineStreamRiffleMaterial/);
 assert.match(header,/float CurrentRiffleStormResponse = -1\.0f/);
 const build=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreamRiffles()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreamBanks()'));
 assert.match(build,/AlpineStreamRiffleMaterial = FoamMaterial/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/FMath::SmoothStep\(0\.24f, 0\.86f, Weather\)/);
 assert.match(weather,/CurrentRiffleStormResponse - RiffleStormResponse/);
 assert.match(weather,/AlpineStreamRiffleMaterial->SetScalarParameterValue\(TEXT\("Roughness"\)/);
});


test('riparian bank stone and reed populations are art-directable and bounded',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/float AlpineStreamBankDensity = 1\.0f/);
 assert.match(header,/float AlpineRiparianReedDensity = 1\.0f/);
 const banks=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineStreamBanks()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildRiparianReeds()'));
 const reeds=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildRiparianReeds()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildAlpineWaterfalls()'));
 assert.match(banks,/FMath::Clamp\(FMath::RoundToInt\(72\.0f \* AlpineStreamBankDensity\), 24, 144\)/);
 assert.match(reeds,/FMath::Clamp\(FMath::RoundToInt\(54\.0f \* AlpineRiparianReedDensity\), 18, 108\)/);
 assert.match(banks,/SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
 assert.match(reeds,/SetCollisionEnabled\(ECollisionEnabled::NoCollision\)/);
});


test('waterfall impact mist and droplets respond to storm intensity',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> WaterfallMistDynamicMaterial/);
 assert.match(header,/TObjectPtr<UMaterialInstanceDynamic> WaterfallDropletDynamicMaterial/);
 assert.match(header,/float CurrentWaterfallSprayResponse = -1\.0f/);
 const mist=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallImpactMist()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallImpactDroplets()'));
 const droplets=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallImpactDroplets()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallPools()'));
 assert.match(mist,/WaterfallMistDynamicMaterial = MistMaterial/);
 assert.match(droplets,/WaterfallDropletDynamicMaterial = DropletMaterial/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/FMath::SmoothStep\(0\.18f, 0\.82f, Weather\)/);
 assert.match(weather,/WaterfallMistDynamicMaterial->SetVectorParameterValue/);
 assert.match(weather,/WaterfallDropletDynamicMaterial->SetScalarParameterValue/);
});


test('waterfall plunge pools and foam retain materials for storm response',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWorldBuilder.cpp');
 assert.match(header,/TArray<TObjectPtr<UMaterialInstanceDynamic>> WaterfallPoolDynamicMaterials/);
 assert.match(header,/TArray<TObjectPtr<UMaterialInstanceDynamic>> WaterfallFoamDynamicMaterials/);
 assert.match(header,/float CurrentPlungePoolStormResponse = -1\.0f/);
 const pools=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallPools()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallPoolRimStones()'));
 const foam=source.slice(source.indexOf('void AMacroDriftWorldBuilder::BuildWaterfallFoam()'),
   source.indexOf('void AMacroDriftWorldBuilder::BuildRoadBridge()'));
 assert.match(pools,/WaterfallPoolDynamicMaterials\.Reset\(\)/);
 assert.match(pools,/WaterfallPoolDynamicMaterials\.Add\(Dynamic\)/);
 assert.match(foam,/WaterfallFoamDynamicMaterials\.Reset\(\)/);
 assert.match(foam,/WaterfallFoamDynamicMaterials\.Add\(Dynamic\)/);
 const start=source.indexOf('void AMacroDriftWorldBuilder::UpdateAlpineWeather(float');
 const end=source.indexOf('void AMacroDriftWorldBuilder::ConfigureLighting()',start);
 const weather=source.slice(start,end);
 assert.match(weather,/FMath::SmoothStep\(0\.22f, 0\.88f, Weather\)/);
 assert.match(weather,/for \(UMaterialInstanceDynamic\* PoolMaterial : WaterfallPoolDynamicMaterials\)/);
 assert.match(weather,/for \(UMaterialInstanceDynamic\* FoamMaterial : WaterfallFoamDynamicMaterials\)/);
});
