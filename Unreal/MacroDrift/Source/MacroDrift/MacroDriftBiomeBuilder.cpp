#include "MacroDriftBiomeBuilder.h"
#include "ProceduralMeshComponent.h"
#include "KismetProceduralMeshLibrary.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"

namespace
{
    void AddTriangle(TArray<int32>& Indices, int32 A, int32 B, int32 C)
    {
        Indices.Add(A); Indices.Add(B); Indices.Add(C);
    }

    void AddRingCone(TArray<FVector>& V, TArray<int32>& I, const FVector& Origin,
                     float Radius, float Height, int32 Sides, int32 Seed, float Phase)
    {
        const int32 Base = V.Num();
        V.Add(Origin + FVector(0, 0, 0));
        for (int32 N = 0; N < Sides; ++N)
        {
            const float A = Phase + 2.0f * PI * float(N) / float(Sides);
            const float Jitter = 0.91f + 0.09f * FMath::PerlinNoise1D(float(Seed * 17 + N) * 0.31f);
            V.Add(Origin + FVector(FMath::Cos(A) * Radius * Jitter,
                                   FMath::Sin(A) * Radius * Jitter, Height * 0.12f));
        }
        const int32 Tip = V.Num();
        V.Add(Origin + FVector(0, 0, Height));
        for (int32 N = 0; N < Sides; ++N)
        {
            const int32 A = Base + 1 + N;
            const int32 B = Base + 1 + ((N + 1) % Sides);
            AddTriangle(I, Base, B, A);
            AddTriangle(I, A, B, Tip);
        }
    }
}

AMacroDriftBiomeBuilder::AMacroDriftBiomeBuilder()
{
    PrimaryActorTick.bCanEverTick = false;
    Conifers = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("AlpineConifers"));
    SetRootComponent(Conifers);
    BroadleafTrees = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("BroadleafCanopies"));
    BroadleafTrees->SetupAttachment(RootComponent);
    Rocks = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("NaturalRockOutcrops"));
    Rocks->SetupAttachment(RootComponent);
}

void AMacroDriftBiomeBuilder::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    BuildBiome();
}

float AMacroDriftBiomeBuilder::TerrainHeight(float X, float Y) const
{
    const float Broad = FMath::Sin(X * 0.00031f) * 235.0f + FMath::Cos(Y * 0.00027f) * 185.0f;
    const float Ridge = FMath::Sin((X + Y * 0.42f) * 0.00082f) * 92.0f;
    const float Detail = FMath::Sin(X * 0.0021f + FMath::Cos(Y * 0.0014f)) * 24.0f
                       + FMath::Cos(Y * 0.0018f - X * 0.0007f) * 18.0f;
    const float Valley = FMath::Abs(Y - FMath::Sin(X * 0.00042f) * 1150.0f);
    return Broad + Ridge + Detail + FMath::Clamp((Valley - 2100.0f) / 5200.0f, 0.0f, 1.0f) * 1450.0f;
}

FVector AMacroDriftBiomeBuilder::RoadCenter(float T) const
{
    const float X = FMath::Lerp(-WorldExtent * 0.43f, WorldExtent * 0.43f, T);
    const float Y = FMath::Sin(T * 2.0f * PI * 1.28f) * 1080.0f + FMath::Sin(T * 2.0f * PI * 2.7f) * 310.0f;
    return FVector(X, Y, TerrainHeight(X, Y));
}

void AMacroDriftBiomeBuilder::AddConifer(TArray<FVector>& V, TArray<int32>& I, const FVector& P, float Scale, float Yaw, const FLinearColor& Shade) const
{
    const FQuat Rot(FVector::UpVector, FMath::DegreesToRadians(Yaw));
    const int32 Sides = 9;
    const FVector TrunkBase = P;
    const FVector TrunkTop = P + FVector(0, 0, Scale * 0.62f);
    const int32 B = V.Num();
    V.Add(TrunkBase); V.Add(TrunkTop);
    for (int32 N = 0; N < Sides; ++N)
    {
        const float A = 2.0f * PI * float(N) / float(Sides);
        V.Add(P + Rot.RotateVector(FVector(FMath::Cos(A) * Scale * 0.075f, FMath::Sin(A) * Scale * 0.075f, Scale * 0.28f)));
    }
    for (int32 N = 0; N < Sides; ++N) AddTriangle(I, B, B + 2 + N, B + 2 + ((N + 1) % Sides));

    AddRingCone(V, I, P + FVector(0,0,Scale*0.25f), Scale*0.42f, Scale*0.62f, Sides, B+3, Yaw);
    AddRingCone(V, I, P + FVector(0,0,Scale*0.48f), Scale*0.32f, Scale*0.58f, Sides, B+7, Yaw+11.0f);
    AddRingCone(V, I, P + FVector(0,0,Scale*0.70f), Scale*0.21f, Scale*0.48f, Sides, B+13, Yaw+23.0f);
}

