// Continuous annular mountain terrain with blended ridges, broad valleys and restrained geology.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createContinuousMountainBeltPlan({peaks=[],innerRadius=1350,outerRadius=3650,angularSegments=144,radialSegments=14,baseHeight=18,radialSpread=310,angularSpread=1.15,geologyAmplitude=13,blendPower=3.2}={}){
 if(!Array.isArray(peaks)||!peaks.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<500||outerRadius<=innerRadius||
 !Number.isInteger(angularSegments)||angularSegments<48||angularSegments>256||!Number.isInteger(radialSegments)||radialSegments<6||radialSegments>32||
 !Number.isFinite(baseHeight)||baseHeight<0||!Number.isFinite(radialSpread)||radialSpread<=0||!Number.isFinite(angularSpread)||angularSpread<=0||
 !Number.isFinite(geologyAmplitude)||geologyAmplitude<0||geologyAmplitude>35||!Number.isFinite(blendPower)||blendPower<1||blendPower>8)throw new RangeError('Mountain belt settings are invalid');
 const valid=peaks.filter(p=>p&&[p.x,p.z,p.height,p.width].every(Number.isFinite)&&p.height>0&&p.width>0).map(p=>({...p,angle:Math.atan2(p.z,p.x),radius:Math.hypot(p.x,p.z)}));
 if(!valid.length)throw new RangeError('Mountain belt requires valid peaks');
 const positions=[],indices=[],step=(outerRadius-innerRadius)/radialSegments;
 for(let ri=0;ri<=radialSegments;ri++){
  const radius=innerRadius+ri*step;
  const edgeFade=Math.min(1,Math.max(0,(radius-innerRadius)/240),Math.max(0,(outerRadius-radius)/320));
  for(let ai=0;ai<=angularSegments;ai++){
   const angle=ai/angularSegments*Math.PI*2;
   let ridgePower=0;
   for(const peak of valid){
    const da=wrapAngle(angle-peak.angle),angularSigma=Math.max(.018,(peak.width/peak.radius)*angularSpread);
    const angular=Math.exp(-.5*(da/angularSigma)**2);
    const radial=Math.exp(-.5*((radius-peak.radius)/radialSpread)**2);
    const contribution=peak.height*angular*radial;
    ridgePower+=Math.pow(contribution,blendPower);
   }
   // Generalised soft-max lets neighbouring ridges merge into shared mountain massifs.
   const ridge=Math.pow(ridgePower,1/blendPower);
   const broad=(Math.sin(angle*5.0+.7)+Math.cos(angle*9.0-1.2))*.5;
   const valleyWave=Math.sin(angle*3.0+radius*.0017)*Math.cos(angle*4.0-radius*.0011);
   const geology=(Math.sin(angle*17+radius*.006)*.52+Math.cos(angle*23-radius*.004)*.48)*geologyAmplitude;
   const foothill=baseHeight*(.72+.28*broad)+Math.max(0,valleyWave)*baseHeight*.55;
   const height=clamp((foothill+ridge+geology)*edgeFade,0,420);
   positions.push(Math.cos(angle)*radius,-.13+height,Math.sin(angle)*radius);
   if(ri<radialSegments&&ai<angularSegments){
    const a=ri*(angularSegments+1)+ai,b=a+1,c=a+angularSegments+1,d=c+1;
    indices.push(a,b,c,b,d,c);
   }
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,angularSegments,radialSegments});
}
