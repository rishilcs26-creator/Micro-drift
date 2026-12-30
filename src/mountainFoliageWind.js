/**
 * Lightweight GPU wind deformation for instanced mountain foliage.
 * The instance transform supplies a stable world-space phase, so adjacent
 * plants move coherently without per-instance CPU updates.
 */
export function registerMountainFoliageWindMaterial(material, sway = 1) {
  if (!material || typeof material !== 'object' || !Number.isFinite(sway) || sway < 0 || sway > 2) {
    throw new TypeError('A material and a finite foliage sway strength from 0 to 2 are required');
  }
  material.onBeforeCompile = shader => {
    const commonAnchor = '#include <common>';
    const beginAnchor = '#include <begin_vertex>';
    if (typeof shader?.vertexShader !== 'string' ||
        !shader.vertexShader.includes(commonAnchor) ||
        !shader.vertexShader.includes(beginAnchor)) {
      throw new Error('Mountain foliage wind shader anchors are unavailable');
    }
    const vertexShader = shader.vertexShader;
    shader.uniforms.uFoliageTime = { value: 0 };
    shader.uniforms.uFoliageWind = { value: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; return this; } } };
    shader.uniforms.uFoliageSway = { value: sway };
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;'
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
float mountainWindPhase = uFoliageTime * 0.72 + instanceMatrix[3].x * 0.019 + instanceMatrix[3].z * 0.023;
float mountainWindWave = sin(mountainWindPhase) + 0.32 * sin(mountainWindPhase * 1.73 + 1.4);
float mountainWindHeight = clamp(position.y + 0.5, 0.0, 1.0);
float mountainWindBend = mountainWindHeight * mountainWindHeight * uFoliageSway;
vec2 mountainWindWorld = uFoliageWind * 0.075 + vec2(mountainWindWave * 0.022, mountainWindWave * 0.014);
vec2 mountainWindLocal = vec2(
  dot(mountainWindWorld, vec2(instanceMatrix[0].x, instanceMatrix[0].z)),
  dot(mountainWindWorld, vec2(instanceMatrix[2].x, instanceMatrix[2].z))
);
transformed.xz += mountainWindLocal * mountainWindBend;`
    );
    if (shader.vertexShader === vertexShader) {
      throw new Error('Mountain foliage wind shader injection failed');
    }
    material.userData = material.userData || {};
    material.userData.foliageWindShader = shader;
    material.userData.foliageWindSwayScale = sway;
  };
  material.customProgramCacheKey = () => 'macro-drift-mountain-foliage-wind-v1';
  material.needsUpdate = true;
  return material;
}
