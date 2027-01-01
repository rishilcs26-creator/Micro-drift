// Layered exposed geology on full-scale roadside cut banks.
// Strata query the exact same lateral/longitudinal profile as the underlying bank mesh.
import { sampleRoadCutBankProfile } from './openWorldRoadCuttings.js?v=build-286-shared-road-cut-profile-1';
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function createRoadCutGeologyPlan(roads,{maxRoads=6,minLength=62,innerOffset=18,outerOffset=27,segmentsPerRoad=18,seed=1,maxHeight=5.2,layers=3,heightAt=()=>0,baseOffset=-.115,fallbackHeight=0,bankInnerOffset=7,bankCrestOffset=18,bankOuterOffset=27,seamRelief=.055}={}){
 if(!Array.isArray(roads)||typeof heightAt!=='function'||!Number.isFinite(baseOffset)||!Number.isFinite(fallbackHeight)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||![innerOffset,outerOffset,maxHeight,bankInnerOffset,bankCrestOffset,bankOuterOffset,seamRelief].every(Number.isFinite)||innerOffset<bankCrestOffset||outerOffset<=innerOffset||bankInnerOffset<0||bankCrestOffset<=bankInnerOffset||bankOuterOffset<=bankCrestOffset||outerOffset>bankOuterOffset||seamRelief<0||maxHeight<0||!Number.isInteger(segmentsPerRoad)||segmentsPerRoad<2||segmentsPerRoad>96||!Number.isInteger(layers)||layers<1||layers>6)throw new RangeError('Road geology settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const positions=[],indices=[],bands=[];
 let validSamples=0,invalidSamples=0,minHeight=Infinity,maxHeightSample=-Infinity;
 for(let roadIndex=0;roadIndex<candidates.length;roadIndex++){
  const road=candidates[roadIndex],half=road.width*.5;
  for(const side of [-1,1])for(let layer=0;layer<layers;layer++){
   const start=positions.length/3,centre=.14+(layer+.5)*(.72/layers),bandWidth=Math.min(.62,(outerOffset-innerOffset)*.12);
   for(let station=0;station<=segmentsPerRoad;station++){
    const t=station/segmentsPerRoad,along=(t-.5)*road.length;
    const seam=.055*Math.sin(t*road.length*.19+layer*1.7+seed);
    for(const edge of [-1,1]){
     const fraction=clamp(centre+edge*bandWidth/(2*(outerOffset-innerOffset)),0,1);
     const bankOffset=innerOffset+(outerOffset-innerOffset)*fraction;
     const offset=half+bankOffset,lateral=side*offset;
     const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral;
     const sampled=heightAt(x,z),valid=Number.isFinite(sampled),terrainHeight=valid?sampled:fallbackHeight;
     if(valid)validSamples++;else invalidSamples++;
     const profile=sampleRoadCutBankProfile({road,roadIndex,t,offset:bankOffset,seed,maxHeight,innerOffset:bankInnerOffset,crestOffset:bankCrestOffset,outerOffset:bankOuterOffset});
     const y=terrainHeight+baseOffset+profile.height+seam;
     minHeight=Math.min(minHeight,y);maxHeightSample=Math.max(maxHeightSample,y);
     positions.push(x,y,z);
    }
   }
   for(let station=0;station<segmentsPerRoad;station++){
    const a=start+station*2,b=a+1,c=a+2,d=c+1;
    if(side===1)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
   }
   bands.push(Object.freeze({roadIndex,side,layer,vertexStart:start,vertexCount:(segmentsPerRoad+1)*2}));
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),bands:Object.freeze(bands),roadCount:candidates.length,vertexCount:positions.length/3,triangleCount:indices.length/3,validSamples,invalidSamples,minHeight:positions.length?minHeight:null,maxHeight:positions.length?maxHeightSample:null});
}
