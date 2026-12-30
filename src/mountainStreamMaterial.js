/**
 * Atomic world-space current shader for mountain stream surfaces.
 * Every required Three.js shader anchor is checked before either stage is changed.
 */
export function registerMountainStreamMaterial(material, uniforms) {
  if (!material || typeof material !== 'object' || !uniforms ||
      !['time','intensity','scale'].every(key => uniforms[key] && 'value' in uniforms[key])) {
    throw new TypeError('A stream material and time/intensity/scale uniforms are required');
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
      throw new Error('Mountain stream shader anchors are unavailable or ambiguous');
    }
    let vertex = shader.vertexShader;
    let fragment = shader.fragmentShader;
    vertex = vertex.replace(anchors.vertexCommon,
      anchors.vertexCommon + '\nattribute float streamFlowDistance;\nvarying float vMountainStreamFlowDistance;\nvarying vec3 vMountainStreamWorldPosition;');
    vertex = vertex.replace(anchors.vertexBegin,
      anchors.vertexBegin + '\nvMountainStreamFlowDistance=streamFlowDistance;\nvMountainStreamWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
    fragment = fragment.replace(anchors.fragmentCommon,
      anchors.fragmentCommon + '\nvarying float vMountainStreamFlowDistance;\nvarying vec3 vMountainStreamWorldPosition;\nuniform float uStreamTime;\nuniform float uStreamIntensity;\nuniform float uStreamScale;');
    fragment = fragment.replace(anchors.fragmentColor,
      anchors.fragmentColor + '\nfloat streamCurrentA=sin(vMountainStreamFlowDistance*uStreamScale-uStreamTime*1.7);\nfloat streamCurrentB=sin(vMountainStreamFlowDistance*uStreamScale*.63-uStreamTime*1.1+vMountainStreamWorldPosition.z*.035);\nfloat streamGlint=smoothstep(.72,1.55,streamCurrentA+streamCurrentB);\ndiffuseColor.rgb*=1.0+streamGlint*uStreamIntensity;');
    shader.uniforms.uStreamTime = uniforms.time;
    shader.uniforms.uStreamIntensity = uniforms.intensity;
    shader.uniforms.uStreamScale = uniforms.scale;
    shader.vertexShader = vertex;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => 'mountain-stream-currents-v3-channel-flow';
  material.needsUpdate = true;
  return material;
}
