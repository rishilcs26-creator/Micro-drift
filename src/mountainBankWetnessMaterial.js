/**
 * Weather-responsive mineral bank material. Shader stages are committed only
 * after all required Three.js anchors are validated.
 */
export function registerMountainBankWetnessMaterial(material, uniforms) {
  if (!material || typeof material !== 'object' || !uniforms?.wetness || !('value' in uniforms.wetness)) {
    throw new TypeError('A stream-bank material and wetness uniform are required');
  }
  material.onBeforeCompile = shader => {
    const anchors = ['#include <common>', '#include <color_fragment>', '#include <roughnessmap_fragment>'];
    if (!shader || !shader.uniforms || typeof shader.fragmentShader !== 'string' ||
        anchors.some(anchor => shader.fragmentShader.split(anchor).length !== 2)) {
      throw new Error('Mountain bank shader anchors are unavailable or ambiguous');
    }
    let fragment = shader.fragmentShader;
    fragment = fragment.replace(anchors[0], anchors[0] + '\nuniform float uMountainBankWetness;');
    fragment = fragment.replace(anchors[1], anchors[1] + '\ndiffuseColor.rgb*=mix(1.0,0.72,clamp(uMountainBankWetness,0.0,1.0));');
    fragment = fragment.replace(anchors[2], anchors[2] + '\nroughnessFactor=mix(roughnessFactor,0.58,clamp(uMountainBankWetness,0.0,1.0)*0.72);');
    shader.uniforms.uMountainBankWetness = uniforms.wetness;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => 'mountain-bank-weather-wetness-v1';
  material.needsUpdate = true;
  return material;
}
