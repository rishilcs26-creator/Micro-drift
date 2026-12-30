// World-space procedural breakup for the blended open-world ground material.
// Scales are shader uniforms: biome-specific detail adds no extra textures or draw calls.
const BIOME_SCALES=Object.freeze({desk:[.018,.115,.72],pencil:[.016,.105,.68],domino:[.022,.14,.9],watch:[.019,.12,.78],painter:[.018,.12,.76],vinyl:[.015,.1,.66],carpenter:[.019,.125,.82],scholar:[.014,.09,.62],mechanic:[.024,.15,1.02],breakfast:[.016,.105,.7],attic:[.023,.145,.96]});
export function createOpenWorldGroundDetailConfig({macroScale,mesoScale,microScale,destinationId='desk',pc=false}={}){
 const base=BIOME_SCALES[destinationId]||BIOME_SCALES.desk;
 macroScale??=base[0];mesoScale??=base[1];microScale??=base[2]*(pc?1.08:1);
 const values={macroScale,mesoScale,microScale};
 for(const [name,value] of Object.entries(values)){if(!Number.isFinite(value)||value<=0||value>8)throw new RangeError(`Ground detail ${name} must be in (0, 8].`);}
 if(!(macroScale<mesoScale&&mesoScale<microScale))throw new RangeError('Ground detail scales must increase from macro to micro.');
 return Object.freeze({...values,destinationId:BIOME_SCALES[destinationId]?destinationId:'desk',pc:!!pc});
}
