// Coalesce repeated full vegetation visibility sweeps while stationary or
// moving within a small tolerance. An unfinished round-robin pass always runs.
export function createOpenWorldVisibilitySweepGate({minMovement=12,minIntervalMs=120}={}){
 if(!Number.isFinite(minMovement)||minMovement<0||!Number.isFinite(minIntervalMs)||minIntervalMs<0)throw new RangeError('Visibility sweep gate thresholds must be finite and non-negative');
 let lastX=null,lastZ=null,lastAt=null;
 return Object.freeze({
  shouldRun(x,z,now,cursor=0){
   if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(now)||!Number.isInteger(cursor))throw new TypeError('Visibility sweep gate inputs must be finite with an integer cursor');
   if(cursor!==0||lastAt===null)return true;
   const dx=x-lastX,dz=z-lastZ;
   return dx*dx+dz*dz>=minMovement*minMovement||now-lastAt>=minIntervalMs;
  },
  markComplete(x,z,now){
   if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(now))throw new TypeError('Visibility sweep completion must be finite');
   lastX=x;lastZ=z;lastAt=now;
  },
  reset(){lastX=null;lastZ=null;lastAt=null;}
 });
}
