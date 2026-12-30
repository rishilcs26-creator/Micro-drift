#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MacroDriftWorldBuilder.generated.h"

class UProceduralMeshComponent;
class UDirectionalLightComponent;
class USkyLightComponent;
class USkyAtmosphereComponent;
class UExponentialHeightFogComponent;
class UPostProcessComponent;
class UMaterialInstanceDynamic;
class UStaticMeshComponent;
class UInstancedStaticMeshComponent;

/**
 * First native Unreal environment slice. Builds a full-scale mountain-pass
 * proving ground and its lighting stack at runtime so the project has a
 * deterministic, source-controlled map foundation before authored assets land.
 */
UCLASS()
class MACRODRIFT_API AMacroDriftWorldBuilder : public AActor
{
    GENERATED_BODY()

public:
    AMacroDriftWorldBuilder();
    virtual void OnConstruction(const FTransform& Transform) override;
    virtual void Tick(float DeltaSeconds) override;

    UFUNCTION(BlueprintCallable, Category="World|Road|Weather")
    void SetRoadWetness(float Wetness);

    UFUNCTION(BlueprintCallable, Category="World|Weather")
    void SetAlpineWeatherIntensity(float Intensity);

protected:
    UPROPERTY(VisibleAnywhere, Category="World")
    TObjectPtr<UProceduralMeshComponent> Terrain;

    UPROPERTY(VisibleAnywhere, Category="World|Collision")
    TObjectPtr<UProceduralMeshComponent> TerrainCollision;

    UPROPERTY(VisibleAnywhere, Category="World")
    TObjectPtr<UProceduralMeshComponent> Road;

    UPROPERTY(VisibleAnywhere, Category="World")
    TObjectPtr<UProceduralMeshComponent> RoadShoulders;

    UPROPERTY(VisibleAnywhere, Category="World")
    TObjectPtr<UProceduralMeshComponent> RoadEdgeMarkings;

    UPROPERTY(VisibleAnywhere, Category="World|Road")
    TObjectPtr<UProceduralMeshComponent> RoadsideDrainage;

    UPROPERTY(VisibleAnywhere, Category="World|Road|Drainage")
    TObjectPtr<UProceduralMeshComponent> RoadsideRunoff;

    UPROPERTY(VisibleAnywhere, Category="World|Road|Drainage")
    TObjectPtr<UInstancedStaticMeshComponent> RoadDrainageGrates;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineRockfallFences;

    UPROPERTY(VisibleAnywhere, Category="World|Safety")
    TObjectPtr<UProceduralMeshComponent> AlpineRockfallNetPanels;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierPosts;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierBeams;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RoadBarrierTerminals;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RoadDelineatorPosts;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RoadDelineatorReflectors;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> RoadPuddles;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UMaterialInstanceDynamic>> PuddleMaterials;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> AlpineStreams;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UMaterialInstanceDynamic>> AlpineStreamMaterials;

    float CurrentStreamStormResponse = -1.0f;
    float CurrentRiffleStormResponse = -1.0f;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> AlpineStreamRiffleMaterial;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> AlpineStreamWetMargins;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> AlpineWaterfalls;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineStreamBankStones;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineStreamRiffles;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> RiparianReeds;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> WaterfallPools;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> WaterfallFoam;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UMaterialInstanceDynamic>> WaterfallPoolDynamicMaterials;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UMaterialInstanceDynamic>> WaterfallFoamDynamicMaterials;

    UPROPERTY(Transient)
    TObjectPtr<UProceduralMeshComponent> BridgeDeck;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UStaticMeshComponent>> BridgePiers;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> BridgeCrossBraces;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> BridgeGirders;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> BridgeCrossBeams;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> WaterfallSpray;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> WaterfallImpactMist;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> WaterfallImpactDroplets;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> WaterfallPoolRimStones;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> PlungePoolWhitewaterFlecks;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineRockOutcrops;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> HighAlpineSnowdrifts;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> WindScouredSnowStreaks;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> HighAlpineBlueIce;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineTalusScree;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineRockStrata;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineConiferTrunks;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineConiferCanopies;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineUnderstory;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> AlpineFallenTimber;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> BridgeRailingPosts;

    UPROPERTY(Transient)
    TObjectPtr<UInstancedStaticMeshComponent> BridgeScupperGrates;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> BridgeRailings;

    UPROPERTY(Transient)
    TArray<TObjectPtr<UProceduralMeshComponent>> BridgeExpansionJoints;

    UPROPERTY(VisibleAnywhere, Category="Lighting")
    TObjectPtr<UDirectionalLightComponent> Sun;

