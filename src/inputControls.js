const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function composeGestureControls({keys=new Set(),leftJoystick={throttle:0,brake:0,reverse:false,steer:0},rightDriftGesture={active:false,drift:0},handbrakeHeld=false,launchControl=false,manualGear=1,autoSequential=true,boostHeld=false}={}){
 const keyThrottle=keys.has('w')||keys.has('arrowup')?1:0,keyBrake=keys.has('s')||keys.has('arrowdown')?1:0;
 const reverseByKey=keys.has('r'),reverseByStick=Boolean(leftJoystick.reverse),reverse=reverseByKey||reverseByStick||manualGear===-1;
 const stickThrottle=clamp(Number(leftJoystick.throttle)||0,0,1);let throttle=reverseByKey?Math.max(keyThrottle,stickThrottle,.85):Math.max(keyThrottle,stickThrottle);
 let brake=Math.max(keyBrake,clamp(Number(leftJoystick.brake)||0,0,1));if(reverseByStick||reverseByKey)brake=0;if(launchControl)throttle=Math.max(throttle,.72);
 const keySteer=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),stickSteer=clamp(Number(leftJoystick.steer)||0,-1,1),steer=clamp(keySteer||stickSteer,-1,1);
 const driftRatio=clamp(Number(rightDriftGesture.drift)||0,0,1),handbrake=Boolean(handbrakeHeld||keys.has(' ')||keys.has('space')||rightDriftGesture.active||driftRatio>.2);
 return {throttle,brake,reverse,steer,handbrake,driftRatio,neutral:!reverse&&manualGear===0&&!autoSequential,boostRequested:Boolean(boostHeld||keys.has('f')),clutchKick:Boolean(keys.has(' ')||driftRatio>.42)};
}
export function joystickDriveInput(dx,dy){const x=clamp(Number(dx)||0,-1,1),y=clamp(Number(dy)||0,-1,1);return {throttle:Math.abs(y),brake:0,reverse:y>0,steer:x};}
export function gestureDriveInput(startY,clientY,travel=34){const value=clamp((Number(startY)-Number(clientY))/Math.max(1,Number(travel)||70),-1,1),reverse=value<=-.35,demand=Math.max(0,-value);return {throttle:reverse?demand:Math.max(0,value),brake:reverse?0:demand,reverse};}
export function gestureSteerInput(startX,clientX,travel=34){const dx=Number(clientX)-Number(startX);if(!Number.isFinite(dx)||Math.abs(dx)<1.5)return 0;const active=dx-Math.sign(dx)*1.5;return clamp(active/Math.max(1,Number(travel)||34),-1,1);}

/** Normalize a 2D thumbstick displacement into safe drive and steering axes. */
export function readDriveStick(dx,dy,{maxTravel=42,deadzone=6}={}){
 const rawX=Number(dx),rawY=Number(dy);
 let x=Number.isFinite(rawX)?rawX:0,y=Number.isFinite(rawY)?rawY:0;
 const requestedTravel=Number(maxTravel),travel=Number.isFinite(requestedTravel)&&requestedTravel>0?requestedTravel:42;
 const requestedDeadzone=Number(deadzone),safeDeadzone=Number.isFinite(requestedDeadzone)?clamp(requestedDeadzone,0,travel*.9):6;
 const distance=Math.hypot(x,y);
 if(distance>travel){const scale=travel/distance;x*=scale;y*=scale;}
 const saturation=Math.max(safeDeadzone+1,travel*.7),span=saturation-safeDeadzone;
 const axis=value=>{const magnitude=Math.abs(value);if(magnitude<=safeDeadzone)return 0;return Math.sign(value)*clamp((magnitude-safeDeadzone)/span,0,1);};
 const forward=axis(-y);
 return {x,y,throttle:Math.abs(forward),brake:0,reverse:forward<0,steer:axis(x)};
}
