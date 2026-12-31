const DIMENSION_LIMITS=Object.freeze({width:[0.55,1.8],height:[0.28,1.45],length:[0.85,2.55]});

/**
 * Final safety gate for imported vehicles. Asset tier is derived from the
 * actual resolved URL, not from the device requesting the load or a hardcoded
 * quality claim. Mobile LODs remain valid previews but are never labelled PC
 * hero assets.
 */
export function classifyReferenceVehicleAsset(assetUrl){
 const source=String(assetUrl||'');
 const mobile=/\/models\/mobile\//i.test(source);
 const known=/\/models\//i.test(source);
 return {
  assetTier:mobile?'mobile-lod':(known?'pc-hero':'unknown'),
  pcHeroAsset:known&&!mobile,
  mobileLod:mobile,
  assetSource:source||null
 };
}

export function validateReferenceVehicleRuntime(diagnostics,dimensions,assetUrl=null){
 const errors=[],warnings=[];
 if(!diagnostics||!Number.isFinite(diagnostics.triangleCount)||diagnostics.triangleCount<1000)errors.push('insufficient-renderable-geometry');
 if(!dimensions||Object.entries(DIMENSION_LIMITS).some(([axis,[min,max]])=>!Number.isFinite(dimensions[axis])||dimensions[axis]<min||dimensions[axis]>max))errors.push('fitted-vehicle-dimensions-out-of-range');
 if(diagnostics?.uvMissingMeshCount>0)warnings.push('one-or-more-meshes-have-no-uvs');
 if(diagnostics?.textureCount===0)warnings.push('no-embedded-texture-detected');
 if(diagnostics?.triangleCount>1000000)warnings.push('high-poly-hero-asset-use-distance-lods-for-traffic');
 if(diagnostics?.maxTextureDimension>4096)warnings.push('large-source-texture-may-increase-vram-pressure');
 return {valid:errors.length===0,errors,warnings,triangleCount:diagnostics?.triangleCount||0,dimensions:dimensions||null,...classifyReferenceVehicleAsset(assetUrl)};
}
