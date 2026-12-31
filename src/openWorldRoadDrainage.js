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
