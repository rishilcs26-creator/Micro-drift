// Stable material identity for static InstancedMesh box batches.
const hex=value=>typeof value?.getHex==='function'?value.getHex():null;
const uuid=value=>value?.uuid||null;
const vector=value=>value&&Number.isFinite(value.x)&&Number.isFinite(value.y)?[value.x,value.y]:null;
const range=value=>Array.isArray(value)?value.slice():null;
export function getStaticBoxMaterialSignature(material){
 if(!material||typeof material!=='object')throw new TypeError('A material object is required');
 return JSON.stringify([
  material.type||null,hex(material.color),material.roughness??null,material.metalness??null,
  material.transparent??null,material.opacity??null,material.alphaTest??null,
  material.depthWrite??null,material.depthTest??null,material.side??null,
  material.blending??null,material.premultipliedAlpha??null,material.toneMapped??null,
  material.fog??null,material.vertexColors??null,material.wireframe??null,material.wireframeLinewidth??null,
  material.flatShading??null,material.dithering??null,material.alphaToCoverage??null,
  material.polygonOffset??null,material.polygonOffsetFactor??null,material.polygonOffsetUnits??null,
  material.transmission??null,material.thickness??null,material.ior??null,material.attenuationDistance??null,
  hex(material.attenuationColor),material.reflectivity??null,material.refractionRatio??null,
  material.clearcoat??null,material.clearcoatRoughness??null,material.sheen??null,
  material.sheenRoughness??null,hex(material.sheenColor),material.specularIntensity??null,
  hex(material.specularColor),hex(material.emissive),material.emissiveIntensity??null,
  material.anisotropy??null,material.anisotropyRotation??null,material.iridescence??null,
  material.iridescenceIOR??null,range(material.iridescenceThicknessRange),
  material.bumpScale??null,material.displacementScale??null,vector(material.normalScale),
  material.envMapIntensity??null,material.aoMapIntensity??null,
  uuid(material.map),uuid(material.alphaMap),uuid(material.aoMap),uuid(material.bumpMap),
  uuid(material.normalMap),uuid(material.roughnessMap),uuid(material.metalnessMap),
  uuid(material.emissiveMap),uuid(material.envMap),uuid(material.displacementMap),
  uuid(material.transmissionMap),uuid(material.thicknessMap),uuid(material.specularIntensityMap),
  uuid(material.specularColorMap),uuid(material.clearcoatMap),uuid(material.clearcoatRoughnessMap),
  uuid(material.clearcoatNormalMap),uuid(material.sheenColorMap),uuid(material.sheenRoughnessMap),
  uuid(material.iridescenceMap),uuid(material.iridescenceThicknessMap),uuid(material.anisotropyMap),
  uuid(material.gradientMap)
 ]);
}