void AMacroDriftBiomeBuilder::AddBroadleaf(TArray<FVector>& V, TArray<int32>& I, const FVector& P, float Scale, float Yaw, const FLinearColor& Shade) const
{
    const FQuat Rot(FVector::UpVector, FMath::DegreesToRadians(Yaw));
    const int32 Sides = 10, Rings = 6;
    const int32 Base = V.Num();
    V.Add(P + FVector(0,0,Scale*0.30f));
    for (int32 R = 1; R < Rings; ++R)
    {
        const float Phi = PI * float(R) / float(Rings);
        const float Z = FMath::Cos(Phi);
        const float Radius = FMath::Sin(Phi);
        for (int32 S = 0; S < Sides; ++S)
        {
            const float A = 2.0f * PI * float(S) / float(Sides);
            const float Lobe = 1.0f + 0.12f * FMath::Sin(A * 3.0f + Yaw) + 0.06f * FMath::Cos(A * 5.0f);
            const FVector Local(FMath::Cos(A)*Radius*Scale*0.52f*Lobe, FMath::Sin(A)*Radius*Scale*0.48f*Lobe, Z*Scale*0.40f);
            V.Add(P + FVector(0,0,Scale*0.72f) + Rot.RotateVector(Local));
        }
    }
    const int32 Top = V.Num();
    V.Add(P + FVector(0,0,Scale*1.12f));
    for (int32 S = 0; S < Sides; ++S) AddTriangle(I, Base, Base+1+S, Base+1+((S+1)%Sides));
    for (int32 R = 0; R < Rings-2; ++R)
        for (int32 S = 0; S < Sides; ++S)
        {
            const int32 A=Base+1+R*Sides+S, B=Base+1+R*Sides+(S+1)%Sides;
            const int32 C=A+Sides, D=Base+1+R*Sides+((S+1)%Sides)+Sides;
            AddTriangle(I,A,C,B); AddTriangle(I,B,C,D);
        }
    const int32 Last = Base+1+(Rings-2)*Sides;
    for (int32 S=0; S<Sides; ++S) AddTriangle(I,Last+S,Top,Last+(S+1)%Sides);
}

void AMacroDriftBiomeBuilder::AddRock(TArray<FVector>& V, TArray<int32>& I, const FVector& P, const FVector& Scale, float Yaw, const FLinearColor& Shade, int32 Seed) const
{
    constexpr int32 Sides=9, Rings=5;
    const int32 Base=V.Num();
    V.Add(P+FVector(0,0,Scale.Z));
    for (int32 R=1; R<Rings; ++R)
    {
        const float Phi=PI*float(R)/float(Rings);
        for (int32 S=0; S<Sides; ++S)
        {
            const float A=2.0f*PI*float(S)/float(Sides);
            const float Noise=0.84f+0.16f*FMath::PerlinNoise1D(float(Seed*31+R*13+S)*0.17f);
            const FVector Local(FMath::Sin(Phi)*FMath::Cos(A)*Scale.X*Noise,
                                FMath::Sin(Phi)*FMath::Sin(A)*Scale.Y*Noise,
                                FMath::Cos(Phi)*Scale.Z*(0.88f+0.12f*Noise));
            V.Add(P+Local);
        }
    }
    const int32 Bottom=V.Num();
    V.Add(P-FVector(0,0,Scale.Z*0.8f));
    for (int32 S=0; S<Sides; ++S) AddTriangle(I,Base,Base+1+S,Base+1+(S+1)%Sides);
    for (int32 R=0; R<Rings-2; ++R)
        for (int32 S=0; S<Sides; ++S)
        {
            const int32 A=Base+1+R*Sides+S, B=Base+1+R*Sides+(S+1)%Sides;
            const int32 C=A+Sides, D=Base+1+R*Sides+((S+1)%Sides)+Sides;
            AddTriangle(I,A,B,C); AddTriangle(I,B,D,C);
        }
    const int32 Last=Base+1+(Rings-2)*Sides;
    for (int32 S=0; S<Sides; ++S) AddTriangle(I,Last+S,Bottom,Last+(S+1)%Sides);
}

