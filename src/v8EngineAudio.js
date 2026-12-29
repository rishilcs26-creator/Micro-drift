const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export function sampleV8AudioParameters({rpm=900,throttle=0,speed=0,boost=false,slipAngle=0,wheelSlipRatio=0,active=true}={}){
 const engineRpm=clamp(finite(rpm,900),900,7200);
 const pedal=clamp(finite(throttle,0),0,1);
 const velocity=clamp(Math.abs(finite(speed,0))/55,0,1);
 const load=active?clamp(pedal*(.68+.32*velocity)+(boost ? .12 : 0),0,1):0;
 const squeal=active?clamp((Math.abs(finite(slipAngle,0))-.2)*.12+Math.max(0,finite(wheelSlipRatio,0))*.025,0,.085):0;
 return Object.freeze({
  rpm:engineRpm,crankHz:engineRpm/60,firingHz:engineRpm/15,secondOrderHz:engineRpm/30,upperOrderHz:engineRpm/7.5,
  engineLevel:active ? .018+.105*load : 0,intakeLevel:active ? .001+.025*pedal : 0,tireSquealLevel:squeal,load,throttle:pedal
 });
}

export function createV8EngineAudio({AudioContextClass=globalThis.AudioContext??globalThis.webkitAudioContext}={}){
 let context=null,master=null,noiseBuffer=null,nodes=null,enabled=true,volume=.65,lastGear=null;
 const smooth=(param,value,time=.045)=>{if(!context||!param)return;try{param.setTargetAtTime(value,context.currentTime,time);}catch{}};
 const build=()=>{
  if(context||typeof AudioContextClass!=='function')return Boolean(context);
  try{
   context=new AudioContextClass();
   master=context.createGain();master.gain.value=0;master.connect(context.destination);
   const tone=(type,filterType,cutoff,level)=>{
    const oscillator=context.createOscillator(),filter=context.createBiquadFilter(),gain=context.createGain();
    oscillator.type=type;filter.type=filterType;filter.frequency.value=cutoff;gain.gain.value=level;
    oscillator.connect(filter);filter.connect(gain);gain.connect(master);oscillator.start();
    return {oscillator,filter,gain};
   };
   const crank=tone('sawtooth','lowpass',220,.22);
   const firing=tone('sawtooth','bandpass',720,.18);firing.filter.Q.value=.8;
   const second=tone('triangle','lowpass',175,.24);
   const upper=tone('square','bandpass',1450,.035);upper.filter.Q.value=.7;
   const squeal=tone('triangle','bandpass',1500,.0001);squeal.filter.Q.value=1.2;
   const buffer=context.createBuffer(1,Math.max(1,Math.floor(context.sampleRate*.35)),context.sampleRate);
   const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.65;
   noiseBuffer=buffer;
   const intakeSource=context.createBufferSource(),intakeFilter=context.createBiquadFilter(),intakeGain=context.createGain();
   intakeSource.buffer=buffer;intakeSource.loop=true;intakeFilter.type='lowpass';intakeFilter.frequency.value=900;intakeGain.gain.value=0;
   intakeSource.connect(intakeFilter);intakeFilter.connect(intakeGain);intakeGain.connect(master);intakeSource.start();
   nodes={crank,firing,second,upper,squeal,intakeSource,intakeFilter,intakeGain};
   return true;
  }catch{context=null;master=null;nodes=null;noiseBuffer=null;return false;}
 };
 const unlock=()=>{
  if(!build())return false;
  if(context.state==='suspended')context.resume().catch(()=>{});
  return true;
 };
 const setEnabled=value=>{enabled=Boolean(value);if(context){smooth(master.gain,enabled?volume:0,.08);if(enabled&&context.state==='suspended')context.resume().catch(()=>{});}};
 const setVolume=value=>{volume=clamp(finite(Number(value),volume),0,1);if(context)smooth(master.gain,enabled?volume:0,.08);return volume;};
 const update=state=>{
  if(!context||!nodes)return;
  const p=sampleV8AudioParameters(state);
  const gear=Math.round(finite(state?.gear,1));
  smooth(master.gain,enabled?volume:0,.08);
  smooth(nodes.crank.oscillator.frequency,p.crankHz);
  smooth(nodes.firing.oscillator.frequency,p.firingHz);
  smooth(nodes.second.oscillator.frequency,p.secondOrderHz);
  smooth(nodes.upper.oscillator.frequency,p.upperOrderHz);
  smooth(nodes.crank.gain.gain,p.engineLevel*.42);
  smooth(nodes.firing.gain.gain,p.engineLevel*.72);
  smooth(nodes.second.gain.gain,p.engineLevel*.56);
  smooth(nodes.upper.gain.gain,p.engineLevel*.16);
  smooth(nodes.intakeFilter.frequency,760+p.throttle*1150,.08);
  smooth(nodes.intakeGain.gain,p.intakeLevel);
  smooth(nodes.squeal.oscillator.frequency,520+p.tireSquealLevel*520);
  smooth(nodes.squeal.gain.gain,p.tireSquealLevel);
  if(state?.active&&lastGear!==null&&gear!==lastGear&&noiseBuffer){
   try{
    const burst=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),now=context.currentTime;
    burst.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=1900;gain.gain.setValueAtTime(.045,now);gain.gain.exponentialRampToValueAtTime(.001,now+.085);
    burst.connect(filter);filter.connect(gain);gain.connect(master);burst.start(now);burst.stop(now+.09);
   }catch{}
  }
  lastGear=gear;
 };
 const dispose=()=>{if(!context)return;try{context.close();}catch{}context=null;master=null;nodes=null;noiseBuffer=null;lastGear=null;};
 return Object.freeze({unlock,update,setEnabled,setVolume,dispose,get enabled(){return enabled;},get volume(){return volume;},get available(){return typeof AudioContextClass==='function';}});
}
