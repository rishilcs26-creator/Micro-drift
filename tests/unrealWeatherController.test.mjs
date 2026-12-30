import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read=(path)=>readFileSync(new URL(path,import.meta.url),'utf8');

test('weather controller exposes distinct clear, overcast, mist, rain and golden-hour presets',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 for(const preset of ['Clear','Overcast','MountainMist','Rain','GoldenHour']) assert.ok(header.includes(preset));
 assert.match(header,/SetWeatherPreset/);
 for(const token of ['ApplyPresetTargets','TargetSunIntensity','TargetFogDensity','TargetSkyIntensity','TargetBloom']) assert.ok(source.includes(token));
});

test('weather and lighting values transition smoothly rather than snapping between presets',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(source,/FInterpTo/);
 assert.match(source,/CInterpTo/);
 assert.match(source,/FMath::Lerp\(Sun->GetComponentRotation\(\),TargetSunRotation,Alpha\)/);
 assert.match(source,/SetVolumetricFog\(true\)/);
});

test('weather controller owns the expected PC atmosphere and post-processing components',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 for(const token of ['UDirectionalLightComponent','USkyLightComponent','USkyAtmosphereComponent','UExponentialHeightFogComponent','UPostProcessComponent']) assert.ok(source.includes(token));
});

test('generated Alpine Pass map places the dynamic weather controller',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_alpine_pass.py');
 assert.match(script,/MacroDriftWeatherController/);
 assert.match(script,/weather_class/);
});

test('rain preset uses a bounded instanced pool that follows the player and throttles updates',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(header,/UInstancedStaticMeshComponent/);
 assert.match(source,/Index<850/);
 assert.match(source,/GetPlayerViewPoint/);
 assert.match(source,/RainUpdateAccumulator<0\.033f/);
 assert.match(source,/UpdateInstanceTransform/);
 assert.match(source,/bRainActive=\(Preset==EMacroDriftWeather::Rain\)/);
});

test('rain streaks support bounded directional wind and time-varying gust drift',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(header,/SetRainWind/);
 assert.match(header,/RainWindDirection/);
 assert.match(header,/RainGustStrength/);
 assert.match(source,/RainWindDirection=Direction\.GetSafeNormal2D\(\)/);
 assert.match(source,/FMath::Clamp\(SpeedCmPerSecond,0\.0f,1800\.0f\)/);
 assert.match(source,/FMath::Sin\(RainWindTime\*0\.83f/);
 assert.match(source,/WindDrift=RainWindDirection/);
 assert.match(source,/FMath::Abs\(Location\.X\)>2100\.0f/);
});

test('rain smoothly drives the generated road wetness and dry presets restore it',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(header,/TargetRoadWetness/);
 assert.match(source,/TargetRoadWetness = bRainActive \? 1\.0f : 0\.0f/);
 assert.match(source,/CurrentRoadWetness = FMath::FInterpTo/);
 assert.match(source,/WorldBuilder->SetRoadWetness\(CurrentRoadWetness\)/);
 assert.match(source,/TActorIterator<AMacroDriftWorldBuilder>/);
});

test('rain streak orientation follows the local wind-advected fall direction',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(source,/const FVector FallDirection = FVector\(WindDrift\.X, WindDrift\.Y, -FMath::FRandRange/);
 assert.match(source,/FRotationMatrix::MakeFromZ\(FallDirection\)/);
 assert.match(source,/Transform\.SetRotation/);
});


test('weather presets drive a configurable native volumetric cloud layer',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(header,/UVolumetricCloudComponent/);
 assert.match(header,/CloudMaterial/);
 assert.match(header,/TargetCloudCoverage/);
 assert.match(source,/SetLayerBottomAltitude\(2\.4f\)/);
 assert.match(source,/SetLayerHeight\(5\.2f\)/);
 assert.match(source,/VolumetricClouds->SetMaterial\(0, CloudDynamicMaterial\)/);
 for(const coverage of ['0\.08f','0\.82f','0\.42f','0\.96f','0\.24f']) assert.match(source,new RegExp('TargetCloudCoverage='+coverage));
 assert.match(source,/CloudDynamicMaterial->SetScalarParameterValue\(TEXT\("CloudTime"\), CloudTime\)/);
 assert.match(source,/CloudDynamicMaterial->SetVectorParameterValue\(TEXT\("WindDirection"\)/);
 assert.match(source,/CurrentCloudCoverage = FMath::FInterpTo/);
});


test('weather presets drive a native directional wind source with smooth strength and gust transitions',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftWeatherController.cpp');
 assert.match(header,/UWindDirectionalSourceComponent/);
 assert.match(header,/TargetWindStrength/);
 assert.match(source,/CreateDefaultSubobject<UWindDirectionalSourceComponent>/);
 assert.match(source,/EnvironmentWind->SetStrength\(CurrentWindStrength\)/);
 assert.match(source,/EnvironmentWind->SetSpeed\(CurrentWindSpeed\)/);
 assert.match(source,/SetMinimumGustAmount/);
 assert.match(source,/SetMaximumGustAmount/);
 assert.match(source,/CurrentWindStrength = FMath::FInterpTo/);
 assert.match(source,/EnvironmentWind->SetWorldRotation\(RainWindDirection\.Rotation\(\)\)/);
});

test('Unreal GLB importer audits all four original vehicles and isolates their asset folders',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_alpine_pass.py');
 for(const name of ['16d1b78d2c3e85729a66d387da247ff0.glb','5c17883cf70517e0ec16e0fef96c1622.glb','3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb','7b8515936074d45929f7c5eb3c9fba41.glb']) assert.ok(script.includes(name),name);
 assert.match(script,/original_glb_import_manifest\.json/);
 assert.match(script,/imported_object_paths/);
 assert.match(script,/all_four_originals_present/);
 assert.match(script,/replace_existing = False/);
 assert.match(script,/task\.destination_path = destination/);
});
