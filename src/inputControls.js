const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Map a vertical touch position to progressive accelerator demand.
// Pressing near the bottom is gentle throttle; sliding upward adds power.
export function pedalThrottle(clientY,rect){
  const height=Math.max(1,Number(rect?.height)||0);
  const top=Number(rect?.top)||0;
  return clamp((top+height-clientY)/height,0,1);
}
