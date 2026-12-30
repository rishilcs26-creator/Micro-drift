// Broad, rolling foothills soften the transition from the playable landscape to distant mountain massifs.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
import { distanceToRoadEnvelope } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
export function createContinuousMountainBeltPlan({peaks=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,baseHeight=18,radialSpread=310,angularSpread=1.15,geologyAmplitude=9,blendPower=3.2,foothillLift=34,foothillStart=.025,foothillEnd=.56,valleyDepth=11,roads=[],roadClearance=34,roadBlend=76}={}){
 if(!Array.isArray(peaks)||!peaks.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<500||outerRadius<=innerRadius||
 !Number.isInteger(angularSegments)||angularSegments<48||angularSegments>512||!Number.isInteger(radialSegments)||radialSegments<6||radialSegments>96||
 !Number.isFinite(baseHeight)||baseHeight<0||!Number.isFinite(radialSpread)||radialSpread<=0||!Number.isFinite(angularSpread)||angularSpread<=0||
 !Number.isFinite(geologyAmplitude)||geologyAmplitude<0||geologyAmplitude>35||!Number.isFinite(blendPower)||blendPower<1||blendPower>8||
 !Number.isFinite(foothillLift)||foothillLift<0||foothillLift>80||!Number.isFinite(foothillStart)||!Number.isFinite(foothillEnd)||foothillStart<0||foothillEnd>1||foothillEnd<=foothillStart||
 !Number.isFinite(valleyDepth)||valleyDepth<0||valleyDepth>30||!Array.isArray(roads)||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(roadBlend)||roadBlend<=0)throw new RangeError('Mountain belt settings are invalid');
 const valid=peaks.filter(p=>p&&[p.x,p.z,p.height,p.width].every(Number.isFinite)&&p.height>0&&p.width>0).map(p=>({...p,angle:Math.atan2(p.z,p.x),radius:Math.hypot(p.x,p.z)}));
 if(!valid.length)throw new RangeError('Mountain belt requires valid peaks');
 const positions=[],indices=[],step=(outerRadius-innerRadius)/radialSegments;
 const cellRadius=Math.hypot(step*.5,outerRadius*Math.PI/angularSegments),flatRoadClearance=roadClearance+2*cellRadius,queryMargin=flatRoadClearance+roadBlend+1,roadCellSize=128,roadIndex=new Map();
 const validRoads=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>0&&road.width>0);
 const cellKey=(x,z)=>Math.floor(x/roadCellSize)+','+Math.floor(z/roadCellSize);
 for(const road of validRoads){
  const alongX=Math.abs(Math.sin(road.yaw))*road.length*.5,lateralX=Math.abs(Math.cos(road.yaw))*road.width*.5;
  const alongZ=Math.abs(Math.cos(road.yaw))*road.length*.5,lateralZ=Math.abs(Math.sin(road.yaw))*road.width*.5;
  const minX=Math.floor((road.x-alongX-lateralX-queryMargin)/roadCellSize),maxX=Math.floor((road.x+alongX+lateralX+queryMargin)/roadCellSize);
  const minZ=Math.floor((road.z-alongZ-lateralZ-queryMargin)/roadCellSize),maxZ=Math.floor((road.z+alongZ+lateralZ+queryMargin)/roadCellSize);
  for(let cz=minZ;cz<=maxZ;cz++)for(let cx=minX;cx<=maxX;cx++){
   const key=cx+','+cz;let bucket=roadIndex.get(key);if(!bucket){bucket=[];roadIndex.set(key,bucket);}bucket.push(road);
  }
 }
 let roadCandidateChecks=0;
 for(let ri=0;ri<=radialSegments;ri++){
  const radius=innerRadius+ri*step,t=ri/radialSegments;
  const edgeFade=Math.min(1,Math.max(0,(radius-innerRadius)/240),Math.max(0,(outerRadius-radius)/320));
  const foothillT=smooth((t-foothillStart)/(foothillEnd-foothillStart));
  const foothillProfile=Math.sin(Math.PI*foothillT);
  for(let ai=0;ai<=angularSegments;ai++){
   const angle=ai/angularSegments*Math.PI*2;
   let ridgePower=0;
   for(const peak of valid){
    const da=wrapAngle(angle-peak.angle),angularSigma=Math.max(.018,(peak.width/peak.radius)*angularSpread);
    const angular=Math.exp(-.5*(da/angularSigma)**2),radial=Math.exp(-.5*((radius-peak.radius)/radialSpread)**2);
    ridgePower+=Math.pow(peak.height*angular*radial,blendPower);
   }
   const ridge=Math.pow(ridgePower,1/blendPower);
   const broad=(Math.sin(angle*5+.7)+Math.cos(angle*9-1.2))*.5;
   const valleyWave=Math.sin(angle*3+radius*.0017)*Math.cos(angle*4-radius*.0011);
   const geology=(Math.sin(angle*17+radius*.006)*.52+Math.cos(angle*23-radius*.004)*.48)*geologyAmplitude;
   const foothill=baseHeight*(.72+.28*broad)+foothillLift*foothillProfile*(.82+.18*broad);
   const valley=valleyDepth*Math.max(0,-valleyWave)*foothillProfile;
   const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
   let nearest=Infinity;for(const road of roadIndex.get(cellKey(x,z))||[]){roadCandidateChecks++;nearest=Math.min(nearest,distanceToRoadEnvelope(x,z,road));}
   const roadFade=smooth((nearest-flatRoadClearance)/roadBlend);
   const height=clamp((foothill+ridge+geology-valley)*edgeFade*roadFade,0,420);
   positions.push(x,-.13+height,z);
   if(ri<radialSegments&&ai<angularSegments){const a=ri*(angularSegments+1)+ai,b=a+1,c=a+angularSegments+1,d=c+1;indices.push(a,b,c,b,d,c);}
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,angularSegments,radialSegments,innerRadius,outerRadius,roadCandidateChecks});
}

