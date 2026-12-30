/**
 * Animated, world-space turbulence for waterfall plunge-pool foam.
 * Shader stages are committed only after every required anchor is validated.
 */
export function registerMountainPlungeFoamMaterial(material, uniforms) {
  if (!material || typeof material !== 'object' || !uniforms ||
      !uniforms.time || !('value' in uniforms.time) ||
      !uniforms.intensity || !('value' in uniforms.intensity)) {
    throw new TypeError('A plunge-foam material and time/intensity uniforms are required');
  }
  material.onBeforeCompile = shader => {
    const anchors = {
      vertexCommon: '#include <common>',
      vertexBegin: '#include <begin_vertex>',
      fragmentCommon: '#include <common>',
      fragmentColor: '#include <color_fragment>'
    };
    if (!shader || !shader.uniforms ||
        typeof shader.vertexShader !== 'string' ||
        typeof shader.fragmentShader !== 'string' ||
        Object.entries(anchors).some(([key, anchor]) => {
          const source = key.startsWith('vertex') ? shader.vertexShader : shader.fragmentShader;
          return source.split(anchor).length !== 2;
        })) {
      throw new Error('Mountain plunge-foam shader anchors are unavailable or ambiguous');
    }
    let vertex = shader.vertexShader;
    let fragment = shader.fragmentShader;
    vertex = vertex.replace(anchors.vertexCommon,
      anchors.vertexCommon + '\nvarying vec3 vPlungeFoamWorldPosition;');
    vertex = vertex.replace(anchors.vertexBegin,
      anchors.vertexBegin + '\nvPlungeFoamWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
    fragment = fragment.replace(anchors.fragmentCommon,
      anchors.fragmentCommon + '\nvarying vec3 vPlungeFoamWorldPosition;\nuniform float uPlungeFoamTime;\nuniform float uPlungeFoamIntensity;');
    fragment = fragment.replace(anchors.fragmentColor,
      anchors.fragmentColor + '\nfloat plungeFoamA=sin(vPlungeFoamWorldPosition.x*1.7+vPlungeFoamWorldPosition.z*1.1-uPlungeFoamTime*1.8);\nfloat plungeFoamB=sin(vPlungeFoamWorldPosition.z*2.3-vPlungeFoamWorldPosition.x*.8-uPlungeFoamTime*1.15);\nfloat plungeFoamRipple=smoothstep(.15,1.35,plungeFoamA+plungeFoamB);\ndiffuseColor.rgb*=.88+plungeFoamRipple*.34*uPlungeFoamIntensity;\ndiffuseColor.a*=.78+plungeFoamRipple*.22;');
    shader.uniforms.uPlungeFoamTime = uniforms.time;
    shader.uniforms.uPlungeFoamIntensity = uniforms.intensity;
    shader.vertexShader = vertex;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => 'mountain-plunge-foam-world-turbulence-v1';
  material.needsUpdate = true;
  return material;
}
