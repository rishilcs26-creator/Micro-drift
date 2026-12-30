#include "MacroDriftWeatherController.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PostProcessComponent.h"
#include "Components/SceneComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"

AMacroDriftWeatherController::AMacroDriftWeatherController()
{
    PrimaryActorTick.bCanEverTick=true;
    SceneRoot=CreateDefaultSubobject<USceneComponent>(TEXT("WeatherRoot"));
    SetRootComponent(SceneRoot);
    Sun=CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("WeatherSun"));
    Sun->SetupAttachment(SceneRoot);
    Sun->SetMobility(EComponentMobility::Movable);
    SkyLight=CreateDefaultSubobject<USkyLightComponent>(TEXT("WeatherSkyLight"));
    SkyLight->SetupAttachment(SceneRoot);
    SkyLight->SetMobility(EComponentMobility::Movable);
    SkyAtmosphere=CreateDefaultSubobject<USkyAtmosphereComponent>(TEXT("WeatherSkyAtmosphere"));
    SkyAtmosphere->SetupAttachment(SceneRoot);
    HeightFog=CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("WeatherFog"));
    HeightFog->SetupAttachment(SceneRoot);
    PostProcess=CreateDefaultSubobject<UPostProcessComponent>(TEXT("WeatherPostProcess"));
    PostProcess->SetupAttachment(SceneRoot);
    PostProcess->bUnbound=true;
}

void AMacroDriftWeatherController::BeginPlay()
{
    Super::BeginPlay();
    ApplyPresetTargets(bStartAtGoldenHour?EMacroDriftWeather::GoldenHour:EMacroDriftWeather::Clear);
    CurrentPreset=bStartAtGoldenHour?EMacroDriftWeather::GoldenHour:EMacroDriftWeather::Clear;
    InitializeLighting();
}

void AMacroDriftWeatherController::InitializeLighting()
{
    if(Sun)
    {
        Sun->SetWorldRotation(TargetSunRotation);
        Sun->SetIntensity(TargetSunIntensity);
        Sun->SetLightColor(TargetSunColor);
        Sun->SetCastShadows(true);
    }
    if(SkyLight)
    {
        SkyLight->SetIntensity(TargetSkyIntensity);
        SkyLight->bRealTimeCapture=true;
    }
    if(HeightFog)
    {
        HeightFog->SetFogDensity(TargetFogDensity);
        HeightFog->SetFogHeightFalloff(TargetFogFalloff);
        HeightFog->SetFogInscatteringColor(TargetFogColor);
        HeightFog->SetVolumetricFog(true);
    }
    if(PostProcess)
    {
        PostProcess->Settings.bOverride_AutoExposureMethod=true;
        PostProcess->Settings.AutoExposureMethod=EAutoExposureMethod::AEM_Histogram;
        PostProcess->Settings.bOverride_BloomIntensity=true;
        PostProcess->Settings.BloomIntensity=TargetBloom;
    }
}

void AMacroDriftWeatherController::SetWeatherPreset(EMacroDriftWeather Preset,float BlendSeconds)
{
    CurrentPreset=Preset;
    TransitionSpeed=1.0f/FMath::Max(0.1f,BlendSeconds);
    ApplyPresetTargets(Preset);
}

void AMacroDriftWeatherController::ApplyPresetTargets(EMacroDriftWeather Preset)
{
    switch(Preset)
    {
        case EMacroDriftWeather::Clear:
            TargetSunIntensity=100000.0f; TargetSkyIntensity=1.15f; TargetFogDensity=0.0065f;
            TargetFogFalloff=0.18f; TargetBloom=0.28f;
            TargetSunColor=FLinearColor(1.0f,0.91f,0.79f); TargetFogColor=FLinearColor(0.53f,0.63f,0.72f);
            TargetSunRotation=FRotator(-32.0f,-38.0f,0.0f); break;
        case EMacroDriftWeather::Overcast:
            TargetSunIntensity=42000.0f; TargetSkyIntensity=0.82f; TargetFogDensity=0.012f;
            TargetFogFalloff=0.12f; TargetBloom=0.18f;
            TargetSunColor=FLinearColor(0.78f,0.83f,0.91f); TargetFogColor=FLinearColor(0.47f,0.53f,0.60f);
            TargetSunRotation=FRotator(-48.0f,-28.0f,0.0f); break;
        case EMacroDriftWeather::MountainMist:
            TargetSunIntensity=52000.0f; TargetSkyIntensity=0.72f; TargetFogDensity=0.026f;
            TargetFogFalloff=0.075f; TargetBloom=0.20f;
            TargetSunColor=FLinearColor(0.72f,0.79f,0.86f); TargetFogColor=FLinearColor(0.57f,0.65f,0.70f);
            TargetSunRotation=FRotator(-24.0f,-42.0f,0.0f); break;
        case EMacroDriftWeather::Rain:
            TargetSunIntensity=26000.0f; TargetSkyIntensity=0.58f; TargetFogDensity=0.018f;
            TargetFogFalloff=0.11f; TargetBloom=0.22f;
            TargetSunColor=FLinearColor(0.66f,0.72f,0.80f); TargetFogColor=FLinearColor(0.38f,0.45f,0.52f);
            TargetSunRotation=FRotator(-58.0f,-20.0f,0.0f); break;
        case EMacroDriftWeather::GoldenHour:
            TargetSunIntensity=82000.0f; TargetSkyIntensity=0.92f; TargetFogDensity=0.009f;
            TargetFogFalloff=0.15f; TargetBloom=0.34f;
            TargetSunColor=FLinearColor(1.0f,0.69f,0.42f); TargetFogColor=FLinearColor(0.66f,0.48f,0.36f);
            TargetSunRotation=FRotator(-8.0f,-72.0f,0.0f); break;
    }
}

void AMacroDriftWeatherController::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    const float Alpha=FMath::Clamp(DeltaSeconds*TransitionSpeed,0.0f,1.0f);
    if(Sun)
    {
        Sun->SetIntensity(FMath::FInterpTo(Sun->Intensity,TargetSunIntensity,DeltaSeconds,TransitionSpeed));
        Sun->SetLightColor(FMath::CInterpTo(Sun->GetLightColor(),TargetSunColor,DeltaSeconds,TransitionSpeed));
        Sun->SetWorldRotation(FMath::Lerp(Sun->GetComponentRotation(),TargetSunRotation,Alpha));
    }
    if(SkyLight) SkyLight->SetIntensity(FMath::FInterpTo(SkyLight->Intensity,TargetSkyIntensity,DeltaSeconds,TransitionSpeed));
    if(HeightFog)
    {
        HeightFog->SetFogDensity(FMath::FInterpTo(HeightFog->FogDensity,TargetFogDensity,DeltaSeconds,TransitionSpeed));
        HeightFog->SetFogHeightFalloff(FMath::FInterpTo(HeightFog->FogHeightFalloff,TargetFogFalloff,DeltaSeconds,TransitionSpeed));
        HeightFog->SetFogInscatteringColor(FMath::CInterpTo(HeightFog->FogInscatteringColor,TargetFogColor,DeltaSeconds,TransitionSpeed));
    }
    if(PostProcess)
        PostProcess->Settings.BloomIntensity=FMath::FInterpTo(PostProcess->Settings.BloomIntensity,TargetBloom,DeltaSeconds,TransitionSpeed);
}
