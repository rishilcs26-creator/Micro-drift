#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MacroDriftBiomeBuilder.generated.h"

class UProceduralMeshComponent;

/** Deterministic, merged-mesh alpine biome dressing for the first native map. */
UCLASS()
class MACRODRIFT_API AMacroDriftBiomeBuilder : public AActor
{
    GENERATED_BODY()

public:
    AMacroDriftBiomeBuilder();
    virtual void OnConstruction(const FTransform& Transform) override;

protected:
    UPROPERTY(VisibleAnywhere, Category="Biome")
    TObjectPtr<UProceduralMeshComponent> Conifers;

    UPROPERTY(VisibleAnywhere, Category="Biome")
    TObjectPtr<UProceduralMeshComponent> BroadleafTrees;

    UPROPERTY(VisibleAnywhere, Category="Biome")
    TObjectPtr<UProceduralMeshComponent> Rocks;

    UPROPERTY(EditAnywhere, Category="Biome|Density", meta=(ClampMin="0", ClampMax="2000"))
    int32 ConiferCount = 520;

    UPROPERTY(EditAnywhere, Category="Biome|Density", meta=(ClampMin="0", ClampMax="1200"))
    int32 BroadleafCount = 240;

    UPROPERTY(EditAnywhere, Category="Biome|Density", meta=(ClampMin="0", ClampMax="4000"))
    int32 RockCount = 900;

    UPROPERTY(EditAnywhere, Category="Biome|Scale")
    float WorldExtent = 18000.0f;

private:
    void BuildBiome();
    float TerrainHeight(float X, float Y) const;
    FVector RoadCenter(float T) const;
    void AddConifer(TArray<FVector>& V, TArray<int32>& I, const FVector& P, float Scale, float Yaw, const FLinearColor& Shade) const;
    void AddBroadleaf(TArray<FVector>& V, TArray<int32>& I, const FVector& P, float Scale, float Yaw, const FLinearColor& Shade) const;
    void AddRock(TArray<FVector>& V, TArray<int32>& I, const FVector& P, const FVector& Scale, float Yaw, const FLinearColor& Shade, int32 Seed) const;
    void FinishSection(UProceduralMeshComponent* Mesh, const TArray<FVector>& V, const TArray<int32>& I, const FLinearColor& Tint, float Roughness);
};
