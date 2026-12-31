// A bounded, deterministic lighting cycle for full-scale free-drive worlds.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const smoothstep=(edge0,edge1,value)=>{const t=clamp((value-edge0)/(edge1-edge0));return t*t*(3-2*t);};
const mixHex=(a,b,t)=>{
 const channel=(shift)=>Math.round(((a>>shift)&255)*(1-t)+((b>>shift)&255)*t);
 return (channel(16)<<16)|(channel(8)<<8)|channel(0);
};
const OFFSETS=Object.freeze({desk:0,pencil:.018,domino:.032,watch:.045,painter:.012,vinyl:.026,carpenter:.038,scholar:.008,mechanic:.03,breakfast:.015,attic:.04,bigsur:.014,waikiki01:.021,waikiki02:.027,waikiki03:.033,waikiki04:.039,waikiki05:.006,waikiki06:.018,agumbe:.044,waikiki07:.012});
export function createOpenWorldLightingProfile(mapId){
 const id=Object.hasOwn(OFFSETS,mapId)?mapId:'desk';
 return Object.freeze({mapId:id,phaseOffset:OFFSETS[id],cycleSeconds:720});
}
export function sampleOpenWorldLighting(profile={},elapsedSeconds=0){
 const cycle=Number.isFinite(profile?.cycleSeconds)&&profile.cycleSeconds>0?profile.cycleSeconds:720;
 const elapsed=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 const offset=Number.isFinite(profile?.phaseOffset)?profile.phaseOffset:0;
 const phase=((.25+elapsed/cycle+offset)%1+1)%1;
 const angle=phase*Math.PI*2;
 const sunHeight=Math.sin(angle);
 const daylight=smoothstep(-.16,.16,sunHeight);
 const nightBlend=1-smoothstep(-.24,.04,sunHeight);
 const warmSun=smoothstep(.02,.9,sunHeight);
 return Object.freeze({
  phase,sunHeight,daylight,nightBlend,
  sunX:Math.cos(angle)*420,sunZ:Math.sin(angle)*420,
  sunIntensity:daylight*(2.2+.9*Math.max(0,sunHeight)),
  ambientIntensity:.32+daylight*1.78,
  fillIntensity:.18+daylight*.95,
  sunColor:mixHex(0xffa66e,0xffe6c4,warmSun),
  skyColor:mixHex(0x182a42,0xffe8c8,daylight),
  groundColor:mixHex(0x101821,0x51402f,daylight),
  fillColor:mixHex(0x7698c8,0xb9d0e3,daylight),
  backgroundColor:mixHex(0x0d1a2b,0x273746,daylight),
  fogColor:mixHex(0x14263a,0x53616b,daylight)
 });
}
