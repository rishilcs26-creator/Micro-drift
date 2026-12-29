const REQUIRED_MAPS=['albedo','normal','roughness','ambient_occlusion','metallic','height'];
const NORMAL_CONVENTIONS=new Set(['opengl','directx']);
/**
 * Validate a generated PBR package before binding it to a vehicle GLB.
 * A matching image size is necessary but not sufficient: the author must
 * explicitly confirm that the images are UV atlases for this exact mesh.
 */
export function validateVehiclePBRPackage(manifest,textureInfo={},vehicleId){
 const errors=[],warnings=[];
 if(!manifest||manifest.schema_version!==1)errors.push('unsupported-or-missing-manifest');
 if(manifest?.generator!=='AITextured PBR Texture Generator')warnings.push('unrecognised-generator');
 if(manifest?.input_count!==1)errors.push('package-must-describe-one-source-asset');
 const maps=manifest?.maps||{};
 for(const map of REQUIRED_MAPS)if(maps[map]!==true)errors.push('missing-map:'+map);
 if(maps.orm===true){
  const channels=manifest?.orm_channels||{};
  if(channels.r!=='ambient_occlusion'||channels.g!=='roughness'||channels.b!=='metallic')errors.push('unsupported-orm-channel-layout');
 }
 const convention=manifest?.normal_map_convention;
 if(!NORMAL_CONVENTIONS.has(convention))errors.push('normal-map-convention-unverified');
 if(textureInfo.uvLayoutVerified!==true)errors.push('uv-layout-not-verified-for-target-mesh');
 if(textureInfo.vehicleId!==vehicleId)errors.push('vehicle-identity-mismatch');
 const dimensions=textureInfo.dimensions||{};
 const entries=Object.entries(dimensions);
 if(entries.length<REQUIRED_MAPS.length)errors.push('texture-dimensions-incomplete');
 const unique=new Set(entries.map(([,size])=>Array.isArray(size)?size.join('x'):'invalid'));
 if(unique.size>1||unique.has('invalid'))errors.push('texture-dimensions-mismatch');
 if(manifest?.parameters?.metallic===0)warnings.push('generator-metallic-parameter-is-zero');
 return {valid:errors.length===0,errors,warnings,vehicleId,normalConvention:NORMAL_CONVENTIONS.has(convention)?convention:null};
}

/** ORM packs AO in R, roughness in G and metallic in B. */
export function unpackVehicleORMPixel(rgba){
 if(!rgba||rgba.length<3)return null;
 return {ao:rgba[0]/255,roughness:rgba[1]/255,metallic:rgba[2]/255};
}
