const BROADLEAF_LOBES=Object.freeze([
 [0,.25,0,2.75,2.65,2.7,.1],
 [-1.72,-.12,.32,2.18,2.12,2.02,1.4],
 [1.62,-.08,-.28,2.22,2.02,2.08,2.8],
 [0,-.42,1.58,1.96,1.86,1.78,3.7],
 [.18,.12,-1.48,1.98,2.12,1.92,4.6]
]);
const IRREGULAR_LOBES=Object.freeze([
 [0,.1,0,2.55,2.95,2.5,.4],
 [-1.55,-.32,.42,1.9,1.82,1.72,1.6],
 [1.42,.28,-.35,1.75,2.12,1.84,2.5],
 [-.35,.75,1.42,1.82,1.78,1.58,3.4],
 [.35,-.62,-1.52,1.7,1.95,1.72,4.3],
 [1.1,-.82,1.12,1.35,1.42,1.3,5.2]
]);

function appendEllipsoid(positions,indices,[cx,cy,cz,rx,ry,rz,phase],rings=9,segments=12){
 const top=positions.length/3;
 positions.push(cx,cy+ry,cz);
 for(let ring=1;ring<rings;ring++){
  const phi=Math.PI*ring/rings,sinPhi=Math.sin(phi),cosPhi=Math.cos(phi);
  for(let segment=0;segment<segments;segment++){
   const theta=Math.PI*2*segment/segments;
   const variation=1+.075*Math.sin(theta*3+phase)*Math.sin(phi*4+phase*.7)+.035*Math.cos(theta*5-phase*1.3);
   positions.push(
    cx+rx*sinPhi*Math.cos(theta)*variation,
    cy+ry*cosPhi*variation,
    cz+rz*sinPhi*Math.sin(theta)*variation
   );
  }
 }
 const bottom=positions.length/3;
 positions.push(cx,cy-ry,cz);
 const firstRing=top+1;
 for(let segment=0;segment<segments;segment++){
  const current=firstRing+segment,next=firstRing+(segment+1)%segments;
  indices.push(top,next,current);
 }
 for(let ring=0;ring<rings-2;ring++){
  const start=firstRing+ring*segments,nextRing=start+segments;
  for(let segment=0;segment<segments;segment++){
   const a=start+segment,b=start+(segment+1)%segments;
   const c=nextRing+segment,d=nextRing+(segment+1)%segments;
   indices.push(a,b,c,b,d,c);
  }
 }
 const lastRing=firstRing+(rings-2)*segments;
 for(let segment=0;segment<segments;segment++){
  const current=lastRing+segment,next=lastRing+(segment+1)%segments;
  indices.push(current,next,bottom);
 }
}

function appendConiferTiers(positions,indices){
 const segments=12,tierCount=7;
 for(let tier=0;tier<tierCount;tier++){
  const base=positions.length/3;
  const y=-5.1+tier*1.42,topY=y+2.22;
  const radius=4.15*(1-tier/(tierCount+.35));
  const topRadius=radius*(.43+.05*Math.sin(tier*1.7));
  for(let ring=0;ring<2;ring++)for(let segment=0;segment<segments;segment++){
   const angle=Math.PI*2*segment/segments+tier*.19;
   const wave=1+.075*Math.sin(angle*3+tier*.83)+.035*Math.cos(angle*5-tier);
   const r=(ring?topRadius:radius)*wave;
   const branchTip=(ring?0:.18*Math.sin(angle*4+tier));
   positions.push(Math.cos(angle)*r+branchTip,ring?topY:y,Math.sin(angle)*r-branchTip*.55);
  }
  for(let segment=0;segment<segments;segment++){
   const a=base+segment,b=base+(segment+1)%segments,c=base+segments+segment,d=base+segments+(segment+1)%segments;
   indices.push(a,c,b,b,c,d);
  }
  // Small, uneven branch-tip facets break the perfectly smooth tier silhouette.
  for(let segment=0;segment<segments;segment++){
   const angle=Math.PI*2*segment/segments+tier*.19;
   const radiusTip=radius*(.82+.1*Math.sin(angle*3+tier));
   const tip=positions.length/3;
   positions.push(Math.cos(angle)*radiusTip,y+1.15+Math.sin(angle*2+tier)*.13,Math.sin(angle)*radiusTip);
   indices.push(base+segment,base+(segment+1)%segments,tip);
  }
 }
}

export function createOrganicTreeCanopyGeometryData(variant=0){
 const positions=[],indices=[];
 if(variant===1)appendConiferTiers(positions,indices);
 else{
  const lobes=variant===0?BROADLEAF_LOBES:IRREGULAR_LOBES;
  for(const lobe of lobes)appendEllipsoid(positions,indices,lobe,variant===0?8:7,variant===0?12:11);
 }
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<positions.length;i+=3)for(let axis=0;axis<3;axis++){
  const value=positions[i+axis];min[axis]=Math.min(min[axis],value);max[axis]=Math.max(max[axis],value);
 }
 return Object.freeze({
  variant:variant===0||variant===1?variant:2,
  positions:new Float32Array(positions),
  indices:new Uint32Array(indices),
  bounds:Object.freeze({min:Object.freeze(min),max:Object.freeze(max)})
 });
}


/** Low, overlapping shrub lobes with a wider base and an uneven top line. */
export function createOrganicShrubGeometryData(){
 const positions=[],indices=[];
 const lobes=[
  [0,.58,0,.78,.62,.72,.2],
  [-.48,.43,.22,.56,.48,.55,1.2],
  [.5,.46,-.2,.58,.46,.52,2.3],
  [0,.78,.48,.5,.42,.45,3.1]
 ];
 for(const lobe of lobes)appendEllipsoid(positions,indices,lobe,7,10);
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<positions.length;i+=3)for(let axis=0;axis<3;axis++){
  min[axis]=Math.min(min[axis],positions[i+axis]);
  max[axis]=Math.max(max[axis],positions[i+axis]);
 }
 return Object.freeze({
  positions:new Float32Array(positions),
  indices:new Uint32Array(indices),
  vertexCount:positions.length/3,
  triangleCount:indices.length/3,
  bounds:Object.freeze({min:Object.freeze(min),max:Object.freeze(max)})
 });
}
