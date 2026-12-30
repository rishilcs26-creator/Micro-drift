#include "MacroDriftRoadDetail.h"
#include "ProceduralMeshComponent.h"
#include "KismetProceduralMeshLibrary.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"

AMacroDriftRoadDetail::AMacroDriftRoadDetail()
{
    PrimaryActorTick.bCanEverTick = false;
    Shoulders = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GravelShoulders"));
    SetRootComponent(Shoulders);
    EdgeLines = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("RoadEdgeLines"));
    EdgeLines->SetupAttachment(RootComponent);
    CentreDashes = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("BrokenCentreLine"));
    CentreDashes->SetupAttachment(RootComponent);
}

void AMacroDriftRoadDetail::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    BuildRoadDetail();
}

float AMacroDriftRoadDetail::TerrainHeight(float X, float Y) const
{
    const float Broad=FMath::Sin(X*0.00031f)*235.0f+FMath::Cos(Y*0.00027f)*185.0f;
    const float Ridge=FMath::Sin((X+Y*0.42f)*0.00082f)*92.0f;
    const float Detail=FMath::Sin(X*0.0021f+FMath::Cos(Y*0.0014f))*24.0f+FMath::Cos(Y*0.0018f-X*0.0007f)*18.0f;
    const float Valley=FMath::Abs(Y-FMath::Sin(X*0.00042f)*1150.0f);
    return Broad+Ridge+Detail+FMath::Clamp((Valley-2100.0f)/5200.0f,0.0f,1.0f)*1450.0f;
}

FVector AMacroDriftRoadDetail::RoadCenter(float T) const
{
    const float X=FMath::Lerp(-WorldExtent*0.43f,WorldExtent*0.43f,T);
    const float Y=FMath::Sin(T*2.0f*PI*1.28f)*1080.0f+FMath::Sin(T*2.0f*PI*2.7f)*310.0f;
    return FVector(X,Y,TerrainHeight(X,Y)+51.0f);
}

void AMacroDriftRoadDetail::AddRibbon(TArray<FVector>& V,TArray<int32>& I,const FVector& A,const FVector& B,float Width,float ZOffset) const
{
    const FVector Direction=(B-A).GetSafeNormal2D();
    const FVector Side=FVector(-Direction.Y,Direction.X,0.0f)*(Width*0.5f);
    const int32 Base=V.Num();
    V.Add(A+Side+FVector(0,0,ZOffset));
    V.Add(A-Side+FVector(0,0,ZOffset));
    V.Add(B+Side+FVector(0,0,ZOffset));
    V.Add(B-Side+FVector(0,0,ZOffset));
    I.Append({Base,Base+2,Base+1,Base+1,Base+2,Base+3});
}

void AMacroDriftRoadDetail::Finish(UProceduralMeshComponent* Mesh,const TArray<FVector>& V,const TArray<int32>& I,const FLinearColor& Tint,float Roughness)
{
    if(!Mesh||V.IsEmpty()||I.IsEmpty()) return;
    TArray<FVector> Normals;
    TArray<FVector2D> UVs;
    TArray<FProcMeshTangent> Tangents;
    TArray<FLinearColor> Colours;
    UVs.Reserve(V.Num()); Colours.Init(FLinearColor::White,V.Num());
    for(const FVector& P:V) UVs.Add(FVector2D(P.X*0.001f,P.Y*0.001f));
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(V,I,UVs,Normals,Tangents);
    Mesh->CreateMeshSection_LinearColor(0,V,I,Normals,UVs,Colours,Tangents,false);
    UMaterialInterface* Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if(!Base) Base=UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* Mat=UMaterialInstanceDynamic::Create(Base,this);
    if(Mat)
    {
        Mat->SetVectorParameterValue(TEXT("Color"),Tint);
        Mat->SetVectorParameterValue(TEXT("BaseColor"),Tint);
        Mat->SetScalarParameterValue(TEXT("Roughness"),Roughness);
        Mesh->SetMaterial(0,Mat);
    }
}

void AMacroDriftRoadDetail::BuildRoadDetail()
{
    if(!Shoulders||!EdgeLines||!CentreDashes) return;
    TArray<FVector> SV,EV,CV;
    TArray<int32> SI,EI,CI;
    constexpr int32 Samples=240;
    for(int32 N=0;N<Samples-1;++N)
    {
        const float T0=float(N)/float(Samples-1),T1=float(N+1)/float(Samples-1);
        const FVector A=RoadCenter(T0),B=RoadCenter(T1);
        const FVector Forward=(B-A).GetSafeNormal2D();
        const FVector Side(-Forward.Y,Forward.X,0.0f);
        for(float Sign:{-1.0f,1.0f})
        {
            const FVector OuterFlatA=A+Side*Sign*(RoadWidth*0.5f+170.0f);
            const FVector OuterFlatB=B+Side*Sign*(RoadWidth*0.5f+170.0f);
            const FVector OuterA(OuterFlatA.X,OuterFlatA.Y,TerrainHeight(OuterFlatA.X,OuterFlatA.Y)+2.0f);
            const FVector OuterB(OuterFlatB.X,OuterFlatB.Y,TerrainHeight(OuterFlatB.X,OuterFlatB.Y)+2.0f);
            AddRibbon(SV,SI,OuterA,OuterB,340.0f,0.0f);
            const FVector EdgeFlatA=A+Side*Sign*(RoadWidth*0.5f-EdgeLineWidth*0.6f);
            const FVector EdgeFlatB=B+Side*Sign*(RoadWidth*0.5f-EdgeLineWidth*0.6f);
            const FVector EdgeA(EdgeFlatA.X,EdgeFlatA.Y,TerrainHeight(EdgeFlatA.X,EdgeFlatA.Y)+31.0f);
            const FVector EdgeB(EdgeFlatB.X,EdgeFlatB.Y,TerrainHeight(EdgeFlatB.X,EdgeFlatB.Y)+31.0f);
            AddRibbon(EV,EI,EdgeA,EdgeB,EdgeLineWidth,0.0f);
        }
        // A 4 m dash followed by a 7 m gap, with centreline geometry kept
        // separate so markings can later receive their own reflective material.
        if((N%22)<9)
            const FVector CentreA(A.X,A.Y,TerrainHeight(A.X,A.Y)+59.0f);\n            const FVector CentreB(B.X,B.Y,TerrainHeight(B.X,B.Y)+59.0f);\n            AddRibbon(CV,CI,CentreA,CentreB,18.0f,0.0f);
    }
    Finish(Shoulders,SV,SI,FLinearColor(0.19f,0.17f,0.13f),0.96f);
    Finish(EdgeLines,EV,EI,FLinearColor(0.78f,0.76f,0.68f),0.72f);
    Finish(CentreDashes,CV,CI,FLinearColor(0.86f,0.68f,0.27f),0.68f);
}
