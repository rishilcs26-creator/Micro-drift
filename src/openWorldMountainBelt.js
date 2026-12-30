// Broad, rolling foothills soften the transition from the playable landscape to distant mountain massifs.
import { distanceToRoadEnvelope } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createContinuousMountainBeltPlan({peaks=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,baseHeight=18,radialSpread=310,angularSpread=1.15,geologyAmplitude=9,blendPower=3.2,foothillLift=34,foothillStart=.025,foothillEnd=.56,valleyDepth=11,roads=[],roadFlatClearance=8,roadBlendWidth=72}={}){
 if(!Array.isArray(peaks)||!peaks.length||!Array.isArray(roads)||!Number.isFinite(roadFlatClearance)||roadFlatClearance<0||!Number.isFinite(roadBlendWidth)||roadBlendWidth<=0||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<500||outerRadius<=innerRadius||
 !Number.isInteger(angularSegments)||angularSegments<48||angularSegments>256||!Number.isInteger(radialSegments)||radialSegments<6||radialSegments>32||
 !Number.isFinite(baseHeight)||baseHeight<0||!Number.isFinite(radialSpread)||radialSpread<=0||!Number.isFinite(angularSpread)||angularSpread<=0||
 !Number.isFinite(geologyAmplitude)||geologyAmplitude<0||geologyAmplitude>35||!Number.isFinite(blendPower)||blendPower<1||blendPower>8||
 !Number.isFinite(foothillLift)||foothillLift<0||foothillLift>80||!Number.isFinite(foothillStart)||!Number.isFinite(foothillEnd)||foothillStart<0||foothillEnd>1||foothillEnd<=foothillStart||
 !Number.isFinite(valleyDepth)||valleyDepth<0||valleyDepth>30)throw new RangeError('Mountain belt settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain road descriptors are invalid');
 const valid=peaks.filter(p=>p&&[p.x,p.z,p.height,p.width].every(Number.isFinite)&&p.height>0&&p.width>0).map(p=>({...p,angle:Math.atan2(p.z,p.x),radius:Math.hypot(p.x,p.z)}));
 if(!valid.length)throw new RangeError('Mountain belt requires valid peaks');
 const positions=[],indices=[],step=(outerRadius-innerRadius)/radialSegments;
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
   let roadDistance=Infinity;
   for(const road of roads)roadDistance=Math.min(roadDistance,distanceToRoadEnvelope(x,z,road));
   // Carve a level, broad shoulder corridor through the mountain mesh so mapped roads do not tunnel through visual terrain.
   const roadBlend=smooth((roadDistance-roadFlatClearance)/roadBlendWidth);
   const height=clamp((foothill+ridge+geology-valley)*edgeFade*roadBlend,0,420);
   positions.push(Math.cos(angle)*radius,-.13+height,Math.sin(angle)*radius);
   if(ri<radialSegments&&ai<angularSegments){const a=ri*(angularSegments+1)+ai,b=a+1,c=a+angularSegments+1,d=c+1;indices.push(a,b,c,b,d,c);}
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,angularSegments,radialSegments});
}
