const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const random01=(seed)=>{let value=Math.imul(seed^0x9e3779b9,0x85ebca6b);value^=value>>>13;value=Math.imul(value,0xc2b2ae35);value^=value>>>16;return (value>>>0)/4294967296;};

/**
 * Builds one reusable grass clump from tapered, segmented blade ribbons.
 * A clump is instanced once, keeping the whole field to one draw call.
 */
export function createGrassTuftGeometryData({bladeCount=8,segments=3,seed=1}={}){
 if(!Number.isInteger(bladeCount)||bladeCount<3||bladeCount>12)throw new RangeError('Grass blade count must be between 3 and 12');
 if(!Number.isInteger(segments)||segments<2||segments>5)throw new RangeError('Grass blade segments must be between 2 and 5');
 if(!Number.isInteger(seed))throw new TypeError('Grass geometry seed must be an integer');
 const positions=[],indices=[];
 for(let blade=0;blade<bladeCount;blade++){
  const key=seed+blade*7919,phase=random01(key)*Math.PI*2;
  const angle=blade/bladeCount*Math.PI*2+phase*.16;
  const dx=Math.cos(angle),dz=Math.sin(angle),px=-dz,pz=dx;
  const height=.34+random01(key+17)*.30;
  const width=.022+random01(key+31)*.014;
  const lean=.045+random01(key+47)*.11;
  const rootRadius=.012+random01(key+61)*.025;
  for(let segment=0;segment<segments;segment++){
   const t0=segment/segments,t1=(segment+1)/segments;
   const center=(t)=>{
    const bend=lean*t*t;
    return [dx*(rootRadius+bend),height*t,dz*(rootRadius+bend)];
   };
   const c0=center(t0),c1=center(t1);
   const w0=width*(1-t0)*.5+.0012,w1=width*(1-t1)*.5+.00045;
   const base=positions.length/3;
   positions.push(
    c0[0]+px*w0,c0[1],c0[2]+pz*w0,
    c0[0]-px*w0,c0[1],c0[2]-pz*w0,
    c1[0]+px*w1,c1[1],c1[2]+pz*w1,
    c1[0]-px*w1,c1[1],c1[2]-pz*w1
   );
   indices.push(base,base+2,base+1,base+1,base+2,base+3);
  }
 }
 return Object.freeze({
  bladeCount,segments,
  positions:new Float32Array(positions),
  indices:new Uint32Array(indices),
  vertexCount:positions.length/3,
  triangleCount:indices.length/3
 });
}
