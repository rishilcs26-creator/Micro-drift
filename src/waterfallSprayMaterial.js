/**
 * Validated, atomic shader registration for animated mountain waterfall mist.
 */
export function registerWaterfallSprayMaterial(material, uniforms) {
  if (!material || typeof material !== 'object' || !uniforms?.time || !('value' in uniforms.time)) {
    throw new TypeError('A waterfall spray material and time uniform are required');
  }
  material.onBeforeCompile = shader => {
    const anchors = {
      vertexCommon: '#include <common>',
      vertexBegin: '#include <begin_vertex>',
      vertexPointSize: 'gl_PointSize = size;',
      fragmentCommon: '#include <common>',
      fragmentColor: '#include <color_fragment>'
    };
    if (!shader?.uniforms || typeof shader.vertexShader !== 'string' ||
        typeof shader.fragmentShader !== 'string' ||
        Object.entries(anchors).some(([key, anchor]) => {
          const source = key.startsWith('vertex') ? shader.vertexShader : shader.fragmentShader;
          return source.split(anchor).length !== 2;
        })) {
      throw new Error('Waterfall spray shader anchors are unavailable or ambiguous');
    }
    let vertex = shader.vertexShader;
    let fragment = shader.fragmentShader;
    vertex = vertex.replace(anchors.vertexCommon,
      anchors.vertexCommon + '\nattribute float aSprayPhase;\nattribute float aSpraySize;\nattribute vec3 aSprayVelocity;\nuniform float uSprayTime;\nvarying float vSprayFade;');
    vertex = vertex.replace(anchors.vertexBegin,
      anchors.vertexBegin + '\nfloat sprayAge=mod(uSprayTime+aSprayPhase,2.6);\ntransformed+=aSprayVelocity*sprayAge;\nvSprayFade=smoothstep(0.0,0.28,sprayAge)*(1.0-smoothstep(2.05,2.6,sprayAge));');
    vertex = vertex.replace(anchors.vertexPointSize,
      'gl_PointSize = size*aSpraySize*(0.78+0.22*sin(sprayAge*3.1+aSprayPhase));');
    fragment = fragment.replace(anchors.fragmentCommon,
      anchors.fragmentCommon + '\nvarying float vSprayFade;');
    fragment = fragment.replace(anchors.fragmentColor,
      anchors.fragmentColor + '\ndiffuseColor.a*=vSprayFade;\nfloat sprayDisc=length(gl_PointCoord-vec2(0.5));\ndiffuseColor.a*=1.0-smoothstep(0.24,0.5,sprayDisc);');
    shader.uniforms.uSprayTime = uniforms.time;
    shader.vertexShader = vertex;
    shader.fragmentShader = fragment;
  };
  material.customProgramCacheKey = () => 'animated-waterfall-mist-v3-atomic';
  material.needsUpdate = true;
  return material;
}
