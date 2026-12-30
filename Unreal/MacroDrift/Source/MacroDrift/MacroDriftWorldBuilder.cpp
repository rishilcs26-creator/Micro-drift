#include "MacroDriftWorldBuilder.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PostProcessComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "ProceduralMeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Engine/Scene.h"
#include "KismetProceduralMeshLibrary.h"
#include "UObject/ConstructorHelpers.h"

AMacroDriftWorldBuilder::AMacroDriftWorldBuilder()
{
    PrimaryActorTick.bCanEverTick = true;
    PrimaryActorTick.bStartWithTickEnabled = true;
    Terrain = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedTerrain"));
    SetRootComponent(Terrain);
    Terrain->bUseAsyncCooking = true;
    Terrain->SetCollisionEnabled(ECollisionEnabled::NoCollision);

    TerrainCollision = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedTerrainCollision"));
    TerrainCollision->SetupAttachment(Terrain);
    TerrainCollision->bUseAsyncCooking = true;
    TerrainCollision->SetCollisionProfileName(TEXT("BlockAll"));
    TerrainCollision->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    TerrainCollision->SetHiddenInGame(true);
    TerrainCollision->SetVisibility(false);
    TerrainCollision->SetCastShadow(false);
    Road = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoad"));
    Road->SetupAttachment(Terrain);
    Road->bUseAsyncCooking = true;
    RoadShoulders = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoadShoulders"));
    RoadShoulders->SetupAttachment(Terrain);
    RoadShoulders->bUseAsyncCooking = true;
    RoadEdgeMarkings = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoadEdgeMarkings"));
    RoadEdgeMarkings->SetupAttachment(Terrain);
    RoadEdgeMarkings->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadEdgeMarkings->SetCastShadow(false);
    RoadsideDrainage = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoadsideDrainage"));
    RoadsideDrainage->SetupAttachment(Terrain);
    RoadsideDrainage->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadsideDrainage->SetCastShadow(false);
    RoadsideRunoff = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedRoadsideRunoff"));
    RoadsideRunoff->SetupAttachment(Terrain);
    RoadsideRunoff->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadsideRunoff->SetCastShadow(false);
    RoadDrainageGrates = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("GeneratedRoadDrainageGrates"));
    RoadDrainageGrates->SetupAttachment(Terrain);
    RoadDrainageGrates->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadDrainageGrates->SetCastShadow(false);
    AlpineRockfallNetPanels = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GeneratedAlpineRockfallNetPanels"));
    AlpineRockfallNetPanels->SetupAttachment(Terrain);
    AlpineRockfallNetPanels->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    AlpineRockfallNetPanels->SetCastShadow(false);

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

void AMacroDriftWorldBuilder::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    UpdateAlpineFoliageWind(DeltaSeconds);
    UpdateAlpineWeather(DeltaSeconds);
}

void AMacroDriftWorldBuilder::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    BuildTerrain();
    BuildHighAlpineSnowdrifts();
    BuildWindScouredSnowStreaks();
    BuildHighAlpineBlueIce();
    BuildAlpineTalusScree();
    BuildAlpineRockStrata();
    BuildRoad();
    BuildRoadSafetyBarriers();
    BuildRoadBarrierTerminals();
    BuildRoadDelineators();
    BuildRoadsideDrainage();
    BuildRoadsideRunoff();
    BuildRoadDrainageGrates();
    BuildAlpineRockfallFences();
    BuildAlpineRockfallNetPanels();
    BuildAlpineRockOutcrops();
    BuildAlpineConifers();
    BuildAlpineUnderstory();
    BuildFallenTimber();
    BuildRoadPuddles();
    BuildAlpineStreams();
    BuildAlpineStreamWetMargins();
    BuildAlpineStreamRiffles();
    BuildAlpineStreamBanks();
    BuildRiparianReeds();
    BuildAlpineWaterfalls();
    BuildWaterfallImpactMist();
    BuildWaterfallImpactDroplets();
    BuildWaterfallPools();
    BuildWaterfallPoolRimStones();
    BuildPlungePoolWhitewaterFlecks();
    BuildWaterfallFoam();
    BuildRoadBridge();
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

    // Narrow tributary channels cut into the upper valley shoulders. Each branch
    // follows a distinct meander and uses a soft cross-section to avoid hard seams.
    float DrainageCut = 0.0f;
    for (int32 Channel = 0; Channel < 4; ++Channel)
    {
        const float ChannelPhase = float(Channel) * 1.731f;
        const float Centerline = FMath::Sin(X * (0.00051f + float(Channel) * 0.000035f)
            + ChannelPhase) * (1850.0f + float(Channel) * 210.0f)
            + FMath::Sin(X * 0.00113f - ChannelPhase * 0.7f) * 245.0f
            + (float(Channel) - 1.5f) * 920.0f;
        const float Distance = FMath::Abs(Y - Centerline);
        const float ChannelMask = FMath::SmoothStep(175.0f, 520.0f, Valley);
        const float Bank = FMath::Exp(-FMath::Square(Distance / 245.0f));
        const float Thalweg = FMath::Exp(-FMath::Square(Distance / 92.0f));
        const float Incision = (18.0f + 22.0f * Thalweg + 12.0f * Bank) * ChannelMask;
        DrainageCut = FMath::Max(DrainageCut, Incision);
    }

    const float BaseHeight = Broad + Ridge + Detail + ValleyCut * 1450.0f - DrainageCut;
    // Eroded alpine ribs: broad folded shoulders plus restrained, multi-scale
    // mineral relief. The altitude mask keeps the valley floor and road corridor calm.
    const float ReliefStart = FMath::Clamp(AlpineRockReliefElevationStart, 0.0f, 3000.0f);
    const float RockMask = FMath::SmoothStep(ReliefStart, ReliefStart + 560.0f, BaseHeight);
    const float RibField = FMath::Sin((X + Y * 0.31f) * 0.00117f
        + FMath::Sin(Y * 0.00073f) * 1.8f);
    const float RibDetail = FMath::Sin((X - Y * 0.57f) * 0.0039f)
        * FMath::Cos((Y + X * 0.22f) * 0.0031f);
    const float FineRockGrain = FMath::Sin(X * 0.0091f + FMath::Cos(Y * 0.0067f) * 1.3f)
        * FMath::Cos(Y * 0.0083f - X * 0.0027f);
    const float RockRelief = (FMath::Abs(RibField) * 13.0f
        + RibDetail * 5.5f + FineRockGrain * 1.8f)
        * RockMask * FMath::Clamp(AlpineRockReliefStrength, 0.0f, 2.0f);
    return BaseHeight + RockRelief;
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
    const int32 N = FMath::Clamp(TerrainResolution, 64, 320);
    const float Step = (WorldExtent * 2.0f) / float(N - 1);
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(N * N);
    UVs.Reserve(N * N);
    Colours.Reserve(N * N);

    // Cache a one-sample halo so each terrain point is evaluated once and
    // finite-difference normals reuse neighbouring heights instead of
    // re-running the procedural terrain function four extra times per vertex.
    const int32 SampleStride = N + 2;
    TArray<float> HeightSamples;
    HeightSamples.SetNumUninitialized(SampleStride * SampleStride);
    for (int32 SampleY = -1; SampleY <= N; ++SampleY)
    {
        for (int32 SampleX = -1; SampleX <= N; ++SampleX)
        {
            const float SampleWorldX = -WorldExtent + SampleX * Step;
            const float SampleWorldY = -WorldExtent + SampleY * Step;
            HeightSamples[(SampleY + 1) * SampleStride + (SampleX + 1)] =
                SampleTerrainHeight(SampleWorldX, SampleWorldY);
        }
    }

    for (int32 Y = 0; Y < N; ++Y)
    {
        for (int32 X = 0; X < N; ++X)
        {
            const float WX = -WorldExtent + X * Step;
            const float WY = -WorldExtent + Y * Step;
            const int32 SampleIndex = (Y + 1) * SampleStride + (X + 1);
            const float H = HeightSamples[SampleIndex];
            Vertices.Add(FVector(WX, WY, H));
            UVs.Add(FVector2D(float(X) / 8.0f, float(Y) / 8.0f));
            const float AltitudeBlend = FMath::Clamp((H + 100.0f) / 1700.0f, 0.0f, 1.0f);
            const float GradientX = (HeightSamples[SampleIndex + 1] - HeightSamples[SampleIndex - 1]) / (2.0f * Step);
            const float GradientY = (HeightSamples[SampleIndex + SampleStride] - HeightSamples[SampleIndex - SampleStride]) / (2.0f * Step);
            const float SlopeBlend = FMath::SmoothStep(0.24f, 0.92f, FMath::Sqrt(GradientX * GradientX + GradientY * GradientY));
            const FLinearColor Meadow(0.16f + AltitudeBlend * 0.12f,
                                      0.22f + AltitudeBlend * 0.10f,
                                      0.12f + AltitudeBlend * 0.12f, 1.0f);
            const FLinearColor ExposedRock(0.29f + AltitudeBlend * 0.08f,
                                           0.30f + AltitudeBlend * 0.08f,
                                           0.31f + AltitudeBlend * 0.09f, 1.0f);
            const float SnowlineElevation = FMath::Clamp(AlpineSnowlineElevation, 0.0f, 5000.0f);
            const float SnowlineHalfWidth = FMath::Clamp(AlpineSnowlineBlendWidth, 100.0f, 3000.0f) * 0.5f;
            const float SnowElevationBlend = FMath::SmoothStep(
                SnowlineElevation - SnowlineHalfWidth,
                SnowlineElevation + SnowlineHalfWidth, H);
            const float SnowSlopeRetention = 1.0f - SlopeBlend
                * FMath::Clamp(AlpineSnowSlopeReduction, 0.0f, 1.0f);
            const float SnowBlend = SnowElevationBlend * SnowSlopeRetention;
            const FLinearColor Stratified = FMath::Lerp(Meadow, ExposedRock, SlopeBlend);
            // Low-amplitude world-space mineral mottling breaks up broad biome bands
            // without adding texture samples, mesh sections, or per-frame work.
            const float MineralGrain = FMath::Sin(WX * 0.00173f + FMath::Sin(WY * 0.00211f) * 1.7f)
                                     * FMath::Cos(WY * 0.00137f - WX * 0.00083f);
            const float FineGrain = FMath::Sin((WX + WY * 0.61f) * 0.0049f)
                                  * FMath::Cos((WY - WX * 0.38f) * 0.0037f);
            const float MineralStrength = 1.0f + MineralGrain * 0.045f + FineGrain * 0.018f;
            const FLinearColor Mottled = Stratified * MineralStrength;
            FLinearColor TerrainColour = FMath::Lerp(
                Mottled, FLinearColor(0.72f, 0.78f, 0.82f, 1.0f), SnowBlend);
            // Vertex alpha carries a biome/slope-specific roughness multiplier:
            // meadow stays rough, exposed rock is slightly smoother, snow smoother still.
            const float GroundRoughness = FMath::Lerp(0.96f, 0.82f, SlopeBlend);
            TerrainColour.A = FMath::Lerp(GroundRoughness, 0.68f, SnowBlend);
            Colours.Add(TerrainColour);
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
    Terrain->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
    ApplySurfaceMaterial(Terrain, FLinearColor(0.20f, 0.28f, 0.16f), 0.92f);

    // Keep the full-resolution terrain for visuals, but cook a much smaller
    // matching surface for vehicle and character queries.
    if (TerrainCollision)
    {
        const float CollisionScale = FMath::Clamp(TerrainCollisionResolutionScale, 0.25f, 1.0f);
        const int32 CollisionN = FMath::Clamp(
            FMath::RoundToInt(float(N) * CollisionScale), 64, 192);
        const float CollisionStep = (WorldExtent * 2.0f) / float(CollisionN - 1);
        TArray<FVector> CollisionVertices;
        TArray<int32> CollisionTriangles;
        TArray<FVector2D> CollisionUVs;
        TArray<FVector> CollisionNormals;
        TArray<FProcMeshTangent> CollisionTangents;
        CollisionVertices.Reserve(CollisionN * CollisionN);
        CollisionUVs.Reserve(CollisionN * CollisionN);
        CollisionTriangles.Reserve((CollisionN - 1) * (CollisionN - 1) * 6);

        for (int32 Y = 0; Y < CollisionN; ++Y)
        {
            for (int32 X = 0; X < CollisionN; ++X)
            {
                const float WX = -WorldExtent + X * CollisionStep;
                const float WY = -WorldExtent + Y * CollisionStep;
                CollisionVertices.Add(FVector(WX, WY, SampleTerrainHeight(WX, WY)));
                CollisionUVs.Add(FVector2D(float(X) / 8.0f, float(Y) / 8.0f));
            }
        }
        for (int32 Y = 0; Y < CollisionN - 1; ++Y)
        {
            for (int32 X = 0; X < CollisionN - 1; ++X)
            {
                const int32 A = Y * CollisionN + X;
                const int32 B = A + 1;
                const int32 C = A + CollisionN;
                const int32 D = C + 1;
                CollisionTriangles.Add(A); CollisionTriangles.Add(B); CollisionTriangles.Add(C);
                CollisionTriangles.Add(B); CollisionTriangles.Add(D); CollisionTriangles.Add(C);
            }
        }
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
            CollisionVertices, CollisionTriangles, CollisionUVs,
            CollisionNormals, CollisionTangents);
        TerrainCollision->ClearAllMeshSections();
        TerrainCollision->CreateMeshSection(0, CollisionVertices, CollisionTriangles,
            CollisionNormals, CollisionUVs, TArray<FColor>(),
            CollisionTangents, true);
    }
}

void AMacroDriftWorldBuilder::BuildAlpineRockOutcrops()
{
    if (AlpineRockOutcrops)
    {
        AlpineRockOutcrops->DestroyComponent();
        AlpineRockOutcrops = nullptr;
    }

    UStaticMesh* RockMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!RockMesh) return;

    AlpineRockOutcrops = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineRockOutcrops) return;
    AlpineRockOutcrops->SetupAttachment(RootComponent);
    AlpineRockOutcrops->SetStaticMesh(RockMesh);
    AlpineRockOutcrops->SetNumCustomDataFloats(1);
    AlpineRockOutcrops->SetMobility(EComponentMobility::Static);
    AlpineRockOutcrops->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    UMaterialInterface* RockBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineCliffRock.M_AlpineCliffRock"));
    if (!RockBase)
    {
        RockBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (RockBase) AlpineRockOutcrops->SetMaterial(0, RockBase);
    AlpineRockOutcrops->RegisterComponent();

    // Paired shoulder outcrops follow the road corridor but remain clear of its verge.
    constexpr int32 RockStations = 48;
    for (int32 Station = 0; Station < RockStations; ++Station)
    {
        const float Alpha = (float(Station) + 0.37f) / float(RockStations);
        const FVector Center = SampleRoadCenter(Alpha);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, Alpha - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, Alpha + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
        {
            const float SideSign = SideIndex == 0 ? -1.0f : 1.0f;
            const float Wave = FMath::Sin(float(Station) * 2.173f + float(SideIndex) * 1.41f);
            const float Secondary = FMath::Cos(float(Station) * 0.917f + float(SideIndex));
            const float Lateral = RoadWidth * 0.5f + 420.0f + (Wave + 1.0f) * 190.0f;
            const FVector Point = Center + Side * Lateral * SideSign
                + Forward * (Secondary * 210.0f);
            const float ScaleX = 0.65f + (Wave + 1.0f) * 0.42f;
            const float ScaleY = 0.58f + (Secondary + 1.0f) * 0.48f;
            const float ScaleZ = 0.52f + (FMath::Sin(float(Station) * 1.37f) + 1.0f) * 0.5f;
            const float GroundZ = SampleTerrainHeight(Point.X, Point.Y);
            const FVector Scale(ScaleX, ScaleY, ScaleZ);
            const FRotator Rotation(Secondary * 13.0f, Wave * 85.0f, Wave * 9.0f);
            const FTransform RockTransform(Rotation,
                FVector(Point.X, Point.Y, GroundZ + ScaleZ * 42.0f), Scale);
            const int32 RockInstance = AlpineRockOutcrops->AddInstanceWorldSpace(RockTransform);
            AlpineRockOutcrops->SetCustomDataValue(RockInstance, 0, 0.82f + (Wave + 1.0f) * 0.11f, false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildAlpineConifers()
{
    if (AlpineConiferTrunks)
    {
        AlpineConiferTrunks->DestroyComponent();
        AlpineConiferTrunks = nullptr;
    }
    AlpineCanopyRestTransforms.Reset();
    AlpineCanopyWindPhases.Reset();
    if (AlpineConiferCanopies)
    {
        AlpineConiferCanopies->DestroyComponent();
        AlpineConiferCanopies = nullptr;
    }

    UStaticMesh* TrunkMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    UStaticMesh* CanopyMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cone.Cone"));
    if (!TrunkMesh || !CanopyMesh) return;

    UMaterialInterface* GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround"));
    if (!GroundMaterial) GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));

    AlpineConiferTrunks = NewObject<UInstancedStaticMeshComponent>(this);
    AlpineConiferCanopies = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineConiferTrunks || !AlpineConiferCanopies) return;
    for (UInstancedStaticMeshComponent* Component : { AlpineConiferTrunks.Get(), AlpineConiferCanopies.Get() })
    {
        Component->SetupAttachment(RootComponent);
        Component->SetMobility(EComponentMobility::Static);
        Component->RegisterComponent();
        if (GroundMaterial) Component->SetMaterial(0, GroundMaterial);
    }
    AlpineConiferTrunks->SetStaticMesh(TrunkMesh);
    AlpineConiferTrunks->SetNumCustomDataFloats(1);
    AlpineConiferTrunks->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    AlpineConiferCanopies->SetCullDistances(18000, 52000);
    AlpineConiferCanopies->SetStaticMesh(CanopyMesh);
    AlpineConiferCanopies->SetNumCustomDataFloats(1);
    AlpineConiferCanopies->SetCollisionEnabled(ECollisionEnabled::QueryOnly);

    constexpr int32 TreeStations = 34;
    constexpr int32 CanopyLayers = 3;
    for (int32 Station = 0; Station < TreeStations; ++Station)
    {
        const float Alpha = (float(Station) + 0.5f) / float(TreeStations);
        const FVector Center = SampleRoadCenter(Alpha);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, Alpha - 0.0015f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, Alpha + 0.0015f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);

        for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
        {
            const float SideSign = SideIndex == 0 ? -1.0f : 1.0f;
            const float Phase = float(Station) * 1.731f + float(SideIndex) * 2.19f;
            const float Lateral = RoadWidth * 0.5f + 1050.0f + (FMath::Sin(Phase) + 1.0f) * 620.0f;
            const FVector GroundPoint = Center + Side * Lateral * SideSign
                + Forward * (FMath::Cos(Phase * 0.73f) * 360.0f);
            const float GroundZ = SampleTerrainHeight(GroundPoint.X, GroundPoint.Y);
            const float Height = 520.0f + (FMath::Sin(Phase * 1.37f) + 1.0f) * 260.0f;
            const float Radius = Height * (0.19f + 0.035f * FMath::Cos(Phase));
            const FRotator Yaw(0.0f, Phase * 41.0f, 0.0f);

            const int32 TrunkInstance = AlpineConiferTrunks->AddInstanceWorldSpace(FTransform(FRotator::ZeroRotator,
                FVector(GroundPoint.X, GroundPoint.Y, GroundZ + Height * 0.19f),
                FVector(0.13f, 0.13f, Height / 200.0f)));
            AlpineConiferTrunks->SetCustomDataValue(TrunkInstance, 0, 0.72f + (FMath::Sin(Phase * 0.83f) + 1.0f) * 0.12f, false);
            for (int32 Layer = 0; Layer < CanopyLayers; ++Layer)
            {
                const float LayerAlpha = float(Layer) / float(CanopyLayers);
                const float LayerHeight = Height * (0.36f + LayerAlpha * 0.54f);
                const float LayerRadius = Radius * (1.0f - LayerAlpha * 0.52f);
                const FTransform CanopyTransform(Yaw,
                    FVector(GroundPoint.X, GroundPoint.Y, GroundZ + LayerHeight),
                    FVector(LayerRadius / 100.0f, LayerRadius / 100.0f, Height * 0.0038f));
                const int32 CanopyInstance = AlpineConiferCanopies->AddInstanceWorldSpace(CanopyTransform);
                AlpineConiferCanopies->SetCustomDataValue(CanopyInstance, 0, 0.78f + (FMath::Cos(Phase * 0.67f + float(Layer)) + 1.0f) * 0.12f, false);
                AlpineCanopyRestTransforms.Add(CanopyTransform);
                AlpineCanopyWindPhases.Add(Phase * 0.37f + float(Layer) * 1.19f);
            }
        }
    }
}

void AMacroDriftWorldBuilder::UpdateAlpineFoliageWind(float DeltaSeconds)
{
    if (!AlpineConiferCanopies || AlpineCanopyRestTransforms.Num() == 0
        || AlpineCanopyRestTransforms.Num() != AlpineCanopyWindPhases.Num()) return;

    const float UpdateRate = FMath::Clamp(AlpineFoliageUpdateRate, 15.0f, 120.0f);
    const float UpdateInterval = 1.0f / UpdateRate;
    FoliageWindUpdateAccumulator += FMath::Clamp(DeltaSeconds, 0.0f, 0.25f);
    if (FoliageWindUpdateAccumulator < UpdateInterval) return;
    const float WindDeltaSeconds = FoliageWindUpdateAccumulator;
    // Preserve fractional cadence time and the full bounded elapsed interval.
    // This avoids silently slowing canopy motion when the game tick falls below
    // the requested update rate.
    FoliageWindUpdateAccumulator = FMath::Fmod(FoliageWindUpdateAccumulator, UpdateInterval);

    const float Weather = FMath::Clamp(CurrentWeatherIntensity, 0.0f, 1.0f);
    const float StormWind = 1.0f + Weather * FMath::Clamp(StormWindSpeedBoost, 0.0f, 3.0f);
    FoliageWindTime += WindDeltaSeconds * StormWind;
    const float GustWave = 0.5f + 0.5f * FMath::Sin(
        FoliageWindTime * FMath::Clamp(AlpineGustPeriod, 0.05f, 2.0f));
    const float GustEnvelope = StormWind * (1.0f
        + Weather * FMath::Clamp(StormGustStrength, 0.0f, 2.0f) * GustWave);
    for (int32 Index = 0; Index < AlpineCanopyRestTransforms.Num(); ++Index)
    {
        const float Phase = AlpineCanopyWindPhases[Index];
        const float Primary = FMath::Sin(FoliageWindTime * 1.17f + Phase);
        const float Secondary = FMath::Sin(FoliageWindTime * 0.73f + Phase * 1.41f);
        const float Lean = GustEnvelope * (Primary * 1.35f + Secondary * 0.55f);
        const FTransform& Rest = AlpineCanopyRestTransforms[Index];
        const FQuat WindRotation = FQuat(FVector::ForwardVector, FMath::DegreesToRadians(Lean * 0.62f))
            * FQuat(FVector::RightVector, FMath::DegreesToRadians(Lean));
        FTransform Animated = Rest;
        Animated.SetRotation((WindRotation * Rest.GetRotation()).GetNormalized());
        AlpineConiferCanopies->UpdateInstanceTransform(Index, Animated, true, false, true);
    }
    // Batch all per-instance changes into one render-state refresh per frame.
    AlpineConiferCanopies->MarkRenderStateDirty();
}