    UPROPERTY(VisibleAnywhere, Category="Lighting")
    TObjectPtr<USkyLightComponent> SkyLight;

    UPROPERTY(VisibleAnywhere, Category="Lighting")
    TObjectPtr<USkyAtmosphereComponent> SkyAtmosphere;

    UPROPERTY(VisibleAnywhere, Category="Lighting")
    TObjectPtr<UExponentialHeightFogComponent> HeightFog;

    UPROPERTY(VisibleAnywhere, Category="Lighting")
    TObjectPtr<UPostProcessComponent> PostProcess;

    UPROPERTY(EditAnywhere, Category="World|Scale", meta=(ClampMin="8000.0"))
    float WorldExtent = 18000.0f;

    UPROPERTY(EditAnywhere, Category="World|Scale", meta=(ClampMin="64", ClampMax="320"))
    int32 TerrainResolution = 241;

    UPROPERTY(EditAnywhere, Category="World|Performance", meta=(ClampMin="0.25", ClampMax="1.0"))
    float TerrainCollisionResolutionScale = 0.5f;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="240", ClampMax="2048"))
    int32 RoadSurfaceResolution = 720;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="0.0", ClampMax="3.0"))
    float RoadBankingStrength = 1.0f;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="0.0", ClampMax="15.0"))
    float RoadMaximumBankAngleDegrees = 8.0f;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="600.0"))
    float RoadWidth = 1250.0f;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="50.0", ClampMax="600.0"))
    float RoadShoulderWidth = 220.0f;

    UPROPERTY(EditAnywhere, Category="World|Road", meta=(ClampMin="8.0", ClampMax="40.0"))
    float RoadEdgeMarkingWidth = 18.0f;

    UPROPERTY(EditAnywhere, Category="World|Road|Safety", meta=(ClampMin="200.0", ClampMax="800.0"))
    float RoadBarrierSpacing = 420.0f;

    UPROPERTY(EditAnywhere, Category="World|Road|Safety", meta=(ClampMin="0.0", ClampMax="1.0"))
    float RoadBarrierCoverage = 0.72f;

    UPROPERTY(EditAnywhere, Category="World|Road|Safety", meta=(ClampMin="300.0", ClampMax="1200.0"))
    float RoadDelineatorSpacing = 680.0f;

    UPROPERTY(EditAnywhere, Category="World|Road|Drainage", meta=(ClampMin="80.0", ClampMax="360.0"))
    float RoadDrainageWidth = 180.0f;

    UPROPERTY(EditAnywhere, Category="World|Road|Drainage", meta=(ClampMin="4.0", ClampMax="45.0"))
    float RoadDrainageDepth = 18.0f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.0", ClampMax="0.03"))
    float AlpineFogDensity = 0.0065f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.0", ClampMax="50000.0"))
    float AlpineFogStartDistance = 9000.0f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="1000.0", ClampMax="100000.0"))
    float AlpineVolumetricFogViewDistance = 24000.0f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.0", ClampMax="2.0"))
    float CinematicBloomIntensity = 0.24f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.0", ClampMax="0.03"))
    float StormFogDensityBoost = 0.0115f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.05", ClampMax="1.0"))
    float StormFogStartDistanceScale = 0.2f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere", meta=(ClampMin="0.0", ClampMax="4.0"))
    float StormFogExtinctionScale = 1.65f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere|Cinematic", meta=(ClampMin="-2.0", ClampMax="1.0"))
    float StormExposureBias = -0.35f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere|Cinematic", meta=(ClampMin="0.0", ClampMax="2.0"))
    float StormBloomScale = 0.72f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere|Cinematic", meta=(ClampMin="0.0", ClampMax="1.0"))
    float StormVignetteBoost = 0.12f;

    UPROPERTY(EditAnywhere, Category="World|Atmosphere|Cinematic", meta=(ClampMin="0.5", ClampMax="5.0"))
    float StormSunSourceAngleDegrees = 1.65f;

    UPROPERTY(EditAnywhere, Category="World|Terrain", meta=(ClampMin="0.0", ClampMax="2.0", UIMin="0.0", UIMax="2.0"))
    float AlpineRockReliefStrength = 1.0f;

    UPROPERTY(EditAnywhere, Category="World|Terrain", meta=(ClampMin="0.0", ClampMax="3000.0"))
    float AlpineRockReliefElevationStart = 260.0f;

    UPROPERTY(EditAnywhere, Category="World|Terrain|Snow", meta=(ClampMin="0.0", ClampMax="5000.0"))
    float AlpineSnowlineElevation = 1380.0f;

    UPROPERTY(EditAnywhere, Category="World|Terrain|Snow", meta=(ClampMin="100.0", ClampMax="3000.0"))
    float AlpineSnowlineBlendWidth = 375.0f;

    UPROPERTY(EditAnywhere, Category="World|Terrain|Snow", meta=(ClampMin="0.0", ClampMax="1.0"))
    float AlpineSnowSlopeReduction = 0.48f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Wind", meta=(ClampMin="0.0", ClampMax="2.0"))
    float StormGustStrength = 0.28f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Wind", meta=(ClampMin="0.0", ClampMax="3.0"))
    float StormWindSpeedBoost = 0.85f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Wind", meta=(ClampMin="0.05", ClampMax="2.0"))
    float AlpineGustPeriod = 0.31f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Road", meta=(ClampMin="0.05", ClampMax="4.0"))
    float RoadWetnessAccumulationRate = 0.75f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Road", meta=(ClampMin="0.01", ClampMax="1.0"))
    float RoadWetnessDryingRate = 0.16f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Water", meta=(ClampMin="0.0", ClampMax="0.95"))
    float AlpineStreamTurbidityStart = 0.32f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Water", meta=(ClampMin="0.05", ClampMax="1.0"))
    float AlpineStreamTurbidityEnd = 0.88f;

    UPROPERTY(EditAnywhere, Category="World|Weather|Water", meta=(ClampMin="0.18", ClampMax="0.65"))
    float AlpineStreamStormRoughness = 0.32f;

    UPROPERTY(EditAnywhere, Category="World|Water|Detail", meta=(ClampMin="0.33", ClampMax="2.0"))
    float AlpineStreamBankDensity = 1.0f;

    UPROPERTY(EditAnywhere, Category="World|Water|Detail", meta=(ClampMin="0.33", ClampMax="2.0"))
    float AlpineRiparianReedDensity = 1.0f;

    UPROPERTY(EditAnywhere, Category="World|Performance", meta=(ClampMin="15.0", ClampMax="120.0"))
    float AlpineFoliageUpdateRate = 45.0f;

    UPROPERTY(EditAnywhere, Category="World|Performance", meta=(ClampMin="10.0", ClampMax="60.0"))
    float AlpineWeatherUpdateRate = 30.0f;

