const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export const VEHICLE_AUDIO_PROFILES=Object.freeze({
 outlaw:Object.freeze({label:'Twin-Turbo V8',firingDiv:15,secondDiv:30,upperDiv:7.5,exhaustBaseHz:260,exhaustLoadHz:1550,drive:2.6,turboHz:2100,turboSpanHz:2600,turboLevel:.014}),
 timeAttack:Object.freeze({label:'Time-Attack I4 Turbo',firingDiv:30,secondDiv:15,upperDiv:10,exhaustBaseHz:340,exhaustLoadHz:1950,drive:2.2,turboHz:2600,turboSpanHz:3600,turboLevel:.032}),
 kei:Object.freeze({label:'Kei High-Rev Triple Turbo',firingDiv:40,secondDiv:20,upperDiv:13.33,exhaustBaseHz:420,exhaustLoadHz:2250,drive:2,turboHz:3100,turboSpanHz:4100,turboLevel:.026}),
 jdm:Object.freeze({label:'90s JDM Inline-6 Twin-Turbo',firingDiv:20,secondDiv:10,upperDiv:6.67,exhaustBaseHz:300,exhaustLoadHz:1850,drive:2.4,turboHz:2400,turboSpanHz:3400,turboLevel:.028})
});
export function sampleV8AudioParameters({rpm=900,throttle=0,speed=0,boost=false,slipAngle=0,wheelSlipRatio=0,surface='asphalt',active=true,vehicleId='outlaw'}={}){
 const profile=VEHICLE_AUDIO_PROFILES[vehicleId]??VEHICLE_AUDIO_PROFILES.outlaw;
 const engineRpm=clamp(finite(rpm,900),900,7200);
 const pedal=clamp(finite(throttle,0),0,1);
 const velocity=clamp(Math.abs(finite(speed,0))/55,0,1);
 const load=active?clamp(pedal*(.68+.32*velocity)+(boost ? .12 : 0),0,1):0;
 const squeal=active?clamp((Math.abs(finite(slipAngle,0))-.2)*.12+Math.max(0,finite(wheelSlipRatio,0))*.025,0,.085):0;
 return Object.freeze({
  rpm:engineRpm,crankHz:engineRpm/60,firingHz:engineRpm/profile.firingDiv,secondOrderHz:engineRpm/profile.secondDiv,upperOrderHz:engineRpm/profile.upperDiv,
  engineLevel:active ? .018+.105*load : 0,intakeLevel:active ? .001+.025*pedal : 0,tireSquealLevel:squeal,
  roadNoiseLevel:active?velocity*(.004+({asphalt:.009,wetAsphalt:.014,concrete:.012,grass:.020,dirt:.024,gravel:.032,rock:.026,sand:.018,mud:.016,snow:.012,ice:.008}[surface]??.012))*(1+Math.min(.8,Math.max(0,finite(wheelSlipRatio,0))*.35)):0,
  roadNoiseCutoff:({asphalt:1050,wetAsphalt:780,concrete:1350,grass:620,dirt:720,gravel:1750,rock:1450,sand:560,mud:480,snow:390,ice:920}[surface]??1050),exhaustCutoffHz:profile.exhaustBaseHz+((engineRpm-900)/6300)*profile.exhaustLoadHz*(.45+.55*load),turboHz:profile.turboHz+((engineRpm-900)/6300)*profile.turboSpanHz,turboLevel:active?profile.turboLevel*Math.max(0,Math.min(1,((engineRpm-900)/6300-.18)*1.3))*(.35+.65*load):0,profile,load,throttle:pedal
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
   const roadSource=context.createBufferSource(),roadFilter=context.createBiquadFilter(),roadGain=context.createGain();
   roadSource.buffer=buffer;roadSource.loop=true;roadFilter.type='bandpass';roadFilter.frequency.value=1050;roadFilter.Q.value=.48;roadGain.gain.value=0;roadSource.connect(roadFilter);roadFilter.connect(roadGain);roadGain.connect(master);roadSource.start();
   nodes={crank,firing,second,upper,squeal,intakeSource,intakeFilter,intakeGain,roadSource,roadFilter,roadGain};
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
  smooth(nodes.roadFilter.frequency,p.roadNoiseCutoff,.12);
  smooth(nodes.roadGain.gain,p.roadNoiseLevel,.1);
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
