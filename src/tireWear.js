// Per-wheel tyre condition model. Condition is 1.0 for a new tyre and 0.0 when worn out.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const ABRASION=Object.freeze({rubber:.8,asphalt:1,paper:.62,wood:.78,metal:.82,varnished:.72,notebook:.64,eraser:.9,sandpaper:1.9,blueprint:.7,file:.88,oak:.78,cloth:.66,honey:.42,floorboard:.8,cardboard:.74,plastic:.76,trainwood:.84});
export function stepTireWear(condition,dt,{wheelSlipRatio=0,slipAngle=0,drifting=false,handbrake=false,surface='asphalt',load=.25}={}){
 const current=clamp(Number.isFinite(condition)?condition:1,0,1);
 if(!Number.isFinite(dt)||dt<=0)return current;
 const spin=clamp(Number.isFinite(wheelSlipRatio)?wheelSlipRatio:0,0,3)/3;
 const slide=clamp(Math.abs(Number.isFinite(slipAngle)?slipAngle:0)/.72,0,1);
 const loadFactor=clamp((Number.isFinite(load)?load:.25)/.25,.35,1.8);
 const abuse=spin*.9+slide*(drifting?1.25:.55)+(handbrake?.16:0);
 const abrasion=ABRASION[surface]??1;
 const wearPerSecond=.000018+abuse*.00019*abrasion*loadFactor;
 return clamp(current-wearPerSecond*dt,0,1);
}
