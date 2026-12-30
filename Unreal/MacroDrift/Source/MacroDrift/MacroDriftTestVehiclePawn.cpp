#include "MacroDriftTestVehiclePawn.h"
#include "Camera/CameraComponent.h"
#include "Components/StaticMeshComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "UObject/ConstructorHelpers.h"

AMacroDriftTestVehiclePawn::AMacroDriftTestVehiclePawn()
{
    PrimaryActorTick.bCanEverTick = true;
    VehicleBody = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("VehicleBody"));
    SetRootComponent(VehicleBody);
    static ConstructorHelpers::FObjectFinder<UStaticMesh> CubeMesh(TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (CubeMesh.Succeeded()) VehicleBody->SetStaticMesh(CubeMesh.Object);
    VehicleBody->SetRelativeScale3D(FVector(2.1f, 4.5f, 0.65f));
    VehicleBody->SetCollisionProfileName(TEXT("PhysicsActor"));
    VehicleBody->SetSimulatePhysics(true);
    VehicleBody->SetEnableGravity(true);
    VehicleBody->SetMassOverrideInKg(NAME_None, 1420.0f, true);
    VehicleBody->SetLinearDamping(0.12f);
    VehicleBody->SetAngularDamping(1.8f);

    ChaseArm = CreateDefaultSubobject<USpringArmComponent>(TEXT("ChaseArm"));
    ChaseArm->SetupAttachment(VehicleBody);
    ChaseArm->TargetArmLength = 680.0f;
    ChaseArm->SocketOffset = FVector(0.0f, 0.0f, 145.0f);
    ChaseArm->SetRelativeRotation(FRotator(-9.0f, 0.0f, 0.0f));
    ChaseArm->bEnableCameraLag = true;
    ChaseArm->CameraLagSpeed = 8.0f;
    ChaseArm->bDoCollisionTest = true;
    ChaseCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("ChaseCamera"));
    ChaseCamera->SetupAttachment(ChaseArm, USpringArmComponent::SocketName);
    AutoPossessPlayer = EAutoReceiveInput::Player0;
}

void AMacroDriftTestVehiclePawn::BeginPlay()
{
    Super::BeginPlay();
}

void AMacroDriftTestVehiclePawn::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    if (bBoostRequested && VehicleBody)
    {
        VehicleBody->AddForce(VehicleBody->GetForwardVector() * BoostForce);
    }
}

void AMacroDriftTestVehiclePawn::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    check(PlayerInputComponent);
    PlayerInputComponent->BindAxis(TEXT("Throttle"), this, &AMacroDriftTestVehiclePawn::ApplyThrottle);
    PlayerInputComponent->BindAxis(TEXT("Steering"), this, &AMacroDriftTestVehiclePawn::ApplySteering);
    PlayerInputComponent->BindAction(TEXT("Handbrake"), IE_Pressed, this, &AMacroDriftTestVehiclePawn::SetHandbrakePressed);
    PlayerInputComponent->BindAction(TEXT("Handbrake"), IE_Released, this, &AMacroDriftTestVehiclePawn::SetHandbrakeReleased);
    PlayerInputComponent->BindAction(TEXT("Boost"), IE_Pressed, this, &AMacroDriftTestVehiclePawn::ApplyBoostPressed);
    PlayerInputComponent->BindAction(TEXT("Boost"), IE_Released, this, &AMacroDriftTestVehiclePawn::ApplyBoostReleased);
}

void AMacroDriftTestVehiclePawn::ApplyThrottle(float Value)
{
    if (VehicleBody && !FMath::IsNearlyZero(Value))
    {
        VehicleBody->AddForce(VehicleBody->GetForwardVector() * Value * DriveForce);
    }
}

void AMacroDriftTestVehiclePawn::ApplySteering(float Value)
{
    if (!VehicleBody || FMath::IsNearlyZero(Value)) return;
    const float SpeedFactor = FMath::Clamp(VehicleBody->GetPhysicsLinearVelocity().Size() / 2200.0f, 0.18f, 1.0f);
    VehicleBody->AddTorqueInRadians(VehicleBody->GetUpVector() * Value * SteeringTorque * SpeedFactor);
}

void AMacroDriftTestVehiclePawn::SetHandbrakePressed()
{
    if (VehicleBody) VehicleBody->SetAngularDamping(5.5f);
}

void AMacroDriftTestVehiclePawn::SetHandbrakeReleased()
{
    if (VehicleBody) VehicleBody->SetAngularDamping(1.8f);
}

void AMacroDriftTestVehiclePawn::ApplyBoostPressed() { bBoostRequested = true; }
void AMacroDriftTestVehiclePawn::ApplyBoostReleased() { bBoostRequested = false; }
