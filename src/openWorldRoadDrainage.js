// Full-scale roadside drainage culverts placed within selected earthwork banks.
export function createRoadDrainagePlan(roads,{maxCulverts=8,minLength=68,bankInnerOffset=7,bankOuterOffset=27,pipeRadius=.82,pipeLength=18,seed=1,heightAt=()=>0,baseOffset=-.04}={}){
 if(!Array.isArray(roads)||typeof heightAt!=='function'||!Number.isFinite(baseOffset)||!Number.isInteger(maxCulverts)||maxCulverts<0||!Number.isFinite(minLength)||minLength<0||![bankInnerOffset,bankOuterOffset,pipeRadius,pipeLength].every(Number.isFinite)||bankInnerOffset<0||bankOuterOffset<=bankInnerOffset||pipeRadius<=0||pipeLength<=0)throw new RangeError('Road drainage settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxCulverts);
 const culverts=[];
 for(let index=0;index<candidates.length&&culverts.length<maxCulverts;index++){
  const road=candidates[index],side=(index+seed)%2===0?1:-1,offset=road.width*.5+(bankInnerOffset+bankOuterOffset)*.5;
  const x=road.x+Math.cos(road.yaw)*side*offset,z=road.z-Math.sin(road.yaw)*side*offset;
  const sampledHeight=heightAt(x,z);
  culverts.push(Object.freeze({
   x,z,y:(Number.isFinite(sampledHeight)?sampledHeight:0)+baseOffset,
   yaw:road.yaw,side,pipeRadius,pipeLength,
   wallHeight:pipeRadius*2.5,wallWidth:pipeLength*.62,wallDepth:.72,
   outletOffset:bankOuterOffset
  }));
 }
 return Object.freeze({culverts:Object.freeze(culverts),count:culverts.length});
}