void AMacroDriftWorldBuilder::BuildAlpineUnderstory()
{
    if (AlpineUnderstory)
    {
        AlpineUnderstory->DestroyComponent();
        AlpineUnderstory = nullptr;
    }

    UStaticMesh* GroundcoverMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!GroundcoverMesh) return;
    AlpineUnderstory = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineUnderstory) return;
    AlpineUnderstory->SetupAttachment(RootComponent);
    AlpineUnderstory->SetStaticMesh(GroundcoverMesh);
    AlpineUnderstory->SetNumCustomDataFloats(1);
    AlpineUnderstory->SetMobility(EComponentMobility::Static);
    AlpineUnderstory->SetCullDistances(6500, 19000);
    AlpineUnderstory->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround"));
    if (!GroundMaterial) GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (GroundMaterial) AlpineUnderstory->SetMaterial(0, GroundMaterial);
    AlpineUnderstory->RegisterComponent();

    constexpr int32 GroundcoverStations = 116;
    for (int32 Station = 0; Station < GroundcoverStations; ++Station)
    {
        const float Alpha = (float(Station) + 0.23f) / float(GroundcoverStations);
        const FVector Center = SampleRoadCenter(Alpha);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, Alpha - 0.0012f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, Alpha + 0.0012f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        for (int32 Cluster = 0; Cluster < 3; ++Cluster)
        {
            const float Phase = float(Station) * 1.913f + float(Cluster) * 2.417f;
            const float SideSign = FMath::Cos(Phase * 0.61f) >= 0.0f ? 1.0f : -1.0f;
            const float Lateral = RoadWidth * 0.5f + 520.0f
                + float(Cluster) * 390.0f + (FMath::Sin(Phase) + 1.0f) * 260.0f;
            const FVector Point = Center + Side * Lateral * SideSign
                + Forward * (FMath::Cos(Phase * 0.83f) * 290.0f);
            const float GroundZ = SampleTerrainHeight(Point.X, Point.Y);
            const float Width = 95.0f + (FMath::Sin(Phase * 1.31f) + 1.0f) * 65.0f;
            const float Depth = Width * (0.62f + 0.18f * FMath::Cos(Phase * 0.47f));
            const float Height = 28.0f + (FMath::Cos(Phase * 1.17f) + 1.0f) * 24.0f;
            const FRotator Rotation(0.0f, Phase * 57.0f, 0.0f);
            const FTransform ClusterTransform(Rotation,
                FVector(Point.X, Point.Y, GroundZ + Height * 0.42f),
                FVector(Width / 100.0f, Depth / 100.0f, Height / 100.0f));
            const int32 GroundcoverInstance = AlpineUnderstory->AddInstanceWorldSpace(ClusterTransform);
            AlpineUnderstory->SetCustomDataValue(GroundcoverInstance, 0, 0.74f + (FMath::Sin(Phase * 0.91f) + 1.0f) * 0.16f, false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildFallenTimber()
{
    if (AlpineFallenTimber)
    {
        AlpineFallenTimber->DestroyComponent();
        AlpineFallenTimber = nullptr;
    }
    UStaticMesh* LogMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    if (!LogMesh) return;
    AlpineFallenTimber = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineFallenTimber) return;
    AlpineFallenTimber->SetupAttachment(RootComponent);
    AlpineFallenTimber->SetStaticMesh(LogMesh);
    AlpineFallenTimber->SetNumCustomDataFloats(1);
    AlpineFallenTimber->SetMobility(EComponentMobility::Static);
    AlpineFallenTimber->SetCullDistances(9000, 26000);
    AlpineFallenTimber->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround"));
    if (!GroundMaterial) GroundMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (GroundMaterial) AlpineFallenTimber->SetMaterial(0, GroundMaterial);
    AlpineFallenTimber->RegisterComponent();

    constexpr int32 LogCount = 54;
    for (int32 Index = 0; Index < LogCount; ++Index)
    {
        const float Alpha = (float(Index) + 0.41f) / float(LogCount);
        const FVector Center = SampleRoadCenter(Alpha);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, Alpha - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, Alpha + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Phase = float(Index) * 2.371f;
        const float SideSign = FMath::Sin(Phase * 0.71f) >= 0.0f ? 1.0f : -1.0f;
        const float Lateral = RoadWidth * 0.5f + 720.0f + (FMath::Cos(Phase) + 1.0f) * 570.0f;
        const FVector Point = Center + Side * Lateral * SideSign
            + Forward * (FMath::Sin(Phase * 0.63f) * 520.0f);
        const float GroundZ = SampleTerrainHeight(Point.X, Point.Y);
        const float Length = 210.0f + (FMath::Sin(Phase * 1.19f) + 1.0f) * 190.0f;
        const float Radius = 13.0f + (FMath::Cos(Phase * 0.87f) + 1.0f) * 9.0f;
        const float Yaw = Phase * 37.0f;
        const float Tilt = FMath::Sin(Phase * 1.43f) * 9.0f;
        const FRotator Rotation(Tilt, Yaw, FMath::Cos(Phase * 0.91f) * 7.0f);
        const FTransform LogTransform(Rotation,
            FVector(Point.X, Point.Y, GroundZ + Radius * 0.65f),
            FVector(Length / 100.0f, Radius / 100.0f, Radius / 100.0f));
        const int32 LogInstance = AlpineFallenTimber->AddInstanceWorldSpace(LogTransform);
        AlpineFallenTimber->SetCustomDataValue(LogInstance, 0, 0.78f + (FMath::Cos(Phase * 0.79f) + 1.0f) * 0.13f, false);
    }
}


void AMacroDriftWorldBuilder::BuildHighAlpineSnowdrifts()
{
    if (HighAlpineSnowdrifts)
    {
        HighAlpineSnowdrifts->DestroyComponent();
        HighAlpineSnowdrifts = nullptr;
    }
    UStaticMesh* SnowMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!SnowMesh) return;
    HighAlpineSnowdrifts = NewObject<UInstancedStaticMeshComponent>(this);
    if (!HighAlpineSnowdrifts) return;
    HighAlpineSnowdrifts->SetupAttachment(RootComponent);
    HighAlpineSnowdrifts->SetStaticMesh(SnowMesh);
    HighAlpineSnowdrifts->SetMobility(EComponentMobility::Static);
    HighAlpineSnowdrifts->SetNumCustomDataFloats(1);
    HighAlpineSnowdrifts->SetCullDistances(16000, 42000);
    HighAlpineSnowdrifts->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* SnowBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_HighAlpineSnowdrift.M_HighAlpineSnowdrift"));
    if (!SnowBase)
    {
        SnowBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (SnowBase)
    {
        UMaterialInstanceDynamic* SnowMaterial = UMaterialInstanceDynamic::Create(SnowBase, this);
        if (SnowMaterial)
        {
            const FLinearColor SnowTint(0.72f, 0.79f, 0.84f, 1.0f);
            SnowMaterial->SetVectorParameterValue(TEXT("Color"), SnowTint);
            SnowMaterial->SetVectorParameterValue(TEXT("BaseColor"), SnowTint);
            SnowMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.88f);
            HighAlpineSnowdrifts->SetMaterial(0, SnowMaterial);
        }
    }
    HighAlpineSnowdrifts->RegisterComponent();

    constexpr int32 GridSamples = 27;
    int32 AcceptedPatches = 0;
    for (int32 Y = 0; Y < GridSamples; ++Y)
    {
        for (int32 X = 0; X < GridSamples; ++X)
        {
            const float JitterX = FMath::Sin(float(X * 17 + Y * 31) * 0.73f) * 0.38f;
            const float JitterY = FMath::Cos(float(X * 29 - Y * 13) * 0.61f) * 0.38f;
            const float AlphaX = (float(X) + 0.5f + JitterX) / float(GridSamples);
            const float AlphaY = (float(Y) + 0.5f + JitterY) / float(GridSamples);
            const float WorldX = FMath::Lerp(-WorldExtent, WorldExtent, AlphaX);
            const float WorldY = FMath::Lerp(-WorldExtent, WorldExtent, AlphaY);
            const float GroundZ = SampleTerrainHeight(WorldX, WorldY);
            if (GroundZ < 820.0f) continue;

            const float Probe = 110.0f;
            const float GradientX = (SampleTerrainHeight(WorldX + Probe, WorldY)
                - SampleTerrainHeight(WorldX - Probe, WorldY)) / (2.0f * Probe);
            const float GradientY = (SampleTerrainHeight(WorldX, WorldY + Probe)
                - SampleTerrainHeight(WorldX, WorldY - Probe)) / (2.0f * Probe);
            const float Slope = FMath::Sqrt(GradientX * GradientX + GradientY * GradientY);
            if (Slope > 0.72f) continue;
            const float Coverage = 0.62f + 0.24f * FMath::Sin(float(X * 7 + Y * 11) * 0.37f);
            if (FMath::Frac(float(X * 43 + Y * 71) * 0.618034f) > Coverage) continue;

            const float SizeX = 1.8f + 2.6f * FMath::Frac(float(X * 19 + Y * 5) * 0.414214f);
            const float SizeY = 1.1f + 1.8f * FMath::Frac(float(X * 3 + Y * 23) * 0.754877f);
            const float Yaw = FMath::Frac(float(X * 13 + Y * 37) * 0.56984f) * 360.0f;
            const FRotator Rotation(FMath::RadiansToDegrees(FMath::Atan(GradientY)),
                Yaw, -FMath::RadiansToDegrees(FMath::Atan(GradientX)));
            const FVector Position(WorldX, WorldY, GroundZ + 7.0f);
            const FVector Scale(SizeX, SizeY, 0.075f + SizeY * 0.035f);
            const int32 Instance = HighAlpineSnowdrifts->AddInstanceWorldSpace(
                FTransform(Rotation, Position, Scale));
            HighAlpineSnowdrifts->SetCustomDataValue(Instance, 0,
                0.78f + 0.18f * FMath::Frac(float(X * 31 + Y * 17) * 0.317f), false);
            ++AcceptedPatches;
        }
    }
}



void AMacroDriftWorldBuilder::BuildWindScouredSnowStreaks()
{
    if (WindScouredSnowStreaks)
    {
        WindScouredSnowStreaks->DestroyComponent();
        WindScouredSnowStreaks = nullptr;
    }
    UStaticMesh* StreakMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!StreakMesh) return;
    WindScouredSnowStreaks = NewObject<UInstancedStaticMeshComponent>(this);
    if (!WindScouredSnowStreaks) return;
    WindScouredSnowStreaks->SetupAttachment(RootComponent);
    WindScouredSnowStreaks->SetStaticMesh(StreakMesh);
    WindScouredSnowStreaks->SetMobility(EComponentMobility::Static);
    WindScouredSnowStreaks->SetNumCustomDataFloats(1);
    WindScouredSnowStreaks->SetCullDistances(17000, 44000);
    WindScouredSnowStreaks->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* StreakBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_WindScouredSnow.M_WindScouredSnow"));
    if (!StreakBase)
    {
        StreakBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (StreakBase)
    {
        UMaterialInstanceDynamic* StreakMaterial = UMaterialInstanceDynamic::Create(StreakBase, this);
        if (StreakMaterial)
        {
            const FLinearColor StreakTint(0.56f, 0.66f, 0.73f, 1.0f);
            StreakMaterial->SetVectorParameterValue(TEXT("Color"), StreakTint);
            StreakMaterial->SetVectorParameterValue(TEXT("BaseColor"), StreakTint);
            StreakMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.96f);
            WindScouredSnowStreaks->SetMaterial(0, StreakMaterial);
        }
    }
    WindScouredSnowStreaks->RegisterComponent();

    constexpr int32 GridSamples = 31;
    const FVector PrevailingWind(0.86f, -0.51f, 0.0f);
    const float WindYaw = FMath::RadiansToDegrees(FMath::Atan2(PrevailingWind.Y, PrevailingWind.X));
    for (int32 Y = 0; Y < GridSamples; ++Y)
    {
        for (int32 X = 0; X < GridSamples; ++X)
        {
            const float JitterX = FMath::Sin(float(X * 13 + Y * 31) * 0.63f) * 0.34f;
            const float JitterY = FMath::Cos(float(X * 29 - Y * 7) * 0.47f) * 0.34f;
            const float WorldX = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(X) + 0.5f + JitterX) / float(GridSamples));
            const float WorldY = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(Y) + 0.5f + JitterY) / float(GridSamples));
            const float GroundZ = SampleTerrainHeight(WorldX, WorldY);
            if (GroundZ < 850.0f) continue;
            const float Probe = 125.0f;
            const float GradientX = (SampleTerrainHeight(WorldX + Probe, WorldY)
                - SampleTerrainHeight(WorldX - Probe, WorldY)) / (2.0f * Probe);
            const float GradientY = (SampleTerrainHeight(WorldX, WorldY + Probe)
                - SampleTerrainHeight(WorldX, WorldY - Probe)) / (2.0f * Probe);
            const float Slope = FMath::Sqrt(GradientX * GradientX + GradientY * GradientY);
            if (Slope > 0.62f) continue;
            if (FMath::Frac(float(X * 41 + Y * 67) * 0.618034f) > 0.66f) continue;

            const float Length = 2.4f + 4.2f * FMath::Frac(float(X * 17 + Y * 23) * 0.414214f);
            const float Width = 0.12f + 0.16f * FMath::Frac(float(X * 7 + Y * 37) * 0.754877f);
            const float CrossWind = FMath::Sin(float(X * 5 + Y * 19) * 0.31f) * 13.0f;
            const FVector Position(WorldX + PrevailingWind.X * CrossWind,
                WorldY + PrevailingWind.Y * CrossWind, GroundZ + 11.0f);
            const FRotator Rotation(FMath::RadiansToDegrees(FMath::Atan(GradientY)),
                WindYaw + CrossWind * 0.12f, -FMath::RadiansToDegrees(FMath::Atan(GradientX)));
            const FVector Scale(Length, Width, 0.035f);
            const int32 Instance = WindScouredSnowStreaks->AddInstanceWorldSpace(
                FTransform(Rotation, Position, Scale));
            WindScouredSnowStreaks->SetCustomDataValue(Instance, 0,
                0.72f + 0.2f * FMath::Frac(float(X * 11 + Y * 43) * 0.317f), false);
        }
    }
}


void AMacroDriftWorldBuilder::BuildHighAlpineBlueIce()
{
    if (HighAlpineBlueIce)
    {
        HighAlpineBlueIce->DestroyComponent();
        HighAlpineBlueIce = nullptr;
    }
    UStaticMesh* IceMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!IceMesh) return;
    HighAlpineBlueIce = NewObject<UInstancedStaticMeshComponent>(this);
    if (!HighAlpineBlueIce) return;
    HighAlpineBlueIce->SetupAttachment(RootComponent);
    HighAlpineBlueIce->SetStaticMesh(IceMesh);
    HighAlpineBlueIce->SetMobility(EComponentMobility::Static);
    HighAlpineBlueIce->SetNumCustomDataFloats(1);
    HighAlpineBlueIce->SetCullDistances(19000, 48000);
    HighAlpineBlueIce->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* IceBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_HighAlpineBlueIce.M_HighAlpineBlueIce"));
    if (!IceBase)
    {
        IceBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (IceBase)
    {
        UMaterialInstanceDynamic* IceMaterial = UMaterialInstanceDynamic::Create(IceBase, this);
        if (IceMaterial)
        {
            const FLinearColor IceTint(0.24f, 0.48f, 0.62f, 1.0f);
            IceMaterial->SetVectorParameterValue(TEXT("Color"), IceTint);
            IceMaterial->SetVectorParameterValue(TEXT("BaseColor"), IceTint);
            IceMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.28f);
            HighAlpineBlueIce->SetMaterial(0, IceMaterial);
        }
    }
    HighAlpineBlueIce->RegisterComponent();

    constexpr int32 GridSamples = 33;
    for (int32 Y = 0; Y < GridSamples; ++Y)
    {
        for (int32 X = 0; X < GridSamples; ++X)
        {
            const float JitterX = FMath::Sin(float(X * 17 + Y * 29) * 0.59f) * 0.32f;
            const float JitterY = FMath::Cos(float(X * 7 - Y * 31) * 0.53f) * 0.32f;
            const float WorldX = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(X) + 0.5f + JitterX) / float(GridSamples));
            const float WorldY = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(Y) + 0.5f + JitterY) / float(GridSamples));
            const float GroundZ = SampleTerrainHeight(WorldX, WorldY);
            if (GroundZ < 1040.0f) continue;

            const float Probe = 135.0f;
            const float GradientX = (SampleTerrainHeight(WorldX + Probe, WorldY)
                - SampleTerrainHeight(WorldX - Probe, WorldY)) / (2.0f * Probe);
            const float GradientY = (SampleTerrainHeight(WorldX, WorldY + Probe)
                - SampleTerrainHeight(WorldX, WorldY - Probe)) / (2.0f * Probe);
            const float Slope = FMath::Sqrt(GradientX * GradientX + GradientY * GradientY);
            if (Slope < 0.16f || Slope > 0.86f) continue;
            if (FMath::Frac(float(X * 37 + Y * 53) * 0.618034f) > 0.29f) continue;

            const float Length = 1.8f + 3.8f * FMath::Frac(float(X * 11 + Y * 19) * 0.414214f);
            const float Width = 0.38f + 0.72f * FMath::Frac(float(X * 23 + Y * 5) * 0.754877f);
            const float ContourYaw = FMath::RadiansToDegrees(FMath::Atan2(-GradientX, GradientY));
            const float FlowBend = FMath::Sin(float(X * 3 + Y * 17) * 0.37f) * 11.0f;
            const FRotator Rotation(FMath::RadiansToDegrees(FMath::Atan(GradientY)),
                ContourYaw + FlowBend, -FMath::RadiansToDegrees(FMath::Atan(GradientX)));
            const FVector Position(WorldX, WorldY, GroundZ + 16.0f);
            const FVector Scale(Length, Width, 0.055f);
            const int32 Instance = HighAlpineBlueIce->AddInstanceWorldSpace(
                FTransform(Rotation, Position, Scale));
            HighAlpineBlueIce->SetCustomDataValue(Instance, 0,
                0.76f + 0.2f * FMath::Frac(float(X * 13 + Y * 41) * 0.317f), false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildAlpineTalusScree()
{
    if (AlpineTalusScree)
    {
        AlpineTalusScree->DestroyComponent();
        AlpineTalusScree = nullptr;
    }
    UStaticMesh* ScreeMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!ScreeMesh) return;
    AlpineTalusScree = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineTalusScree) return;
    AlpineTalusScree->SetupAttachment(RootComponent);
    AlpineTalusScree->SetStaticMesh(ScreeMesh);
    AlpineTalusScree->SetMobility(EComponentMobility::Static);
    AlpineTalusScree->SetNumCustomDataFloats(1);
    AlpineTalusScree->SetCullDistances(14500, 38000);
    AlpineTalusScree->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* ScreeBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineTalusScree.M_AlpineTalusScree"));
    if (!ScreeBase)
    {
        ScreeBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (ScreeBase)
    {
        UMaterialInstanceDynamic* ScreeMaterial = UMaterialInstanceDynamic::Create(ScreeBase, this);
        if (ScreeMaterial)
        {
            const FLinearColor ScreeTint(0.28f, 0.29f, 0.28f, 1.0f);
            ScreeMaterial->SetVectorParameterValue(TEXT("Color"), ScreeTint);
            ScreeMaterial->SetVectorParameterValue(TEXT("BaseColor"), ScreeTint);
            ScreeMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.96f);
            AlpineTalusScree->SetMaterial(0, ScreeMaterial);
        }
    }
    AlpineTalusScree->RegisterComponent();

    constexpr int32 GridSamples = 25;
    for (int32 Y = 0; Y < GridSamples; ++Y)
    {
        for (int32 X = 0; X < GridSamples; ++X)
        {
            const float JitterX = FMath::Sin(float(X * 23 + Y * 7) * 0.51f) * 0.34f;
            const float JitterY = FMath::Cos(float(X * 11 - Y * 19) * 0.67f) * 0.34f;
            const float AlphaX = (float(X) + 0.5f + JitterX) / float(GridSamples);
            const float AlphaY = (float(Y) + 0.5f + JitterY) / float(GridSamples);
            const float WorldX = FMath::Lerp(-WorldExtent, WorldExtent, AlphaX);
            const float WorldY = FMath::Lerp(-WorldExtent, WorldExtent, AlphaY);
            const float GroundZ = SampleTerrainHeight(WorldX, WorldY);
            if (GroundZ < 300.0f || GroundZ > 1180.0f) continue;

            const float Probe = 125.0f;
            const float GradientX = (SampleTerrainHeight(WorldX + Probe, WorldY)
                - SampleTerrainHeight(WorldX - Probe, WorldY)) / (2.0f * Probe);
            const float GradientY = (SampleTerrainHeight(WorldX, WorldY + Probe)
                - SampleTerrainHeight(WorldX, WorldY - Probe)) / (2.0f * Probe);
            const float Slope = FMath::Sqrt(GradientX * GradientX + GradientY * GradientY);
            if (Slope < 0.34f || Slope > 1.25f) continue;
            if (FMath::Frac(float(X * 47 + Y * 61) * 0.618034f) > 0.58f) continue;

            const float Size = 0.48f + 0.72f * FMath::Frac(float(X * 13 + Y * 29) * 0.414214f);
            const float Aspect = 0.72f + 0.58f * FMath::Frac(float(X * 31 + Y * 5) * 0.754877f);
            const float Yaw = FMath::Frac(float(X * 17 + Y * 37) * 0.56984f) * 360.0f;
            const FRotator Rotation(FMath::RadiansToDegrees(FMath::Atan(GradientY)),
                Yaw, -FMath::RadiansToDegrees(FMath::Atan(GradientX)));
            const FVector Position(WorldX, WorldY, GroundZ + Size * 24.0f);
            const FVector Scale(Size * Aspect, Size * 0.82f, Size * 0.58f);
            const int32 Instance = AlpineTalusScree->AddInstanceWorldSpace(
                FTransform(Rotation, Position, Scale));
            AlpineTalusScree->SetCustomDataValue(Instance, 0,
                0.76f + 0.2f * FMath::Frac(float(X * 7 + Y * 41) * 0.317f), false);
        }
    }
}


void AMacroDriftWorldBuilder::BuildAlpineRockStrata()
{
    if (AlpineRockStrata)
    {
        AlpineRockStrata->DestroyComponent();
        AlpineRockStrata = nullptr;
    }
    UStaticMesh* StrataMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!StrataMesh) return;
    AlpineRockStrata = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineRockStrata) return;
    AlpineRockStrata->SetupAttachment(RootComponent);
    AlpineRockStrata->SetStaticMesh(StrataMesh);
    AlpineRockStrata->SetMobility(EComponentMobility::Static);
    AlpineRockStrata->SetNumCustomDataFloats(1);
    AlpineRockStrata->SetCullDistances(18000, 46000);
    AlpineRockStrata->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* StrataBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineRockStrata.M_AlpineRockStrata"));
    if (!StrataBase)
    {
        StrataBase = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    }
    if (StrataBase)
    {
        UMaterialInstanceDynamic* StrataMaterial = UMaterialInstanceDynamic::Create(StrataBase, this);
        if (StrataMaterial)
        {
            const FLinearColor StrataTint(0.25f, 0.27f, 0.28f, 1.0f);
            StrataMaterial->SetVectorParameterValue(TEXT("Color"), StrataTint);
            StrataMaterial->SetVectorParameterValue(TEXT("BaseColor"), StrataTint);
            StrataMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.93f);
            AlpineRockStrata->SetMaterial(0, StrataMaterial);
        }
    }
    AlpineRockStrata->RegisterComponent();

    constexpr int32 GridSamples = 29;
    for (int32 Y = 0; Y < GridSamples; ++Y)
    {
        for (int32 X = 0; X < GridSamples; ++X)
        {
            const float JitterX = FMath::Sin(float(X * 19 + Y * 37) * 0.57f) * 0.31f;
            const float JitterY = FMath::Cos(float(X * 11 - Y * 23) * 0.69f) * 0.31f;
            const float WorldX = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(X) + 0.5f + JitterX) / float(GridSamples));
            const float WorldY = FMath::Lerp(-WorldExtent, WorldExtent,
                (float(Y) + 0.5f + JitterY) / float(GridSamples));
            const float GroundZ = SampleTerrainHeight(WorldX, WorldY);
            if (GroundZ < 360.0f || GroundZ > 1320.0f) continue;

            const float Probe = 145.0f;
            const float GradientX = (SampleTerrainHeight(WorldX + Probe, WorldY)
                - SampleTerrainHeight(WorldX - Probe, WorldY)) / (2.0f * Probe);
            const float GradientY = (SampleTerrainHeight(WorldX, WorldY + Probe)
                - SampleTerrainHeight(WorldX, WorldY - Probe)) / (2.0f * Probe);
            const float Slope = FMath::Sqrt(GradientX * GradientX + GradientY * GradientY);
            if (Slope < 0.42f || Slope > 1.18f) continue;

            const float ContourYaw = FMath::RadiansToDegrees(FMath::Atan2(-GradientX, GradientY));
            const float BaseLength = 2.8f + 3.6f * FMath::Frac(float(X * 17 + Y * 7) * 0.414214f);
            for (int32 Layer = 0; Layer < 3; ++Layer)
            {
                const float LayerOffset = float(Layer) - 1.0f;
                const float AlongJitter = FMath::Sin(float(X * 31 + Y * 13 + Layer * 5) * 0.43f) * 0.62f;
                const float Lateral = LayerOffset * (72.0f + 34.0f * Slope);
                const float Height = GroundZ + 24.0f + float(Layer) * (18.0f + Slope * 8.0f);
                const FVector Position(WorldX + AlongJitter * 95.0f,
                    WorldY + Lateral, Height);
                const FVector Scale(BaseLength * (1.0f - 0.12f * float(Layer)),
                    0.22f + 0.09f * FMath::Frac(float(X * 5 + Y * 29 + Layer) * 0.754877f),
                    0.12f + 0.055f * float(Layer));
                const FRotator Rotation(0.0f, ContourYaw + AlongJitter * 9.0f,
                    -FMath::RadiansToDegrees(FMath::Atan(GradientX)));
                const int32 Instance = AlpineRockStrata->AddInstanceWorldSpace(
                    FTransform(Rotation, Position, Scale));
                AlpineRockStrata->SetCustomDataValue(Instance, 0,
                    0.72f + 0.08f * float(Layer) + 0.12f * FMath::Frac(float(X * 13 + Y * 3) * 0.317f), false);
            }
        }
    }
}

