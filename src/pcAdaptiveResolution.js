const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function createPCResolutionState({basePixelRatio=2,targetFrameMs=16.67,minScale=.68,maxScale=1}={}){
 const base=clamp(Number.isFinite(basePixelRatio)?basePixelRatio:2,.5,3);
 return {basePixelRatio:base,targetFrameMs:clamp(Number.isFinite(targetFrameMs)?targetFrameMs:16.67,8,50),minScale:clamp(minScale,.5,1),maxScale:clamp(maxScale,.5,1),scale:1,averageFrameMs:16.67,samples:0,overBudgetFrames:0,headroomFrames:0,cooldown:0};
}
export function resetPCResolutionState(state,basePixelRatio){
 if(!state)return state;
 state.basePixelRatio=clamp(Number.isFinite(basePixelRatio)?basePixelRatio:state.basePixelRatio,.5,3);
 state.scale=1;state.averageFrameMs=state.targetFrameMs;state.samples=0;state.overBudgetFrames=0;state.headroomFrames=0;state.cooldown=0;
 return state;
}
export function stepPCResolutionBudget(state,frameMs){
 if(!state||!Number.isFinite(frameMs)||frameMs<=0)return state;
 const sample=clamp(frameMs,1,100);state.samples++;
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
 return state;
}
