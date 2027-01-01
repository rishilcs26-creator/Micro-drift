const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const normalize=(values)=>{
 const positive=values.map(value=>Math.max(1e-6,finite(value,.25)));
 const sum=positive.reduce((total,value)=>total+value,0);
 return positive.map(value=>value/sum);
};
const boundedNormalize=(values,minShare,maxShare)=>{
 const result=Array(4).fill(0),free=[0,1,2,3];
 let remaining=1;
 while(free.length){
  const total=free.reduce((sum,index)=>sum+values[index],0);
  if(!(total>0))break;
  let fixedAny=false;
  for(let i=free.length-1;i>=0;i--){
   const index=free[i],share=values[index]/total*remaining;
   if(share<minShare){result[index]=minShare;remaining-=minShare;free.splice(i,1);fixedAny=true;}
   else if(share>maxShare){result[index]=maxShare;remaining-=maxShare;free.splice(i,1);fixedAny=true;}
  }
  if(!fixedAny){for(const index of free)result[index]=values[index]/total*remaining;return result;}
  if(remaining<=0)return normalize(result);
 }
 if(free.length)for(const index of free)result[index]=remaining/free.length;
 return normalize(result);
};

/**
 * Estimate transient four-corner tyre-normal-load changes from suspension
 * spring/damper force residuals around the acceleration-derived equilibrium.
 * Wheel order is rear-left, front-left, rear-right, front-right.
 *
 * This is a bounded observer correction, not a complete 7-DOF full-car solver:
 * unsprung vertical positions and tyre vertical compliance remain external.
 */
export function estimateSuspensionNormalLoads(baseShares,wheelStates,expectedTravels,options={}){
 const base=normalize(Array.isArray(baseShares)&&baseShares.length===4?baseShares:[.25,.25,.25,.25]);
 const states=Array.isArray(wheelStates)&&wheelStates.length===4?wheelStates:Array(4).fill(null);
 const targets=Array.isArray(expectedTravels)&&expectedTravels.length===4?expectedTravels:Array(4).fill(0);
 const springRate=clamp(finite(options.springRate,42),0,180);
 const dampingRate=clamp(finite(options.dampingRate,5.2),0,40);
 const gravity=clamp(finite(options.gravity,9.81),1,30);
 const maxCorrection=clamp(finite(options.maxCorrection,.12),0,.2);
 const minShare=clamp(finite(options.minShare,.01),.001,.2);
 const maxShare=clamp(finite(options.maxShare,.65),.25,.9);
 if(options.airborne===true||maxCorrection===0)return Object.freeze({shares:Object.freeze(base),corrections:Object.freeze([0,0,0,0]),springAccelerations:Object.freeze([0,0,0,0]),settlingError:0});
 const corrections=[],springAccelerations=[];
 for(let i=0;i<4;i++){
  const wheel=states[i]||{};
  const travel=finite(wheel.travel,finite(targets[i]));
  const velocity=finite(wheel.velocity);
  const target=finite(targets[i],travel);
  const springAcceleration=springRate*(travel-target)+dampingRate*velocity;
  const correction=clamp(.25*springAcceleration/gravity,-maxCorrection,maxCorrection);
  springAccelerations.push(springAcceleration);
  corrections.push(correction);
 }
 const meanCorrection=corrections.reduce((sum,value)=>sum+value,0)/4;
 for(let i=0;i<4;i++)corrections[i]=clamp(corrections[i]-meanCorrection,-maxCorrection,maxCorrection);
 const shares=boundedNormalize(base.map((share,index)=>Math.max(1e-5,share+corrections[index])),minShare,maxShare);
 const settlingError=corrections.reduce((sum,value)=>sum+Math.abs(value),0);
 return Object.freeze({shares:Object.freeze(shares),corrections:Object.freeze(corrections),springAccelerations:Object.freeze(springAccelerations),settlingError});
}
