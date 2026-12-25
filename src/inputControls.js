const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// One continuous left-zone gesture: upward = throttle, downward = brake;
// a deliberate deeper downward pull changes that same input into reverse.
export function composeGestureControls({leftGesture={throttle:0,brake:0,reverse:false},rightGesture={steer:0,drift:0},keys=new Set(),handbrakeHeld=false,launchControl=false,manualGear=1,autoSequential=true,boostHeld=false}={}) {
  const keyGas=keys.has('w')?1:0,keyBrake=keys.has('s')?1:0;
  const reverseByDrag=Boolean(leftGesture.reverse),reverseByKey=keys.has('r');
  let throttle=Math.max(Number(leftGesture.throttle)||0,keyGas);
  let brake=Math.max(Number(leftGesture.brake)||0,keyBrake);
  if(reverseByDrag||reverseByKey)brake=0;
  if(reverseByKey)throttle=Math.max(throttle,.85);
  if(launchControl)throttle=Math.max(throttle,.72);
  const reverse=manualGear===-1||reverseByDrag||reverseByKey;
  return {throttle,brake,reverse,neutral:!reverse&&manualGear===0&&!autoSequential,
    handbrake:Boolean(handbrakeHeld||keys.has(' ')||rightGesture.drift>.12||Number(leftGesture.drift)>.12),
    boostRequested:Boolean(boostHeld||keys.has('f')),
    clutchKick:Boolean(keys.has(' ')||rightGesture.drift>.28||Number(leftGesture.drift)>.42)};
}

export function joystickDriveInput(dx,dy){
  const x=clamp(Number(dx)||0,-1,1),y=clamp(Number(dy)||0,-1,1),reverse=y>.38;
  return {throttle:reverse?y:Math.max(0,-y),brake:reverse?0:Math.max(0,y),reverse,drift:Math.abs(x)};
}

export function gestureDriveInput(startY,clientY,travel=34){
  const value=clamp((Number(startY)-Number(clientY))/Math.max(1,Number(travel)||70),-1,1);
  const reverse=value<=-.35;
  const demand=Math.max(0,-value);
  return {throttle:reverse?demand:Math.max(0,value),brake:reverse?0:demand,reverse};
}

// Right-zone steering uses a shorter, predictable travel distance with a small
// dead zone to avoid accidental drift from resting-thumb movement.
export function gestureSteerInput(startX,clientX,travel=34){
  const dx=Number(clientX)-Number(startX);
  if(!Number.isFinite(dx)||Math.abs(dx)<1.5)return 0;
  const active=dx-Math.sign(dx)*1.5;
  return clamp(active/Math.max(1,Number(travel)||34),-1,1);
}
