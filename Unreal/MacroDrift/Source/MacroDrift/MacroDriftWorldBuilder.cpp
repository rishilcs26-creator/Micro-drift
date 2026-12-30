#include "MacroDriftWorldBuilder.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PostProcessComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "ProceduralMeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Engine/Scene.h"
#include "KismetProceduralMeshLibrary.h"
#include "UObject/ConstructorHelpers.h"

AMacroDriftWorldBuilder::AMacroDriftWorldBuilder()
{
    PrimaryActorTick.bCanEverTick = false;
    Terrain = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedTerrain"));
    SetRootComponent(Terrain);
    Terrain->bUseAsyncCooking = true;
    Road = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoad"));
    Road->SetupAttachment(Terrain);
    Road->bUseAsyncCooking = true;

    Sun = CreateDefaultSubobject<UDirectionalLightComponent>(TEXT("Sun"));
    Sun->SetupAttachment(RootComponent);
    Sun->SetMobility(EComponentMobility::Movable);
    SkyLight = CreateDefaultSubobject<USkyLightComponent>(TEXT("SkyLight"));
    SkyLight->SetupAttachment(RootComponent);
    SkyLight->SetMobility(EComponentMobility::Movable);
    SkyAtmosphere = CreateDefaultSubobject<USkyAtmosphereComponent>(TEXT("SkyAtmosphere"));
    SkyAtmosphere->SetupAttachment(RootComponent);
    HeightFog = CreateDefaultSubobject<UExponentialHeightFogComponent>(TEXT("AtmosphericFog"));
    HeightFog->SetupAttachment(RootComponent);
    PostProcess = CreateDefaultSubobject<UPostProcessComponent>(TEXT("CinematicPostProcess"));
    PostProcess->SetupAttachment(RootComponent);
    PostProcess->bUnbound = true;
}

void AMacroDriftWorldBuilder::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    BuildTerrain();
    BuildRoad();
    ConfigureLighting();
}

float AMacroDriftWorldBuilder::SampleTerrainHeight(float X, float Y) const
{
    const float Broad = FMath::Sin(X * 0.00031f) * 235.0f + FMath::Cos(Y * 0.00027f) * 185.0f;
    const float Ridge = FMath::Sin((X + Y * 0.42f) * 0.00082f) * 92.0f;
    const float Detail = FMath::Sin(X * 0.0021f + FMath::Cos(Y * 0.0014f)) * 24.0f
                       + FMath::Cos(Y * 0.0018f - X * 0.0007f) * 18.0f;
    const float Valley = FMath::Abs(Y - FMath::Sin(X * 0.00042f) * 1150.0f);
    const float ValleyCut = FMath::Clamp((Valley - 2100.0f) / 5200.0f, 0.0f, 1.0f);
    return Broad + Ridge + Detail + ValleyCut * 1450.0f;
}

FVector AMacroDriftWorldBuilder::SampleRoadCenter(float T) const
{
    const float X = FMath::Lerp(-WorldExtent * 0.43f, WorldExtent * 0.43f, T);
    const float Y = FMath::Sin(T * 6.2831853f * 1.28f) * 1080.0f
                  + FMath::Sin(T * 6.2831853f * 2.7f) * 310.0f;
    return FVector(X, Y, SampleTerrainHeight(X, Y) + 48.0f);
}

void AMacroDriftWorldBuilder::BuildTerrain()
{
    if (!Terrain) return;
    const int32 N = FMath::Clamp(TerrainResolution, 64, 220);
    const float Step = (WorldExtent * 2.0f) / float(N - 1);
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(N * N);
    UVs.Reserve(N * N);
    Colours.Reserve(N * N);

    for (int32 Y = 0; Y < N; ++Y)
    {
        for (int32 X = 0; X < N; ++X)
        {
            const float WX = -WorldExtent + X * Step;
            const float WY = -WorldExtent + Y * Step;
            const float H = SampleTerrainHeight(WX, WY);
            Vertices.Add(FVector(WX, WY, H));
            UVs.Add(FVector2D(float(X) / 8.0f, float(Y) / 8.0f));
            const float AltitudeBlend = FMath::Clamp((H + 100.0f) / 1700.0f, 0.0f, 1.0f);
            Colours.Add(FLinearColor(0.16f + AltitudeBlend * 0.12f,
                                     0.22f + AltitudeBlend * 0.10f,
                                     0.12f + AltitudeBlend * 0.12f, 1.0f));
        }
    }

    Triangles.Reserve((N - 1) * (N - 1) * 6);
    for (int32 Y = 0; Y < N - 1; ++Y)
    {
        for (int32 X = 0; X < N - 1; ++X)
        {
            const int32 A = Y * N + X, B = A + 1, C = A + N, D = C + 1;
            Triangles.Add(A); Triangles.Add(B); Triangles.Add(C);
            Triangles.Add(B); Triangles.Add(D); Triangles.Add(C);
        }
    }
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
    Terrain->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, true);
    ApplySurfaceMaterial(Terrain, FLinearColor(0.20f, 0.28f, 0.16f), 0.92f);
}

