// Full-scale cross-road drainage culverts placed beneath selected road embankments.
// Pipes span the carriageway and reach both roadside outlets; elevation follows the shared terrain datum.
export function createRoadDrainagePlan(roads,{maxCulverts=8,minLength=68,bankInnerOffset=7,bankOuterOffset=27,pipeRadius=.82,pipeLength=18,seed=1,terrainHeightAt=null}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxCulverts)||maxCulverts<0||!Number.isFinite(minLength)||minLength<0||![bankInnerOffset,bankOuterOffset,pipeRadius,pipeLength].every(Number.isFinite)||bankInnerOffset<0||bankOuterOffset<=bankInnerOffset||pipeRadius<=0||pipeLength<=0||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function'))throw new RangeError('Road drainage settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxCulverts);
 const culverts=[];
 for(let index=0;index<candidates.length&&culverts.length<maxCulverts;index++){
  const road=candidates[index],side=(index+seed)%2===0?1:-1;
  const x=road.x,z=road.z;
  const crossingLength=Math.max(pipeLength,road.width+2*bankInnerOffset);
  const sampled=terrainHeightAt?terrainHeightAt(x,z):0;
  const groundElevation=Number.isFinite(sampled)?sampled:0;
  const elevation=groundElevation-pipeRadius*1.1;
  culverts.push(Object.freeze({x,z,elevation,groundElevation,yaw:road.yaw,side,pipeRadius,pipeLength:crossingLength,
   wallHeight:pipeRadius*2.5,wallWidth:Math.max(2.4,pipeRadius*3.2),wallDepth:.72,outletOffset:bankOuterOffset}));
 }
 return Object.freeze({culverts:Object.freeze(culverts),count:culverts.length});
}


// Compact gravel aprons and deterministic riprap at both ends of each culvert.
// The plan is visual dressing only; it does not claim hydraulic simulation.
export function createRoadDrainageOutletPlan(culverts,{
 terrainHeightAt=null,apronLength=5.5,apronWidth=4.8,rockCountPerOutlet=10,seed=1
}={}){
 if(!Array.isArray(culverts)|| (terrainHeightAt!==null&&typeof terrainHeightAt!=='function') ||
  ![apronLength,apronWidth].every(Number.isFinite)||apronLength<=0||apronWidth<=0||
  !Number.isInteger(rockCountPerOutlet)||rockCountPerOutlet<0||rockCountPerOutlet>24||!Number.isInteger(seed))
  throw new RangeError('Road drainage outlet settings are invalid');
 const aprons=[],stones=[];
 const random=(value,salt)=>{
  let n=Math.imul((value+1)^seed,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16)^salt)>>>0)/4294967296;
 };
 for(let culvertIndex=0;culvertIndex<culverts.length;culvertIndex++){
  const c=culverts[culvertIndex];
  if(!c||![c.x,c.z,c.yaw,c.pipeLength].every(Number.isFinite)||c.pipeLength<=0)continue;
  const axisX=Math.cos(c.yaw),axisZ=-Math.sin(c.yaw);
  for(const end of [-1,1]){
   const outletX=c.x+axisX*c.pipeLength*.5*end;
   const outletZ=c.z+axisZ*c.pipeLength*.5*end;
   const x=outletX+axisX*end*apronLength*.28;
   const z=outletZ+axisZ*end*apronLength*.28;
   const sampled=terrainHeightAt?terrainHeightAt(x,z):c.groundElevation;
   const groundY=Number.isFinite(sampled)?sampled:(Number.isFinite(c.groundElevation)?c.groundElevation:0);
   const outletIndex=culvertIndex*2+(end>0?1:0);
   aprons.push(Object.freeze({x,z,y:groundY,yaw:c.yaw,length:apronLength,width:apronWidth,culvertIndex,end}));
   for(let rock=0;rock<rockCountPerOutlet;rock++){
    const a=random(outletIndex*31+rock,0x9e3779b9),b=random(outletIndex*47+rock,0x85ebca6b),s=random(outletIndex*61+rock,0xc2b2ae35);
    const localX=(a-.5)*apronLength*.86,localZ=(b-.5)*apronWidth*.86;
    const rockX=x+axisX*localX+Math.sin(c.yaw)*localZ;
    const rockZ=z+axisZ*localX+Math.cos(c.yaw)*localZ;
    const rockY=terrainHeightAt?terrainHeightAt(rockX,rockZ):groundY;
    stones.push(Object.freeze({x:rockX,z:rockZ,y:Number.isFinite(rockY)?rockY:groundY,scale:.28+s*.42,yaw:(a+b)*Math.PI}));
   }
  }
 }
 return Object.freeze({aprons:Object.freeze(aprons),stones:Object.freeze(stones),outletCount:aprons.length,stoneCount:stones.length});
}
