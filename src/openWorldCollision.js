// Physical obstacle footprints for the open-world vehicle solver.
import { minimumRoadEnvelopeDistance } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
// The engine resolves these as capsules (segments) and circles in world X/Z.
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const pushSegment=(segments,a,b,radius=.35)=>{
 if(!finitePoint(a)||!finitePoint(b)||!Number.isFinite(radius)||radius<0)return;
 if(Math.hypot(b.x-a.x,b.z-a.z)<.05)return;
 segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius}));
};
export function createOpenWorldObstacleColliders({trees=[],buildings=[],rocks=[],ridges=[],roads=[],mountainInnerRadius=1350,mountainOuterRadius=3650,mountainSegments=384,mountainGateClearance=64}={}){
 if(![trees,buildings,rocks,ridges,roads].every(Array.isArray))throw new TypeError('Open-world obstacle plans must be arrays');
 if(!Number.isFinite(mountainInnerRadius)||!Number.isFinite(mountainOuterRadius)||mountainInnerRadius<500||mountainOuterRadius<=mountainInnerRadius||!Number.isInteger(mountainSegments)||mountainSegments<48||mountainSegments>512||!Number.isFinite(mountainGateClearance)||mountainGateClearance<0||mountainGateClearance>180)throw new RangeError('Mountain collision boundary settings are invalid');
 const segments=[],circles=[];
 for(const tree of trees){
  if(!tree||![tree.x,tree.z,tree.scale].every(Number.isFinite)||tree.scale<=0)continue;
  const radius=Math.max(.45,.58*tree.scale);
  // Fail closed: malformed or externally supplied plans cannot place a trunk in a drivable road envelope.
  if(minimumRoadEnvelopeDistance(tree.x,tree.z,roads)<radius+3)continue;
  circles.push(Object.freeze({x:tree.x,z:tree.z,radius,kind:'tree'}));
 }
 for(const rock of rocks){
  if(!rock||![rock.x,rock.z,rock.scaleX,rock.scaleZ].every(Number.isFinite)||rock.scaleX<=0||rock.scaleZ<=0)continue;
  const radius=Math.max(.7,Math.max(rock.scaleX,rock.scaleZ)*.82);
  // Keep the complete conservative rock footprint outside the road plus a small vehicle margin.
  if(minimumRoadEnvelopeDistance(rock.x,rock.z,roads)<radius+3)continue;
  circles.push(Object.freeze({x:rock.x,z:rock.z,radius,kind:'rock'}));
 }
 for(const ridge of ridges){
  if(!ridge||![ridge.angle,ridge.radius,ridge.width].every(Number.isFinite)||ridge.radius<=0||ridge.width<=0)continue;
  const x=Math.cos(ridge.angle)*ridge.radius,z=Math.sin(ridge.angle)*ridge.radius,radius=ridge.width*1.8;
  // Ridge collision is omitted where a mapped road cuts through the visual ridge band.
  if(minimumRoadEnvelopeDistance(x,z,roads)<radius+14)continue;
  circles.push(Object.freeze({x,z,radius,kind:'mountain-ridge'}));
 }
 for(const building of buildings){
  if(!building||![building.x,building.z,building.yaw,building.width,building.depth].every(Number.isFinite)||building.width<=0||building.depth<=0)continue;
  const c=Math.cos(building.yaw),s=Math.sin(building.yaw),hw=building.width*.5+1,hd=building.depth*.5+1.75;
  // Match the visible plinth/roof and forward canopy: 1 m side/rear overhang, 2.5 m front overhang.
  const point=(along,side)=>({x:building.x+(along+.75)*s+side*c,z:building.z+(along+.75)*c-side*s});
  const corners=[point(-hd,-hw),point(-hd,hw),point(hd,hw),point(hd,-hw)];
  for(let i=0;i<4;i++)pushSegment(segments,corners[i],corners[(i+1)%4],.42);
 }
 // Continuous mountain-belt edges are solid boundaries, not a visual-only backdrop.
 for(const radius of [mountainInnerRadius,mountainOuterRadius]){
  let previous=null;
  for(let i=0;i<=mountainSegments;i++){
   const angle=i/mountainSegments*Math.PI*2,point={x:Math.cos(angle)*radius,z:Math.sin(angle)*radius};
   if(previous){
    const midX=(previous.x+point.x)*.5,midZ=(previous.z+point.z)*.5;
    // Keep deliberate gates through the inner mountain belt wherever roads cross it.
    if(radius!==mountainInnerRadius||minimumRoadEnvelopeDistance(midX,midZ,roads)>=mountainGateClearance)pushSegment(segments,previous,point,.8);
   }
   previous=point;
  }
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze(circles),counts:Object.freeze({trees:trees.length,buildings:buildings.length,rocks:rocks.length,ridges:ridges.length,mountainBoundarySegments:mountainSegments*2}),total:segments.length+circles.length});
}
