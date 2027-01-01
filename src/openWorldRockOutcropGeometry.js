// Shared stratified, faceted rock mesh data for instanced open-world outcrops.
// Upper bound includes the largest lobe, angular warp and profile radius.
export const OPEN_WORLD_ROCK_OUTCROP_MAX_RADIAL_EXTENT=1.16;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hash=(n)=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
const unit=n=>(hash(n)>>>0)/4294967296;
const linear=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);};
const rgb=hex=>[(hex>>16)&255,(hex>>8)&255,hex&255].map(linear);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function createOpenWorldRockOutcropGeometryData({seed=1,radialSegments=10,ringCount=5}={}){
 if(!Number.isInteger(seed)||!Number.isInteger(radialSegments)||radialSegments<7||radialSegments>20||!Number.isInteger(ringCount)||ringCount<4||ringCount>8)throw new RangeError('Rock geometry settings are invalid');
 const profile=[{y:-.48,r:.68},{y:-.31,r:.98},{y:-.04,r:.88},{y:.23,r:.67},{y:.47,r:.38}];
 const rings=Array.from({length:ringCount},(_,i)=>{const t=i/(ringCount-1)*(profile.length-1),lo=Math.floor(t),hi=Math.min(profile.length-1,lo+1),f=t-lo;return {y:profile[lo].y+(profile[hi].y-profile[lo].y)*f,r:profile[lo].r+(profile[hi].r-profile[lo].r)*f};});
 const positions=[],colors=[],indices=[],bands=[rgb(0x4e4942),rgb(0x77736a),rgb(0xa19a8b)];
 for(let ring=0;ring<rings.length;ring++){
  const spec=rings[ring];
  for(let i=0;i<radialSegments;i++){
   const angle=i/radialSegments*Math.PI*2,noise=unit(seed+ring*131+i*17),lobe=.88+noise*.2+Math.sin(angle*3+seed*.17)*.055;
   // Narrow, continuous radial notches read as fractured weathering seams;
   // higher-frequency strata warp breaks the otherwise regular ring silhouette.
   const fracture=Math.pow(Math.max(0,Math.cos(angle*2+seed*.41)),3);
   const fractureRidge=Math.sin(angle*radialSegments*.5+seed*.31+ring*.7)*.028;
   const radius=spec.r*Math.max(.58,lobe+fractureRidge-fracture*.16),x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
   const y=spec.y+(unit(seed+ring*71+i*29)-.5)*.065+Math.sin(angle*7+seed*.13+ring*1.1)*.018;
   positions.push(x,y,z);
   const band=ring<=1?mix(bands[0],bands[1],ring*.35):ring<=3?mix(bands[1],bands[2],(ring-2)*.28):bands[2];
   // Cross-cutting mineral seams remain coherent from the lower strata to the crown.
   // A narrow angular profile creates vein-like deposits without adding texture assets.
   const veinPhase=angle*5+seed*.73+Math.sin(ring*.62+seed*.11)*.12;
   const vein=Math.pow(Math.max(0,Math.cos(veinPhase)),3);
   const variation=(.94+unit(seed+ring*43+i*11)*.12)*(1-fracture*.42);
   const weathered=band.map(channel=>channel*variation);
   const mineral=rgb(0x393d38);
   colors.push(...weathered.map((channel,index)=>clamp(mix([channel],[mineral[index]],vein*.9)[0],0,1)));
  }
 }
 for(let ring=0;ring<rings.length-1;ring++)for(let i=0;i<radialSegments;i++){
  const a=ring*radialSegments+i,b=ring*radialSegments+(i+1)%radialSegments,c=(ring+1)*radialSegments+i,d=(ring+1)*radialSegments+(i+1)%radialSegments;
  indices.push(a,c,b,b,c,d);
 }
 const bottom=positions.length/3;positions.push(0,-.5,0);colors.push(...bands[0]);
 const top=positions.length/3;positions.push(0,.51,0);colors.push(...bands[2]);
 for(let i=0;i<radialSegments;i++){const next=(i+1)%radialSegments;indices.push(bottom,next,i);const a=(rings.length-1)*radialSegments+i,b=(rings.length-1)*radialSegments+next;indices.push(top,b,a);}
 return Object.freeze({positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint32Array(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,radialSegments,ringCount:rings.length});
}
