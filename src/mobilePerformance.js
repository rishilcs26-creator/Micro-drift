const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function createMobilePerformanceState({basePixelRatio=1,mobile=false}={}){return {basePixelRatio:clamp(Number.isFinite(basePixelRatio)?basePixelRatio:1,.5,2),mobile:Boolean(mobile),scale:1,qualityTier:0,averageFrameMs:16.7,sampleFrames:0};}
/** Adapts render resolution and shadow-map quality to sustained frame-time pressure, never physics time. */
export function stepMobilePerformanceBudget(state,deltaSeconds){
 if(!state||!state.mobile||!Number.isFinite(deltaSeconds)||deltaSeconds<=0)return state;
 const frameMs=clamp(deltaSeconds*1000,1,100);state.averageFrameMs+=(frameMs-state.averageFrameMs)*.12;state.sampleFrames++;
 if(state.sampleFrames>=30){
  if(state.qualityTier===0){if(state.averageFrameMs>26)state.qualityTier=2;else if(state.averageFrameMs>19.2)state.qualityTier=1;}
  else if(state.qualityTier===1){if(state.averageFrameMs>26)state.qualityTier=2;else if(state.averageFrameMs<16.2)state.qualityTier=0;}
  else if(state.averageFrameMs<18.2)state.qualityTier=1;
  if(state.averageFrameMs>19.2)state.scale=clamp(state.scale-(state.qualityTier===2?.09:.06),.72,1);
  else if(state.averageFrameMs<15.2)state.scale=clamp(state.scale+.025,.72,1);
  state.sampleFrames=0;
 }
 return state;
}
export function mobileShadowMapSize(qualityTier){return qualityTier>=2?512:qualityTier===1?768:1024;}
