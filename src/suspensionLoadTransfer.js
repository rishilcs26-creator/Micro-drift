const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const normalize=(values,fallback=[.25,.25,.25,.25])=>{
 const source=Array.isArray(values)&&values.length===4?values:fallback;
 const clean=source.map(value=>Number.isFinite(value)?Math.max(.001,value):.25);
 const total=clean.reduce((sum,value)=>sum+value,0);
 return clean.map(value=>value/total);
};

/**
 * Adds suspension-response lag to quasi-static four-corner load transfer.
 * Shares are normalized and ordered rear-left, front-left, rear-right,
 * front-right. This is a bounded sprung-mass response approximation, not
 * a full multibody heave/pitch/roll solver.
 */
export function stepSuspensionLoadTransfer(targetShares,previousShares,dt,{
 timeConstant=.055,minShare=.025
}={}){
 const target=normalize(targetShares);
 const previous=normalize(previousShares);
 const step=clamp(Number.isFinite(dt)?dt:0,0,.1);
 const tau=clamp(Number.isFinite(timeConstant)?timeConstant:.055,.005,.5);
 const floor=clamp(Number.isFinite(minShare)?minShare:.025,0,.2);
 const response=step===0?0:1-Math.exp(-step/tau);
 const raw=previous.map((value,index)=>value+(target[index]-value)*response);
 const floored=raw.map(value=>Math.max(floor,value));
 const total=floored.reduce((sum,value)=>sum+value,0);
 const shares=floored.map(value=>value/total);
 const settlingError=shares.reduce((sum,value,index)=>sum+Math.abs(target[index]-value),0);
 return Object.freeze({
  shares:Object.freeze(shares),
  target:Object.freeze(target),
  response,
  settlingError
 });
}