void AMacroDriftWorldBuilder::BuildRoad()
{
    if (!Road) return;
    const int32 Samples = FMath::Clamp(RoadSurfaceResolution, 240, 2048);
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(Samples * 3);
    UVs.Reserve(Samples * 3);
    Colours.Reserve(Samples * 3);

    for (int32 I = 0; I < Samples; ++I)
    {
        const float T = float(I) / float(Samples - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector BeforeTangent = (Center - Before).GetSafeNormal2D();
        const FVector AfterTangent = (After - Center).GetSafeNormal2D();
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float SignedCurvature = BeforeTangent.X * AfterTangent.Y - BeforeTangent.Y * AfterTangent.X;
        const float MaxBankRadians = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float BankAngle = FMath::Clamp(SignedCurvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBankRadians, MaxBankRadians);
        const float HalfRoad = RoadWidth * 0.5f;
        const FVector Left = Center - Side * HalfRoad;
        const FVector Right = Center + Side * HalfRoad;
        const float LeftBankOffset = -HalfRoad * FMath::Tan(BankAngle);
        const float RightBankOffset = HalfRoad * FMath::Tan(BankAngle);
        // A subtle 1.5% crown sheds water from the centreline toward both edges.
        const float CrownDrop = HalfRoad * 0.015f;
        Vertices.Add(FVector(Left.X, Left.Y, SampleTerrainHeight(Left.X, Left.Y) + 24.0f + LeftBankOffset - CrownDrop));
        Vertices.Add(FVector(Center.X, Center.Y, SampleTerrainHeight(Center.X, Center.Y) + 24.0f));
        Vertices.Add(FVector(Right.X, Right.Y, SampleTerrainHeight(Right.X, Right.Y) + 24.0f + RightBankOffset - CrownDrop));
        UVs.Add(FVector2D(0.0f, T * 48.0f));
        UVs.Add(FVector2D(0.5f, T * 48.0f));
        UVs.Add(FVector2D(1.0f, T * 48.0f));
        for (int32 Vertex = 0; Vertex < 3; ++Vertex)
            Colours.Add(FLinearColor(0.10f, 0.105f, 0.11f, 1.0f));
    }

    for (int32 I = 0; I < Samples - 1; ++I)
    {
        const int32 A = I * 3;
        const int32 Next = A + 3;
        for (int32 Strip = 0; Strip < 2; ++Strip)
        {
            const int32 Left = A + Strip;
            const int32 Right = Left + 1;
            const int32 NextLeft = Next + Strip;
            const int32 NextRight = NextLeft + 1;
            Triangles.Add(Left); Triangles.Add(NextLeft); Triangles.Add(Right);
            Triangles.Add(NextLeft); Triangles.Add(NextRight); Triangles.Add(Right);
        }
    }
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
    Road->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, true);
    ApplySurfaceMaterial(Road, FLinearColor(0.045f, 0.05f, 0.055f), 0.78f);

    if (RoadShoulders)
    {
        const float ShoulderWidth = FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f);
        TArray<FVector> ShoulderVertices, ShoulderNormals;
        TArray<int32> ShoulderTriangles;
        TArray<FVector2D> ShoulderUVs;
        TArray<FLinearColor> ShoulderColours;
        TArray<FProcMeshTangent> ShoulderTangents;
        ShoulderVertices.Reserve(Samples * 4);
        ShoulderUVs.Reserve(Samples * 4);
        ShoulderColours.Reserve(Samples * 4);
        ShoulderTriangles.Reserve((Samples - 1) * 12);

        for (int32 I = 0; I < Samples; ++I)
        {
            const float T = float(I) / float(Samples - 1);
            const FVector Center = SampleRoadCenter(T);
            const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
            const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
            const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
            const float SignedCurvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
                - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
            const float MaxBankRadians = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
            const float BankAngle = FMath::Clamp(SignedCurvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBankRadians, MaxBankRadians);
            const float HalfRoad = RoadWidth * 0.5f;
            const FVector LeftInner = Center - Side * HalfRoad;
            const FVector LeftOuter = Center - Side * (HalfRoad + ShoulderWidth);
            const FVector RightInner = Center + Side * HalfRoad;
            const FVector RightOuter = Center + Side * (HalfRoad + ShoulderWidth);
            const float LeftOuterBank = -(HalfRoad + ShoulderWidth) * FMath::Tan(BankAngle);
            const float RightOuterBank = (HalfRoad + ShoulderWidth) * FMath::Tan(BankAngle);
            const float LeftInnerBank = -HalfRoad * FMath::Tan(BankAngle);
            const float RightInnerBank = HalfRoad * FMath::Tan(BankAngle);
            const FVector Points[4] = { LeftInner, LeftOuter, RightInner, RightOuter };
            const float BankOffsets[4] = { LeftInnerBank, LeftOuterBank, RightInnerBank, RightOuterBank };
            for (int32 Point = 0; Point < 4; ++Point)
            {
                const FVector& P = Points[Point];
                const float CrossfallDrop = FMath::Abs(Point % 2 == 0 ? HalfRoad : HalfRoad + ShoulderWidth) * 0.015f;
                ShoulderVertices.Add(FVector(P.X, P.Y, SampleTerrainHeight(P.X, P.Y) + 24.0f + BankOffsets[Point] - CrossfallDrop));
                ShoulderUVs.Add(FVector2D(float(Point % 2), T * 48.0f));
                ShoulderColours.Add(FLinearColor(0.34f, 0.31f, 0.25f, 1.0f));
            }
        }

        for (int32 I = 0; I < Samples - 1; ++I)
        {
            const int32 A = I * 4, C = A + 4;
            ShoulderTriangles.Add(A); ShoulderTriangles.Add(C); ShoulderTriangles.Add(A + 1);
            ShoulderTriangles.Add(C); ShoulderTriangles.Add(C + 1); ShoulderTriangles.Add(A + 1);
            ShoulderTriangles.Add(A + 2); ShoulderTriangles.Add(A + 6); ShoulderTriangles.Add(A + 3);
            ShoulderTriangles.Add(A + 6); ShoulderTriangles.Add(A + 7); ShoulderTriangles.Add(A + 3);
        }
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
            ShoulderVertices, ShoulderTriangles, ShoulderUVs, ShoulderNormals, ShoulderTangents);
        RoadShoulders->ClearAllMeshSections();
        RoadShoulders->CreateMeshSection_LinearColor(0, ShoulderVertices, ShoulderTriangles,
            ShoulderNormals, ShoulderUVs, ShoulderColours, ShoulderTangents, true);
        ApplySurfaceMaterial(RoadShoulders, FLinearColor(0.22f, 0.19f, 0.14f), 0.94f);
    }

    if (RoadEdgeMarkings)
    {
        const float MarkWidth = FMath::Clamp(RoadEdgeMarkingWidth, 8.0f, 40.0f);
        const float EdgeInset = FMath::Max(28.0f, MarkWidth * 1.5f);
        TArray<FVector> MarkVertices, MarkNormals;
        TArray<int32> MarkTriangles;
        TArray<FVector2D> MarkUVs;
        TArray<FLinearColor> MarkColours;
        TArray<FProcMeshTangent> MarkTangents;
        MarkVertices.Reserve(Samples * 4);
        MarkUVs.Reserve(Samples * 4);
        MarkColours.Reserve(Samples * 4);
        MarkTriangles.Reserve((Samples - 1) * 12);
        for (int32 I = 0; I < Samples; ++I)
        {
            const float T = float(I) / float(Samples - 1);
            const FVector Center = SampleRoadCenter(T);
            const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
            const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
            const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
            const float SignedCurvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
                - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
            const float MaxBankRadians = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
            const float BankAngle = FMath::Clamp(SignedCurvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBankRadians, MaxBankRadians);
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                const float Lateral = Sign * (RoadWidth * 0.5f - EdgeInset);
                for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
                {
                    const float Offset = Lateral + (SideIndex == 0 ? -MarkWidth * 0.5f : MarkWidth * 0.5f);
                    const FVector P = Center + Side * Offset;
                    const float BankOffset = Offset * FMath::Tan(BankAngle);
                    const float CrownDrop = (RoadWidth * 0.5f - FMath::Abs(Offset)) * 0.015f;
                    MarkVertices.Add(FVector(P.X, P.Y, SampleTerrainHeight(P.X, P.Y) + 26.0f + BankOffset - CrownDrop));
                    MarkUVs.Add(FVector2D(float(SideIndex), T * 48.0f));
                    MarkColours.Add(FLinearColor::White);
                }
            }
        }
        for (int32 I = 0; I < Samples - 1; ++I)
        {
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const int32 A = I * 4 + Edge * 2;
                const int32 C = A + 4;
                if (Edge == 0)
                {
                    MarkTriangles.Add(A); MarkTriangles.Add(A + 1); MarkTriangles.Add(C);
                    MarkTriangles.Add(C); MarkTriangles.Add(A + 1); MarkTriangles.Add(C + 1);
                }
                else
                {
                    MarkTriangles.Add(A); MarkTriangles.Add(C); MarkTriangles.Add(A + 1);
                    MarkTriangles.Add(C); MarkTriangles.Add(C + 1); MarkTriangles.Add(A + 1);
                }
            }
        }
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
            MarkVertices, MarkTriangles, MarkUVs, MarkNormals, MarkTangents);
        RoadEdgeMarkings->ClearAllMeshSections();
        RoadEdgeMarkings->CreateMeshSection_LinearColor(0, MarkVertices, MarkTriangles,
            MarkNormals, MarkUVs, MarkColours, MarkTangents, false);
        ApplySurfaceMaterial(RoadEdgeMarkings, FLinearColor(0.82f, 0.84f, 0.80f), 0.62f);
    }
}


void AMacroDriftWorldBuilder::BuildRoadSafetyBarriers()
{
    if (RoadBarrierPosts)
    {
        RoadBarrierPosts->DestroyComponent();
        RoadBarrierPosts = nullptr;
    }
    if (RoadBarrierBeams)
    {
        RoadBarrierBeams->DestroyComponent();
        RoadBarrierBeams = nullptr;
    }

    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!Cube) return;

    RoadBarrierPosts = NewObject<UInstancedStaticMeshComponent>(this);
    RoadBarrierBeams = NewObject<UInstancedStaticMeshComponent>(this);
    if (!RoadBarrierPosts || !RoadBarrierBeams) return;

    const auto ConfigureBarrierComponent = [this, Cube](UInstancedStaticMeshComponent* Component)
    {
        Component->SetupAttachment(RootComponent);
        Component->SetStaticMesh(Cube);
        Component->SetMobility(EComponentMobility::Static);
        Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Component->SetCastShadow(true);
        Component->SetCullDistances(18000, 52000);
        Component->RegisterComponent();
        UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
        if (Base)
        {
            UMaterialInstanceDynamic* Material = UMaterialInstanceDynamic::Create(Base, this);
            if (Material)
            {
                const FLinearColor Steel(0.42f, 0.46f, 0.49f, 1.0f);
                Material->SetVectorParameterValue(TEXT("Color"), Steel);
                Material->SetVectorParameterValue(TEXT("BaseColor"), Steel);
                Material->SetScalarParameterValue(TEXT("Roughness"), 0.68f);
                Component->SetMaterial(0, Material);
            }
        }
    };
    ConfigureBarrierComponent(RoadBarrierPosts);
    ConfigureBarrierComponent(RoadBarrierBeams);

    const float Coverage = FMath::Clamp(RoadBarrierCoverage, 0.0f, 1.0f);
    if (Coverage <= KINDA_SMALL_NUMBER) return;
    const int32 Samples = FMath::Clamp(RoadSurfaceResolution, 240, 2048);
    const int32 SampleStride = FMath::Max(2, FMath::RoundToInt(
        FMath::Clamp(RoadBarrierSpacing, 200.0f, 800.0f)
        / (WorldExtent * 0.86f * 2.0f / float(Samples - 1))));
    const float HalfRoad = RoadWidth * 0.5f;
    const float ShoulderWidth = FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f);

    for (int32 I = 0; I < Samples - 1; I += SampleStride)
    {
        const float T0 = float(I) / float(Samples - 1);
        const float T1 = float(FMath::Min(I + SampleStride, Samples - 1)) / float(Samples - 1);
        const float MidT = (T0 + T1) * 0.5f;
        // Deterministic gaps preserve scenic openings and prevent a continuous
        // wall from enclosing every section of the mountain pass.
        const float SegmentHash = FMath::Frac(float(I * 37 + 19) * 0.6180339f);
        if (SegmentHash > Coverage) continue;

        const FVector Center0 = SampleRoadCenter(T0);
        const FVector Center1 = SampleRoadCenter(T1);
        const FVector MidCenter = SampleRoadCenter(MidT);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, MidT - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, MidT + 0.001f));
        const FVector Tangent = (After - Before).GetSafeNormal2D();
        const FVector Side = Tangent.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (MidCenter - Before).GetSafeNormal2D().X * (After - MidCenter).GetSafeNormal2D().Y
            - (MidCenter - Before).GetSafeNormal2D().Y * (After - MidCenter).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(Tangent.Y, Tangent.X));
        const FVector SegmentDelta = Center1 - Center0;
        const float BeamLength = FVector::Dist2D(Center0, Center1);
        if (BeamLength < 1.0f) continue;

        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const float Lateral = Sign * (HalfRoad + ShoulderWidth - 18.0f);
            const FVector P0 = Center0 + Side * Lateral;
            const FVector P1 = Center1 + Side * Lateral;
            const float BankOffset = Lateral * FMath::Tan(Bank);
            const float Ground0 = SampleTerrainHeight(P0.X, P0.Y) + 24.0f + BankOffset;
            const float Ground1 = SampleTerrainHeight(P1.X, P1.Y) + 24.0f + BankOffset;
            const float RailBaseZ = (Ground0 + Ground1) * 0.5f;
            const FVector MidPoint = (P0 + P1) * 0.5f;
            const FRotator Rotation(0.0f, Yaw, 0.0f);

            RoadBarrierPosts->AddInstanceWorldSpace(FTransform(
                Rotation, FVector(P0.X, P0.Y, Ground0 + 48.0f), FVector(0.12f, 0.12f, 0.96f)));
            for (int32 Rail = 0; Rail < 2; ++Rail)
            {
                const float Height = Rail == 0 ? 91.0f : 53.0f;
                RoadBarrierBeams->AddInstanceWorldSpace(FTransform(
                    Rotation, FVector(MidPoint.X, MidPoint.Y, RailBaseZ + Height),
                    FVector(BeamLength / 100.0f, 0.11f, 0.11f)));
            }
        }
    }
}




void AMacroDriftWorldBuilder::BuildAlpineRockfallNetPanels()
{
    if (!AlpineRockfallNetPanels) return;
    constexpr int32 Stations = 96;
    constexpr int32 SpanCells = 6;
    constexpr int32 HeightCells = 6;
    constexpr float FenceHeight = 360.0f;
    constexpr float WireRadius = 2.2f;
    const float HalfRoad = RoadWidth * 0.5f;
    const float Shoulder = FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f);
    const float FenceLateral = HalfRoad + Shoulder + 900.0f;
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve((Stations - 1) * 2 * SpanCells * HeightCells * 16);
    UVs.Reserve(Vertices.Max());
    Colours.Reserve(Vertices.Max());

    const auto AddWire = [&Vertices, &Triangles, &UVs, &Colours](const FVector& Start,
        const FVector& End, const FVector& PlaneNormal, float Radius, float U0, float U1)
    {
        const FVector Direction = (End - Start).GetSafeNormal();
        FVector Across = FVector::CrossProduct(Direction, PlaneNormal).GetSafeNormal();
        if (Across.IsNearlyZero()) Across = FVector::UpVector;
        Across *= Radius;
        const int32 A = Vertices.Num();
        Vertices.Add(Start - Across); Vertices.Add(Start + Across);
        Vertices.Add(End + Across); Vertices.Add(End - Across);
        UVs.Add(FVector2D(U0, 0.0f)); UVs.Add(FVector2D(U0, 1.0f));
        UVs.Add(FVector2D(U1, 1.0f)); UVs.Add(FVector2D(U1, 0.0f));
        const FLinearColor WireTint(0.34f, 0.39f, 0.41f, 1.0f);
        for (int32 V = 0; V < 4; ++V) Colours.Add(WireTint);
        Triangles.Add(A); Triangles.Add(A + 1); Triangles.Add(A + 2);
        Triangles.Add(A); Triangles.Add(A + 2); Triangles.Add(A + 3);
        Triangles.Add(A + 2); Triangles.Add(A + 1); Triangles.Add(A);
        Triangles.Add(A + 3); Triangles.Add(A + 2); Triangles.Add(A);
    };

    for (int32 Station = 0; Station < Stations - 1; ++Station)
    {
        const float T0 = 0.025f + float(Station) * 0.95f / float(Stations - 1);
        const float T1 = 0.025f + float(Station + 1) * 0.95f / float(Stations - 1);
        const FVector C0 = SampleRoadCenter(T0), C1 = SampleRoadCenter(T1);
        const FVector B0 = SampleRoadCenter(FMath::Max(0.0f, T0 - 0.0012f));
        const FVector A0 = SampleRoadCenter(FMath::Min(1.0f, T0 + 0.0012f));
        const FVector B1 = SampleRoadCenter(FMath::Max(0.0f, T1 - 0.0012f));
        const FVector A1 = SampleRoadCenter(FMath::Min(1.0f, T1 + 0.0012f));
        const FVector S0 = (A0 - B0).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector S1 = (A1 - B1).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (C0 - B0).GetSafeNormal2D().X * (A0 - C0).GetSafeNormal2D().Y
            - (C0 - B0).GetSafeNormal2D().Y * (A0 - C0).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const FVector P0 = C0 + S0 * (FenceLateral * Sign);
            const FVector P1 = C1 + S1 * (FenceLateral * Sign);
            const float Z0 = SampleTerrainHeight(P0.X, P0.Y) + 24.0f
                + FenceLateral * Sign * FMath::Tan(Bank);
            const float Z1 = SampleTerrainHeight(P1.X, P1.Y) + 24.0f
                + FenceLateral * Sign * FMath::Tan(Bank);
            const FVector Bottom0(P0.X, P0.Y, Z0), Bottom1(P1.X, P1.Y, Z1);
            const FVector Top0 = Bottom0 + FVector(0.0f, 0.0f, FenceHeight);
            const FVector Top1 = Bottom1 + FVector(0.0f, 0.0f, FenceHeight);
            const FVector PlaneNormal = (S0 + S1).GetSafeNormal() * Sign;

            for (int32 H = 0; H <= HeightCells; ++H)
            {
                const float V = float(H) / float(HeightCells);
                AddWire(FMath::Lerp(Bottom0, Top0, V), FMath::Lerp(Bottom1, Top1, V),
                    PlaneNormal, WireRadius, 0.0f, 1.0f);
            }
            for (int32 X = 0; X <= SpanCells; ++X)
            {
                const float U = float(X) / float(SpanCells);
                const FVector BasePoint = FMath::Lerp(Bottom0, Bottom1, U);
                const FVector TopPoint = FMath::Lerp(Top0, Top1, U);
                AddWire(BasePoint, TopPoint, PlaneNormal, WireRadius, 0.0f, 1.0f);
            }
            for (int32 X = 0; X < SpanCells; ++X)
            {
                const float U0 = float(X) / float(SpanCells);
                const float U1 = float(X + 1) / float(SpanCells);
                for (int32 H = 0; H < HeightCells; ++H)
                {
                    const float V0 = float(H) / float(HeightCells);
                    const float V1 = float(H + 1) / float(HeightCells);
                    const FVector P00 = FMath::Lerp(Bottom0, Bottom1, U0) + FVector(0, 0, FenceHeight * V0);
                    const FVector P10 = FMath::Lerp(Bottom0, Bottom1, U1) + FVector(0, 0, FenceHeight * V0);
                    const FVector P01 = FMath::Lerp(Bottom0, Bottom1, U0) + FVector(0, 0, FenceHeight * V1);
                    const FVector P11 = FMath::Lerp(Bottom0, Bottom1, U1) + FVector(0, 0, FenceHeight * V1);
                    if ((X + H + Station) % 2 == 0)
                    {
                        AddWire(P00, P11, PlaneNormal, WireRadius, U0, U1);
                        AddWire(P10, P01, PlaneNormal, WireRadius, U1, U0);
                    }
                    else
                    {
                        AddWire(P10, P01, PlaneNormal, WireRadius, U1, U0);
                    }
                }
            }
        }
    }
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
        Vertices, Triangles, UVs, Normals, Tangents);
    AlpineRockfallNetPanels->ClearAllMeshSections();
    AlpineRockfallNetPanels->CreateMeshSection_LinearColor(0, Vertices, Triangles,
        Normals, UVs, Colours, Tangents, false);
    AlpineRockfallNetPanels->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    AlpineRockfallNetPanels->SetCastShadow(false);
    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (Base)
    {
        UMaterialInstanceDynamic* NetMaterial = UMaterialInstanceDynamic::Create(Base, this);
        if (NetMaterial)
        {
            NetMaterial->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.31f, 0.36f, 0.38f, 1.0f));
            NetMaterial->SetVectorParameterValue(TEXT("BaseColor"), FLinearColor(0.31f, 0.36f, 0.38f, 1.0f));
            NetMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.78f);
            NetMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.38f);
            AlpineRockfallNetPanels->SetMaterial(0, NetMaterial);
        }
    }
}

