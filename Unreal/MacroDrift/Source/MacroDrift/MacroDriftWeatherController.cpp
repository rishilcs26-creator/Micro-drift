#include "MacroDriftWeatherController.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PostProcessComponent.h"
#include "Components/SceneComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Components/WindDirectionalSourceComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/PlayerController.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "MacroDriftWorldBuilder.h"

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
    EnvironmentWind=CreateDefaultSubobject<UWindDirectionalSourceComponent>(TEXT("EnvironmentWind"));
    EnvironmentWind->SetupAttachment(SceneRoot);
    EnvironmentWind->SetStrength(CurrentWindStrength);
    EnvironmentWind->SetSpeed(CurrentWindSpeed);
    EnvironmentWind->SetMinimumGustAmount(TargetMinGust);
    EnvironmentWind->SetMaximumGustAmount(TargetMaxGust);
    VolumetricClouds=CreateDefaultSubobject<UVolumetricCloudComponent>(TEXT("VolumetricClouds"));
    VolumetricClouds->SetupAttachment(SceneRoot);
    VolumetricClouds->SetLayerBottomAltitude(2.4f);
    VolumetricClouds->SetLayerHeight(5.2f);
    RainStreaks=CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("RainStreaks"));
    RainStreaks->SetupAttachment(SceneRoot);
    RainStreaks->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RainStreaks->SetCastShadow(false);
}

void AMacroDriftWeatherController::BeginPlay()
{
    Super::BeginPlay();
    ApplyPresetTargets(bStartAtGoldenHour?EMacroDriftWeather::GoldenHour:EMacroDriftWeather::Clear);
    CurrentPreset=bStartAtGoldenHour?EMacroDriftWeather::GoldenHour:EMacroDriftWeather::Clear;
    InitializeLighting();
    InitializeRain();
    InitializeClouds();
    for (TActorIterator<AMacroDriftWorldBuilder> It(GetWorld()); It; ++It)
    {
        WorldBuilder = *It;
        break;
    }
    if (WorldBuilder.IsValid()) WorldBuilder->SetRoadWetness(CurrentRoadWetness);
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
    bRainActive=(Preset==EMacroDriftWeather::Rain);
    TargetRoadWetness = bRainActive ? 1.0f : 0.0f;
    if(RainStreaks) RainStreaks->SetVisibility(bRainActive,true);
    TransitionSpeed=1.0f/FMath::Max(0.1f,BlendSeconds);
    ApplyPresetTargets(Preset);
}

void AMacroDriftWeatherController::SetRainWind(FVector Direction,float SpeedCmPerSecond,float GustStrength)
{
    RainWindDirection=Direction.GetSafeNormal2D();
    if (EnvironmentWind) EnvironmentWind->SetWorldRotation(RainWindDirection.Rotation());
    RainWindSpeed=FMath::Clamp(SpeedCmPerSecond,0.0f,1800.0f);
    RainGustStrength=FMath::Clamp(GustStrength,0.0f,600.0f);
    if (EnvironmentWind) EnvironmentWind->SetMaximumGustAmount(FMath::Clamp(GustStrength / 600.0f, 0.0f, 1.0f));
}

