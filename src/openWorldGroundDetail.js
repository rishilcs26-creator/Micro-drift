// World-space procedural breakup for the blended open-world ground material.
export function createOpenWorldGroundDetailConfig({
  macroScale=0.018,
  mesoScale=0.115,
  microScale=0.72,
  textureRepeat=18,
  pcSubdivisions=8,
  mobileSubdivisions=4
}={}){
  const values={macroScale,mesoScale,microScale,textureRepeat};
  for(const [name,value] of Object.entries(values)){
    if(!Number.isFinite(value)||value<=0||value>80)throw new RangeError(\`Ground detail \${name} must be in (0, 80].\`);
  }
  if(!(macroScale<mesoScale&&mesoScale<microScale))throw new RangeError('Ground detail scales must increase from macro to micro.');
  if(!Number.isInteger(pcSubdivisions)||pcSubdivisions<4||pcSubdivisions>16||
     !Number.isInteger(mobileSubdivisions)||mobileSubdivisions<2||mobileSubdivisions>8)
    throw new RangeError('Ground subdivision counts are invalid.');
  return Object.freeze({...values,pcSubdivisions,mobileSubdivisions});
}
