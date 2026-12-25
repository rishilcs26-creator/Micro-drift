const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// One continuous left-zone gesture: upward = throttle, downward = brake;
// a deliberate deeper downward pull changes that same input into reverse.
export function gestureDriveInput(startY,clientY,travel=70){
  const value=clamp((Number(startY)-Number(clientY))/Math.max(1,Number(travel)||70),-1,1);
  const reverse=value<=-.35;
  const demand=Math.max(0,-value);
  return {throttle:reverse?demand:Math.max(0,value),brake:reverse?0:demand,reverse};
}
