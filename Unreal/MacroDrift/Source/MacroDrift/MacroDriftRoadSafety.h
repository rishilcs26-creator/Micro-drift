#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MacroDriftRoadSafety.generated.h"

class UProceduralMeshComponent;

/** Full-scale roadside guardrails and support posts for the Alpine Pass. */
UCLASS()
class MACRODRIFT_API AMacroDriftRoadSafety : public AActor
{
    GENERATED_BODY()

public:
    AMacroDriftRoadSafety();
    virtual void OnConstruction(const FTransform& Transform) override;

protected:
    UPROPERTY(VisibleAnywhere, Category="Road Safety")
    TObjectPtr<UProceduralMeshComponent> Guardrails;

    UPROPERTY(VisibleAnywhere, Category="Road Safety")
    TObjectPtr<UProceduralMeshComponent> Posts;

    UPROPERTY(EditAnywhere, Category="Road Safety|Scale")
    float WorldExtent = 18000.0f;

    UPROPERTY(EditAnywhere, Category="Road Safety|Scale")
    float RoadWidth = 1250.0f;

    UPROPERTY(EditAnywhere, Category="Road Safety|Dimensions")
    float RailOffset = 760.0f;

    UPROPERTY(EditAnywhere, Category="Road Safety|Dimensions")
    float RailHeight = 112.0f;

    UPROPERTY(EditAnywhere, Category="Road Safety|Dimensions")
    float PostSpacing = 600.0f;

private:
    FVector RoadCenter(float T) const;
    float TerrainHeight(float X,float Y) const;
    void AddBox(TArray<FVector>& V,TArray<int32>& I,const FVector& A,const FVector& B,const FVector& Side,float HalfWidth,float HalfHeight) const;
    void Finish(UProceduralMeshComponent* Mesh,const TArray<FVector>& V,const TArray<int32>& I,const FLinearColor& Tint);
    void BuildSafety();
};
