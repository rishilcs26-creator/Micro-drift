// Local trajectory scoring for autonomous QA cars.
// Inspired by velocity-obstacle sampling: choose the closest safe steering
// candidate to the route-following command while predicting nearby motion.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=Number.isFinite;
const pointSegmentDistanceSq=(px,pz,s)=>{
 const dx=s.x2-s.x1,dz=s.z2-s.z1,l2=dx*dx+dz*dz;
 const t=l2?clamp(((px-s.x1)*dx+(pz-s.z1)*dz)/l2,0,1):0;
 const ex=px-(s.x1+dx*t),ez=pz-(s.z1+dz*t);
 return ex*ex+ez*ez;
};
function predictPosition(x,z,yaw,steer,distance,{maxSteerAngle,wheelbase,direction}){
 const curvature=-Math.tan(steer*maxSteerAngle)/wheelbase*direction,delta=curvature*distance;
 if(Math.abs(curvature)<1e-5)return {x:x+direction*Math.sin(yaw)*distance,z:z+direction*Math.cos(yaw)*distance};
 if(direction<0)return {x:x+(Math.cos(yaw+delta)-Math.cos(yaw))/curvature,z:z-(Math.sin(yaw+delta)-Math.sin(yaw))/curvature};
 return {x:x+(Math.cos(yaw)-Math.cos(yaw+delta))/curvature,z:z+(Math.sin(yaw+delta)-Math.sin(yaw))/curvature};
}
export function sampleFleetAvoidance({
 x,z,yaw,speed,desiredSteer,currentSteer=0,maxSteerAngle=.52,wheelbase=1.35,
 staticColliders={segments:[],circles:[]},neighbors=[],vehicleRadius=1.35,horizonSeconds=.9
}={}){
 if(![x,z,yaw,speed,desiredSteer,currentSteer,maxSteerAngle,wheelbase,vehicleRadius,horizonSeconds].every(finite)||wheelbase<=0||maxSteerAngle<=0||vehicleRadius<=0)return {steer:clamp(finite(desiredSteer)?desiredSteer:0,-1,1),active:false,risk:0,speedScale:1};
 const speedAbs=Math.max(0,Math.abs(speed)),direction=speed<-.1?-1:1;
 const horizon=clamp(speedAbs*horizonSeconds,4,12),sampleDistances=[.2,.4,.6,.8,1].map(v=>horizon*v);
 const offsets=[0,-.22,.22,-.45,.45,-.7,.7,-1,1];
 const candidates=[...new Set(offsets.map(offset=>Number(clamp(desiredSteer+offset,-1,1).toFixed(4))))];
 const segments=staticColliders?.segments||[],circles=staticColliders?.circles||[];
 let bestSteer=clamp(desiredSteer,-1,1),bestScore=Infinity,bestRisk=0,desiredRisk=0;
 for(const candidate of candidates){
  let score=(candidate-desiredSteer)**2*2.4+(candidate-currentSteer)**2*.16,risk=0;
  for(const distance of sampleDistances){
   const p=predictPosition(x,z,yaw,candidate,distance,{maxSteerAngle,wheelbase,direction});
   for(const segment of segments){
    if(!segment||![segment.x1,segment.z1,segment.x2,segment.z2].every(finite))continue;
    const clearance=vehicleRadius+Math.max(0,finite(segment.radius)?segment.radius:0)+.2;
    const gap=Math.sqrt(pointSegmentDistanceSq(p.x,p.z,segment)),penetration=Math.max(0,clearance-gap);
    if(penetration>0){const penalty=penetration*penetration;risk=Math.max(risk,penetration);score+=penalty*115;}
   }
   for(const circle of circles){
    if(!circle||![circle.x,circle.z].every(finite))continue;
    const clearance=vehicleRadius+Math.max(0,finite(circle.radius)?circle.radius:0)+.2;
    const gap=Math.hypot(p.x-circle.x,p.z-circle.z),penetration=Math.max(0,clearance-gap);
    if(penetration>0){const penalty=penetration*penetration;risk=Math.max(risk,penetration);score+=penalty*115;}
   }
   const seconds=distance/Math.max(4,speedAbs);
   for(const other of neighbors){
    if(!other||![other.x,other.z].every(finite))continue;
    const ox=other.x+(finite(other.vx)?other.vx:0)*seconds,oz=other.z+(finite(other.vz)?other.vz:0)*seconds;
    const clearance=vehicleRadius+1.25,gap=Math.hypot(p.x-ox,p.z-oz),penetration=Math.max(0,clearance-gap);
    if(penetration>0){const penalty=penetration*penetration;risk=Math.max(risk,penetration);score+=penalty*95;}
   }
  }
  if(Math.abs(candidate-clamp(desiredSteer,-1,1))<1e-5)desiredRisk=risk;
  if(score<bestScore){bestScore=score;bestSteer=candidate;bestRisk=risk;}
 }
 if(desiredRisk<=0)return {steer:clamp(desiredSteer,-1,1),active:false,risk:0,requestedRisk:0,residualRisk:0,speedScale:1};
 return {steer:bestSteer,active:Math.abs(bestSteer-desiredSteer)>.08,risk:Number(desiredRisk.toFixed(3)),requestedRisk:Number(desiredRisk.toFixed(3)),residualRisk:Number(bestRisk.toFixed(3)),speedScale:clamp(1-bestRisk*.35,.25,1)};
}
