// Full-scale open-world lane markings. Visual-only meshes sit just above the asphalt ribbon.
const validRoad=road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>0&&road.width>4;
export function createOpenWorldRoadMarkingPlan(roads,{maxRoads=8,minLength=45,dashLength=5,dashGap=13,edgeInset=.62,edgeSegmentLength=22,maxMarks=720}={}){
 if(!Array.isArray(roads)||![minLength,dashLength,dashGap,edgeInset,edgeSegmentLength].every(Number.isFinite)||minLength<0||dashLength<=0||dashGap<0||edgeInset<0||edgeSegmentLength<2||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isInteger(maxMarks)||maxMarks<0||maxMarks>3000)throw new RangeError('Road marking settings are invalid');
 const selected=roads.filter(r=>validRoad(r)&&r.length>=minLength).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const centre=[],edges=[];
 for(let source=0;source<selected.length;source++){
  const road=selected[source],half=road.width*.5;
  for(let along=-road.length*.5+dashLength*.5;along<road.length*.5-dashLength*.25;along+=dashLength+dashGap){
   const x=road.x+Math.sin(road.yaw)*along,z=road.z+Math.cos(road.yaw)*along;
   centre.push(Object.freeze({x,z,yaw:road.yaw,length:Math.min(dashLength,road.length*.5-along),width:.16,source}));
  }
  const count=Math.max(1,Math.ceil(road.length/edgeSegmentLength)),length=road.length/count;
  for(let i=0;i<count;i++){
   const along=-road.length*.5+(i+.5)*length;
   for(const side of [-1,1]){
    const lateral=side*(half-edgeInset);
    edges.push(Object.freeze({x:road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*lateral,z:road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*lateral,yaw:road.yaw,length,width:.14,source,side}));
   }
  }
 }
 const trim=(items,limit)=>items.slice(0,limit);
 return Object.freeze({centre:Object.freeze(trim(centre,maxMarks)),edges:Object.freeze(trim(edges,Math.max(0,maxMarks-centre.length))),roadCount:selected.length});
}