void AMacroDriftWeatherController::ApplyPresetTargets(EMacroDriftWeather Preset)
{
    switch(Preset)
    {
        case EMacroDriftWeather::Clear:
            TargetSunIntensity=100000.0f; TargetSkyIntensity=1.15f; TargetFogDensity=0.0065f;
            TargetFogFalloff=0.18f; TargetBloom=0.28f;
            TargetSunColor=FLinearColor(1.0f,0.91f,0.79f); TargetFogColor=FLinearColor(0.53f,0.63f,0.72f);
            TargetSunRotation=FRotator(-32.0f,-38.0f,0.0f); TargetCloudCoverage=0.08f; TargetWindStrength=0.22f; TargetWindSpeed=0.18f; TargetMinGust=0.02f; TargetMaxGust=0.12f; break;
        case EMacroDriftWeather::Overcast:
            TargetSunIntensity=42000.0f; TargetSkyIntensity=0.82f; TargetFogDensity=0.012f;
            TargetFogFalloff=0.12f; TargetBloom=0.18f;
            TargetSunColor=FLinearColor(0.78f,0.83f,0.91f); TargetFogColor=FLinearColor(0.47f,0.53f,0.60f);
            TargetSunRotation=FRotator(-48.0f,-28.0f,0.0f); TargetCloudCoverage=0.82f; TargetWindStrength=0.52f; TargetWindSpeed=0.34f; TargetMinGust=0.08f; TargetMaxGust=0.26f; break;
        case EMacroDriftWeather::MountainMist:
            TargetSunIntensity=52000.0f; TargetSkyIntensity=0.72f; TargetFogDensity=0.026f;
            TargetFogFalloff=0.075f; TargetBloom=0.20f;
            TargetSunColor=FLinearColor(0.72f,0.79f,0.86f); TargetFogColor=FLinearColor(0.57f,0.65f,0.70f);
            TargetSunRotation=FRotator(-24.0f,-42.0f,0.0f); TargetCloudCoverage=0.42f; TargetWindStrength=0.38f; TargetWindSpeed=0.25f; TargetMinGust=0.04f; TargetMaxGust=0.20f; break;
        case EMacroDriftWeather::Rain:
            TargetSunIntensity=26000.0f; TargetSkyIntensity=0.58f; TargetFogDensity=0.018f;
            TargetFogFalloff=0.11f; TargetBloom=0.22f;
            TargetSunColor=FLinearColor(0.66f,0.72f,0.80f); TargetFogColor=FLinearColor(0.38f,0.45f,0.52f);
            TargetSunRotation=FRotator(-58.0f,-20.0f,0.0f); TargetCloudCoverage=0.96f; TargetWindStrength=0.78f; TargetWindSpeed=0.52f; TargetMinGust=0.16f; TargetMaxGust=0.42f; break;
        case EMacroDriftWeather::GoldenHour:
            TargetSunIntensity=82000.0f; TargetSkyIntensity=0.92f; TargetFogDensity=0.009f;
            TargetFogFalloff=0.15f; TargetBloom=0.34f;
            TargetSunColor=FLinearColor(1.0f,0.69f,0.42f); TargetFogColor=FLinearColor(0.66f,0.48f,0.36f);
            TargetSunRotation=FRotator(-8.0f,-72.0f,0.0f); TargetCloudCoverage=0.24f; TargetWindStrength=0.28f; TargetWindSpeed=0.22f; TargetMinGust=0.03f; TargetMaxGust=0.16f; break;
    }
}


void AMacroDriftWeatherController::InitializeRain()
{
    if(!RainStreaks) return;
    UStaticMesh* DropMesh=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    if(!DropMesh) return;
    RainStreaks->SetStaticMesh(DropMesh);
    RainStreaks->SetVisibility(false,true);
    FRandomStream Random(29718);
    for(int32 Index=0;Index<850;++Index)
    {
        const FVector Location(Random.FRandRange(-1800.0f,1800.0f),
                               Random.FRandRange(-1800.0f,1800.0f),
                               Random.FRandRange(-300.0f,1500.0f));
        const FTransform Transform(FRotator(8.0f,0.0f,0.0f),Location,FVector(0.012f,0.012f,0.72f));
        RainStreaks->AddInstance(Transform);
    }
}


void AMacroDriftWeatherController::InitializeClouds()
{
    if (!VolumetricClouds) return;
    VolumetricClouds->SetLayerBottomAltitude(2.4f);
    VolumetricClouds->SetLayerHeight(5.2f);
    if (CloudMaterial)
    {
        CloudDynamicMaterial = UMaterialInstanceDynamic::Create(CloudMaterial, this);
        if (CloudDynamicMaterial)
        {
            VolumetricClouds->SetMaterial(0, CloudDynamicMaterial);
            CloudDynamicMaterial->SetScalarParameterValue(TEXT("Coverage"), CurrentCloudCoverage);
            CloudDynamicMaterial->SetScalarParameterValue(TEXT("CloudTime"), CloudTime);
        }
    }
    VolumetricClouds->SetVisibility(CurrentCloudCoverage > 0.02f, true);
}