void AMacroDriftWorldBuilder::BuildAlpineRockfallFences()
{
    if (AlpineRockfallFences)
    {
        AlpineRockfallFences->DestroyComponent();
        AlpineRockfallFences = nullptr;
    }
    UStaticMesh* BeamMesh = LoadObject<UStaticMesh>(nullptr,
        TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!BeamMesh) return;
    AlpineRockfallFences = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineRockfallFences) return;
    AlpineRockfallFences->SetupAttachment(RootComponent);
    AlpineRockfallFences->SetStaticMesh(BeamMesh);
    AlpineRockfallFences->SetMobility(EComponentMobility::Static);
    AlpineRockfallFences->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    AlpineRockfallFences->SetCastShadow(false);
    AlpineRockfallFences->SetCullDistances(16000, 46000);
    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (Base)
    {
        UMaterialInstanceDynamic* NetMaterial = UMaterialInstanceDynamic::Create(Base, this);
        if (NetMaterial)
        {
            const FLinearColor GalvanizedSteel(0.24f, 0.29f, 0.31f, 1.0f);
            NetMaterial->SetVectorParameterValue(TEXT("Color"), GalvanizedSteel);
            NetMaterial->SetVectorParameterValue(TEXT("BaseColor"), GalvanizedSteel);
            NetMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.74f);
            NetMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.48f);
            AlpineRockfallFences->SetMaterial(0, NetMaterial);
        }
    }
    AlpineRockfallFences->RegisterComponent();

    constexpr int32 Stations = 42;
    constexpr int32 BraceEvery = 3;
    const float HalfRoad = RoadWidth * 0.5f;
    const float Shoulder = FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f);
    const float FenceLateral = HalfRoad + Shoulder + 900.0f;
    constexpr float FenceHeight = 360.0f;
    constexpr float CableThickness = 0.035f;
    for (int32 Station = 0; Station < Stations; ++Station)
    {
        const float T = 0.025f + float(Station) * 0.95f / float(Stations - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.0012f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.0012f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const FVector Foot = Center + Side * (FenceLateral * Sign);
            const float GroundZ = SampleTerrainHeight(Foot.X, Foot.Y) + 24.0f
                + FenceLateral * Sign * FMath::Tan(Bank);
            const FVector Bottom(Foot.X, Foot.Y, GroundZ);
            const FVector Top(Foot.X, Foot.Y, GroundZ + FenceHeight);
            const float PostHeight = FenceHeight + 36.0f;
            AlpineRockfallFences->AddInstanceWorldSpace(FTransform(
                FRotator::ZeroRotator, FVector(Foot.X, Foot.Y, GroundZ + FenceHeight * 0.5f),
                FVector(0.09f, 0.09f, PostHeight / 100.0f)));

            if (Station == 0) continue;
            const float PreviousT = 0.025f + float(Station - 1) * 0.95f / float(Stations - 1);
            const FVector PreviousCenter = SampleRoadCenter(PreviousT);
            const FVector PreviousBefore = SampleRoadCenter(FMath::Max(0.0f, PreviousT - 0.0012f));
            const FVector PreviousAfter = SampleRoadCenter(FMath::Min(1.0f, PreviousT + 0.0012f));
            const FVector PreviousForward = (PreviousAfter - PreviousBefore).GetSafeNormal2D();
            const FVector PreviousSide = PreviousForward.RotateAngleAxis(90.0f, FVector::UpVector);
            const FVector PreviousFoot = PreviousCenter + PreviousSide * (FenceLateral * Sign);
            const float PreviousGroundZ = SampleTerrainHeight(PreviousFoot.X, PreviousFoot.Y) + 24.0f
                + FenceLateral * Sign * FMath::Tan(Bank);
            const FVector PreviousBottom(PreviousFoot.X, PreviousFoot.Y, PreviousGroundZ);
            const float Span = FVector::Dist(PreviousBottom, Bottom);
            if (Span < 1.0f) continue;
            const FVector Mid = (PreviousBottom + Bottom) * 0.5f;
            const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(
                Bottom.Y - PreviousBottom.Y, Bottom.X - PreviousBottom.X));
            for (int32 Cable = 0; Cable < 4; ++Cable)
            {
                const float Height = FenceHeight * (0.18f + float(Cable) * 0.22f);
                AlpineRockfallFences->AddInstanceWorldSpace(FTransform(
                    FRotator(0.0f, Yaw, 0.0f), FVector(Mid.X, Mid.Y, (PreviousGroundZ + GroundZ) * 0.5f + Height),
                    FVector(Span / 100.0f, CableThickness, CableThickness)));
            }
            if (Station % BraceEvery == 0)
            {
                const float DiagonalPitch = FMath::RadiansToDegrees(FMath::Atan2(FenceHeight, FMath::Max(Span, 1.0f)));
                const FVector BraceMid = (PreviousBottom + Bottom) * 0.5f + FVector(0.0f, 0.0f, FenceHeight * 0.5f);
                AlpineRockfallFences->AddInstanceWorldSpace(FTransform(
                    FRotator(DiagonalPitch, Yaw, 0.0f), BraceMid,
                    FVector(FMath::Sqrt(FMath::Square(Span) + FMath::Square(FenceHeight)) / 100.0f, 0.045f, 0.045f)));
            }
        }
    }
    AlpineRockfallFences->SetCullDistances(16000, 46000);
    AlpineRockfallFences->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}


void AMacroDriftWorldBuilder::BuildRoadBarrierTerminals()
{
    if (RoadBarrierTerminals)
    {
        RoadBarrierTerminals->DestroyComponent();
        RoadBarrierTerminals = nullptr;
    }
    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr,
        TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!Cube) return;
    RoadBarrierTerminals = NewObject<UInstancedStaticMeshComponent>(this);
    if (!RoadBarrierTerminals) return;
    RoadBarrierTerminals->SetupAttachment(RootComponent);
    RoadBarrierTerminals->SetStaticMesh(Cube);
    RoadBarrierTerminals->SetMobility(EComponentMobility::Static);
    RoadBarrierTerminals->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadBarrierTerminals->SetCastShadow(true);
    RoadBarrierTerminals->SetCullDistances(18000, 52000);
    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (Base)
    {
        UMaterialInstanceDynamic* Material = UMaterialInstanceDynamic::Create(Base, this);
        if (Material)
        {
            const FLinearColor Steel(0.38f, 0.42f, 0.45f, 1.0f);
            Material->SetVectorParameterValue(TEXT("Color"), Steel);
            Material->SetVectorParameterValue(TEXT("BaseColor"), Steel);
            Material->SetScalarParameterValue(TEXT("Roughness"), 0.72f);
            RoadBarrierTerminals->SetMaterial(0, Material);
        }
    }
    RoadBarrierTerminals->RegisterComponent();

    const float HalfRoad = RoadWidth * 0.5f;
    const float Shoulder = FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f);
    const float Lateral = HalfRoad + Shoulder - 18.0f;
    constexpr float TerminalLength = 360.0f;
    constexpr float TerminalPostHeight = 84.0f;
    for (int32 End = 0; End < 2; ++End)
    {
        const float T = End == 0 ? 0.0f : 1.0f;
        const float DirectionSign = End == 0 ? 1.0f : -1.0f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.0015f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.0015f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(Forward.Y, Forward.X));
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const FVector EdgePoint = Center + Side * (Lateral * Sign);
            const float Ground = SampleTerrainHeight(EdgePoint.X, EdgePoint.Y) + 24.0f
                + Lateral * Sign * FMath::Tan(Bank);
            const FVector PostBase(EdgePoint.X, EdgePoint.Y, Ground);
            RoadBarrierTerminals->AddInstanceWorldSpace(FTransform(
                FRotator::ZeroRotator, PostBase + FVector(0, 0, TerminalPostHeight * 0.5f),
                FVector(0.16f, 0.16f, TerminalPostHeight / 100.0f)));

            // Three progressively lower, shorter rail sections form a visible
            // energy-absorbing terminal silhouette rather than a blunt cut.
            for (int32 Step = 0; Step < 3; ++Step)
            {
                const float Alpha = float(Step + 1) / 3.0f;
                const float Along = DirectionSign * TerminalLength * Alpha;
                const FVector Position = PostBase + Forward * Along
                    + FVector(0, 0, 62.0f - Alpha * 42.0f);
                const float SegmentLength = TerminalLength / 3.0f;
                RoadBarrierTerminals->AddInstanceWorldSpace(FTransform(
                    FRotator(0.0f, Yaw, 0.0f), Position,
                    FVector(SegmentLength / 100.0f, 0.095f, (0.12f - Alpha * 0.055f))));
            }
        }
    }
    RoadBarrierTerminals->SetCullDistances(18000, 52000);
}

void AMacroDriftWorldBuilder::BuildRoadDelineators()
{
    RoadDelineatorReflectorMaterial = nullptr;
    if (RoadDelineatorPosts)
    {
        RoadDelineatorPosts->DestroyComponent();
        RoadDelineatorPosts = nullptr;
    }
    if (RoadDelineatorReflectors)
    {
        RoadDelineatorReflectors->DestroyComponent();
        RoadDelineatorReflectors = nullptr;
    }

    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!Cube) return;
    RoadDelineatorPosts = NewObject<UInstancedStaticMeshComponent>(this);
    RoadDelineatorReflectors = NewObject<UInstancedStaticMeshComponent>(this);
    if (!RoadDelineatorPosts || !RoadDelineatorReflectors) return;

    const auto SetupMarker = [this, Cube](UInstancedStaticMeshComponent* Component,
        const FLinearColor& Tint, float Roughness)
    {
        Component->SetupAttachment(RootComponent);
        Component->SetStaticMesh(Cube);
        Component->SetMobility(EComponentMobility::Static);
        Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Component->SetCastShadow(false);
        Component->SetCullDistances(12000, 42000);
        UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
            TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
        if (Base)
        {
            UMaterialInstanceDynamic* Material = UMaterialInstanceDynamic::Create(Base, this);
            if (Material)
            {
                Material->SetVectorParameterValue(TEXT("Color"), Tint);
                Material->SetVectorParameterValue(TEXT("BaseColor"), Tint);
                Material->SetScalarParameterValue(TEXT("Roughness"), Roughness);
                Component->SetMaterial(0, Material);
                if (Component == RoadDelineatorReflectors)
                {
                    RoadDelineatorReflectorMaterial = Material;
                }
            }
        }
        Component->RegisterComponent();
    };
    SetupMarker(RoadDelineatorPosts, FLinearColor(0.12f, 0.14f, 0.15f, 1.0f), 0.82f);
    SetupMarker(RoadDelineatorReflectors, FLinearColor(0.92f, 0.88f, 0.70f, 1.0f), 0.28f);

    const int32 Samples = FMath::Clamp(RoadSurfaceResolution, 240, 2048);
    const float Spacing = FMath::Clamp(RoadDelineatorSpacing, 300.0f, 1200.0f);
    const int32 SampleStride = FMath::Max(2, FMath::RoundToInt(
        Spacing / (WorldExtent * 0.86f * 2.0f / float(Samples - 1))));
    const float Lateral = RoadWidth * 0.5f + FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f) + 58.0f;

    for (int32 I = 0; I < Samples; I += SampleStride)
    {
        const float T = float(I) / float(Samples - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Tangent = (After - Before).GetSafeNormal2D();
        const FVector Side = Tangent.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        const float Yaw = FMath::RadiansToDegrees(FMath::Atan2(Tangent.Y, Tangent.X));

        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const float Offset = Sign * Lateral;
            const FVector P = Center + Side * Offset;
            const float GroundZ = SampleTerrainHeight(P.X, P.Y) + 24.0f + Offset * FMath::Tan(Bank);
            const FRotator Rotation(0.0f, Yaw, 0.0f);
            RoadDelineatorPosts->AddInstanceWorldSpace(FTransform(
                Rotation, FVector(P.X, P.Y, GroundZ + 34.0f), FVector(0.075f, 0.075f, 0.68f)));
            RoadDelineatorReflectors->AddInstanceWorldSpace(FTransform(
                Rotation, FVector(P.X, P.Y, GroundZ + 67.0f), FVector(0.105f, 0.115f, 0.12f)));
        }
    }
}


void AMacroDriftWorldBuilder::BuildRoadsideDrainage()
{
    if (!RoadsideDrainage) return;
    const int32 Samples = FMath::Clamp(RoadSurfaceResolution, 240, 2048);
    const float Width = FMath::Clamp(RoadDrainageWidth, 80.0f, 360.0f);
    const float Depth = FMath::Clamp(RoadDrainageDepth, 4.0f, 45.0f);
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(Samples * 6);
    UVs.Reserve(Samples * 6);
    Colours.Reserve(Samples * 6);
    Triangles.Reserve((Samples - 1) * 24);

    for (int32 I = 0; I < Samples; ++I)
    {
        const float T = float(I) / float(Samples - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        const float BaseLateral = RoadWidth * 0.5f + FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f) + 12.0f;
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const float Offsets[3] = {
                Sign * BaseLateral,
                Sign * (BaseLateral + Width * 0.5f),
                Sign * (BaseLateral + Width)
            };
            for (int32 Point = 0; Point < 3; ++Point)
            {
                const FVector P = Center + Side * Offsets[Point];
                const float ChannelProfile = Point == 1 ? -Depth : 0.0f;
                const float CrossfallDrop = (FMath::Abs(Offsets[Point]) - RoadWidth * 0.5f) * 0.015f;
                const float Z = SampleTerrainHeight(P.X, P.Y) + 24.0f
                    + Offsets[Point] * FMath::Tan(Bank) - CrossfallDrop + ChannelProfile;
                Vertices.Add(FVector(P.X, P.Y, Z));
                UVs.Add(FVector2D(float(Point) * 0.5f, T * 36.0f));
                const float WetEdge = Point == 1 ? 0.18f : 0.0f;
                Colours.Add(FLinearColor(0.22f + WetEdge, 0.20f + WetEdge, 0.16f + WetEdge, 1.0f));
            }
        }
    }

    for (int32 I = 0; I < Samples - 1; ++I)
    {
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const int32 A = I * 6 + Edge * 3;
            const int32 B = A + 3;
            if (Edge == 0)
            {
                Triangles.Add(A); Triangles.Add(B); Triangles.Add(A + 1);
                Triangles.Add(B); Triangles.Add(B + 1); Triangles.Add(A + 1);
                Triangles.Add(A + 1); Triangles.Add(B + 1); Triangles.Add(A + 2);
                Triangles.Add(B + 1); Triangles.Add(B + 2); Triangles.Add(A + 2);
            }
            else
            {
                Triangles.Add(A); Triangles.Add(A + 1); Triangles.Add(B);
                Triangles.Add(B); Triangles.Add(A + 1); Triangles.Add(B + 1);
                Triangles.Add(A + 1); Triangles.Add(A + 2); Triangles.Add(B + 1);
                Triangles.Add(B + 1); Triangles.Add(A + 2); Triangles.Add(B + 2);
            }
        }
    }

    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
        Vertices, Triangles, UVs, Normals, Tangents);
    RoadsideDrainage->ClearAllMeshSections();
    RoadsideDrainage->CreateMeshSection_LinearColor(0, Vertices, Triangles,
        Normals, UVs, Colours, Tangents, false);
    RoadsideDrainage->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadsideDrainage->SetCastShadow(false);
    ApplySurfaceMaterial(RoadsideDrainage, FLinearColor(0.17f, 0.16f, 0.13f), 0.96f);
}


void AMacroDriftWorldBuilder::BuildRoadsideRunoff()
{
    if (!RoadsideRunoff) return;
    const int32 Samples = FMath::Clamp(RoadSurfaceResolution, 240, 2048);
    const float ChannelWidth = FMath::Clamp(RoadDrainageWidth, 80.0f, 360.0f);
    const float ChannelDepth = FMath::Clamp(RoadDrainageDepth, 4.0f, 45.0f);
    const float BaseLateral = RoadWidth * 0.5f
        + FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f) + 12.0f;
    TArray<FVector> Vertices, Normals;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FLinearColor> Colours;
    TArray<FProcMeshTangent> Tangents;
    Vertices.Reserve(Samples * 4);
    UVs.Reserve(Samples * 4);
    Colours.Reserve(Samples * 4);
    Triangles.Reserve((Samples - 1) * 12);

    for (int32 I = 0; I < Samples; ++I)
    {
        const float T = float(I) / float(Samples - 1);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const float ChannelCenter = Sign * (BaseLateral + ChannelWidth * 0.5f);
            const float HalfWaterWidth = ChannelWidth * 0.22f;
            for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
            {
                const float Offset = ChannelCenter + (SideIndex == 0 ? -HalfWaterWidth : HalfWaterWidth);
                const FVector Point = Center + Side * Offset;
                const float CrossfallDrop = (FMath::Abs(Offset) - RoadWidth * 0.5f) * 0.015f;
                const float Z = SampleTerrainHeight(Point.X, Point.Y) + 24.0f
                    + Offset * FMath::Tan(Bank) - CrossfallDrop - ChannelDepth + 3.5f;
                Vertices.Add(FVector(Point.X, Point.Y, Z));
                UVs.Add(FVector2D(float(SideIndex), T * 48.0f));
                Colours.Add(FLinearColor(0.04f, 0.12f, 0.15f, 0.72f));
            }
        }
    }

    for (int32 I = 0; I < Samples - 1; ++I)
    {
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const int32 A = I * 4 + Edge * 2;
            const int32 B = A + 4;
            if (Edge == 0)
            {
                Triangles.Add(A); Triangles.Add(B); Triangles.Add(A + 1);
                Triangles.Add(B); Triangles.Add(B + 1); Triangles.Add(A + 1);
            }
            else
            {
                Triangles.Add(A); Triangles.Add(A + 1); Triangles.Add(B);
                Triangles.Add(B); Triangles.Add(A + 1); Triangles.Add(B + 1);
            }
        }
    }

    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(
        Vertices, Triangles, UVs, Normals, Tangents);
    RoadsideRunoff->ClearAllMeshSections();
    RoadsideRunoff->CreateMeshSection_LinearColor(0, Vertices, Triangles,
        Normals, UVs, Colours, Tangents, false);
    RoadsideRunoff->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadsideRunoff->SetCastShadow(false);
    UMaterialInterface* WaterBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_WaterSurface.M_WaterSurface"));
    if (!WaterBase) WaterBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!WaterBase) WaterBase = UMaterial::GetDefaultMaterial(MD_Surface);
    RoadsideRunoffDynamicMaterial = UMaterialInstanceDynamic::Create(WaterBase, this);
    if (RoadsideRunoffDynamicMaterial)
    {
        RoadsideRunoffDynamicMaterial->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.025f, 0.07f, 0.085f, 1.0f));
        RoadsideRunoffDynamicMaterial->SetVectorParameterValue(TEXT("BaseColor"), FLinearColor(0.025f, 0.07f, 0.085f, 1.0f));
        RoadsideRunoffDynamicMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.18f);
        RoadsideRunoffDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.04f);
        RoadsideRunoff->SetMaterial(0, RoadsideRunoffDynamicMaterial);
    }
    RoadsideRunoff->SetVisibility(CurrentRoadWetness > 0.055f, true);
}


void AMacroDriftWorldBuilder::BuildRoadDrainageGrates()
{
    if (!RoadDrainageGrates) return;
    RoadDrainageGrates->ClearInstances();
    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr,
        TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!Cube) return;
    RoadDrainageGrates->SetStaticMesh(Cube);
    RoadDrainageGrates->SetMobility(EComponentMobility::Static);
    RoadDrainageGrates->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    RoadDrainageGrates->SetCastShadow(false);
    RoadDrainageGrates->SetCullDistances(14000, 38000);
    UMaterialInterface* GrateBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (GrateBase) RoadDrainageGrates->SetMaterial(0, GrateBase);

    const float ChannelWidth = FMath::Clamp(RoadDrainageWidth, 80.0f, 360.0f);
    const float ChannelDepth = FMath::Clamp(RoadDrainageDepth, 4.0f, 45.0f);
    const float BaseLateral = RoadWidth * 0.5f
        + FMath::Clamp(RoadShoulderWidth, 50.0f, 600.0f) + 12.0f;
    constexpr int32 InletCount = 9;
    constexpr int32 BarsPerInlet = 5;
    for (int32 Inlet = 0; Inlet < InletCount; ++Inlet)
    {
        const float T = 0.08f + float(Inlet) * 0.105f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Curvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float Bank = FMath::Clamp(Curvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const float ChannelCenter = Sign * (BaseLateral + ChannelWidth * 0.5f);
            for (int32 Bar = 0; Bar < BarsPerInlet; ++Bar)
            {
                const float Along = (float(Bar) - float(BarsPerInlet - 1) * 0.5f) * 38.0f;
                const FVector Position = Center + Side * ChannelCenter + Forward * Along;
                const float CrossfallDrop = (FMath::Abs(ChannelCenter) - RoadWidth * 0.5f) * 0.015f;
                const float Z = SampleTerrainHeight(Position.X, Position.Y) + 24.0f
                    + ChannelCenter * FMath::Tan(Bank) - CrossfallDrop - ChannelDepth + 8.0f;
                const FRotator Rotation = Forward.Rotation();
                const FTransform BarTransform(Rotation, FVector(Position.X, Position.Y, Z),
                    FVector(0.035f, ChannelWidth * 0.0048f, 0.035f));
                RoadDrainageGrates->AddInstanceWorldSpace(BarTransform);
            }
        }
    }
}

