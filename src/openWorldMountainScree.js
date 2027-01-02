// Deterministic, terrain-conforming scree fans for steep alpine transition slopes.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const unit=n=>{const x=Math.sin(n*157.31+91.7)*43758.5453;return x-Math.floor(x);};
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function createMountainScreePlan({terrain=[],peaks=[],roads=[],roadIndex=null,innerRadius=1350,outerRadius=3650,angularSegments=384,radialSegments=64,seed=1,count=420,roadClearance=20,rockClearance=34,minSlope=17,maxSlope=43}={}){
 if(!Array.isArray(terrain)||!Array.isArray(peaks)||!Array.isArray(roads)||!Number.isFinite(seed)||!Number.isInteger(count)||count<0||count>900||![innerRadius,outerRadius,roadClearance,rockClearance,minSlope,maxSlope].every(Number.isFinite)||innerRadius<0||outerRadius<=innerRadius||roadClearance<0||roadClearance>64||rockClearance<0||minSlope<0||maxSlope<=minSlope||maxSlope>85||!Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||(roadIndex&&typeof roadIndex.isClear!=='function'))throw new RangeError('Mountain scree settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain scree road descriptors are invalid');
 const expected=(radialSegments+1)*(angularSegments+1)*3;
 if(terrain.length!==expected||!Array.from(terrain).every(Number.isFinite))throw new RangeError('Mountain scree terrain grid is invalid');
 const surfacePlan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
 const safety=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 const validPeaks=peaks.filter(p=>p&&[p.x,p.z,p.width,p.height].every(Number.isFinite)&&p.width>0&&p.height>0);
 const fans=validPeaks.map((p,i)=>{const angle=Math.atan2(p.z,p.x),radius=Math.hypot(p.x,p.z);return{x:p.x,z:p.z,angle,radius,width:Math.max(100,p.width*.85),seed:seed*71+i*997};});
 const stones=[];
 for(let i=0;i<count*36&&stones.length<count;i++){
  const fan=fans[Math.floor(unit(seed*19+i*13)*Math.max(1,fans.length))];if(!fan)break;
  const lateral=(unit(seed*31+i*17)-.5)*fan.width*2.8;
  const down=55+unit(seed*47+i*23)*Math.min(430,fan.width*2.4);
  const x=fan.x+Math.cos(fan.angle)*down-Math.sin(fan.angle)*lateral;
  const z=fan.z+Math.sin(fan.angle)*down+Math.cos(fan.angle)*lateral;
  const radius=Math.hypot(x,z);if(radius<innerRadius||radius>outerRadius)continue;
  const surface=sampleContinuousMountainBeltSurface(surfacePlan,x,z);if(!surface||surface.slope<minSlope||surface.slope>maxSlope)continue;
  if(!safety.isClear(x,z,roadClearance)||validPeaks.some(p=>Math.hypot(x-p.x,z-p.z)<p.width*.7+rockClearance))continue;
  const fanDistance=Math.hypot(lateral,down-fan.width*.9),density=smooth(1-fanDistance/(fan.width*3.8));
  if(unit(seed*61+i*29)>density*.82)continue;
  const size=.48+unit(seed*73+i*31)*1.32;
  stones.push(Object.freeze({x,y:surface.height,z,normalX:surface.normalX,normalY:surface.normalY,normalZ:surface.normalZ,scaleX:size*(.8+unit(i+seed)*.5),scaleY:size*(.42+unit(i*3+seed)*.32),scaleZ:size*(.72+unit(i*7+seed)*.6),rotation:unit(i*11+seed)*Math.PI*2,variant:Math.floor(unit(i*17+seed)*4)}));
 }
 return Object.freeze({stones:Object.freeze(stones),count:stones.length,requestedCount:count,fanCount:fans.length});
}
