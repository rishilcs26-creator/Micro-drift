const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
export function snapshotPCPerformanceTelemetry({gpuTimer=null,resolutionState=null,renderer=null,profile=null}={}){
 const basePixelRatio=clamp(finite(resolutionState?.basePixelRatio,1),.5,3);
 const scale=clamp(finite(resolutionState?.scale,1),.5,1);
 const targetFrameMs=clamp(finite(resolutionState?.targetFrameMs,16.67),8,50);
 const averageFrameMs=clamp(finite(resolutionState?.averageFrameMs,targetFrameMs),1,100);
 const gpuSample=gpuTimer?.lastFrameMs;
 let rendererPixelRatio=null;
 try{const value=renderer?.getPixelRatio?.();if(Number.isFinite(value)&&value>0)rendererPixelRatio=value;}catch{}
 return Object.freeze({
  profile:typeof profile?.id==='string'?profile.id:'unknown',
  gpuTimerSupported:!!gpuTimer?.supported,
  gpuFrameMs:Number.isFinite(gpuSample)&&gpuSample>=0?Number(gpuSample.toFixed(3)):null,
  basePixelRatio:Number(basePixelRatio.toFixed(3)),
  renderScale:Number(scale.toFixed(3)),
  effectivePixelRatio:rendererPixelRatio===null?Number((basePixelRatio*scale).toFixed(3)):Number(rendererPixelRatio.toFixed(3)),
  targetFrameMs:Number(targetFrameMs.toFixed(2)),
  averageGpuFrameMs:Number(averageFrameMs.toFixed(2)),
  sampleCount:Math.floor(clamp(finite(resolutionState?.samples,0),0,1e9)),
  overBudgetFrames:Math.floor(clamp(finite(resolutionState?.overBudgetFrames,0),0,10000)),
  headroomFrames:Math.floor(clamp(finite(resolutionState?.headroomFrames,0),0,10000))
 });
}
