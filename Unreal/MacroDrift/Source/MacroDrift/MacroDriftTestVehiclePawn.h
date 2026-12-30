#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "MacroDriftTestVehiclePawn.generated.h"

class UCameraComponent;
class USpringArmComponent;
class UStaticMeshComponent;

UCLASS()
class MACRODRIFT_API AMacroDriftTestVehiclePawn : public APawn
{
    GENERATED_BODY()

public:
    AMacroDriftTestVehiclePawn();
    virtual void Tick(float DeltaSeconds) override;
    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

protected:
    virtual void BeginPlay() override;

private:
    void ApplyThrottle(float Value);
    void ApplySteering(float Value);
    void SetHandbrakePressed();
    void SetHandbrakeReleased();
    void ApplyBoostPressed();
    void ApplyBoostReleased();

    UPROPERTY(VisibleAnywhere, Category="Vehicle")
    TObjectPtr<UStaticMeshComponent> VehicleBody;

    UPROPERTY(VisibleAnywhere, Category="Camera")
    TObjectPtr<USpringArmComponent> ChaseArm;

    UPROPERTY(VisibleAnywhere, Category="Camera")
    TObjectPtr<UCameraComponent> ChaseCamera;

    UPROPERTY(EditAnywhere, Category="Vehicle|Prototype", meta=(ClampMin="0.0"))
    float DriveForce = 1850000.0f;

    UPROPERTY(EditAnywhere, Category="Vehicle|Prototype", meta=(ClampMin="0.0"))
    float BoostForce = 850000.0f;

    UPROPERTY(EditAnywhere, Category="Vehicle|Prototype", meta=(ClampMin="0.0"))
    float SteeringTorque = 14500000.0f;

    bool bBoostRequested = false;
};
