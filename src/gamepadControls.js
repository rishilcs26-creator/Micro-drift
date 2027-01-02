const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=(v,fallback=0)=>Number.isFinite(Number(v))?Number(v):fallback;
const button=(buttons,index)=>buttons?.[index]??{pressed:false,value:0};
const axis=(axes,index)=>clamp(finite(axes?.[index]),-1,1);
const neutral=()=>({active:false,throttle:0,brake:0,steer:0,reverse:false,handbrake:false,boost:false});
export function sampleGamepad(pad,speed=0){
 if(!pad)return neutral();
 const axes=pad.axes??[],buttons=pad.buttons??[],dead=.12;
 const shape=v=>Math.abs(v)<=dead?0:Math.sign(v)*Math.pow((Math.abs(v)-dead)/(1-dead),1.15);
 const trigger=i=>clamp(finite(button(buttons,i).value,button(buttons,i).pressed?1:0),0,1);
 const reverse=Boolean(button(buttons,1).pressed)&&Math.abs(finite(speed))<2.2;
 return {active:true,throttle:trigger(7),brake:reverse?0:trigger(6),steer:shape(axis(axes,0)),reverse,handbrake:Boolean(button(buttons,0).pressed),boost:Boolean(button(buttons,2).pressed)};
}
export function createGamepadController({getGamepads=()=>globalThis.navigator?.getGamepads?.()??[],onAction=()=>{},now=()=>Date.now()}={}){
 let padIndex=null,previousButtons=[],lastHapticAt=0,rumbleActuator=null;
 const stopRumble=()=>{const actuator=rumbleActuator;rumbleActuator=null;try{actuator?.reset?.();}catch{}};
 const disconnect=()=>{padIndex=null;previousButtons=[];stopRumble();return neutral();};
 const poll=(speed=0)=>{
  let pads=[];try{pads=Array.from(getGamepads?.()??[]);}catch{return disconnect();}
  let pad=padIndex!==null?pads[padIndex]:null;
  if(!pad||!pad.connected){pad=pads.find(p=>p?.connected)??null;padIndex=pad?.index??null;previousButtons=[];stopRumble();}
  if(!pad)return disconnect();
  const buttons=pad.buttons??[],pressed=i=>Boolean(button(buttons,i).pressed);
  for(const [i,name] of [[9,'pause'],[3,'camera'],[5,'shiftUp'],[4,'shiftDown']])if(pressed(i)&&!previousButtons[i]){try{onAction(name);}catch{}}
  previousButtons=buttons.map(b=>Boolean(b?.pressed));rumbleActuator=pad.vibrationActuator??pad.hapticActuators?.[0]??null;
  return {...sampleGamepad(pad,speed),index:pad.index,id:pad.id};
 };
 const updateHaptics=(dt,{slipAngle=0,surface='asphalt',boost=false,airborne=false}={})=>{
  const actuator=rumbleActuator;if(!actuator?.playEffect)return;
  const t=now();if(t-lastHapticAt<100)return;lastHapticAt=t;
  const rough=/gravel|rock|dirt|mud/i.test(String(surface)),slip=clamp(Math.abs(finite(slipAngle))/1.05,0,1);
  const intensity=clamp(slip*.48+(rough?.12:0)+(boost?.18:0)+(airborne?.08:0),0,.72);
  if(intensity<.035){stopRumble();return;}
  const duration=clamp(Math.round(Math.max(0,finite(dt,.016))*2500),40,110);
  try{Promise.resolve(actuator.playEffect('dual-rumble',{duration,strongMagnitude:intensity,weakMagnitude:intensity*.55})).catch(()=>{if(rumbleActuator===actuator)stopRumble();});}
  catch{if(rumbleActuator===actuator)stopRumble();}
 };
 return {poll,updateHaptics,stopRumble,get connected(){return padIndex!==null;}};
}