void AMacroDriftWorldBuilder::ApplySurfaceMaterial(UProceduralMeshComponent* Mesh, const FLinearColor& Tint, float Roughness)
{
    if (!Mesh) return;
    const bool bRoadSurface = Mesh == Road || Mesh == RoadShoulders || Mesh == RoadEdgeMarkings || Mesh == RoadsideDrainage;
    const TCHAR* MaterialPath = bRoadSurface
        ? TEXT("/Game/MacroDrift/Materials/M_Road_Asphalt.M_Road_Asphalt")
        : TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround");
    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, MaterialPath);
    if (!Base) Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base = UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(Base, this);
    if (Dynamic)
    {
        if (bRoadSurface)
        {
            Dynamic->SetVectorParameterValue(TEXT("DryColor"), Tint);
            Dynamic->SetVectorParameterValue(TEXT("WetColor"), FLinearColor(0.018f, 0.024f, 0.031f, 1.0f));
            Dynamic->SetScalarParameterValue(TEXT("Wetness"), CurrentRoadWetness);
            Dynamic->SetScalarParameterValue(TEXT("DryRoughness"), Roughness);
            Dynamic->SetScalarParameterValue(TEXT("WetRoughness"), 0.19f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.06f);
        }
        else
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), Tint);
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), Roughness);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.0f);
        }
        Mesh->SetMaterial(0, Dynamic);
        if (Mesh == Road) RoadDynamicMaterial = Dynamic;
        if (Mesh == RoadEdgeMarkings) RoadMarkingDynamicMaterial = Dynamic;
        if (Mesh == RoadShoulders) RoadShoulderDynamicMaterial = Dynamic;
        if (Mesh == RoadsideDrainage) RoadDrainageDynamicMaterial = Dynamic;
    }
}
void AMacroDriftWorldBuilder::SetRoadWetness(float Wetness)
{
    CurrentRoadWetness = FMath::Clamp(Wetness, 0.0f, 1.0f);
    if (RoadDynamicMaterial)
    {
        RoadDynamicMaterial->SetScalarParameterValue(TEXT("Wetness"), CurrentRoadWetness);
        const float Roughness = FMath::Lerp(0.78f, 0.19f, CurrentRoadWetness);
        const FLinearColor DryTint(0.045f, 0.05f, 0.055f, 1.0f);
        const FLinearColor WetTint = DryTint * FMath::Lerp(1.0f, 0.68f, CurrentRoadWetness);
        RoadDynamicMaterial->SetScalarParameterValue(TEXT("WetRoughness"), Roughness);
        RoadDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), FMath::Lerp(0.0f, 0.08f, CurrentRoadWetness));
        RoadDynamicMaterial->SetVectorParameterValue(TEXT("WetColor"), WetTint);
    }

    if (RoadDelineatorReflectorMaterial)
    {
        const float ReflectorWetness = FMath::SmoothStep(0.08f, 0.86f, CurrentRoadWetness);
        // Rain film slightly darkens and softens the exposed marker lens.
        // This is a surface appearance cue, not a retroreflectivity simulation.
        RoadDelineatorReflectorMaterial->SetScalarParameterValue(TEXT("Roughness"),
            FMath::Lerp(0.28f, 0.42f, ReflectorWetness));
        const FLinearColor LensTint = FMath::Lerp(
            FLinearColor(0.92f, 0.88f, 0.70f, 1.0f),
            FLinearColor(0.66f, 0.70f, 0.72f, 1.0f), ReflectorWetness);
        RoadDelineatorReflectorMaterial->SetVectorParameterValue(TEXT("Color"), LensTint);
        RoadDelineatorReflectorMaterial->SetVectorParameterValue(TEXT("BaseColor"), LensTint);
    }

    if (RoadMarkingDynamicMaterial)
    {
        RoadMarkingDynamicMaterial->SetScalarParameterValue(TEXT("Wetness"), CurrentRoadWetness);
        const float MarkingWetness = FMath::SmoothStep(0.06f, 0.78f, CurrentRoadWetness);
        RoadMarkingDynamicMaterial->SetScalarParameterValue(TEXT("WetRoughness"),
            FMath::Lerp(0.48f, 0.12f, MarkingWetness));
        RoadMarkingDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"),
            FMath::Lerp(0.02f, 0.16f, MarkingWetness));
        RoadMarkingDynamicMaterial->SetVectorParameterValue(TEXT("WetColor"),
            FMath::Lerp(FLinearColor(0.82f, 0.84f, 0.82f, 1.0f),
                FLinearColor(0.58f, 0.64f, 0.68f, 1.0f), MarkingWetness));
    }

    if (RoadShoulderDynamicMaterial)
    {
        const float ShoulderWetness = FMath::SmoothStep(0.08f, 0.82f, CurrentRoadWetness);
        RoadShoulderDynamicMaterial->SetScalarParameterValue(TEXT("Wetness"), ShoulderWetness * 0.72f);
        RoadShoulderDynamicMaterial->SetScalarParameterValue(TEXT("WetRoughness"), FMath::Lerp(0.86f, 0.32f, ShoulderWetness));
        RoadShoulderDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.015f);
        RoadShoulderDynamicMaterial->SetVectorParameterValue(TEXT("WetColor"), FLinearColor(0.065f, 0.075f, 0.078f, 1.0f));
    }

    if (RoadDrainageDynamicMaterial)
    {
        const float DrainageWetness = FMath::SmoothStep(0.04f, 0.72f, CurrentRoadWetness);
        RoadDrainageDynamicMaterial->SetScalarParameterValue(TEXT("Wetness"), DrainageWetness);
        RoadDrainageDynamicMaterial->SetScalarParameterValue(TEXT("WetRoughness"), FMath::Lerp(0.72f, 0.24f, DrainageWetness));
        RoadDrainageDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.0f);
        RoadDrainageDynamicMaterial->SetVectorParameterValue(TEXT("WetColor"), FLinearColor(0.035f, 0.052f, 0.058f, 1.0f));
    }

    if (RoadsideRunoff)
    {
        RoadsideRunoff->SetVisibility(CurrentRoadWetness > 0.055f, true);
    }
    if (RoadsideRunoffDynamicMaterial)
    {
        const float RunoffWetness = FMath::SmoothStep(0.055f, 0.78f, CurrentRoadWetness);
        RoadsideRunoffDynamicMaterial->SetScalarParameterValue(TEXT("Roughness"), FMath::Lerp(0.24f, 0.10f, RunoffWetness));
        RoadsideRunoffDynamicMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.06f);
        RoadsideRunoffDynamicMaterial->SetVectorParameterValue(TEXT("Color"), FMath::Lerp(
            FLinearColor(0.025f, 0.07f, 0.085f, 1.0f), FLinearColor(0.045f, 0.12f, 0.15f, 1.0f), RunoffWetness));
        RoadsideRunoffDynamicMaterial->SetVectorParameterValue(TEXT("BaseColor"), FMath::Lerp(
            FLinearColor(0.025f, 0.07f, 0.085f, 1.0f), FLinearColor(0.045f, 0.12f, 0.15f, 1.0f), RunoffWetness));
    }

    // Puddle visibility and scale must still track weather if the road's optional
    // dynamic material could not be created or loaded.
    for (int32 Index = 0; Index < RoadPuddles.Num(); ++Index)
    {
        UProceduralMeshComponent* Puddle = RoadPuddles[Index];
        if (!Puddle) continue;

        // Each basin has a stable catchment bias, so water appears unevenly rather
        // than all decals growing/shrinking in lockstep with the global rain value.
        const float Catchment = 0.62f + 0.38f * FMath::Frac(
            FMath::Sin(float(Index + 1) * 12.9898f) * 43758.5453f);
        const float LocalWetness = FMath::Clamp((CurrentRoadWetness - 0.025f) * Catchment * 1.22f, 0.0f, 1.0f);
        const float VisibilityThreshold = FMath::Lerp(0.11f, 0.025f, Catchment);
        // A small dead band prevents visibility chatter when rain intensity
        // hovers around a basin's activation threshold.
        const float Hysteresis = 0.012f;
        const bool bCurrentlyVisible = Puddle->IsVisible();
        const bool bShouldBeVisible = bCurrentlyVisible
            ? CurrentRoadWetness > VisibilityThreshold - Hysteresis
            : CurrentRoadWetness > VisibilityThreshold + Hysteresis;
        if (bShouldBeVisible != bCurrentlyVisible)
        {
            Puddle->SetVisibility(bShouldBeVisible, true);
        }

        // Keep component transform at identity: scaling it would also pull its
        // world-positioned mesh vertices toward the actor origin.
        Puddle->SetRelativeScale3D(FVector::OneVector);
        if (UMaterialInstanceDynamic* Dynamic = Cast<UMaterialInstanceDynamic>(Puddle->GetMaterial(0)))
        {
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), FMath::Lerp(0.34f, 0.075f, LocalWetness));
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), FMath::Lerp(0.015f, 0.11f, LocalWetness));
            const FLinearColor WaterTint = FMath::Lerp(
                FLinearColor(0.012f, 0.022f, 0.028f, 1.0f),
                FLinearColor(0.035f, 0.075f, 0.09f, 1.0f), LocalWetness);
            Dynamic->SetVectorParameterValue(TEXT("Color"), WaterTint);
            Dynamic->SetVectorParameterValue(TEXT("BaseColor"), WaterTint);
        }
    }
}
void AMacroDriftWorldBuilder::BuildRoadPuddles()
{
    for (UProceduralMeshComponent* Existing : RoadPuddles)
    {
        if (Existing) Existing->DestroyComponent();
    }
    RoadPuddles.Reset();
    PuddleMaterials.Reset();

    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_WaterSurface.M_WaterSurface"));
    if (!Base) Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 PuddleCount = 28;
    constexpr int32 RingSegments = 12;
    for (int32 Index = 0; Index < PuddleCount; ++Index)
    {
        const float T = 0.055f + float(Index) * 0.032f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float LateralOffset = (Index % 2 == 0 ? -1.0f : 1.0f) * (110.0f + float(Index % 4) * 95.0f);
        const float HalfLength = 105.0f + float((Index * 37) % 145);
        const float HalfWidth = 42.0f + float((Index * 19) % 58);
        const FVector PuddleCenter = Center + Side * LateralOffset;
        const float SignedCurvature = (Center - Before).GetSafeNormal2D().X * (After - Center).GetSafeNormal2D().Y
            - (Center - Before).GetSafeNormal2D().Y * (After - Center).GetSafeNormal2D().X;
        const float MaxBank = FMath::DegreesToRadians(FMath::Clamp(RoadMaximumBankAngleDegrees, 0.0f, 15.0f));
        const float BankAngle = FMath::Clamp(SignedCurvature * FMath::Clamp(RoadBankingStrength, 0.0f, 3.0f), -MaxBank, MaxBank);
        const float HalfRoad = RoadWidth * 0.5f;
        // Keep standing-water decals on the actual crowned and banked asphalt plane.
        const auto SamplePuddleSurfaceZ = [&](const FVector& Point)
        {
            const float Lateral = FVector::DotProduct(Point - Center, Side);
            const float CrownDrop = (HalfRoad - FMath::Abs(Lateral)) * 0.015f;
            return SampleTerrainHeight(Point.X, Point.Y) + 29.0f
                + Lateral * FMath::Tan(BankAngle) - CrownDrop;
        };

        TArray<FVector> Vertices;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FVector> Normals;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        Vertices.Reserve(RingSegments + 1);
        UVs.Reserve(RingSegments + 1);
        Colours.Reserve(RingSegments + 1);
        Vertices.Add(FVector(PuddleCenter.X, PuddleCenter.Y, SamplePuddleSurfaceZ(PuddleCenter)));
        UVs.Add(FVector2D(0.5f, 0.5f));
        Colours.Add(FLinearColor(0.025f, 0.04f, 0.05f, 1.0f));
        for (int32 Segment = 0; Segment < RingSegments; ++Segment)
        {
            const float Angle = 2.0f * PI * float(Segment) / float(RingSegments);
            const float Shape = 0.86f + 0.14f * FMath::Sin(float(Index * 7 + Segment * 3));
            const FVector Point = PuddleCenter + Forward * (FMath::Cos(Angle) * HalfLength * Shape)
                                + Side * (FMath::Sin(Angle) * HalfWidth * Shape);
            Vertices.Add(FVector(Point.X, Point.Y, SamplePuddleSurfaceZ(Point)));
            UVs.Add(FVector2D(0.5f + 0.5f * FMath::Cos(Angle), 0.5f + 0.5f * FMath::Sin(Angle)));
            Colours.Add(FLinearColor(0.018f, 0.032f, 0.043f, 1.0f));
        }
        for (int32 Segment = 0; Segment < RingSegments; ++Segment)
        {
            Triangles.Add(0);
            Triangles.Add(Segment + 1);
            Triangles.Add(((Segment + 1) % RingSegments) + 1);
        }

        UProceduralMeshComponent* Puddle = NewObject<UProceduralMeshComponent>(this);
        if (!Puddle) continue;
        Puddle->SetupAttachment(RootComponent);
        // Puddle geometry never deforms at runtime; only its material and
        // visibility change with weather. Keep it static and out of physics/nav.
        Puddle->SetMobility(EComponentMobility::Static);
        Puddle->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Puddle->SetCanEverAffectNavigation(false);
        Puddle->SetCastShadow(false);
        Puddle->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Puddle->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(Base, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.018f, 0.032f, 0.043f));
            Dynamic->SetVectorParameterValue(TEXT("BaseColor"), FLinearColor(0.018f, 0.032f, 0.043f));
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.12f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.08f);
            Puddle->SetMaterial(0, Dynamic);
            PuddleMaterials.Add(Dynamic);
        }
        Puddle->SetVisibility(CurrentRoadWetness > 0.06f, true);
        Puddle->SetRelativeScale3D(FVector::OneVector);
        RoadPuddles.Add(Puddle);
    }
}


void AMacroDriftWorldBuilder::BuildAlpineStreams()
{
    for (UProceduralMeshComponent* Existing : AlpineStreams)
    {
        if (Existing) Existing->DestroyComponent();
    }
    AlpineStreams.Reset();
    AlpineStreamMaterials.Reset();

    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 StreamCount = 3;
    constexpr int32 Samples = 180;
    const FLinearColor WaterTint(0.035f, 0.19f, 0.27f, 1.0f);
    for (int32 StreamIndex = 0; StreamIndex < StreamCount; ++StreamIndex)
    {
        TArray<FVector> Vertices;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FVector> Normals;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        Vertices.Reserve(Samples * 2);
        UVs.Reserve(Samples * 2);
        Colours.Reserve(Samples * 2);

        const float BranchOffset = (float(StreamIndex) - 1.0f) * 390.0f;
        for (int32 Sample = 0; Sample < Samples; ++Sample)
        {
            const float T = float(Sample) / float(Samples - 1);
            const float X = FMath::Lerp(-WorldExtent * 0.91f, WorldExtent * 0.91f, T);
            const float ValleyY = FMath::Sin(X * 0.00042f) * 1150.0f;
            const float Meander = FMath::Sin(T * 18.0f + float(StreamIndex) * 1.7f) * (95.0f + StreamIndex * 24.0f);
            const float Y = ValleyY + BranchOffset + Meander;
            const float Width = 82.0f + 24.0f * FMath::Sin(T * 31.0f + float(StreamIndex));
            const FVector Before(X - 45.0f, Y - (FMath::Cos(X * 0.00042f) * 0.0189f * 45.0f), 0.0f);
            const FVector After(X + 45.0f, Y + (FMath::Cos(X * 0.00042f) * 0.0189f * 45.0f), 0.0f);
            const FVector Forward = (After - Before).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            const float FlowLift = 14.0f + 3.0f * FMath::Sin(T * 42.0f + StreamIndex);
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                const FVector Point = FVector(X, Y, 0.0f) + Side * (Width * Sign);
                Vertices.Add(FVector(Point.X, Point.Y, SampleTerrainHeight(Point.X, Point.Y) + FlowLift));
                UVs.Add(FVector2D(float(Edge), T * 26.0f));
                Colours.Add(WaterTint);
            }
        }
        for (int32 Sample = 0; Sample < Samples - 1; ++Sample)
        {
            const int32 A = Sample * 2;
            Triangles.Add(A); Triangles.Add(A + 2); Triangles.Add(A + 1);
            Triangles.Add(A + 2); Triangles.Add(A + 3); Triangles.Add(A + 1);
        }

        UProceduralMeshComponent* Stream = NewObject<UProceduralMeshComponent>(this);
        if (!Stream) continue;
        Stream->SetupAttachment(RootComponent);
        Stream->SetMobility(EComponentMobility::Static);
        Stream->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Stream->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(Base, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), WaterTint);
            Dynamic->SetVectorParameterValue(TEXT("BaseColor"), WaterTint);
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.18f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.16f);
            Stream->SetMaterial(0, Dynamic);
            AlpineStreamMaterials.Add(Dynamic);
        }
        AlpineStreams.Add(Stream);
    }
}





void AMacroDriftWorldBuilder::BuildAlpineStreamWetMargins()
{
    for (UProceduralMeshComponent* Existing : AlpineStreamWetMargins)
    {
        if (Existing) Existing->DestroyComponent();
    }
    AlpineStreamWetMargins.Reset();

    UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 StreamCount = 3;
    constexpr int32 Samples = 180;
    const FLinearColor WetGravelTint(0.075f, 0.105f, 0.095f, 1.0f);
    for (int32 StreamIndex = 0; StreamIndex < StreamCount; ++StreamIndex)
    {
        TArray<FVector> Vertices;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FVector> Normals;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        Vertices.Reserve(Samples * 2);
        UVs.Reserve(Samples * 2);
        Colours.Reserve(Samples * 2);

        const float BranchOffset = (float(StreamIndex) - 1.0f) * 390.0f;
        for (int32 Sample = 0; Sample < Samples; ++Sample)
        {
            const float T = float(Sample) / float(Samples - 1);
            const float X = FMath::Lerp(-WorldExtent * 0.91f, WorldExtent * 0.91f, T);
            const float ValleyY = FMath::Sin(X * 0.00042f) * 1150.0f;
            const float Meander = FMath::Sin(T * 18.0f + float(StreamIndex) * 1.7f)
                * (95.0f + StreamIndex * 24.0f);
            const float Y = ValleyY + BranchOffset + Meander;
            const float Width = 82.0f + 24.0f * FMath::Sin(T * 31.0f + float(StreamIndex));
            const FVector Before(X - 45.0f, Y - FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector After(X + 45.0f, Y + FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector Forward = (After - Before).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                const float InnerWidth = Width + 7.0f + 5.0f * FMath::Sin(T * 37.0f + StreamIndex);
                const float OuterWidth = InnerWidth + 48.0f + 18.0f * FMath::Sin(T * 23.0f + Edge);
                const FVector Inner = FVector(X, Y, 0.0f) + Side * (InnerWidth * Sign);
                const FVector Outer = FVector(X, Y, 0.0f) + Side * (OuterWidth * Sign);
                Vertices.Add(FVector(Inner.X, Inner.Y, SampleTerrainHeight(Inner.X, Inner.Y) + 11.0f));
                Vertices.Add(FVector(Outer.X, Outer.Y, SampleTerrainHeight(Outer.X, Outer.Y) + 5.0f));
                UVs.Add(FVector2D(float(Edge), T * 22.0f));
                UVs.Add(FVector2D(float(Edge) + 1.0f, T * 22.0f));
                Colours.Add(WetGravelTint * (0.92f + 0.08f * FMath::Sin(T * 41.0f + StreamIndex)));
                Colours.Add(WetGravelTint * (0.72f + 0.12f * FMath::Sin(T * 29.0f + Edge)));
            }
        }
        for (int32 Sample = 0; Sample < Samples - 1; ++Sample)
        {
            const int32 A = Sample * 4;
            // Each sample stores inner/outer vertices for both banks.
            // Stitch each bank independently to avoid crossing the stream channel.
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const int32 Bank = A + Edge * 2;
                const int32 NextBank = Bank + 4;
                Triangles.Add(Bank); Triangles.Add(NextBank); Triangles.Add(Bank + 1);
                Triangles.Add(NextBank); Triangles.Add(NextBank + 1); Triangles.Add(Bank + 1);
            }
        }
        UProceduralMeshComponent* Margin = NewObject<UProceduralMeshComponent>(this);
        if (!Margin) continue;
        Margin->SetupAttachment(RootComponent);
        Margin->SetMobility(EComponentMobility::Static);
        Margin->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Margin->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Margin->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(Base, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), WetGravelTint);
            Dynamic->SetVectorParameterValue(TEXT("BaseColor"), WetGravelTint);
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.64f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.02f);
            Margin->SetMaterial(0, Dynamic);
        }
        AlpineStreamWetMargins.Add(Margin);
    }
}


