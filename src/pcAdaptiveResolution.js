const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const finiteClamp=(value,fallback,min,max)=>clamp(Number.isFinite(value)?value:fallback,min,max);
function normalizePCResolutionState(state){
 state.basePixelRatio=finiteClamp(state.basePixelRatio,2,.5,3);
 state.targetFrameMs=finiteClamp(state.targetFrameMs,16.67,8,50);
 state.minScale=finiteClamp(state.minScale,.68,.5,1);
 state.maxScale=Math.max(state.minScale,finiteClamp(state.maxScale,1,.5,1));
 state.scale=finiteClamp(state.scale,state.maxScale,state.minScale,state.maxScale);
 state.averageFrameMs=finiteClamp(state.averageFrameMs,state.targetFrameMs,1,100);
 state.samples=Math.floor(finiteClamp(state.samples,0,0,1e9));
 state.overBudgetFrames=Math.floor(finiteClamp(state.overBudgetFrames,0,0,10000));
 state.headroomFrames=Math.floor(finiteClamp(state.headroomFrames,0,0,10000));
 state.cooldown=Math.floor(finiteClamp(state.cooldown,0,0,10000));
 return state;
}
export function createPCResolutionState({basePixelRatio=2,targetFrameMs=16.67,minScale=.68,maxScale=1}={}){
 const base=finiteClamp(basePixelRatio,2,.5,3);
 const min=finiteClamp(minScale,.68,.5,1);
 const max=Math.max(min,finiteClamp(maxScale,1,.5,1));
 const target=finiteClamp(targetFrameMs,16.67,8,50);
 return {basePixelRatio:base,targetFrameMs:target,minScale:min,maxScale:max,scale:max,averageFrameMs:target,samples:0,overBudgetFrames:0,headroomFrames:0,cooldown:0};
}
export function resetPCResolutionState(state,basePixelRatio){
 if(!state||typeof state!=='object')return state;
 normalizePCResolutionState(state);
 state.basePixelRatio=finiteClamp(basePixelRatio,state.basePixelRatio,.5,3);
 state.scale=state.maxScale;state.averageFrameMs=state.targetFrameMs;state.samples=0;state.overBudgetFrames=0;state.headroomFrames=0;state.cooldown=0;
 return state;
}
export function stepPCResolutionBudget(state,frameMs){
 if(!state||typeof state!=='object')return state;
 normalizePCResolutionState(state);
 if(!Number.isFinite(frameMs)||frameMs<=0)return state;
 const sample=clamp(frameMs,1,100);state.samples=Math.min(1e9,state.samples+1);
 state.averageFrameMs+=(sample-state.averageFrameMs)*(state.samples<20?.12:.055);
 if(state.cooldown>0){state.cooldown--;return state;}
 const target=state.targetFrameMs;
 if(state.averageFrameMs>target*1.13){
  state.overBudgetFrames++;state.headroomFrames=0;
  if(state.overBudgetFrames>=36){state.scale=Math.max(state.minScale,Math.round((state.scale-.05)*100)/100);state.overBudgetFrames=0;state.cooldown=42;}
 }else if(state.averageFrameMs<target*.78){
  state.headroomFrames++;state.overBudgetFrames=0;
  if(state.headroomFrames>=150){state.scale=Math.min(state.maxScale,Math.round((state.scale+.025)*1000)/1000);state.headroomFrames=0;state.cooldown=60;}
 }else{state.overBudgetFrames=Math.max(0,state.overBudgetFrames-1);state.headroomFrames=Math.max(0,state.headroomFrames-1);}
 state.scale=clamp(state.scale,state.minScale,state.maxScale);
 return state;
}