void AMacroDriftWorldBuilder::BuildRoad()
{
    if (!Road) return;
    constexpr int32 Samples = 240;
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(Samples * 2);
    UVs.Reserve(Samples * 2);
    Colours.Reserve(Samples * 2);

    for (int32 I = 0; I < Samples; ++I)
    {
        const float T = float(I) / float(Samples - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector Left = Center - Side * RoadWidth * 0.5f;
        const FVector Right = Center + Side * RoadWidth * 0.5f;
        Vertices.Add(FVector(Left.X, Left.Y, SampleTerrainHeight(Left.X, Left.Y) + 24.0f));
        Vertices.Add(FVector(Right.X, Right.Y, SampleTerrainHeight(Right.X, Right.Y) + 24.0f));
        UVs.Add(FVector2D(0.0f, T * 48.0f));
        UVs.Add(FVector2D(1.0f, T * 48.0f));
        Colours.Add(FLinearColor(0.10f, 0.105f, 0.11f, 1.0f));
        Colours.Add(FLinearColor(0.10f, 0.105f, 0.11f, 1.0f));
    }

    for (int32 I = 0; I < Samples - 1; ++I)
    {
        const int32 A = I * 2, B = A + 1, C = A + 2, D = A + 3;
        Triangles.Add(A); Triangles.Add(C); Triangles.Add(B);
        Triangles.Add(C); Triangles.Add(D); Triangles.Add(B);
    }
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
    Road->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, true);
    ApplySurfaceMaterial(Road, FLinearColor(0.045f, 0.05f, 0.055f), 0.78f);
}

void AMacroDriftWorldBuilder::ApplySurfaceMaterial(UProceduralMeshComponent* Mesh, const FLinearColor& Tint, float Roughness)
{
    if (!Mesh) return;
    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base = UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(Base, this);
    if (Dynamic)
    {
        Dynamic->SetVectorParameterValue(TEXT("Color"), Tint);
        Dynamic->SetVectorParameterValue(TEXT("BaseColor"), Tint);
        Dynamic->SetScalarParameterValue(TEXT("Roughness"), Roughness);
        Mesh->SetMaterial(0, Dynamic);
        if (Mesh == Road) RoadDynamicMaterial = Dynamic;
    }
}

void AMacroDriftWorldBuilder::SetRoadWetness(float Wetness)
{
    CurrentRoadWetness = FMath::Clamp(Wetness, 0.0f, 1.0f);
    if (!RoadDynamicMaterial) return;
    const float Roughness = FMath::Lerp(0.78f, 0.24f, CurrentRoadWetness);
    const FLinearColor DryTint(0.045f, 0.05f, 0.055f, 1.0f);
    const FLinearColor WetTint = DryTint * FMath::Lerp(1.0f, 0.68f, CurrentRoadWetness);
    RoadDynamicMaterial->SetScalarParameterValue(TEXT("Roughness"), Roughness);
    RoadDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), FMath::Lerp(0.0f, 0.08f, CurrentRoadWetness));
    RoadDynamicMaterial->SetVectorParameterValue(TEXT("Color"), WetTint);
    RoadDynamicMaterial->SetVectorParameterValue(TEXT("BaseColor"), WetTint);
}

void AMacroDriftWorldBuilder::ConfigureLighting()
{
    if (Sun)
    {
        Sun->SetWorldRotation(FRotator(-32.0f, -38.0f, 0.0f));
        Sun->SetIntensity(100000.0f);
        Sun->SetLightColor(FLinearColor(1.0f, 0.91f, 0.79f));
        Sun->SetCastShadows(true);
    }
    if (SkyLight)
    {
        SkyLight->SetIntensity(1.15f);
        SkyLight->bRealTimeCapture = true;
    }
    if (HeightFog)
    {
        HeightFog->SetFogDensity(0.0065f);
        HeightFog->SetFogHeightFalloff(0.18f);
        HeightFog->SetFogInscatteringColor(FLinearColor(0.53f, 0.63f, 0.72f));
        HeightFog->SetVolumetricFog(true);
    }
    if (PostProcess)
    {
        PostProcess->Priority = 10.0f;
        PostProcess->Settings.bOverride_AutoExposureMethod = true;
        PostProcess->Settings.AutoExposureMethod = EAutoExposureMethod::AEM_Histogram;
        PostProcess->Settings.bOverride_AutoExposureBias = true;
        PostProcess->Settings.AutoExposureBias = 0.0f;
        PostProcess->Settings.bOverride_BloomIntensity = true;
        PostProcess->Settings.BloomIntensity = 0.28f;
        PostProcess->Settings.bOverride_VignetteIntensity = true;
        PostProcess->Settings.VignetteIntensity = 0.18f;
        PostProcess->Settings.bOverride_SceneFringeIntensity = true;
        PostProcess->Settings.SceneFringeIntensity = 0.0f;
    }
}
