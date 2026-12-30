// Full-scale roadside cut banks: broad, tapered terrain faces beside long free-drive roads.
// Geometry is visual-only and deliberately leaves the asphalt and shoulder clear.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};
export function createOpenWorldRoadCuttingPlan(roads,{maxRoads=8,minLength=54,innerOffset=7,crestOffset=18,outerOffset=27,segmentsPerRoad=12,seed=1,maxHeight=5.2,heightAt=()=>0,baseOffset=-.115}={}){
 if(!Array.isArray(roads)||typeof heightAt!=='function'||!Number.isFinite(baseOffset)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||![innerOffset,crestOffset,outerOffset,maxHeight].every(Number.isFinite)||innerOffset<0||crestOffset<=innerOffset||outerOffset<=crestOffset||maxHeight<0||!Number.isInteger(segmentsPerRoad)||segmentsPerRoad<2||segmentsPerRoad>64)throw new RangeError('Road cutting settings are invalid');
 const candidates=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>=minLength&&road.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const positions=[],indices=[],banks=[];
 for(let roadIndex=0;roadIndex<candidates.length;roadIndex++){
  const road=candidates[roadIndex],half=road.width*.5,base= -.115;
  for(const side of [-1,1]){
   const start=positions.length/3;
   for(let station=0;station<=segmentsPerRoad;station++){
    const t=station/segmentsPerRoad,along=(t-.5)*road.length;
    const taper=smooth(Math.min(t/.18,(1-t)/.18));
    const wave=.78+.22*Math.sin((roadIndex+1)*1.71+seed*.13+t*Math.PI*2);
    const height=maxHeight*(.56+.44*wave)*taper;
    for(const [offset,level] of [[half+innerOffset,0],[half+crestOffset,1],[half+outerOffset,.72]]){
     const lateral=side*offset,x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral;
     const terrainHeight=heightAt(x,z);
     positions.push(x,(Number.isFinite(terrainHeight)?terrainHeight:0)+baseOffset+height*level,z);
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
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),banks:Object.freeze(banks),roadCount:candidates.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
