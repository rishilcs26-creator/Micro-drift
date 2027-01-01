// Full-scale roadside cut banks: broad, tapered terrain faces beside long free-drive roads.
// Cut-bank and exposed-strata meshes share one deterministic profile function.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};
export function sampleRoadCutBankProfile({road,roadIndex=0,t,offset,seed=1,maxHeight=5.2,innerOffset=7,crestOffset=18,outerOffset=27}={}){
 if(!road||![road.x,road.z,road.yaw,road.length,road.width,roadIndex,t,offset,seed,maxHeight,innerOffset,crestOffset,outerOffset].every(Number.isFinite)||roadIndex<0||t<0||t>1||maxHeight<0||innerOffset<0||crestOffset<=innerOffset||outerOffset<=crestOffset)throw new RangeError('Road cut-bank profile inputs are invalid');
 const taper=smooth(Math.min(t/.18,(1-t)/.18));
 const wave=.78+.22*Math.sin((roadIndex+1)*1.71+seed*.13+t*Math.PI*2);
 const bankLevel=offset<=crestOffset?clamp((offset-innerOffset)/(crestOffset-innerOffset),0,1):1-.28*clamp((offset-crestOffset)/(outerOffset-crestOffset),0,1);
 return Object.freeze({height:maxHeight*(.56+.44*wave)*taper*bankLevel,taper,wave,bankLevel});
}
export function createOpenWorldRoadCuttingPlan(roads,{maxRoads=8,minLength=54,innerOffset=7,crestOffset=18,outerOffset=27,segmentsPerRoad=12,seed=1,maxHeight=5.2,heightAt=()=>0,baseOffset=-.115,fallbackHeight=0}={}){
 if(!Array.isArray(roads)||typeof heightAt!=='function'||!Number.isFinite(baseOffset)||!Number.isFinite(fallbackHeight)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||![innerOffset,crestOffset,outerOffset,maxHeight].every(Number.isFinite)||innerOffset<0||crestOffset<=innerOffset||outerOffset<=crestOffset||maxHeight<0||!Number.isInteger(segmentsPerRoad)||segmentsPerRoad<2||segmentsPerRoad>64)throw new RangeError('Road cutting settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const positions=[],indices=[],banks=[];
 let validSamples=0,invalidSamples=0,minHeight=Infinity,maxHeightSample=-Infinity;
 for(let roadIndex=0;roadIndex<candidates.length;roadIndex++){
  const road=candidates[roadIndex],half=road.width*.5;
  for(const side of [-1,1]){
   const start=positions.length/3;
   for(let station=0;station<=segmentsPerRoad;station++){
    const t=station/segmentsPerRoad,along=(t-.5)*road.length;
    for(const [offset,profileOffset] of [[half+innerOffset,innerOffset],[half+crestOffset,crestOffset],[half+outerOffset,outerOffset]]){
     const lateral=side*offset,x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral;
     const sampled=heightAt(x,z),valid=Number.isFinite(sampled),terrainHeight=valid?sampled:fallbackHeight;
     if(valid)validSamples++;else invalidSamples++;
     const profile=sampleRoadCutBankProfile({road,roadIndex,t,offset:profileOffset,seed,maxHeight,innerOffset,crestOffset,outerOffset});
     const y=terrainHeight+baseOffset+profile.height;
     minHeight=Math.min(minHeight,y);maxHeightSample=Math.max(maxHeightSample,y);
     positions.push(x,y,z);
    }
   }
   for(let station=0;station<segmentsPerRoad;station++){
    const row=start+station*3,next=row+3;
    for(let band=0;band<2;band++){
     const a=row+band,b=a+1,c=next+band,d=c+1;
     if(side===1)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
    }
   }
   banks.push(Object.freeze({roadIndex,side,vertexStart:start,vertexCount:(segmentsPerRoad+1)*3,height:maxHeight}));
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),banks:Object.freeze(banks),roadCount:candidates.length,vertexCount:positions.length/3,triangleCount:indices.length/3,validSamples,invalidSamples,minHeight:positions.length?minHeight:null,maxHeight:positions.length?maxHeightSample:null});
}
