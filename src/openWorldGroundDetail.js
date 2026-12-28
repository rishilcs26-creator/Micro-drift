// World-space procedural breakup for the blended open-world ground material.
// These scales are uniforms: the shader adds detail without extra textures or draw calls.
export function createOpenWorldGroundDetailConfig({
  macroScale=0.018,
  mesoScale=0.115,
  microScale=0.72
}={}){
  const values={macroScale,mesoScale,microScale};
  for(const [name,value] of Object.entries(values)){
    if(!Number.isFinite(value)||value<=0||value>8)throw new RangeError(`Ground detail ${name} must be in (0, 8].`);
  }
  if(!(macroScale<mesoScale&&mesoScale<microScale))throw new RangeError('Ground detail scales must increase from macro to micro.');
  return Object.freeze({...values});
}
