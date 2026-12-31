const SPECIES=Object.freeze([
 Object.freeze({tint:0xa5bd69,thickness:.48,wrap:.28,transmission:.42}),
 Object.freeze({tint:0x73985c,thickness:.82,wrap:.16,transmission:.27}),
 Object.freeze({tint:0xc0c978,thickness:.38,wrap:.32,transmission:.46})
]);
export function getLeafTranslucencyProfile(variant=0){
 return SPECIES[Math.max(0,Math.min(SPECIES.length-1,Math.trunc(Number(variant)||0)))];
}
export function getLeafSunTransmissionIntensity(sunIntensity,maxIntensity=3.4){
 const sun=Math.max(0,Number(sunIntensity)||0),maximum=Math.max(.1,Number(maxIntensity)||3.4);
 return Math.max(0,Math.min(1.25,sun/maximum));
}
export function createFoliageTranslucencyShaderPatch(){
 return {
  fragmentHeader:`uniform vec3 uLeafSunDirection;
uniform float uLeafTranslucency;
uniform vec3 uLeafTransmissionColor;
uniform float uLeafThickness;
uniform float uLeafWrap;
uniform float uLeafSunIntensity;`,
  fragmentBody:`vec3 macroLeafNormal = normalize(normal);
vec3 macroLeafLight = normalize(uLeafSunDirection);
float macroLeafNdotL = dot(macroLeafNormal, macroLeafLight);
float macroLeafBacklight = max(-macroLeafNdotL, 0.0);
float macroLeafWrappedLight = clamp((macroLeafNdotL + uLeafWrap) / (1.0 + uLeafWrap), 0.0, 1.0);
float macroLeafViewFresnel = pow(1.0 - abs(dot(macroLeafNormal, normalize(-vViewPosition))), 3.0);
float macroLeafOpticalDepth = exp(-uLeafThickness / max(macroLeafBacklight + 0.2, 0.2));
float macroLeafTransmission = macroLeafBacklight * macroLeafOpticalDepth;
float macroLeafScatter = (macroLeafTransmission + macroLeafWrappedLight * uLeafWrap + macroLeafViewFresnel * macroLeafBacklight * 0.18) * uLeafTranslucency * uLeafSunIntensity;
vec3 macroLeafTint = mix(diffuseColor.rgb, uLeafTransmissionColor, clamp(macroLeafTransmission, 0.0, 1.0));
outgoingLight += macroLeafTint * macroLeafScatter;`
 };
}

export function injectFoliageTranslucencyBody(fragmentShader,body=createFoliageTranslucencyShaderPatch().fragmentBody){
 if(typeof fragmentShader!=='string'||typeof body!=='string'||!body)return fragmentShader;
 const declaration='vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;';
 const start=fragmentShader.indexOf(declaration);
 if(start<0)return fragmentShader;
 const insertAt=start+declaration.length,opaque=fragmentShader.indexOf('#include <opaque_fragment>',insertAt);
 if(opaque<0||insertAt>opaque||fragmentShader.includes(body))return fragmentShader;
 return fragmentShader.slice(0,insertAt)+'\n'+body+'\n'+fragmentShader.slice(insertAt);
}