/**
 * Samples the annular mountain mesh using the exact indexed triangle split
 * used by its BufferGeometry. Returned height is relative to the road datum.
 */
export function sampleContinuousMountainBeltHeight(plan,x,z){
 if(!plan||!Array.isArray(plan.positions)||!Number.isFinite(x)||!Number.isFinite(z)||
  !Number.isInteger(plan.angularSegments)||!Number.isInteger(plan.radialSegments)||
  !Number.isFinite(plan.innerRadius)||!Number.isFinite(plan.outerRadius)||plan.outerRadius<=plan.innerRadius||
  plan.angularSegments<1||plan.radialSegments<1||plan.positions.length<(plan.radialSegments+1)*(plan.angularSegments+1)*3)return 0;
 const radius=Math.hypot(x,z);
 if(radius<plan.innerRadius||radius>plan.outerRadius)return 0;
 let angle=Math.atan2(z,x);if(angle<0)angle+=Math.PI*2;
 const radial=(radius-plan.innerRadius)/(plan.outerRadius-plan.innerRadius)*plan.radialSegments;
 const angular=angle/(Math.PI*2)*plan.angularSegments;
 const ri=Math.min(plan.radialSegments-1,Math.floor(radial)),ai=Math.min(plan.angularSegments-1,Math.floor(angular));
 const u=radial-ri,v=angular-ai,row=plan.angularSegments+1,a=ri*row+ai,b=a+1,c=a+row,d=c+1;
 const hA=plan.positions[a*3+1]+.13,hB=plan.positions[b*3+1]+.13,hC=plan.positions[c*3+1]+.13,hD=plan.positions[d*3+1]+.13;
 return u+v<=1?hA*(1-u-v)+hB*v+hC*u:hB*(1-u)+hD*(u+v-1)+hC*(1-v);
}