private:
    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadMarkingDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadDelineatorReflectorMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadDrainageDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadShoulderDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RoadsideRunoffDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> WaterfallMistDynamicMaterial;

    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> WaterfallDropletDynamicMaterial;

    float CurrentWaterfallSprayResponse = -1.0f;
    float CurrentPlungePoolStormResponse = -1.0f;

    float CurrentRoadWetness = 0.0f;
    float CurrentWeatherIntensity = 0.0f;
    float TargetWeatherIntensity = 0.0f;
    float FoliageWindTime = 0.0f;
    float FoliageWindUpdateAccumulator = 0.0f;
    float AlpineWeatherUpdateAccumulator = 0.0f;
    TArray<FTransform> AlpineCanopyRestTransforms;
    TArray<float> AlpineCanopyWindPhases;
    void UpdateAlpineFoliageWind(float DeltaSeconds);
    void UpdateAlpineWeather(float DeltaSeconds);
    void BuildTerrain();
    void BuildHighAlpineSnowdrifts();
    void BuildWindScouredSnowStreaks();
    void BuildHighAlpineBlueIce();
    void BuildAlpineTalusScree();
    void BuildAlpineRockStrata();
    void BuildRoad();
    void BuildRoadSafetyBarriers();
    void BuildRoadBarrierTerminals();
    void BuildRoadDelineators();
    void BuildRoadsideDrainage();
    void BuildRoadsideRunoff();
    void BuildRoadDrainageGrates();
    void BuildAlpineRockfallFences();
    void BuildAlpineRockfallNetPanels();
    void BuildAlpineRockOutcrops();
    void BuildAlpineConifers();
    void BuildAlpineUnderstory();
    void BuildFallenTimber();
    void BuildRoadPuddles();
    void BuildAlpineStreams();
    void BuildAlpineStreamWetMargins();
    void BuildAlpineStreamRiffles();
    void BuildAlpineStreamBanks();
    void BuildRiparianReeds();
    void BuildAlpineWaterfalls();
    void BuildWaterfallImpactMist();
    void BuildWaterfallImpactDroplets();
    void BuildWaterfallPoolRimStones();
    void BuildPlungePoolWhitewaterFlecks();
    void BuildWaterfallPools();
    void BuildWaterfallFoam();
    void BuildRoadBridge();
    float SampleTerrainHeight(float X, float Y) const;
    FVector SampleRoadCenter(float T) const;
    void ConfigureLighting();
    void ApplySurfaceMaterial(UProceduralMeshComponent* Mesh, const FLinearColor& Tint, float Roughness);
};