void AMacroDriftWorldBuilder::BuildAlpineStreamRiffles()
{
    if (AlpineStreamRiffles)
    {
        AlpineStreamRiffles->DestroyComponent();
        AlpineStreamRiffles = nullptr;
    }
    UStaticMesh* FoamMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!FoamMesh) return;
    AlpineStreamRiffles = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineStreamRiffles) return;
    AlpineStreamRiffles->SetupAttachment(RootComponent);
    AlpineStreamRiffles->SetStaticMesh(FoamMesh);
    AlpineStreamRiffles->SetMobility(EComponentMobility::Static);
    AlpineStreamRiffles->SetNumCustomDataFloats(1);
    AlpineStreamRiffles->SetCullDistances(6500, 18000);
    AlpineStreamRiffles->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* FoamBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (FoamBase)
    {
        UMaterialInstanceDynamic* FoamMaterial = UMaterialInstanceDynamic::Create(FoamBase, this);
        if (FoamMaterial)
        {
            const FLinearColor FoamTint(0.56f, 0.78f, 0.79f, 1.0f);
            FoamMaterial->SetVectorParameterValue(TEXT("Color"), FoamTint);
            FoamMaterial->SetVectorParameterValue(TEXT("BaseColor"), FoamTint);
            FoamMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.34f);
            AlpineStreamRiffleMaterial = FoamMaterial;
            AlpineStreamRiffles->SetMaterial(0, FoamMaterial);
        }
    }
    AlpineStreamRiffles->RegisterComponent();

    constexpr int32 RiffleStations = 36;
    for (int32 StreamIndex = 0; StreamIndex < 3; ++StreamIndex)
    {
        const float BranchOffset = (float(StreamIndex) - 1.0f) * 390.0f;
        for (int32 Station = 0; Station < RiffleStations; ++Station)
        {
            const float T = (float(Station) + 0.37f * float(StreamIndex + 1))
                / float(RiffleStations);
            const float X = FMath::Lerp(-WorldExtent * 0.88f, WorldExtent * 0.88f, T);
            const float Y = FMath::Sin(X * 0.00042f) * 1150.0f + BranchOffset
                + FMath::Sin(T * 18.0f + float(StreamIndex) * 1.7f) * (95.0f + StreamIndex * 24.0f);
            const float Width = 82.0f + 24.0f * FMath::Sin(T * 31.0f + float(StreamIndex));
            const float Phase = float(Station) * 2.173f + float(StreamIndex) * 1.91f;
            const float Lateral = FMath::Sin(Phase) * Width * 0.42f;
            const FVector Before(X - 45.0f, Y - FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector After(X + 45.0f, Y + FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector Forward = (After - Before).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            const FVector Point = FVector(X, Y, 0.0f) + Side * Lateral;
            const float Z = SampleTerrainHeight(Point.X, Point.Y) + 17.0f
                + 2.0f * FMath::Sin(Phase * 1.37f);
            const float Length = 0.18f + (FMath::Sin(Phase * 0.73f) + 1.0f) * 0.11f;
            const float WidthScale = 0.035f + (FMath::Cos(Phase * 0.91f) + 1.0f) * 0.018f;
            const FTransform RiffleTransform(
                FRotator(0.0f, Forward.Rotation().Yaw + FMath::Sin(Phase) * 24.0f, 0.0f),
                FVector(Point.X, Point.Y, Z),
                FVector(Length, WidthScale, 0.012f));
            const int32 Instance = AlpineStreamRiffles->AddInstanceWorldSpace(RiffleTransform);
            AlpineStreamRiffles->SetCustomDataValue(Instance, 0,
                0.72f + (FMath::Sin(Phase * 0.57f) + 1.0f) * 0.13f, false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildAlpineStreamBanks()
{
    if (AlpineStreamBankStones)
    {
        AlpineStreamBankStones->DestroyComponent();
        AlpineStreamBankStones = nullptr;
    }

    UStaticMesh* StoneMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!StoneMesh) return;
    AlpineStreamBankStones = NewObject<UInstancedStaticMeshComponent>(this);
    if (!AlpineStreamBankStones) return;
    AlpineStreamBankStones->SetupAttachment(RootComponent);
    AlpineStreamBankStones->SetStaticMesh(StoneMesh);
    AlpineStreamBankStones->SetMobility(EComponentMobility::Static);
    AlpineStreamBankStones->SetNumCustomDataFloats(1);
    AlpineStreamBankStones->SetCullDistances(11000, 30000);
    AlpineStreamBankStones->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* StoneMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround"));
    if (!StoneMaterial) StoneMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (StoneMaterial) AlpineStreamBankStones->SetMaterial(0, StoneMaterial);
    AlpineStreamBankStones->RegisterComponent();

    // Irregular paired stones soften the hard procedural ribbon edges and
    // visually bind each stream to the surrounding terrain without collision cost.
    const int32 BankStations = FMath::Clamp(FMath::RoundToInt(72.0f * AlpineStreamBankDensity), 24, 144);
    for (int32 StreamIndex = 0; StreamIndex < 3; ++StreamIndex)
    {
        const float BranchOffset = (float(StreamIndex) - 1.0f) * 390.0f;
        for (int32 Station = 0; Station < BankStations; ++Station)
        {
            const float T = (float(Station) + 0.31f * float(StreamIndex + 1))
                / float(BankStations);
            const float X = FMath::Lerp(-WorldExtent * 0.89f, WorldExtent * 0.89f, T);
            const float ValleyY = FMath::Sin(X * 0.00042f) * 1150.0f;
            const float Meander = FMath::Sin(T * 18.0f + float(StreamIndex) * 1.7f)
                * (95.0f + StreamIndex * 24.0f);
            const float Y = ValleyY + BranchOffset + Meander;
            const float Width = 82.0f + 24.0f * FMath::Sin(T * 31.0f + float(StreamIndex));
            const FVector Before(X - 45.0f, Y - FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector After(X + 45.0f, Y + FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector Forward = (After - Before).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                const float Phase = float(Station) * 1.713f + float(StreamIndex) * 2.31f
                    + float(Edge) * 1.47f;
                const float Lateral = Width + 34.0f + (FMath::Sin(Phase) + 1.0f) * 42.0f;
                const FVector Point = FVector(X, Y, 0.0f) + Side * (Lateral * Sign)
                    + Forward * (FMath::Cos(Phase * 0.73f) * 31.0f);
                const float GroundZ = SampleTerrainHeight(Point.X, Point.Y);
                const float SX = 0.28f + (FMath::Sin(Phase * 1.19f) + 1.0f) * 0.22f;
                const float SY = 0.24f + (FMath::Cos(Phase * 0.83f) + 1.0f) * 0.19f;
                const float SZ = 0.12f + (FMath::Sin(Phase * 0.57f) + 1.0f) * 0.11f;
                const FTransform StoneTransform(
                    FRotator(FMath::Sin(Phase) * 13.0f, Phase * 29.0f, FMath::Cos(Phase) * 11.0f),
                    FVector(Point.X, Point.Y, GroundZ + SZ * 48.0f),
                    FVector(SX, SY, SZ));
                const int32 Instance = AlpineStreamBankStones->AddInstanceWorldSpace(StoneTransform);
                AlpineStreamBankStones->SetCustomDataValue(Instance, 0,
                    0.76f + (FMath::Sin(Phase * 0.67f) + 1.0f) * 0.12f, false);
            }
        }
    }
}


void AMacroDriftWorldBuilder::BuildRiparianReeds()
{
    if (RiparianReeds)
    {
        RiparianReeds->DestroyComponent();
        RiparianReeds = nullptr;
    }
    UStaticMesh* ReedMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cone.Cone"));
    if (!ReedMesh) return;
    RiparianReeds = NewObject<UInstancedStaticMeshComponent>(this);
    if (!RiparianReeds) return;
    RiparianReeds->SetupAttachment(RootComponent);
    RiparianReeds->SetStaticMesh(ReedMesh);
    RiparianReeds->SetMobility(EComponentMobility::Static);
    RiparianReeds->SetNumCustomDataFloats(1);
    RiparianReeds->SetCullDistances(7000, 19000);
    RiparianReeds->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* ReedMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Game/MacroDrift/Materials/M_AlpineGround.M_AlpineGround"));
    if (!ReedMaterial) ReedMaterial = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (ReedMaterial) RiparianReeds->SetMaterial(0, ReedMaterial);
    RiparianReeds->RegisterComponent();

    // Sparse, varied reed clumps sit just beyond the stone margins, leaving
    // the water ribbon and road corridor unobstructed.
    const int32 ReedStations = FMath::Clamp(FMath::RoundToInt(54.0f * AlpineRiparianReedDensity), 18, 108);
    for (int32 StreamIndex = 0; StreamIndex < 3; ++StreamIndex)
    {
        const float BranchOffset = (float(StreamIndex) - 1.0f) * 390.0f;
        for (int32 Station = 0; Station < ReedStations; ++Station)
        {
            const float T = (float(Station) + 0.53f * float(StreamIndex + 1))
                / float(ReedStations);
            const float X = FMath::Lerp(-WorldExtent * 0.88f, WorldExtent * 0.88f, T);
            const float ValleyY = FMath::Sin(X * 0.00042f) * 1150.0f;
            const float Meander = FMath::Sin(T * 18.0f + float(StreamIndex) * 1.7f)
                * (95.0f + StreamIndex * 24.0f);
            const float Y = ValleyY + BranchOffset + Meander;
            const float Width = 82.0f + 24.0f * FMath::Sin(T * 31.0f + float(StreamIndex));
            const FVector Before(X - 45.0f, Y - FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector After(X + 45.0f, Y + FMath::Cos(X * 0.00042f) * 0.8505f, 0.0f);
            const FVector Forward = (After - Before).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                const float Phase = float(Station) * 1.371f + float(StreamIndex) * 2.07f
                    + float(Edge) * 1.83f;
                const float Lateral = Width + 132.0f + (FMath::Sin(Phase) + 1.0f) * 72.0f;
                const FVector Point = FVector(X, Y, 0.0f) + Side * (Lateral * Sign)
                    + Forward * (FMath::Cos(Phase * 0.61f) * 47.0f);
                const float GroundZ = SampleTerrainHeight(Point.X, Point.Y);
                const float Height = 42.0f + (FMath::Sin(Phase * 0.93f) + 1.0f) * 29.0f;
                const float WidthScale = 0.075f + (FMath::Cos(Phase * 1.17f) + 1.0f) * 0.025f;
                const FTransform ReedTransform(
                    FRotator(0.0f, Phase * 37.0f, FMath::Sin(Phase) * 7.0f),
                    FVector(Point.X, Point.Y, GroundZ + Height * 0.46f),
                    FVector(WidthScale, WidthScale * 0.82f, Height / 100.0f));
                const int32 Instance = RiparianReeds->AddInstanceWorldSpace(ReedTransform);
                RiparianReeds->SetCustomDataValue(Instance, 0,
                    0.73f + (FMath::Sin(Phase * 0.71f) + 1.0f) * 0.14f, false);
            }
        }
    }
}

void AMacroDriftWorldBuilder::BuildAlpineWaterfalls()
{
    for (UProceduralMeshComponent* Existing : AlpineWaterfalls)
    {
        if (Existing) Existing->DestroyComponent();
    }
    AlpineWaterfalls.Reset();

    UMaterialInterface* WaterBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_WaterSurface.M_WaterSurface"));
    if (!WaterBase) WaterBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!WaterBase) WaterBase = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 FallCount = 3;
    constexpr int32 Segments = 28;
    for (int32 FallIndex = 0; FallIndex < FallCount; ++FallIndex)
    {
        const float T = 0.19f + float(FallIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float DropHeight = 520.0f + float(FallIndex) * 145.0f;
        const float Width = 145.0f + float(FallIndex) * 18.0f;
        const FVector Top = Center + Side * (1450.0f + float(FallIndex) * 95.0f);
        const float TopZ = SampleTerrainHeight(Top.X, Top.Y) + 420.0f;

        TArray<FVector> Vertices, Normals;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        Vertices.Reserve((Segments + 1) * 2);
        UVs.Reserve((Segments + 1) * 2);
        Colours.Reserve((Segments + 1) * 2);

        for (int32 Segment = 0; Segment <= Segments; ++Segment)
        {
            const float Alpha = float(Segment) / float(Segments);
            const float Curl = FMath::Sin(Alpha * PI * 1.35f + float(FallIndex)) * (42.0f + 12.0f * FallIndex);
            const float Z = TopZ - Alpha * DropHeight;
            const FVector FlowCenter = Top + Side * Curl + FVector::UpVector * (Z - TopZ);
            const float LocalWidth = Width * (1.0f + 0.12f * FMath::Sin(Alpha * PI));
            for (int32 Edge = 0; Edge < 2; ++Edge)
            {
                const float Sign = Edge == 0 ? -1.0f : 1.0f;
                Vertices.Add(FlowCenter + Side * (LocalWidth * Sign));
                UVs.Add(FVector2D(float(Edge), Alpha * 5.5f));
                Colours.Add(FLinearColor(0.48f, 0.78f, 0.88f, 0.82f));
            }
        }
        for (int32 Segment = 0; Segment < Segments; ++Segment)
        {
            const int32 A = Segment * 2;
            Triangles.Add(A); Triangles.Add(A + 1); Triangles.Add(A + 2);
            Triangles.Add(A + 1); Triangles.Add(A + 3); Triangles.Add(A + 2);
            Triangles.Add(A + 2); Triangles.Add(A + 1); Triangles.Add(A);
            Triangles.Add(A + 2); Triangles.Add(A + 3); Triangles.Add(A + 1);
        }

        UProceduralMeshComponent* Fall = NewObject<UProceduralMeshComponent>(this);
        if (!Fall) continue;
        Fall->SetupAttachment(RootComponent);
        Fall->SetMobility(EComponentMobility::Static);
        Fall->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Fall->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(WaterBase, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.055f, 0.31f, 0.42f, 1.0f));
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.12f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.12f);
            Fall->SetMaterial(0, Dynamic);
        }
        AlpineWaterfalls.Add(Fall);
    }
}



void AMacroDriftWorldBuilder::BuildWaterfallImpactMist()
{
    if (WaterfallImpactMist)
    {
        WaterfallImpactMist->DestroyComponent();
        WaterfallImpactMist = nullptr;
    }
    UStaticMesh* MistMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!MistMesh) return;
    WaterfallImpactMist = NewObject<UInstancedStaticMeshComponent>(this);
    if (!WaterfallImpactMist) return;
    WaterfallImpactMist->SetupAttachment(RootComponent);
    WaterfallImpactMist->SetStaticMesh(MistMesh);
    WaterfallImpactMist->SetMobility(EComponentMobility::Static);
    WaterfallImpactMist->SetNumCustomDataFloats(1);
    WaterfallImpactMist->SetCullDistances(8000, 21000);
    WaterfallImpactMist->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* MistBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (MistBase)
    {
        UMaterialInstanceDynamic* MistMaterial = UMaterialInstanceDynamic::Create(MistBase, this);
        WaterfallMistDynamicMaterial = MistMaterial;
        if (MistMaterial)
        {
            const FLinearColor MistTint(0.48f, 0.68f, 0.72f, 1.0f);
            MistMaterial->SetVectorParameterValue(TEXT("Color"), MistTint);
            MistMaterial->SetVectorParameterValue(TEXT("BaseColor"), MistTint);
            MistMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.92f);
            WaterfallImpactMist->SetMaterial(0, MistMaterial);
        }
    }
    WaterfallImpactMist->RegisterComponent();

    constexpr int32 MistPuffsPerFall = 42;
    for (int32 FallIndex = 0; FallIndex < 3; ++FallIndex)
    {
        const float T = 0.19f + float(FallIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float DropHeight = 520.0f + float(FallIndex) * 145.0f;
        const FVector Top = Center + Side * (1450.0f + float(FallIndex) * 95.0f);
        const float TopZ = SampleTerrainHeight(Top.X, Top.Y) + 420.0f;
        const FVector Impact(Top.X, Top.Y, TopZ - DropHeight);
        for (int32 Puff = 0; Puff < MistPuffsPerFall; ++Puff)
        {
            const float Phase = float(Puff) * 2.39996323f + float(FallIndex) * 1.71f;
            const float HeightAlpha = float(Puff % 7) / 6.0f;
            const float Radius = 72.0f + HeightAlpha * 185.0f
                + 32.0f * FMath::Sin(Phase * 1.37f);
            const FVector Offset(
                FMath::Cos(Phase) * Radius,
                FMath::Sin(Phase) * Radius * 0.72f,
                HeightAlpha * (105.0f + FallIndex * 18.0f));
            const float Scale = 0.11f + (1.0f - HeightAlpha) * 0.12f;
            const FVector PuffScale(Scale * (1.0f + HeightAlpha * 0.5f),
                Scale * (0.8f + HeightAlpha * 0.35f), Scale * 0.58f);
            const FTransform MistTransform(FRotator(0.0f, Phase * 57.29578f, 0.0f),
                Impact + Offset, PuffScale);
            const int32 Instance = WaterfallImpactMist->AddInstanceWorldSpace(MistTransform);
            WaterfallImpactMist->SetCustomDataValue(Instance, 0,
                0.68f + HeightAlpha * 0.22f, false);
        }
    }
}


void AMacroDriftWorldBuilder::BuildWaterfallImpactDroplets()
{
    if (WaterfallImpactDroplets)
    {
        WaterfallImpactDroplets->DestroyComponent();
        WaterfallImpactDroplets = nullptr;
    }
    UStaticMesh* DropletMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!DropletMesh) return;
    WaterfallImpactDroplets = NewObject<UInstancedStaticMeshComponent>(this);
    if (!WaterfallImpactDroplets) return;
    WaterfallImpactDroplets->SetupAttachment(RootComponent);
    WaterfallImpactDroplets->SetStaticMesh(DropletMesh);
    WaterfallImpactDroplets->SetMobility(EComponentMobility::Static);
    WaterfallImpactDroplets->SetNumCustomDataFloats(1);
    WaterfallImpactDroplets->SetCullDistances(7500, 19000);
    WaterfallImpactDroplets->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* DropletBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (DropletBase)
    {
        UMaterialInstanceDynamic* DropletMaterial = UMaterialInstanceDynamic::Create(DropletBase, this);
        WaterfallDropletDynamicMaterial = DropletMaterial;
        if (DropletMaterial)
        {
            const FLinearColor DropletTint(0.62f, 0.83f, 0.88f, 1.0f);
            DropletMaterial->SetVectorParameterValue(TEXT("Color"), DropletTint);
            DropletMaterial->SetVectorParameterValue(TEXT("BaseColor"), DropletTint);
            DropletMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.18f);
            WaterfallImpactDroplets->SetMaterial(0, DropletMaterial);
        }
    }
    WaterfallImpactDroplets->RegisterComponent();

    constexpr int32 DropletsPerFall = 28;
    for (int32 FallIndex = 0; FallIndex < 3; ++FallIndex)
    {
        const float T = 0.19f + float(FallIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float DropHeight = 520.0f + float(FallIndex) * 145.0f;
        const FVector Top = Center + Side * (1450.0f + float(FallIndex) * 95.0f);
        const float TopZ = SampleTerrainHeight(Top.X, Top.Y) + 420.0f;
        const FVector Impact = Top + FVector::UpVector * (420.0f - DropHeight);
        for (int32 Droplet = 0; Droplet < DropletsPerFall; ++Droplet)
        {
            const float Phase = float(Droplet) * 2.39996323f + float(FallIndex) * 0.91f;
            const float Lift = 34.0f + float(Droplet % 5) * 24.0f;
            const float Radius = 105.0f + float(Droplet % 4) * 34.0f;
            const FVector Offset(FMath::Cos(Phase) * Radius,
                FMath::Sin(Phase) * Radius * 0.66f, Lift);
            const float DropletScale = 0.025f + float(Droplet % 3) * 0.012f;
            const FVector Scale(DropletScale * 0.82f, DropletScale * 0.82f,
                DropletScale * (1.3f + float(Droplet % 4) * 0.34f));
            const FTransform DropletTransform(FRotator(FMath::Cos(Phase) * 18.0f,
                Phase * 57.29578f, FMath::Sin(Phase) * 16.0f), Impact + Offset, Scale);
            const int32 Instance = WaterfallImpactDroplets->AddInstanceWorldSpace(DropletTransform);
            WaterfallImpactDroplets->SetCustomDataValue(Instance, 0,
                0.74f + float(Droplet % 4) * 0.055f, false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildWaterfallPools()
{
    for (UProceduralMeshComponent* Existing : WaterfallPools)
    {
        if (Existing) Existing->DestroyComponent();
    }
    WaterfallPools.Reset();
    WaterfallPoolDynamicMaterials.Reset();

    UMaterialInterface* WaterBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_WaterSurface.M_WaterSurface"));
    if (!WaterBase) WaterBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!WaterBase) WaterBase = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 PoolCount = 3;
    constexpr int32 RadialSegments = 40;
    for (int32 PoolIndex = 0; PoolIndex < PoolCount; ++PoolIndex)
    {
        const float T = 0.19f + float(PoolIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector FlowSide = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector PoolCenter = Center + FlowSide * (1450.0f + float(PoolIndex) * 95.0f);
        const float RadiusX = 260.0f + float(PoolIndex) * 35.0f;
        const float RadiusY = 185.0f + float(PoolIndex) * 25.0f;

        TArray<FVector> Vertices, Normals;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        constexpr int32 RippleRings = 5;
        Vertices.Reserve(1 + RadialSegments * RippleRings);
        UVs.Reserve(1 + RadialSegments * RippleRings);
        Colours.Reserve(1 + RadialSegments * RippleRings);

        const float CenterZ = SampleTerrainHeight(PoolCenter.X, PoolCenter.Y) + 22.0f;
        Vertices.Add(FVector(PoolCenter.X, PoolCenter.Y, CenterZ));
        UVs.Add(FVector2D(0.5f, 0.5f));
        Colours.Add(FLinearColor(0.055f, 0.28f, 0.36f, 0.94f));

        for (int32 Ring = 1; Ring <= RippleRings; ++Ring)
        {
            const float RadialAlpha = float(Ring) / float(RippleRings);
            for (int32 Segment = 0; Segment < RadialSegments; ++Segment)
            {
                const float Angle = 2.0f * PI * float(Segment) / float(RadialSegments);
                const float EdgeShape = 1.0f + 0.045f * FMath::Sin(Angle * 5.0f + float(PoolIndex));
                const float LocalX = FMath::Cos(Angle) * RadiusX * RadialAlpha * EdgeShape;
                const float LocalY = FMath::Sin(Angle) * RadiusY * RadialAlpha * EdgeShape;
                const FVector Point = PoolCenter + FVector(LocalX, LocalY, 0.0f);
                const float RipplePhase = Angle * 3.0f + RadialAlpha * 8.0f + float(PoolIndex) * 1.9f;
                // A second, flow-biased wave gives each pool a directional current instead
                // of a purely concentric ripple pattern.
                const float FlowRipple = FMath::Sin(Angle * 2.0f - RadialAlpha * 12.0f + float(PoolIndex) * 0.8f);
                const float RippleLift = (FMath::Sin(RipplePhase) * 1.35f + FlowRipple * 0.72f)
                                       * (1.0f - RadialAlpha * 0.45f);
                const float WaterZ = SampleTerrainHeight(Point.X, Point.Y) + 17.0f + RippleLift;
                Vertices.Add(FVector(Point.X, Point.Y, WaterZ));
                UVs.Add(FVector2D(0.5f + LocalX / (RadiusX * 2.0f), 0.5f + LocalY / (RadiusY * 2.0f)));
                // Concentrate broken whitewater around the pool perimeter, with angular
                // breakup so the shoreline reads as irregular foam rather than a perfect ring.
                const float FoamEdge = FMath::SmoothStep(0.68f, 1.0f, RadialAlpha);
                const float FoamBreakup = 0.72f + 0.28f * FMath::Sin(Angle * 9.0f + float(PoolIndex) * 2.3f);
                const float FoamTint = FoamEdge * FoamBreakup * 0.24f;
                const float WaterRoughness = FMath::Lerp(0.88f, 0.98f, FoamEdge * FoamBreakup);
                Colours.Add(FLinearColor(0.12f + FoamTint, 0.42f + FoamTint * 0.92f,
                                         0.51f + FoamTint * 0.86f, WaterRoughness));
            }
        }

        for (int32 Segment = 0; Segment < RadialSegments; ++Segment)
        {
            const int32 Outer = 1 + Segment;
            const int32 Next = 1 + ((Segment + 1) % RadialSegments);
            Triangles.Add(0); Triangles.Add(Next); Triangles.Add(Outer);
            Triangles.Add(0); Triangles.Add(Outer); Triangles.Add(Next);
        }
        for (int32 Ring = 1; Ring < RippleRings; ++Ring)
        {
            const int32 InnerStart = 1 + (Ring - 1) * RadialSegments;
            const int32 OuterStart = 1 + Ring * RadialSegments;
            for (int32 Segment = 0; Segment < RadialSegments; ++Segment)
            {
                const int32 Next = (Segment + 1) % RadialSegments;
                const int32 A = InnerStart + Segment;
                const int32 B = InnerStart + Next;
                const int32 C = OuterStart + Segment;
                const int32 D = OuterStart + Next;
                Triangles.Add(A); Triangles.Add(B); Triangles.Add(C);
                Triangles.Add(B); Triangles.Add(D); Triangles.Add(C);
                Triangles.Add(A); Triangles.Add(C); Triangles.Add(B);
                Triangles.Add(B); Triangles.Add(C); Triangles.Add(D);
            }
        }

        UProceduralMeshComponent* Pool = NewObject<UProceduralMeshComponent>(this);
        if (!Pool) continue;
        Pool->SetupAttachment(RootComponent);
        Pool->SetMobility(EComponentMobility::Static);
        Pool->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Pool->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(WaterBase, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.035f, 0.24f, 0.32f, 1.0f));
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.16f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.10f);
            Pool->SetMaterial(0, Dynamic);
            WaterfallPoolDynamicMaterials.Add(Dynamic);
        }
        WaterfallPools.Add(Pool);
    }
}



void AMacroDriftWorldBuilder::BuildWaterfallPoolRimStones()
{
    if (WaterfallPoolRimStones)
    {
        WaterfallPoolRimStones->DestroyComponent();
        WaterfallPoolRimStones = nullptr;
    }
    UStaticMesh* StoneMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!StoneMesh) return;
    WaterfallPoolRimStones = NewObject<UInstancedStaticMeshComponent>(this);
    if (!WaterfallPoolRimStones) return;
    WaterfallPoolRimStones->SetupAttachment(RootComponent);
    WaterfallPoolRimStones->SetStaticMesh(StoneMesh);
    WaterfallPoolRimStones->SetMobility(EComponentMobility::Static);
    WaterfallPoolRimStones->SetNumCustomDataFloats(1);
    WaterfallPoolRimStones->SetCullDistances(9500, 26000);
    WaterfallPoolRimStones->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* StoneBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (StoneBase)
    {
        UMaterialInstanceDynamic* StoneMaterial = UMaterialInstanceDynamic::Create(StoneBase, this);
        if (StoneMaterial)
        {
            const FLinearColor StoneTint(0.24f, 0.29f, 0.28f, 1.0f);
            StoneMaterial->SetVectorParameterValue(TEXT("Color"), StoneTint);
            StoneMaterial->SetVectorParameterValue(TEXT("BaseColor"), StoneTint);
            StoneMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.94f);
            WaterfallPoolRimStones->SetMaterial(0, StoneMaterial);
        }
    }
    WaterfallPoolRimStones->RegisterComponent();

    constexpr int32 StonesPerPool = 34;
    for (int32 PoolIndex = 0; PoolIndex < 3; ++PoolIndex)
    {
        const float T = 0.19f + float(PoolIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector PoolCenter = Center + Side * (1450.0f + float(PoolIndex) * 95.0f);
        const float RadiusX = 260.0f + float(PoolIndex) * 35.0f;
        const float RadiusY = 185.0f + float(PoolIndex) * 25.0f;
        for (int32 StoneIndex = 0; StoneIndex < StonesPerPool; ++StoneIndex)
        {
            const float Angle = 2.0f * PI * float(StoneIndex) / float(StonesPerPool)
                + float(PoolIndex) * 0.37f;
            const float Jitter = 0.94f + 0.12f * FMath::Sin(float(StoneIndex) * 4.17f + float(PoolIndex));
            const float Along = FMath::Cos(Angle) * RadiusX * 1.18f * Jitter;
            const float Across = FMath::Sin(Angle) * RadiusY * 1.2f * Jitter;
            const FVector Position = PoolCenter + Forward * Along + Side * Across;
            const float TerrainZ = SampleTerrainHeight(Position.X, Position.Y);
            const float Size = 0.42f + 0.28f * (0.5f + 0.5f * FMath::Sin(float(StoneIndex) * 2.71f));
            const FVector Scale(Size * (1.0f + 0.35f * FMath::Sin(Angle * 3.0f)),
                Size * (0.78f + 0.24f * FMath::Cos(Angle * 2.0f)), Size * 0.52f);
            const FRotator Rotation(5.0f * FMath::Sin(Angle), Angle * 57.29578f,
                7.0f * FMath::Cos(Angle * 1.7f));
            const FTransform Transform(Rotation, FVector(Position.X, Position.Y, TerrainZ + 12.0f), Scale);
            const int32 Instance = WaterfallPoolRimStones->AddInstanceWorldSpace(Transform);
            WaterfallPoolRimStones->SetCustomDataValue(Instance, 0,
                0.78f + 0.18f * FMath::Sin(float(StoneIndex) * 1.91f), false);
        }
    }
}


