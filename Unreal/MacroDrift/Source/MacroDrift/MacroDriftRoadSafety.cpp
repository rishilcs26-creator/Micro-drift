#include "MacroDriftRoadSafety.h"
#include "ProceduralMeshComponent.h"
#include "KismetProceduralMeshLibrary.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"

AMacroDriftRoadSafety::AMacroDriftRoadSafety()
{
    PrimaryActorTick.bCanEverTick=false;
    Guardrails=CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("MetalGuardrails"));
    SetRootComponent(Guardrails);
    Posts=CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("GuardrailSupports"));
    Posts->SetupAttachment(RootComponent);
}

void AMacroDriftRoadSafety::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    BuildSafety();
}

float AMacroDriftRoadSafety::TerrainHeight(float X,float Y) const
{
    const float Broad=FMath::Sin(X*0.00031f)*235.0f+FMath::Cos(Y*0.00027f)*185.0f;
    const float Ridge=FMath::Sin((X+Y*0.42f)*0.00082f)*92.0f;
    const float Detail=FMath::Sin(X*0.0021f+FMath::Cos(Y*0.0014f))*24.0f+FMath::Cos(Y*0.0018f-X*0.0007f)*18.0f;
    const float Valley=FMath::Abs(Y-FMath::Sin(X*0.00042f)*1150.0f);
    return Broad+Ridge+Detail+FMath::Clamp((Valley-2100.0f)/5200.0f,0.0f,1.0f)*1450.0f;
}

FVector AMacroDriftRoadSafety::RoadCenter(float T) const
{
    const float X=FMath::Lerp(-WorldExtent*0.43f,WorldExtent*0.43f,T);
    const float Y=FMath::Sin(T*2.0f*PI*1.28f)*1080.0f+FMath::Sin(T*2.0f*PI*2.7f)*310.0f;
    return FVector(X,Y,TerrainHeight(X,Y)+51.0f);
}

void AMacroDriftRoadSafety::AddBox(TArray<FVector>& V,TArray<int32>& I,const FVector& A,const FVector& B,const FVector& Side,float HalfWidth,float HalfHeight) const
{
    const FVector Up=FVector::UpVector*HalfHeight;
    const FVector Across=Side.GetSafeNormal()*HalfWidth;
    const int32 Base=V.Num();
    V.Add(A-Across-Up); V.Add(A+Across-Up); V.Add(A-Across+Up); V.Add(A+Across+Up);
    V.Add(B-Across-Up); V.Add(B+Across-Up); V.Add(B-Across+Up); V.Add(B+Across+Up);
    const int32 Faces[36]={0,2,1,1,2,3,4,5,6,5,7,6,0,1,4,1,5,4,2,6,3,3,6,7,0,4,2,2,4,6,1,3,5,3,7,5};
    for(int32 Index:Faces) I.Add(Base+Index);
}

void AMacroDriftRoadSafety::Finish(UProceduralMeshComponent* Mesh,const TArray<FVector>& V,const TArray<int32>& I,const FLinearColor& Tint)
{
    if(!Mesh||V.IsEmpty()||I.IsEmpty()) return;
    TArray<FVector> Normals;
    TArray<FVector2D> UVs;
    TArray<FProcMeshTangent> Tangents;
    TArray<FLinearColor> Colours;
    UVs.Reserve(V.Num()); Colours.Init(FLinearColor::White,V.Num());
    for(const FVector& P:V) UVs.Add(FVector2D(P.X*0.001f,P.Y*0.001f));
    UKismetProceduralMeshLibrary::CalculateTangentsForMesh(V,I,UVs,Normals,Tangents);
    Mesh->CreateMeshSection_LinearColor(0,V,I,Normals,UVs,Colours,Tangents,true);
    UMaterialInterface* Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
    if(!Base) Base=UMaterial::GetDefaultMaterial(MD_Surface);
    UMaterialInstanceDynamic* Mat=UMaterialInstanceDynamic::Create(Base,this);
    if(Mat)
    {
        Mat->SetVectorParameterValue(TEXT("Color"),Tint);
        Mat->SetVectorParameterValue(TEXT("BaseColor"),Tint);
        Mat->SetScalarParameterValue(TEXT("Roughness"),0.46f);
        Mesh->SetMaterial(0,Mat);
    }
}

void AMacroDriftRoadSafety::BuildSafety()
{
    if(!Guardrails||!Posts) return;
    TArray<FVector> RV,PV;
    TArray<int32> RI,PI;
    constexpr int32 Samples=240;
    for(int32 N=0;N<Samples-1;++N)
    {
        const float T0=float(N)/float(Samples-1),T1=float(N+1)/float(Samples-1);
        const FVector A=RoadCenter(T0),B=RoadCenter(T1);
        const FVector Forward=(B-A).GetSafeNormal2D();
        const FVector Side(-Forward.Y,Forward.X,0.0f);
        for(float Sign:{-1.0f,1.0f})
        {
            const FVector RailAFlat=A+Side*Sign*RailOffset;
            const FVector RailBFlat=B+Side*Sign*RailOffset;
            const FVector RailA(RailAFlat.X,RailAFlat.Y,TerrainHeight(RailAFlat.X,RailAFlat.Y)+RailHeight);
            const FVector RailB(RailBFlat.X,RailBFlat.Y,TerrainHeight(RailBFlat.X,RailBFlat.Y)+RailHeight);
            AddBox(RV,RI,RailA,RailB,Side,7.0f,9.0f);
            const float SegmentLength=(B-A).Size();
            if(N%FMath::Max(1,FMath::RoundToInt(PostSpacing/FMath::Max(1.0f,SegmentLength)))==0)
            {
                const FVector PostBase(RailAFlat.X,RailAFlat.Y,TerrainHeight(RailAFlat.X,RailAFlat.Y)+12.0f);
                const FVector PostTop=PostBase+FVector(0,0,RailHeight-12.0f);
                AddBox(PV,PI,PostBase,PostTop,Side,10.0f,10.0f);
            }
        }
    }
    Finish(Guardrails,RV,RI,FLinearColor(0.34f,0.37f,0.39f));
    Finish(Posts,PV,PI,FLinearColor(0.20f,0.22f,0.24f));
}