void AMacroDriftBiomeBuilder::FinishSection(UProceduralMeshComponent* Mesh, const TArray<FVector>& V, const TArray<int32>& I, const FLinearColor& Tint, float Roughness)
{
    if (!Mesh || V.IsEmpty() || I.IsEmpty()) return;
    TArray<FVector> Normals;
    TArray<FVector2D> UVs;
    TArray<FProcMeshTangent> Tangents;
    TArray<FLinearColor> Colours;
    UVs.Reserve(V.Num()); Colours.Init(FLinearColor::White,V.Num());
    for (const FVector& P : V) UVs.Add(FVector2D(P.X*0.001f,P.Y*0.001f));
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(V,I,UVs,Normals,Tangents);
    Mesh->CreateMeshSection_LinearColor(0,V,I,Normals,UVs,Colours,Tangents,true);
    UMaterialInterface* Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if (!Base) Base=UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* Mat=UMaterialInstanceDynamic::Create(Base,this);
    if (Mat)
    {
        Mat->SetVectorParameterValue(TEXT("Color"),Tint);
        Mat->SetVectorParameterValue(TEXT("BaseColor"),Tint);
        Mat->SetScalarParameterValue(TEXT("Roughness"),Roughness);
        Mesh->SetMaterial(0,Mat);
    }
}

void AMacroDriftBiomeBuilder::BuildBiome()
{
    if (!Conifers || !BroadleafTrees || !Rocks) return;
    TArray<FVector> CV,BV,RV;
    TArray<int32> CI,BI,RI;
    FRandomStream Random(29304);
    const int32 Attempts=FMath::Max3(ConiferCount*3,BroadleafCount*3,RockCount);
    int32 C=0,B=0,R=0;
    for (int32 N=0; N<Attempts && (C<ConiferCount || B<BroadleafCount || R<RockCount); ++N)
    {
        const float T=Random.FRand();
        const FVector Center=RoadCenter(T);
        const float Side=Random.FRandRange(-WorldExtent*0.92f,WorldExtent*0.92f);
        const bool bLeft=Random.RandRange(0,1)==0;
        const float Offset=Random.FRandRange(1500.0f,WorldExtent*0.62f)*(bLeft?-1.0f:1.0f);
        const float X=FMath::Clamp(Center.X+Side*0.34f,-WorldExtent*0.95f,WorldExtent*0.95f);
        const float Y=FMath::Clamp(Center.Y+Offset,-WorldExtent*0.95f,WorldExtent*0.95f);
        const float H=TerrainHeight(X,Y);
        const float Dist=FVector2D(X-Center.X,Y-Center.Y).Size();
        if (Dist<1500.0f) continue;
        const FVector P(X,Y,H-8.0f);
        const float Roll=Random.FRand();
        if (Roll<0.48f && C<ConiferCount)
        {
            const float S=Random.FRandRange(480.0f,1250.0f);
            AddConifer(CV,CI,P,S,Random.FRandRange(0.0f,360.0f),FLinearColor::White);
            ++C;
        }
        else if (Roll<0.75f && B<BroadleafCount)
        {
            const float S=Random.FRandRange(520.0f,1180.0f);
            AddBroadleaf(BV,BI,P,S,Random.FRandRange(0.0f,360.0f),FLinearColor::White);
            ++B;
        }
        else if (R<RockCount)
        {
            const FVector S(Random.FRandRange(100.0f,460.0f),Random.FRandRange(100.0f,420.0f),Random.FRandRange(80.0f,380.0f));
            AddRock(RV,RI,P+FVector(0,0,S.Z*0.1f),S,Random.FRandRange(0.0f,360.0f),FLinearColor::White,N);
            ++R;
        }
    }
    FinishSection(Conifers,CV,CI,FLinearColor(0.055f,0.105f,0.065f),0.88f);
    FinishSection(BroadleafTrees,BV,BI,FLinearColor(0.105f,0.19f,0.075f),0.9f);
    FinishSection(Rocks,RV,RI,FLinearColor(0.22f,0.235f,0.24f),0.94f);
}