void AMacroDriftWorldBuilder::BuildPlungePoolWhitewaterFlecks()
{
    if (PlungePoolWhitewaterFlecks)
    {
        PlungePoolWhitewaterFlecks->DestroyComponent();
        PlungePoolWhitewaterFlecks = nullptr;
    }
    UStaticMesh* FleckMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (!FleckMesh) return;
    PlungePoolWhitewaterFlecks = NewObject<UInstancedStaticMeshComponent>(this);
    if (!PlungePoolWhitewaterFlecks) return;
    PlungePoolWhitewaterFlecks->SetupAttachment(RootComponent);
    PlungePoolWhitewaterFlecks->SetStaticMesh(FleckMesh);
    PlungePoolWhitewaterFlecks->SetMobility(EComponentMobility::Static);
    PlungePoolWhitewaterFlecks->SetNumCustomDataFloats(1);
    PlungePoolWhitewaterFlecks->SetCullDistances(7000, 18500);
    PlungePoolWhitewaterFlecks->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    UMaterialInterface* FoamBase = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (FoamBase)
    {
        UMaterialInstanceDynamic* FoamMaterial = UMaterialInstanceDynamic::Create(FoamBase, this);
        if (FoamMaterial)
        {
            const FLinearColor FoamTint(0.78f, 0.9f, 0.92f, 1.0f);
            FoamMaterial->SetVectorParameterValue(TEXT("Color"), FoamTint);
            FoamMaterial->SetVectorParameterValue(TEXT("BaseColor"), FoamTint);
            FoamMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.42f);
            PlungePoolWhitewaterFlecks->SetMaterial(0, FoamMaterial);
        }
    }
    PlungePoolWhitewaterFlecks->RegisterComponent();

    constexpr int32 FlecksPerPool = 46;
    for (int32 PoolIndex = 0; PoolIndex < 3; ++PoolIndex)
    {
        const float T = 0.19f + float(PoolIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector PoolCenter = Center + Side * (1450.0f + float(PoolIndex) * 95.0f);
        const float RadiusX = 260.0f + float(PoolIndex) * 35.0f;
        const float RadiusY = 185.0f + float(PoolIndex) * 25.0f;
        for (int32 Fleck = 0; Fleck < FlecksPerPool; ++Fleck)
        {
            const float Phase = float(Fleck) * 2.39996323f + float(PoolIndex) * 0.73f;
            const float Radial = 0.24f + 0.68f * FMath::Frac(float(Fleck) * 0.618034f);
            const float WakeBias = FMath::Lerp(-0.18f, 0.34f,
                FMath::Frac(float(Fleck) * 0.414214f));
            const float Along = FMath::Cos(Phase) * RadiusX * Radial + WakeBias * RadiusX;
            const float Across = FMath::Sin(Phase) * RadiusY * Radial;
            const FVector Position = PoolCenter + Forward * Along + Side * Across;
            const float Z = SampleTerrainHeight(Position.X, Position.Y) + 29.0f;
            const float Size = 0.055f + 0.075f * FMath::Frac(float(Fleck) * 0.754877f);
            const float Elongation = 1.4f + 2.1f * FMath::Frac(float(Fleck) * 0.56984f);
            const FRotator Rotation(0.0f, (Phase + WakeBias) * 57.29578f, 0.0f);
            const FVector Scale(Size * Elongation, Size * 0.72f, Size * 0.12f);
            const int32 Instance = PlungePoolWhitewaterFlecks->AddInstanceWorldSpace(
                FTransform(Rotation, FVector(Position.X, Position.Y, Z), Scale));
            PlungePoolWhitewaterFlecks->SetCustomDataValue(Instance, 0,
                0.72f + 0.22f * FMath::Frac(float(Fleck) * 0.317f), false);
        }
    }
}

void AMacroDriftWorldBuilder::BuildWaterfallFoam()
{
    for (UProceduralMeshComponent* Existing : WaterfallFoam)
    {
        if (Existing) Existing->DestroyComponent();
    }
    WaterfallFoam.Reset();
    WaterfallFoamDynamicMaterials.Reset();

    UMaterialInterface* FoamBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_WaterSurface.M_WaterSurface"));
    if (!FoamBase) FoamBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!FoamBase) FoamBase = UMaterial::GetDefaultMaterial(MD_Surface);

    constexpr int32 FoamCount = 3;
    constexpr int32 Segments = 36;
    for (int32 FoamIndex = 0; FoamIndex < FoamCount; ++FoamIndex)
    {
        const float T = 0.19f + float(FoamIndex) * 0.285f;
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const FVector FoamCenter = Center + Side * (1450.0f + float(FoamIndex) * 95.0f);
        const float RadiusX = 255.0f + float(FoamIndex) * 35.0f;
        const float RadiusY = 180.0f + float(FoamIndex) * 25.0f;

        TArray<FVector> Vertices, Normals;
        TArray<int32> Triangles;
        TArray<FVector2D> UVs;
        TArray<FProcMeshTangent> Tangents;
        TArray<FLinearColor> Colours;
        Vertices.Reserve(Segments * 2);
        UVs.Reserve(Segments * 2);
        Colours.Reserve(Segments * 2);

        for (int32 Segment = 0; Segment < Segments; ++Segment)
        {
            const float Angle = 2.0f * PI * float(Segment) / float(Segments);
            const float Lobe = 1.0f
                + 0.075f * FMath::Sin(Angle * 7.0f + float(FoamIndex) * 1.7f)
                + 0.035f * FMath::Sin(Angle * 13.0f - float(FoamIndex) * 0.9f);
            const float FoamBreakup = 0.5f + 0.5f * FMath::Sin(Angle * 5.0f + float(FoamIndex) * 2.1f);
            for (int32 Ring = 0; Ring < 2; ++Ring)
            {
                const float Radius = Ring == 0 ? 0.78f : 1.18f;
                const float X = FMath::Cos(Angle) * RadiusX * Radius * Lobe;
                const float Y = FMath::Sin(Angle) * RadiusY * Radius * Lobe;
                const FVector Point = FoamCenter + FVector(X, Y, 0.0f);
                Vertices.Add(FVector(Point.X, Point.Y, SampleTerrainHeight(Point.X, Point.Y) + 25.0f));
                UVs.Add(FVector2D(0.5f + X / (RadiusX * 2.5f), 0.5f + Y / (RadiusY * 2.5f)));
                const float InnerOpacity = FMath::Lerp(0.24f, 0.52f, FoamBreakup);
                const float OuterOpacity = FMath::Lerp(0.28f, 0.76f, FoamBreakup);
                const float Opacity = Ring == 0 ? InnerOpacity : OuterOpacity;
                const float FoamBrightness = FMath::Lerp(0.88f, 1.0f, FoamBreakup);
                Colours.Add(FLinearColor(0.82f * FoamBrightness, 0.91f * FoamBrightness,
                                         0.92f * FoamBrightness, Opacity));
            }
        }

        for (int32 Segment = 0; Segment < Segments; ++Segment)
        {
            const int32 A = Segment * 2;
            const int32 B = ((Segment + 1) % Segments) * 2;
            Triangles.Add(A); Triangles.Add(B); Triangles.Add(A + 1);
            Triangles.Add(A + 1); Triangles.Add(B); Triangles.Add(B + 1);
            Triangles.Add(A + 1); Triangles.Add(B); Triangles.Add(A);
            Triangles.Add(B + 1); Triangles.Add(B); Triangles.Add(A + 1);
        }

        UProceduralMeshComponent* Foam = NewObject<UProceduralMeshComponent>(this);
        if (!Foam) continue;
        Foam->SetupAttachment(RootComponent);
        Foam->SetMobility(EComponentMobility::Static);
        Foam->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
        Foam->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, false);
        UMaterialInstanceDynamic* Dynamic = UMaterialInstanceDynamic::Create(FoamBase, this);
        if (Dynamic)
        {
            Dynamic->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.78f, 0.9f, 0.92f, 1.0f));
            Dynamic->SetScalarParameterValue(TEXT("Roughness"), 0.32f);
            Dynamic->SetScalarParameterValue(TEXT("Metallic"), 0.0f);
            Foam->SetMaterial(0, Dynamic);
            WaterfallFoamDynamicMaterials.Add(Dynamic);
        }
        WaterfallFoam.Add(Foam);
    }
    if (WaterfallSpray)
    {
        WaterfallSpray->DestroyComponent();
        WaterfallSpray = nullptr;
    }
    UStaticMesh* SprayMesh = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    if (SprayMesh)
    {
        WaterfallSpray = NewObject<UInstancedStaticMeshComponent>(this);
        if (WaterfallSpray)
        {
            WaterfallSpray->SetupAttachment(RootComponent);
            WaterfallSpray->SetStaticMesh(SprayMesh);
            WaterfallSpray->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            WaterfallSpray->SetCullDistances(9000, 26000);
            WaterfallSpray->SetMobility(EComponentMobility::Static);
            WaterfallSpray->RegisterComponent();
            UMaterialInstanceDynamic* SprayMaterial = UMaterialInstanceDynamic::Create(FoamBase, this);
            if (SprayMaterial)
            {
                SprayMaterial->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.78f, 0.91f, 0.94f, 1.0f));
                SprayMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.28f);
                SprayMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.0f);
                WaterfallSpray->SetMaterial(0, SprayMaterial);
            }

            constexpr int32 DropletsPerPlume = 24;
            for (int32 PlumeIndex = 0; PlumeIndex < FoamCount; ++PlumeIndex)
            {
                const float T = 0.19f + float(PlumeIndex) * 0.285f;
                const FVector Center = SampleRoadCenter(T);
                const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.002f));
                const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.002f));
                const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
                const FVector PlumeCenter = Center + Side * (1450.0f + float(PlumeIndex) * 95.0f);
                for (int32 Droplet = 0; Droplet < DropletsPerPlume; ++Droplet)
                {
                    const float Phase = float(Droplet) * 2.39996323f + float(PlumeIndex) * 1.13f;
                    const float HeightAlpha = FMath::Frac(float(Droplet) * 0.414214f + 0.17f);
                    const float Height = 28.0f + 118.0f * HeightAlpha;
                    const float PlumeSpread = FMath::Lerp(0.62f, 1.0f, HeightAlpha);
                    const float Radius = (95.0f + 185.0f * FMath::Frac(float(Droplet) * 0.618034f)) * PlumeSpread;
                    const float WindDrift = HeightAlpha * (38.0f + 14.0f * float(PlumeIndex));
                    const FVector Position = PlumeCenter + FVector(
                        FMath::Cos(Phase) * Radius + WindDrift,
                        FMath::Sin(Phase) * Radius * 0.72f,
                        Height);
                    const float Size = (0.035f + 0.045f * FMath::Frac(float(Droplet) * 0.754877f))
                                     * FMath::Lerp(1.0f, 0.72f, HeightAlpha);
                    const FTransform DropletTransform(FRotator::ZeroRotator, Position,
                        FVector(Size, Size, Size * (1.15f + 0.35f * FMath::Frac(float(Droplet) * 0.31f))));
                    WaterfallSpray->AddInstanceWorldSpace(DropletTransform);
                }
            }
        }
    }

}

void AMacroDriftWorldBuilder::BuildRoadBridge()
{
    if (BridgeDeck) BridgeDeck->DestroyComponent();
    BridgeDeck = NewObject<UProceduralMeshComponent>(this);
    if (!BridgeDeck) return;
    BridgeDeck->SetupAttachment(RootComponent);
    BridgeDeck->SetMobility(EComponentMobility::Static);
    BridgeDeck->RegisterComponent();

    constexpr int32 Samples = 72;
    constexpr float StartT = 0.405f;
    constexpr float EndT = 0.595f;
    constexpr float SpanRise = 235.0f;
    const float DeckWidth = RoadWidth + 180.0f;
    TArray<FVector> Vertices;
    TArray<int32> Triangles;
    TArray<FVector2D> UVs;
    TArray<FVector> Normals;
    TArray<FProcMeshTangent> Tangents;
    TArray<FLinearColor> Colours;
    Vertices.Reserve(Samples * 2);
    UVs.Reserve(Samples * 2);
    Colours.Reserve(Samples * 2);

    for (int32 Sample = 0; Sample < Samples; ++Sample)
    {
        const float Alpha = float(Sample) / float(Samples - 1);
        const float T = FMath::Lerp(StartT, EndT, Alpha);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
        const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
        for (int32 Edge = 0; Edge < 2; ++Edge)
        {
            const float Sign = Edge == 0 ? -1.0f : 1.0f;
            const FVector Point = Center + Side * (DeckWidth * 0.5f * Sign);
            Vertices.Add(FVector(Point.X, Point.Y, SampleTerrainHeight(Point.X, Point.Y) + 34.0f + Arch));
            UVs.Add(FVector2D(float(Edge), Alpha * 18.0f));
            Colours.Add(FLinearColor(0.27f, 0.29f, 0.30f, 1.0f));
        }
    }
    for (int32 Sample = 0; Sample < Samples - 1; ++Sample)
    {
        const int32 A = Sample * 2;
        Triangles.Add(A); Triangles.Add(A + 2); Triangles.Add(A + 1);
        Triangles.Add(A + 2); Triangles.Add(A + 3); Triangles.Add(A + 1);
    }
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(Vertices, Triangles, UVs, Normals, Tangents);
    BridgeDeck->CreateMeshSection_LinearColor(0, Vertices, Triangles, Normals, UVs, Colours, Tangents, true);
    UMaterialInterface* Concrete = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_Concrete.M_Concrete"));
    if (!Concrete) Concrete = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Concrete) Concrete = UMaterial::GetDefaultMaterial(MD_Surface);
    BridgeDeck->SetMaterial(0, Concrete);
    BridgeDeck->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);


    for (UProceduralMeshComponent* Existing : BridgeExpansionJoints)
    {
        if (Existing) Existing->DestroyComponent();
    }
    BridgeExpansionJoints.Reset();
    UMaterialInterface* JointBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_BridgeSteel.M_BridgeSteel"));
    if (!JointBase) JointBase = UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* JointMaterial = UMaterialInstanceDynamic::Create(JointBase, this);
    if (JointMaterial)
    {
        JointMaterial->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.035f, 0.042f, 0.05f, 1.0f));
        JointMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.48f);
        JointMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.72f);
    }

    constexpr int32 JointCount = 8;
    for (int32 JointIndex = 0; JointIndex < JointCount; ++JointIndex)
    {
        const float Alpha = float(JointIndex + 1) / float(JointCount + 1);
        const float T = FMath::Lerp(StartT, EndT, Alpha);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
        TArray<FVector> JointVertices;
        TArray<int32> JointTriangles;
        TArray<FVector2D> JointUVs;
        TArray<FVector> JointNormals;
        TArray<FProcMeshTangent> JointTangents;
        TArray<FLinearColor> JointColours;
        const FVector EdgeA = Center - Forward * 7.0f - Side * (DeckWidth * 0.5f);
        const FVector EdgeB = Center - Forward * 7.0f + Side * (DeckWidth * 0.5f);
        const FVector EdgeC = Center + Forward * 7.0f - Side * (DeckWidth * 0.5f);
        const FVector EdgeD = Center + Forward * 7.0f + Side * (DeckWidth * 0.5f);
        const FVector Points[4] = { EdgeA, EdgeB, EdgeC, EdgeD };
        for (const FVector& Point : Points)
        {
            JointVertices.Add(FVector(Point.X, Point.Y, SampleTerrainHeight(Point.X, Point.Y) + 39.0f + Arch));
            JointUVs.Add(FVector2D(Point.X * 0.002f, Point.Y * 0.002f));
            JointColours.Add(FLinearColor(0.035f, 0.042f, 0.05f, 1.0f));
        }
        JointTriangles.Add(0); JointTriangles.Add(2); JointTriangles.Add(1);
        JointTriangles.Add(1); JointTriangles.Add(2); JointTriangles.Add(3);
        JointTriangles.Add(1); JointTriangles.Add(2); JointTriangles.Add(0);
        JointTriangles.Add(3); JointTriangles.Add(2); JointTriangles.Add(1);
        UProceduralMeshComponent* Joint = NewObject<UProceduralMeshComponent>(this);
        if (!Joint) continue;
        Joint->SetupAttachment(RootComponent);
        Joint->SetMobility(EComponentMobility::Static);
        Joint->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(JointVertices, JointTriangles, JointUVs, JointNormals, JointTangents);
        Joint->CreateMeshSection_LinearColor(0, JointVertices, JointTriangles, JointNormals, JointUVs, JointColours, JointTangents, false);
        if (JointMaterial) Joint->SetMaterial(0, JointMaterial);
        BridgeExpansionJoints.Add(Joint);
    }

    for (UProceduralMeshComponent* Existing : BridgeRailings)
    {
        if (Existing) Existing->DestroyComponent();
    }
    BridgeRailings.Reset();
    UMaterialInterface* SteelBase = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/MacroDrift/Materials/M_BridgeSteel.M_BridgeSteel"));
    if (!SteelBase) SteelBase = Concrete;
    UMaterialInstanceDynamic* RailMaterial = UMaterialInstanceDynamic::Create(SteelBase, this);
    if (RailMaterial)
    {
        RailMaterial->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.075f, 0.09f, 0.105f));
        RailMaterial->SetVectorParameterValue(TEXT("BaseColor"), FLinearColor(0.075f, 0.09f, 0.105f));
        RailMaterial->SetScalarParameterValue(TEXT("Roughness"), 0.32f);
        RailMaterial->SetScalarParameterValue(TEXT("Metallic"), 0.62f);
    }
    for (int32 RailSide = 0; RailSide < 2; ++RailSide)
    {
        TArray<FVector> RailVertices;
        TArray<int32> RailTriangles;
        TArray<FVector2D> RailUVs;
        TArray<FVector> RailNormals;
        TArray<FProcMeshTangent> RailTangents;
        TArray<FLinearColor> RailColours;
        RailVertices.Reserve(Samples * 4);
        RailUVs.Reserve(Samples * 4);
        RailColours.Reserve(Samples * 4);
        const float SideSign = RailSide == 0 ? -1.0f : 1.0f;
        for (int32 Sample = 0; Sample < Samples; ++Sample)
        {
            const float Alpha = float(Sample) / float(Samples - 1);
            const float T = FMath::Lerp(StartT, EndT, Alpha);
            const FVector Center = SampleRoadCenter(T);
            const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
            const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
            const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
            const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
            const FVector RailCenter = Center + Side * (DeckWidth * 0.5f - 12.0f) * SideSign
                                     + FVector::UpVector * (Arch + 125.0f);
            const FVector Across = Side * 18.0f;
            const FVector Up = FVector::UpVector * 72.0f;
            const FVector Corners[4] = { RailCenter - Across - Up, RailCenter + Across - Up,
                                         RailCenter + Across + Up, RailCenter - Across + Up };
            for (int32 Corner = 0; Corner < 4; ++Corner)
            {
                RailVertices.Add(Corners[Corner]);
                RailUVs.Add(FVector2D(float(Corner) / 4.0f, Alpha * 18.0f));
                RailColours.Add(FLinearColor(0.075f, 0.09f, 0.105f, 1.0f));
            }
        }
        for (int32 Sample = 0; Sample < Samples - 1; ++Sample)
        {
            for (int32 Face = 0; Face < 4; ++Face)
            {
                const int32 A = Sample * 4 + Face;
                const int32 B = Sample * 4 + ((Face + 1) % 4);
                const int32 C = (Sample + 1) * 4 + Face;
                const int32 D = (Sample + 1) * 4 + ((Face + 1) % 4);
                RailTriangles.Add(A); RailTriangles.Add(C); RailTriangles.Add(B);
                RailTriangles.Add(B); RailTriangles.Add(C); RailTriangles.Add(D);
            }
        }
        UProceduralMeshComponent* Rail = NewObject<UProceduralMeshComponent>(this);
        if (!Rail) continue;
        Rail->SetupAttachment(RootComponent);
        Rail->SetMobility(EComponentMobility::Static);
        Rail->RegisterComponent();
        UKismetProceduralMeshLibrary::CalculateTangentsForMesh(RailVertices, RailTriangles, RailUVs, RailNormals, RailTangents);
        Rail->CreateMeshSection_LinearColor(0, RailVertices, RailTriangles, RailNormals, RailUVs, RailColours, RailTangents, true);
        if (RailMaterial) Rail->SetMaterial(0, RailMaterial);
        Rail->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
        BridgeRailings.Add(Rail);
    }

    for (UStaticMeshComponent* Existing : BridgePiers)
    {
        if (Existing) Existing->DestroyComponent();
    }
    BridgePiers.Reset();
    UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
    if (!Cube) return;

    if (BridgeRailingPosts)
    {
        BridgeRailingPosts->DestroyComponent();
        BridgeRailingPosts = nullptr;
    }
    BridgeRailingPosts = NewObject<UInstancedStaticMeshComponent>(this);
    if (BridgeRailingPosts)
    {
        BridgeRailingPosts->SetupAttachment(RootComponent);
        BridgeRailingPosts->SetStaticMesh(Cube);
        BridgeRailingPosts->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
        BridgeRailingPosts->SetMobility(EComponentMobility::Static);
        if (JointMaterial) BridgeRailingPosts->SetMaterial(0, JointMaterial);
        BridgeRailingPosts->RegisterComponent();

        constexpr int32 RailingPostCount = 37;
        for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
        {
            const float SideSign = SideIndex == 0 ? -1.0f : 1.0f;
            for (int32 PostIndex = 0; PostIndex < RailingPostCount; ++PostIndex)
            {
                const float Alpha = float(PostIndex) / float(RailingPostCount - 1);
                const float T = FMath::Lerp(StartT, EndT, Alpha);
                const FVector Center = SampleRoadCenter(T);
                const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
                const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
                const FVector Side = (After - Before).GetSafeNormal2D().RotateAngleAxis(90.0f, FVector::UpVector);
                const FVector Point = Center + Side * (DeckWidth * 0.5f - 12.0f) * SideSign;
                const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
                const float DeckZ = SampleTerrainHeight(Point.X, Point.Y) + 34.0f + Arch;
                const FTransform PostTransform(FRotator::ZeroRotator,
                    FVector(Point.X, Point.Y, DeckZ + 80.0f), FVector(0.11f, 0.11f, 0.82f));
                BridgeRailingPosts->AddInstanceWorldSpace(PostTransform);
            }
        }
    }


    if (BridgeScupperGrates)
    {
        BridgeScupperGrates->DestroyComponent();
        BridgeScupperGrates = nullptr;
    }
    BridgeScupperGrates = NewObject<UInstancedStaticMeshComponent>(this);
    if (BridgeScupperGrates)
    {
        BridgeScupperGrates->SetupAttachment(RootComponent);
        BridgeScupperGrates->SetStaticMesh(Cube);
        BridgeScupperGrates->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
        BridgeScupperGrates->SetMobility(EComponentMobility::Static);
        if (JointMaterial) BridgeScupperGrates->SetMaterial(0, JointMaterial);
        BridgeScupperGrates->RegisterComponent();

        constexpr int32 ScupperStations = 18;
        for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
        {
            const float SideSign = SideIndex == 0 ? -1.0f : 1.0f;
            for (int32 Station = 1; Station <= ScupperStations; ++Station)
            {
                const float Alpha = float(Station) / float(ScupperStations + 1);
                const float T = FMath::Lerp(StartT, EndT, Alpha);
                const FVector Center = SampleRoadCenter(T);
                const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
                const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
                const FVector Forward = (After - Before).GetSafeNormal2D();
                const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
                const FVector Point = Center + Side * (DeckWidth * 0.46f) * SideSign;
                const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
                const float DeckZ = SampleTerrainHeight(Point.X, Point.Y) + 34.0f + Arch + 2.0f;
                const FTransform GrateTransform(Forward.Rotation(),
                    FVector(Point.X, Point.Y, DeckZ), FVector(0.18f, 0.42f, 0.035f));
                BridgeScupperGrates->AddInstanceWorldSpace(GrateTransform);
            }
        }
    }

    constexpr int32 PierCount = 5;
    for (int32 PierIndex = 0; PierIndex < PierCount; ++PierIndex)
    {
        const float Alpha = float(PierIndex + 1) / float(PierCount + 1);
        const float T = FMath::Lerp(StartT, EndT, Alpha);
        const FVector Center = SampleRoadCenter(T);
        const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
        const float DeckZ = Center.Z + 34.0f + Arch;
        const float GroundZ = SampleTerrainHeight(Center.X, Center.Y);
        const float Height = FMath::Max(180.0f, DeckZ - GroundZ);
        UStaticMeshComponent* Pier = NewObject<UStaticMeshComponent>(this);
        if (!Pier) continue;
        Pier->SetupAttachment(RootComponent);
        Pier->SetStaticMesh(Cube);
        Pier->SetRelativeLocation(FVector(Center.X, Center.Y, GroundZ + Height * 0.5f));
        Pier->SetRelativeScale3D(FVector(2.2f, 2.2f, Height / 100.0f));
        Pier->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
        Pier->SetMobility(EComponentMobility::Static);
        Pier->RegisterComponent();
        BridgePiers.Add(Pier);
    }

    if (BridgeCrossBraces)
    {
        BridgeCrossBraces->DestroyComponent();
        BridgeCrossBraces = nullptr;
    }
    if (!Cube) return;
    BridgeCrossBraces = NewObject<UInstancedStaticMeshComponent>(this);
    if (!BridgeCrossBraces) return;
    BridgeCrossBraces->SetupAttachment(RootComponent);
    BridgeCrossBraces->SetStaticMesh(Cube);
    BridgeCrossBraces->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    BridgeCrossBraces->SetMobility(EComponentMobility::Static);
    if (JointMaterial) BridgeCrossBraces->SetMaterial(0, JointMaterial);
    BridgeCrossBraces->RegisterComponent();

    constexpr int32 BraceBays = 10;
    for (int32 Bay = 0; Bay < BraceBays; ++Bay)
    {
        const float AlphaA = float(Bay) / float(BraceBays);
        const float AlphaB = float(Bay + 1) / float(BraceBays);
        const float TA = FMath::Lerp(StartT, EndT, AlphaA);
        const float TB = FMath::Lerp(StartT, EndT, AlphaB);
        const FVector CA = SampleRoadCenter(TA);
        const FVector CB = SampleRoadCenter(TB);
        const FVector Forward = (CB - CA).GetSafeNormal2D();
        const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
        const float ArchA = FMath::Sin(AlphaA * PI) * SpanRise;
        const float ArchB = FMath::Sin(AlphaB * PI) * SpanRise;
        const float ZA = CA.Z + 34.0f + ArchA - 105.0f;
        const float ZB = CB.Z + 34.0f + ArchB - 105.0f;

        for (int32 SideIndex = 0; SideIndex < 2; ++SideIndex)
        {
            const float SideSign = SideIndex == 0 ? -1.0f : 1.0f;
            const FVector A(CA.X + Side.X * DeckWidth * 0.43f * SideSign,
                            CA.Y + Side.Y * DeckWidth * 0.43f * SideSign, ZA);
            const FVector B(CB.X + Side.X * DeckWidth * 0.43f * SideSign,
                            CB.Y + Side.Y * DeckWidth * 0.43f * SideSign, ZB);
            const FVector DiagonalA(A.X, A.Y, A.Z - 165.0f);
            const FVector DiagonalB(B.X, B.Y, B.Z - 165.0f);
            const FVector Endpoints[2][2] = { { A, DiagonalB }, { DiagonalA, B } };

            for (int32 Diagonal = 0; Diagonal < 2; ++Diagonal)
            {
                const FVector Start = Endpoints[Diagonal][0];
                const FVector Finish = Endpoints[Diagonal][1];
                const FVector Delta = Finish - Start;
                const float Length = Delta.Size();
                if (Length < KINDA_SMALL_NUMBER) continue;
                const FTransform BraceTransform(Delta.Rotation(), (Start + Finish) * 0.5f,
                    FVector(Length / 100.0f, 0.12f, 0.12f));
                BridgeCrossBraces->AddInstanceWorldSpace(BraceTransform);
            }
        }
    }


    // Four longitudinal steel girders tie the arched deck into the pier line.
    if (BridgeGirders)
    {
        BridgeGirders->DestroyComponent();
        BridgeGirders = nullptr;
    }
    BridgeGirders = NewObject<UInstancedStaticMeshComponent>(this);
    if (!BridgeGirders) return;
    BridgeGirders->SetupAttachment(RootComponent);
    BridgeGirders->SetStaticMesh(Cube);
    BridgeGirders->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    BridgeGirders->SetMobility(EComponentMobility::Static);
    if (JointMaterial) BridgeGirders->SetMaterial(0, JointMaterial);
    BridgeGirders->RegisterComponent();
    constexpr int32 GirderBays = 18;
    constexpr int32 GirderCount = 4;
    for (int32 GirderIndex = 0; GirderIndex < GirderCount; ++GirderIndex)
    {
        const float Across = FMath::Lerp(-0.34f, 0.34f, float(GirderIndex) / float(GirderCount - 1));
        for (int32 Bay = 0; Bay < GirderBays; ++Bay)
        {
            const float AlphaA = float(Bay) / float(GirderBays);
            const float AlphaB = float(Bay + 1) / float(GirderBays);
            const float TA = FMath::Lerp(StartT, EndT, AlphaA);
            const float TB = FMath::Lerp(StartT, EndT, AlphaB);
            const FVector CA = SampleRoadCenter(TA);
            const FVector CB = SampleRoadCenter(TB);
            const FVector Forward = (CB - CA).GetSafeNormal2D();
            const FVector Side = Forward.RotateAngleAxis(90.0f, FVector::UpVector);
            const float ArchA = FMath::Sin(AlphaA * PI) * SpanRise;
            const float ArchB = FMath::Sin(AlphaB * PI) * SpanRise;
            const FVector PA = CA + Side * (DeckWidth * Across);
            const FVector PB = CB + Side * (DeckWidth * Across);
            const FVector A(PA.X, PA.Y, SampleTerrainHeight(PA.X, PA.Y) + 34.0f + ArchA - 78.0f);
            const FVector B(PB.X, PB.Y, SampleTerrainHeight(PB.X, PB.Y) + 34.0f + ArchB - 78.0f);
            const FVector Delta = B - A;
            const float Length = Delta.Size();
            if (Length < KINDA_SMALL_NUMBER) continue;
            const FTransform GirderTransform(Delta.Rotation(), (A + B) * 0.5f,
                FVector(Length / 100.0f, 0.18f, 0.18f));
            BridgeGirders->AddInstanceWorldSpace(GirderTransform);
        }
    }


    if (BridgeCrossBeams)
    {
        BridgeCrossBeams->DestroyComponent();
        BridgeCrossBeams = nullptr;
    }
    BridgeCrossBeams = NewObject<UInstancedStaticMeshComponent>(this);
    if (!BridgeCrossBeams) return;
    BridgeCrossBeams->SetupAttachment(RootComponent);
    BridgeCrossBeams->SetStaticMesh(Cube);
    BridgeCrossBeams->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
    BridgeCrossBeams->SetMobility(EComponentMobility::Static);
    if (JointMaterial) BridgeCrossBeams->SetMaterial(0, JointMaterial);
    BridgeCrossBeams->RegisterComponent();

    constexpr int32 CrossBeamCount = 17;
    for (int32 BeamIndex = 1; BeamIndex <= CrossBeamCount; ++BeamIndex)
    {
        const float Alpha = float(BeamIndex) / float(CrossBeamCount + 1);
        const float T = FMath::Lerp(StartT, EndT, Alpha);
        const FVector Center = SampleRoadCenter(T);
        const FVector Before = SampleRoadCenter(FMath::Max(0.0f, T - 0.001f));
        const FVector After = SampleRoadCenter(FMath::Min(1.0f, T + 0.001f));
        const FVector Forward = (After - Before).GetSafeNormal2D();
        const float Arch = FMath::Sin(Alpha * PI) * SpanRise;
        const FVector BeamCenter(Center.X, Center.Y, Center.Z + 34.0f + Arch - 72.0f);
        const FTransform BeamTransform(Forward.Rotation(), BeamCenter,
            FVector(DeckWidth * 0.42f / 100.0f, 0.14f, 0.14f));
        BridgeCrossBeams->AddInstanceWorldSpace(BeamTransform);
    }

}


