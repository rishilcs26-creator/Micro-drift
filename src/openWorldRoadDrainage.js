// Full-scale roadside drainage culverts placed within selected earthwork banks.
// Optional terrain sampling keeps the pipe and both headwalls on the same regional
// height field used by the player and autonomous QA fleet.
export function createRoadDrainagePlan(roads,{maxCulverts=8,minLength=68,bankInnerOffset=7,bankOuterOffset=27,pipeRadius=.82,pipeLength=18,seed=1,terrainHeightAt=null}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxCulverts)||maxCulverts<0||!Number.isFinite(minLength)||minLength<0||![bankInnerOffset,bankOuterOffset,pipeRadius,pipeLength].every(Number.isFinite)||bankInnerOffset<0||bankOuterOffset<=bankInnerOffset||pipeRadius<=0||pipeLength<=0||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function'))throw new RangeError('Road drainage settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxCulverts);
 const culverts=[];
 for(let index=0;index<candidates.length&&culverts.length<maxCulverts;index++){
  const road=candidates[index],side=(index+seed)%2===0?1:-1,offset=road.width*.5+(bankInnerOffset+bankOuterOffset)*.5;
  const x=road.x+Math.cos(road.yaw)*side*offset,z=road.z-Math.sin(road.yaw)*side*offset;
  const sampled=terrainHeightAt?terrainHeightAt(x,z):0;
  const elevation=Number.isFinite(sampled)?sampled:0;
  culverts.push(Object.freeze({x,z,elevation,yaw:road.yaw,side,pipeRadius,pipeLength,
   wallHeight:pipeRadius*2.5,wallWidth:pipeLength*.62,wallDepth:.72,outletOffset:bankOuterOffset}));
 }
 return Object.freeze({culverts:Object.freeze(culverts),count:culverts.length});
}
