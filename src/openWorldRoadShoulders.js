// Repeated tactile rumble strips on the paved shoulder, outside the asphalt edge.
const validRoad=r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>8;
export function createRoadShoulderRumblePlan(roads,{maxRoads=6,minLength=65,spacing=4.5,barLength=.72,barWidth=.42,edgeOffset=.52,maxBars=360}={}){
 if(!Array.isArray(roads)||![minLength,spacing,barLength,barWidth,edgeOffset].every(Number.isFinite)||minLength<0||spacing<1||barLength<=0||barWidth<=0||edgeOffset<0||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isInteger(maxBars)||maxBars<0||maxBars>1200)throw new RangeError('Rumble strip settings are invalid');
 const selected=roads.filter(r=>validRoad(r)&&r.length>=minLength).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const bars=[];
 for(let source=0;source<selected.length;source++){
  const road=selected[source],half=road.width*.5;
  const count=Math.max(1,Math.floor((road.length-barLength)/spacing)+1);
  for(let i=0;i<count;i++){
   const along=-road.length*.5+barLength*.5+i*spacing;
   for(const side of [-1,1]){
    const lateral=side*(half+edgeOffset);
    bars.push(Object.freeze({
     x:road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,
     z:road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral,
     yaw:road.yaw+Math.PI*.5,width:barWidth,length:barLength,source,side,
     asphaltClearance:edgeOffset-barWidth*.5
    }));
   }
  }
 }
 return Object.freeze(bars.slice(0,maxBars));
}
