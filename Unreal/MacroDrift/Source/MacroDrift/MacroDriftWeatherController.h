#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MacroDriftWeatherController.generated.h"

class UDirectionalLightComponent;
class USkyLightComponent;
class USkyAtmosphereComponent;
class UExponentialHeightFogComponent;
class UPostProcessComponent;
class USceneComponent;
class UInstancedStaticMeshComponent;
class UVolumetricCloudComponent;
class UWindDirectionalSourceComponent;
class UMaterialInterface;
class UMaterialInstanceDynamic;
class AMacroDriftWorldBuilder;

UENUM(BlueprintType)
enum class EMacroDriftWeather : uint8
{
    Clear UMETA(DisplayName="Clear"),
    Overcast UMETA(DisplayName="Overcast"),
    MountainMist UMETA(DisplayName="Mountain Mist"),
    Rain UMETA(DisplayName="Rain"),
    GoldenHour UMETA(DisplayName="Golden Hour")
};

/** Smooth world lighting and atmospheric weather transitions for the PC environment. */
UCLASS()
class MACRODRIFT_API AMacroDriftWeatherController : public AActor
{
    GENERATED_BODY()

public:
    AMacroDriftWeatherController();
    virtual void Tick(float DeltaSeconds) override;
    virtual void BeginPlay() override;

    UFUNCTION(BlueprintCallable, Category="Weather")
    void SetWeatherPreset(EMacroDriftWeather Preset, float BlendSeconds=8.0f);

    UFUNCTION(BlueprintCallable, Category="Weather|Rain")
    void SetRainWind(FVector Direction, float SpeedCmPerSecond, float GustStrength=90.0f);

    UFUNCTION(BlueprintPure, Category="Weather")
    EMacroDriftWeather GetWeatherPreset() const { return CurrentPreset; }

protected:
    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<USceneComponent> SceneRoot;

    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<UDirectionalLightComponent> Sun;

    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<USkyLightComponent> SkyLight;

    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<USkyAtmosphereComponent> SkyAtmosphere;

    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<UExponentialHeightFogComponent> HeightFog;

    UPROPERTY(VisibleAnywhere, Category="Weather")
    TObjectPtr<UPostProcessComponent> PostProcess;

    UPROPERTY(VisibleAnywhere, Category="Weather|Rain")
    TObjectPtr<UInstancedStaticMeshComponent> RainStreaks;

    UPROPERTY(VisibleAnywhere, Category="Weather|Clouds")
    TObjectPtr<UVolumetricCloudComponent> VolumetricClouds;

    UPROPERTY(VisibleAnywhere, Category="Weather|Wind")
    TObjectPtr<UWindDirectionalSourceComponent> EnvironmentWind;

    UPROPERTY(EditAnywhere, Category="Weather|Clouds")
    TObjectPtr<UMaterialInterface> CloudMaterial;

    UPROPERTY(EditAnywhere, Category="Weather|Transition", meta=(ClampMin="0.1"))
    float TransitionSpeed = 8.0f;

    UPROPERTY(EditAnywhere, Category="Weather|Transition")
    bool bStartAtGoldenHour = false;

private:
    EMacroDriftWeather CurrentPreset = EMacroDriftWeather::Clear;
    float TargetSunIntensity = 100000.0f;
    float TargetSkyIntensity = 1.15f;
    float TargetFogDensity = 0.0065f;
    float TargetFogFalloff = 0.18f;
    float TargetBloom = 0.28f;
    float TargetRoadWetness = 0.0f;
    float TargetCloudCoverage = 0.08f;
    float CurrentCloudCoverage = 0.08f;
    float CloudTime = 0.0f;
    float TargetWindStrength = 0.35f;
    float CurrentWindStrength = 0.35f;
    float TargetWindSpeed = 0.28f;
    float CurrentWindSpeed = 0.28f;
    float TargetMinGust = 0.05f;
    float TargetMaxGust = 0.22f;
    float CurrentRoadWetness = 0.0f;
    TWeakObjectPtr<AMacroDriftWorldBuilder> WorldBuilder;
    bool bRainActive = false;
    float RainUpdateAccumulator = 0.0f;
    float RainWindTime = 0.0f;
    float RainWindSpeed = 280.0f;
    float RainGustStrength = 90.0f;
    FVector RainWindDirection = FVector(0.35f,0.12f,0.0f).GetSafeNormal2D();
    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> CloudDynamicMaterial;
    FLinearColor TargetSunColor = FLinearColor(1.0f,0.91f,0.79f);
    FLinearColor TargetFogColor = FLinearColor(0.53f,0.63f,0.72f);
    FRotator TargetSunRotation = FRotator(-32.0f,-38.0f,0.0f);

    void ApplyPresetTargets(EMacroDriftWeather Preset);
    void InitializeLighting();
    void InitializeRain();
    void InitializeClouds();
    void UpdateClouds(float DeltaSeconds);
    void UpdateRain(float DeltaSeconds);
};