void AMacroDriftWorldBuilder::SetAlpineWeatherIntensity(float Intensity)
{
    TargetWeatherIntensity = FMath::Clamp(Intensity, 0.0f, 1.0f);
}

void AMacroDriftWorldBuilder::UpdateAlpineWeather(float DeltaSeconds)
{
    // Weather affects several expensive scene components and material instances.
    // Accumulate frame time and evaluate the visual response at a bounded cadence;
    // low frame rates retain elapsed time instead of silently slowing weather.
    const float UpdateRate = FMath::Clamp(AlpineWeatherUpdateRate, 10.0f, 60.0f);
    const float UpdateInterval = 1.0f / UpdateRate;
    AlpineWeatherUpdateAccumulator += FMath::Clamp(DeltaSeconds, 0.0f, 0.25f);
    if (AlpineWeatherUpdateAccumulator < UpdateInterval) return;
    const float WeatherDeltaSeconds = AlpineWeatherUpdateAccumulator;
    // Retain the fractional interval so cadence stays phase-stable at uneven frame rates.
    AlpineWeatherUpdateAccumulator = FMath::Fmod(AlpineWeatherUpdateAccumulator, UpdateInterval);

    CurrentWeatherIntensity = FMath::FInterpTo(
        CurrentWeatherIntensity, TargetWeatherIntensity, WeatherDeltaSeconds, 0.22f);
    const float Weather = CurrentWeatherIntensity;
    // Stream turbidity builds later than road wetness: light rain changes the
    // atmosphere first, while sustained heavy weather gradually clouds the water.
    const float TurbidityStart = FMath::Clamp(AlpineStreamTurbidityStart, 0.0f, 0.95f);
    const float TurbidityEnd = FMath::Clamp(AlpineStreamTurbidityEnd,
        TurbidityStart + 0.02f, 1.0f);
    const float StreamTurbidity = FMath::SmoothStep(TurbidityStart, TurbidityEnd, Weather);
    if (FMath::Abs(CurrentStreamStormResponse - StreamTurbidity) > 0.012f)
    {
        CurrentStreamStormResponse = StreamTurbidity;
        const FLinearColor ClearWater(0.035f, 0.19f, 0.27f, 1.0f);
        const FLinearColor StormWater(0.105f, 0.22f, 0.27f, 1.0f);
        const FLinearColor WaterTint = FMath::Lerp(ClearWater, StormWater, StreamTurbidity);
        const float StormRoughness = FMath::Clamp(AlpineStreamStormRoughness, 0.18f, 0.65f);
        for (UMaterialInstanceDynamic* StreamMaterial : AlpineStreamMaterials)
        {
            if (!StreamMaterial) continue;
            StreamMaterial->SetVectorParameterValue(TEXT("Color"), WaterTint);
            StreamMaterial->SetVectorParameterValue(TEXT("BaseColor"), WaterTint);
            StreamMaterial->SetScalarParameterValue(TEXT("Roughness"),
                FMath::Lerp(0.18f, StormRoughness, StreamTurbidity));
            StreamMaterial->SetScalarParameterValue(TEXT("Metallic"),
                FMath::Lerp(0.16f, 0.04f, StreamTurbidity));
        }
    }
    const float RiffleStormResponse = FMath::SmoothStep(0.24f, 0.86f, Weather);
    if (AlpineStreamRiffleMaterial
        && FMath::Abs(CurrentRiffleStormResponse - RiffleStormResponse) > 0.012f)
    {
        CurrentRiffleStormResponse = RiffleStormResponse;
        // Whitewater becomes more prominent in sustained storms, without
        // making the clear-weather stream foam permanently chalk-white.
        const FLinearColor ClearFoam(0.56f, 0.78f, 0.79f, 1.0f);
        const FLinearColor StormFoam(0.78f, 0.88f, 0.89f, 1.0f);
        const FLinearColor FoamTint = FMath::Lerp(ClearFoam, StormFoam, RiffleStormResponse);
        AlpineStreamRiffleMaterial->SetVectorParameterValue(TEXT("Color"), FoamTint);
        AlpineStreamRiffleMaterial->SetVectorParameterValue(TEXT("BaseColor"), FoamTint);
        AlpineStreamRiffleMaterial->SetScalarParameterValue(TEXT("Roughness"),
            FMath::Lerp(0.34f, 0.52f, RiffleStormResponse));
    }
    // Storms lift more spray from waterfall impacts and cool airborne droplets
    // against the overcast environment. Throttle MID writes with a response threshold.
    const float WaterfallSprayResponse = FMath::SmoothStep(0.18f, 0.82f, Weather);
    if (FMath::Abs(CurrentWaterfallSprayResponse - WaterfallSprayResponse) > 0.012f)
    {
        CurrentWaterfallSprayResponse = WaterfallSprayResponse;
        if (WaterfallMistDynamicMaterial)
        {
            const FLinearColor MistTint = FMath::Lerp(
                FLinearColor(0.48f, 0.68f, 0.72f, 1.0f),
                FLinearColor(0.62f, 0.73f, 0.79f, 1.0f), WaterfallSprayResponse);
            WaterfallMistDynamicMaterial->SetVectorParameterValue(TEXT("Color"), MistTint);
            WaterfallMistDynamicMaterial->SetVectorParameterValue(TEXT("BaseColor"), MistTint);
            WaterfallMistDynamicMaterial->SetScalarParameterValue(TEXT("Roughness"),
                FMath::Lerp(0.92f, 0.84f, WaterfallSprayResponse));
        }
        if (WaterfallDropletDynamicMaterial)
        {
            const FLinearColor DropletTint = FMath::Lerp(
                FLinearColor(0.62f, 0.83f, 0.88f, 1.0f),
                FLinearColor(0.72f, 0.86f, 0.92f, 1.0f), WaterfallSprayResponse);
            WaterfallDropletDynamicMaterial->SetVectorParameterValue(TEXT("Color"), DropletTint);
            WaterfallDropletDynamicMaterial->SetVectorParameterValue(TEXT("BaseColor"), DropletTint);
            WaterfallDropletDynamicMaterial->SetScalarParameterValue(TEXT("Roughness"),
                FMath::Lerp(0.18f, 0.26f, WaterfallSprayResponse));
        }
    }
    const float PlungePoolStormResponse = FMath::SmoothStep(0.22f, 0.88f, Weather);
    if (FMath::Abs(CurrentPlungePoolStormResponse - PlungePoolStormResponse) > 0.012f)
    {
        CurrentPlungePoolStormResponse = PlungePoolStormResponse;
        const FLinearColor ClearPoolTint(0.035f, 0.24f, 0.32f, 1.0f);
        const FLinearColor StormPoolTint(0.075f, 0.19f, 0.25f, 1.0f);
        const FLinearColor PoolTint = FMath::Lerp(ClearPoolTint, StormPoolTint, PlungePoolStormResponse);
        const float PoolRoughness = FMath::Lerp(0.16f, 0.31f, PlungePoolStormResponse);
        for (UMaterialInstanceDynamic* PoolMaterial : WaterfallPoolDynamicMaterials)
        {
            if (!PoolMaterial) continue;
            PoolMaterial->SetVectorParameterValue(TEXT("Color"), PoolTint);
            PoolMaterial->SetVectorParameterValue(TEXT("BaseColor"), PoolTint);
            PoolMaterial->SetScalarParameterValue(TEXT("Roughness"), PoolRoughness);
            PoolMaterial->SetScalarParameterValue(TEXT("Metallic"),
                FMath::Lerp(0.10f, 0.035f, PlungePoolStormResponse));
        }
        const FLinearColor ClearFoamTint(0.78f, 0.9f, 0.92f, 1.0f);
        const FLinearColor StormFoamTint(0.88f, 0.94f, 0.96f, 1.0f);
        const FLinearColor FoamTint = FMath::Lerp(ClearFoamTint, StormFoamTint, PlungePoolStormResponse);
        for (UMaterialInstanceDynamic* FoamMaterial : WaterfallFoamDynamicMaterials)
        {
            if (!FoamMaterial) continue;
            FoamMaterial->SetVectorParameterValue(TEXT("Color"), FoamTint);
            FoamMaterial->SetVectorParameterValue(TEXT("BaseColor"), FoamTint);
            FoamMaterial->SetScalarParameterValue(TEXT("Roughness"),
                FMath::Lerp(0.32f, 0.48f, PlungePoolStormResponse));
        }
    }
    const float RainSoak = FMath::SmoothStep(0.12f, 0.82f, Weather);
    // Wet asphalt accumulates moisture faster than it dries after a storm.
    // Use separate artist-tunable rates to avoid an instantaneous wet/dry flip.
    const float WetnessRate = RainSoak > CurrentRoadWetness
        ? FMath::Clamp(RoadWetnessAccumulationRate, 0.05f, 4.0f)
        : FMath::Clamp(RoadWetnessDryingRate, 0.01f, 1.0f);
    const float UpdatedRoadWetness = FMath::FInterpTo(
        CurrentRoadWetness, RainSoak, WeatherDeltaSeconds, WetnessRate);
    if (FMath::Abs(CurrentRoadWetness - UpdatedRoadWetness) > 0.0015f)
    {
        SetRoadWetness(UpdatedRoadWetness);
    }
    if (HeightFog)
    {
        const float BaseFogDensity = FMath::Clamp(AlpineFogDensity, 0.0f, 0.03f);
        const float StormDensity = FMath::Clamp(BaseFogDensity + StormFogDensityBoost, 0.0f, 0.03f);
        HeightFog->SetFogDensity(FMath::Lerp(BaseFogDensity, StormDensity, Weather));
        const float BaseFogStart = FMath::Clamp(AlpineFogStartDistance, 0.0f, 50000.0f);
        const float StormFogStart = BaseFogStart * FMath::Clamp(StormFogStartDistanceScale, 0.05f, 1.0f);
        HeightFog->SetStartDistance(FMath::Lerp(BaseFogStart, StormFogStart, Weather));
        HeightFog->SetVolumetricFogViewDistance(FMath::Clamp(AlpineVolumetricFogViewDistance, 1000.0f, 100000.0f));
        HeightFog->SetVolumetricFogExtinctionScale(FMath::Lerp(0.72f,
            FMath::Clamp(StormFogExtinctionScale, 0.0f, 4.0f), Weather));
        HeightFog->SetVolumetricFogScatteringDistribution(FMath::Lerp(0.42f, 0.68f, Weather));
        HeightFog->SetFogInscatteringColor(FMath::Lerp(
            FLinearColor(0.53f, 0.63f, 0.72f),
            FLinearColor(0.31f, 0.39f, 0.49f), Weather));
        HeightFog->SetVolumetricFogAlbedo(FMath::Lerp(
            FLinearColor(0.72f, 0.79f, 0.85f, 1.0f),
            FLinearColor(0.44f, 0.53f, 0.62f, 1.0f), Weather).ToFColor(true));
    }
    if (Sun)
    {
        Sun->SetIntensity(FMath::Lerp(100000.0f, 42000.0f, Weather));
        Sun->SetLightColor(FMath::Lerp(
            FLinearColor(1.0f, 0.91f, 0.79f),
            FLinearColor(0.67f, 0.75f, 0.86f), Weather));
        Sun->SetVolumetricScatteringIntensity(FMath::Lerp(1.05f, 0.62f, Weather));
        // Broaden the directional source in storms for softer, overcast-style shadows.
        Sun->SetSourceAngle(FMath::Lerp(0.72f,
            FMath::Clamp(StormSunSourceAngleDegrees, 0.5f, 5.0f), Weather));
    }
    if (SkyLight)
    {
        SkyLight->SetIntensity(FMath::Lerp(1.15f, 0.72f, Weather));
        SkyLight->SetLightColor(FMath::Lerp(
            FLinearColor(0.72f, 0.82f, 1.0f),
            FLinearColor(0.54f, 0.64f, 0.78f), Weather));
    }
    if (PostProcess)
    {
        PostProcess->Settings.ColorSaturation = FMath::Lerp(
            FVector4(1.04f, 1.02f, 0.98f, 1.0f),
            FVector4(0.84f, 0.89f, 0.96f, 1.0f), Weather);
        PostProcess->Settings.ColorContrast = FMath::Lerp(
            FVector4(1.06f, 1.06f, 1.08f, 1.0f),
            FVector4(1.12f, 1.12f, 1.16f, 1.0f), Weather);

        // Preserve highlight detail and deepen the storm grade without crushing
        // the road or darkening the vehicle silhouette excessively.
        PostProcess->Settings.bOverride_AutoExposureBias = true;
        PostProcess->Settings.AutoExposureBias = FMath::Lerp(
            0.0f, FMath::Clamp(StormExposureBias, -2.0f, 1.0f), Weather);
        PostProcess->Settings.bOverride_BloomIntensity = true;
        PostProcess->Settings.BloomIntensity = FMath::Clamp(CinematicBloomIntensity, 0.0f, 2.0f)
            * FMath::Lerp(1.0f, FMath::Clamp(StormBloomScale, 0.0f, 2.0f), Weather);
        PostProcess->Settings.bOverride_VignetteIntensity = true;
        PostProcess->Settings.VignetteIntensity = FMath::Clamp(Weather
            * FMath::Clamp(StormVignetteBoost, 0.0f, 1.0f), 0.0f, 1.0f);
    }
}

void AMacroDriftWorldBuilder::ConfigureLighting()
{
    // A warm directional key and a cool skylight establish readable alpine depth.
    if (Sun)
    {
        Sun->SetWorldRotation(FRotator(-32.0f, -38.0f, 0.0f));
        Sun->SetIntensity(100000.0f);
        Sun->SetLightColor(FLinearColor(1.0f, 0.91f, 0.79f));
        Sun->SetCastShadows(true);
        Sun->SetVolumetricScatteringIntensity(1.05f);
        Sun->SetSourceAngle(0.72f);
        Sun->SetAtmosphereSunLight(true);
    }
    if (SkyLight)
    {
        SkyLight->SetIntensity(1.15f);
        SkyLight->SetLightColor(FLinearColor(0.72f, 0.82f, 1.0f));
        SkyLight->SetLowerHemisphereColor(FLinearColor(0.075f, 0.09f, 0.105f));
        SkyLight->SetIndirectLightingIntensity(1.1f);
        SkyLight->bRealTimeCapture = true;
    }
    if (HeightFog)
    {
        HeightFog->SetFogDensity(FMath::Clamp(AlpineFogDensity, 0.0f, 0.03f));
        HeightFog->SetFogHeightFalloff(0.18f);
        HeightFog->SetFogInscatteringColor(FLinearColor(0.53f, 0.63f, 0.72f));
        HeightFog->SetStartDistance(FMath::Clamp(AlpineFogStartDistance, 0.0f, 50000.0f));
        HeightFog->SetVolumetricFog(true);
        HeightFog->SetVolumetricFogViewDistance(FMath::Clamp(AlpineVolumetricFogViewDistance, 1000.0f, 100000.0f));
        HeightFog->SetVolumetricFogExtinctionScale(0.72f);
        HeightFog->SetVolumetricFogScatteringDistribution(0.42f);
        HeightFog->SetVolumetricFogAlbedo(FColor(184, 202, 218, 255));
        HeightFog->SetVolumetricFogEmissive(FLinearColor(0.006f, 0.009f, 0.014f, 1.0f));
    }
    if (PostProcess)
    {
        PostProcess->Priority = 10.0f;
        PostProcess->Settings.bOverride_AutoExposureMethod = true;
        PostProcess->Settings.AutoExposureMethod = EAutoExposureMethod::AEM_Histogram;
        PostProcess->Settings.bOverride_AutoExposureBias = true;
        PostProcess->Settings.AutoExposureBias = 0.0f;
        PostProcess->Settings.bOverride_BloomIntensity = true;
        PostProcess->Settings.BloomIntensity = FMath::Clamp(CinematicBloomIntensity, 0.0f, 2.0f);
        PostProcess->Settings.bOverride_ColorSaturation = true;
        PostProcess->Settings.ColorSaturation = FVector4(1.04f, 1.02f, 0.98f, 1.0f);
        PostProcess->Settings.bOverride_ColorContrast = true;
        PostProcess->Settings.ColorContrast = FVector4(1.06f, 1.06f, 1.08f, 1.0f);
        PostProcess->Settings.bOverride_ColorGamma = true;
        PostProcess->Settings.ColorGamma = FVector4(1.0f, 1.0f, 1.02f, 1.0f);
        PostProcess->Settings.bOverride_WhiteTemp = true;
        PostProcess->Settings.WhiteTemp = 5900.0f;
        PostProcess->Settings.bOverride_VignetteIntensity = true;
        PostProcess->Settings.VignetteIntensity = 0.18f;
        PostProcess->Settings.bOverride_SceneFringeIntensity = true;
        PostProcess->Settings.SceneFringeIntensity = 0.0f;
    }
}
