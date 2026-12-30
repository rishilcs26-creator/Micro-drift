// Build 461: extend every destination beyond its first regional orbital roads.
// Adds a second, outer circulation belt and twelve long radial connectors.
// Road descriptors use the same world-space contract as buildOpenWorldGeometry.
const TAU=Math.PI*2;
const MAP_IDS=Object.freeze(['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']);
const MAP_PHASES=Object.freeze({desk:.08,pencil:.22,domino:.34,watch:.47,painter:.58,vinyl:.69,carpenter:.79,scholar:.91,mechanic:1.02,breakfast:1.13,attic:1.24});
const finiteRoad=road=>road&&[road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)&&road.length>0&&road.width>0;
export function createOuterRegionalRoadPlan({mapId='desk',innerRadius=1040,outerRadius=1760,segments=32,spokeCount=12}={}){
 if(!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<500||outerRadius<=innerRadius)throw new RangeError('Regional network radii are invalid');
 if(!Number.isInteger(segments)||segments<24||segments>96||!Number.isInteger(spokeCount)||spokeCount<8||spokeCount>24)throw new RangeError('Regional network topology is invalid');
 const mapIndex=Math.max(0,MAP_IDS.indexOf(mapId)),phase=MAP_PHASES[mapId]??0,points=Array.from({length:segments},(_,i)=>{const angle=i/segments*TAU+phase,radius=outerRadius+Math.sin(angle*3+phase*7)*28+Math.cos(angle*5-phase)*13;return [Math.cos(angle)*radius,Math.sin(angle)*radius];});
 const roads=[],ribbons=[];
 const append=(a,b,width=9.2)=>{const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<1)return;roads.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,length,width,yaw:Math.atan2(dx,dz)});};
 const loop=[...points,points[0]];ribbons.push(loop);for(let i=0;i<points.length;i++)append(points[i],points[(i+1)%points.length],10.2);
 const spokes=[];
 for(let i=0;i<spokeCount;i++){
  const innerAngle=i/spokeCount*TAU+phase,outerIndex=Math.round(i/spokeCount*segments)%segments;
  const start=[Math.cos(innerAngle)*innerRadius,Math.sin(innerAngle)*innerRadius],end=points[outerIndex];
  spokes.push([start,end]);ribbons.push([start,end]);append(start,end,9.2);
 }
 return Object.freeze({roads:Object.freeze(roads),ribbons:Object.freeze(ribbons),points:Object.freeze(points.map(p=>Object.freeze(p))),spokes:Object.freeze(spokes.map(p=>Object.freeze(p.map(q=>Object.freeze(q))))),innerRadius,outerRadius,loopSegments:segments,spokeCount,connected:true});
}
export function extendOpenWorldRegionalNetwork({layout,mapId='desk'}={}){
 if(!layout||!Array.isArray(layout.roads)||!Array.isArray(layout.ribbons))throw new TypeError('A mutable open-world road layout is required');
 if(layout.regionalNetwork?.outerRadius>=1760)return layout.regionalNetwork;
 const plan=createOuterRegionalRoadPlan({mapId});
 for(const road of plan.roads){if(!finiteRoad(road))throw new Error('Generated regional road is invalid');layout.roads.push(road);}
 layout.ribbons.push(...plan.ribbons);
 layout.regionalNetwork=Object.freeze({...layout.regionalNetwork,outerRadius:plan.outerRadius,outerLoopSegments:plan.loopSegments,outerRadialConnections:plan.spokeCount,totalRoadSegments:(layout.regionalNetwork?.roadSegments||0)+plan.roads.length,connected:true});
 return layout.regionalNetwork;
}
