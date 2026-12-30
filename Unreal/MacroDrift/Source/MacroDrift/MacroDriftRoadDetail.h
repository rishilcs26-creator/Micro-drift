#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MacroDriftRoadDetail.generated.h"

class UProceduralMeshComponent;

/** Full-scale shoulders and road markings, generated from the Alpine Pass centreline. */
UCLASS()
class MACRODRIFT_API AMacroDriftRoadDetail : public AActor
{
    GENERATED_BODY()

public:
    AMacroDriftRoadDetail();
    virtual void OnConstruction(const FTransform& Transform) override;

protected:
    UPROPERTY(VisibleAnywhere, Category="Road")
    TObjectPtr<UProceduralMeshComponent> Shoulders;

    UPROPERTY(VisibleAnywhere, Category="Road")
    TObjectPtr<UProceduralMeshComponent> EdgeLines;

    UPROPERTY(VisibleAnywhere, Category="Road")
    TObjectPtr<UProceduralMeshComponent> CentreDashes;

    UPROPERTY(EditAnywhere, Category="Road|Scale")
    float WorldExtent = 18000.0f;

    UPROPERTY(EditAnywhere, Category="Road|Scale")
    float RoadWidth = 1250.0f;

    UPROPERTY(EditAnywhere, Category="Road|Markings")
    float EdgeLineWidth = 16.0f;

private:
    FVector RoadCenter(float T) const;
    float TerrainHeight(float X, float Y) const;
    void AddRibbon(TArray<FVector>& V, TArray<int32>& I, const FVector& A, const FVector& B, float Width, float ZOffset) const;
    void Finish(UProceduralMeshComponent* Mesh, const TArray<FVector>& V, const TArray<int32>& I, const FLinearColor& Tint, float Roughness);
    void BuildRoadDetail();
};