void AMacroDriftWeatherController::UpdateClouds(float DeltaSeconds)
{
    if (!VolumetricClouds) return;
    CurrentCloudCoverage = FMath::FInterpTo(CurrentCloudCoverage, TargetCloudCoverage, DeltaSeconds, TransitionSpeed);
    CloudTime += DeltaSeconds;
    VolumetricClouds->SetVisibility(CurrentCloudCoverage > 0.02f, true);
    if (CloudDynamicMaterial)
    {
        CloudDynamicMaterial->SetScalarParameterValue(TEXT("Coverage"), CurrentCloudCoverage);
        CloudDynamicMaterial->SetScalarParameterValue(TEXT("CloudTime"), CloudTime);
        CloudDynamicMaterial->SetScalarParameterValue(TEXT("WindSpeed"), RainWindSpeed);
        CloudDynamicMaterial->SetVectorParameterValue(TEXT("WindDirection"), FLinearColor(RainWindDirection.X, RainWindDirection.Y, 0.0f, 1.0f));
    }
}

void AMacroDriftWeatherController::UpdateRain(float DeltaSeconds)
{
    if(!bRainActive||!RainStreaks||!RainStreaks->GetStaticMesh()) return;
    RainUpdateAccumulator+=DeltaSeconds;
    if(RainUpdateAccumulator<0.033f) return;
    const float Step=RainUpdateAccumulator;
    RainUpdateAccumulator=0.0f;
    RainWindTime+=Step;
    FVector ViewLocation=GetActorLocation();
    FRotator ViewRotation;
    if(APlayerController* PC=GetWorld()->GetFirstPlayerController())
        PC->GetPlayerViewPoint(ViewLocation,ViewRotation);
    RainStreaks->SetWorldLocation(ViewLocation);
    const int32 Count=RainStreaks->GetInstanceCount();
    for(int32 Index=0;Index<Count;++Index)
    {
        FTransform Transform;
        if(!RainStreaks->GetInstanceTransform(Index,Transform,false)) continue;
        FVector Location=Transform.GetLocation();
        const float Gust=FMath::Sin(RainWindTime*0.83f+float(Index)*0.017f)*RainGustStrength;
        const FVector WindDrift=RainWindDirection*(RainWindSpeed+Gust)*Step;
        Location+=WindDrift;
        Location.Z-=Step*FMath::FRandRange(1500.0f,2300.0f);
        if(Location.Z<-450.0f||FMath::Abs(Location.X)>2100.0f||FMath::Abs(Location.Y)>2100.0f)
        {
            Location.X=FMath::FRandRange(-1800.0f,1800.0f);
            Location.Y=FMath::FRandRange(-1800.0f,1800.0f);
            Location.Z=FMath::FRandRange(850.0f,1700.0f);
        }
        Transform.SetLocation(Location);
        const FVector FallDirection = FVector(WindDrift.X, WindDrift.Y, -FMath::FRandRange(1500.0f,2300.0f)).GetSafeNormal();
        Transform.SetRotation(FRotationMatrix::MakeFromZ(FallDirection).ToQuat());
        RainStreaks->UpdateInstanceTransform(Index,Transform,false,false,false);
    }
    RainStreaks->MarkRenderStateDirty();
}

void AMacroDriftWeatherController::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    UpdateRain(DeltaSeconds);
    UpdateClouds(DeltaSeconds);
    if (EnvironmentWind)
    {
        CurrentWindStrength = FMath::FInterpTo(CurrentWindStrength, TargetWindStrength, DeltaSeconds, TransitionSpeed);
        CurrentWindSpeed = FMath::FInterpTo(CurrentWindSpeed, TargetWindSpeed, DeltaSeconds, TransitionSpeed);
        EnvironmentWind->SetStrength(CurrentWindStrength);
        EnvironmentWind->SetSpeed(CurrentWindSpeed);
        EnvironmentWind->SetMinimumGustAmount(TargetMinGust);
        EnvironmentWind->SetMaximumGustAmount(TargetMaxGust);
        EnvironmentWind->SetWorldRotation(RainWindDirection.Rotation());
    }
    CurrentRoadWetness = FMath::FInterpTo(CurrentRoadWetness, TargetRoadWetness, DeltaSeconds, TransitionSpeed);
    if (WorldBuilder.IsValid()) WorldBuilder->SetRoadWetness(CurrentRoadWetness);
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
