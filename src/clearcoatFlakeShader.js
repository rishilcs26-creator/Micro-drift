// Compact view-dependent metallic flake response for automotive clearcoat paint.
export const CLEARCOAT_FLAKE_PROFILE=Object.freeze({
  worldCellScale:185,
  sparkleThreshold:0.965,
  sparklePeak:0.998,
  viewExponent:18,
  intensity:0.22
});
export function getClearcoatFlakeShaderKey(){return 'macro-drift-clearcoat-metallic-flakes-1';}
export function createClearcoatFlakeFragmentPatch(){
  return `float flakeCell = macroFlakeHash(floor(vMacroFlakeWorld * 185.0));
float flakeFacing = pow(max(dot(normalize(normal),normalize(vViewPosition)),0.0),18.0);
float flakeSparkle = smoothstep(0.965,0.998,flakeCell) * flakeFacing * 0.22;
gl_FragColor.rgb += diffuseColor.rgb * flakeSparkle;`;
}
