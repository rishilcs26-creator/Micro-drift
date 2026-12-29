const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export function sampleV8AudioParameters({rpm=900,throttle=0,speed=0,boost=false,slipAngle=0,wheelSlipRatio=0,surface='asphalt',rainIntensity=0,active=true}={}){
 const engineRpm=clamp(finite(rpm,900),900,7200);
 const pedal=clamp(finite(throttle,0),0,1);
 const velocity=clamp(Math.abs(finite(speed,0))/55,0,1);
 const load=active?clamp(pedal*(.68+.32*velocity)+(boost ? .12 : 0),0,1):0;
 const rain=clamp(finite(rainIntensity,0),0,1);
 const limiterBlend=active?clamp((engineRpm-6650)/550,0,1):0;
 const overrunLevel=active?clamp((engineRpm-2200)/4200,0,1)*clamp((.34-pedal)/.34,0,1):0;
 const squeal=active?clamp((Math.abs(finite(slipAngle,0))-.2)*.12+Math.max(0,finite(wheelSlipRatio,0))*.025,0,.085):0;
 return Object.freeze({
  rpm:engineRpm,crankHz:engineRpm/60,firingHz:engineRpm/15,secondOrderHz:engineRpm/30,upperOrderHz:engineRpm/7.5,
  engineLevel:active ? .018+.105*load : 0,intakeLevel:active ? .001+.025*pedal : 0,tireSquealLevel:squeal,
  roadNoiseLevel:active?velocity*(.004+({asphalt:.009,wetAsphalt:.014,concrete:.012,grass:.020,dirt:.024,gravel:.032,rock:.026,sand:.018,mud:.016,snow:.012,ice:.008}[surface]??.012))*(1+Math.min(.8,Math.max(0,finite(wheelSlipRatio,0))*.35)+rain*.42):0,
  limiterBlend,overrunLevel,
  roadNoiseCutoff:clamp((({asphalt:1050,wetAsphalt:780,concrete:1350,grass:620,dirt:720,gravel:1750,rock:1450,sand:560,mud:480,snow:390,ice:920}[surface]??1050))*(1-rain*.24),280,1900),rainIntensity:rain,load,throttle:pedal
 });
}

export function sampleGearShiftAudioParameters({previousGear=1,gear=1,rpm=3000,throttle=0}={}){
 const from=Math.max(1,Math.round(finite(previousGear,1)));
 const to=Math.max(1,Math.round(finite(gear,from)));
 const delta=to-from;
 const direction=delta>0?'upshift':delta<0?'downshift':'none';
 const pedal=clamp(finite(throttle,0),0,1);
 const revs=clamp(finite(rpm,3000),900,7200);
 const magnitude=Math.min(3,Math.abs(delta));
 if(!delta)return Object.freeze({direction,frequency:0,gain:0,duration:0});
 const down=delta<0;
 return Object.freeze({
  direction,
  frequency:clamp((down?1550:920)+(revs/7200)*420+(down?magnitude*95:0),650,2100),
  gain:clamp((down?.055:.036)+pedal*.018+(magnitude-1)*.008,.02,.09),
  duration:clamp((down?.125:.082)+(magnitude-1)*.018,.06,.18)
 });
}

export function createV8EngineAudio({AudioContextClass=globalThis.AudioContext??globalThis.webkitAudioContext}={}){
 let context=null,master=null,noiseBuffer=null,nodes=null,enabled=true,volume=.65,lastGear=null,lastThrottle=0,lastOverrunAt=-Infinity;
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
   const exhaust=tone('sawtooth','lowpass',240,.0001);exhaust.filter.Q.value=.65;
   const buffer=context.createBuffer(1,Math.max(1,Math.floor(context.sampleRate*.35)),context.sampleRate);
   const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.65;
   noiseBuffer=buffer;
   const intakeSource=context.createBufferSource(),intakeFilter=context.createBiquadFilter(),intakeGain=context.createGain();
   intakeSource.buffer=buffer;intakeSource.loop=true;intakeFilter.type='lowpass';intakeFilter.frequency.value=900;intakeGain.gain.value=0;
   intakeSource.connect(intakeFilter);intakeFilter.connect(intakeGain);intakeGain.connect(master);intakeSource.start();
   const roadSource=context.createBufferSource(),roadFilter=context.createBiquadFilter(),roadGain=context.createGain();
   roadSource.buffer=buffer;roadSource.loop=true;roadFilter.type='bandpass';roadFilter.frequency.value=1050;roadFilter.Q.value=.48;roadGain.gain.value=0;roadSource.connect(roadFilter);roadFilter.connect(roadGain);roadGain.connect(master);roadSource.start();
   nodes={crank,firing,second,upper,squeal,exhaust,intakeSource,intakeFilter,intakeGain,roadSource,roadFilter,roadGain};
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
  const limiterGate=p.limiterBlend>.7&&Math.sin(context.currentTime*2*Math.PI*13)>0?.22:1;
  const limiterAttenuation=1-p.limiterBlend*.38;
  smooth(nodes.crank.gain.gain,p.engineLevel*.42*limiterGate*limiterAttenuation);
  smooth(nodes.firing.gain.gain,p.engineLevel*.72*limiterGate*limiterAttenuation);
  smooth(nodes.second.gain.gain,p.engineLevel*.56*limiterGate*limiterAttenuation);
  smooth(nodes.upper.gain.gain,p.engineLevel*.16*limiterGate*limiterAttenuation);
  smooth(nodes.exhaust.oscillator.frequency,95+Math.min(1,p.overrunLevel)*105);
  smooth(nodes.exhaust.gain.gain,p.overrunLevel*.018);
  smooth(nodes.intakeFilter.frequency,760+p.throttle*1150,.08);
  smooth(nodes.intakeGain.gain,p.intakeLevel);
  smooth(nodes.squeal.oscillator.frequency,520+p.tireSquealLevel*520);
  smooth(nodes.squeal.gain.gain,p.tireSquealLevel);
  smooth(nodes.roadFilter.frequency,p.roadNoiseCutoff,.12);
  smooth(nodes.roadGain.gain,p.roadNoiseLevel,.1);
  if(state?.active&&lastThrottle-finite(state?.throttle,0)>.34&&p.rpm>2500&&context.currentTime-lastOverrunAt>.18&&noiseBuffer){
   try{
    const burst=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),now=context.currentTime;
    burst.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=1250+p.overrunLevel*850;filter.Q.value=.8;
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.025+p.overrunLevel*.035,now+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+.105);
    burst.connect(filter);filter.connect(gain);gain.connect(master);burst.start(now);burst.stop(now+.11);lastOverrunAt=now;
   }catch{}
  }
  if(state?.active&&lastGear!==null&&gear!==lastGear&&noiseBuffer){
   try{
    const shift=sampleGearShiftAudioParameters({previousGear:lastGear,gear,rpm:p.rpm,throttle:p.throttle});
    const burst=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),now=context.currentTime;
    burst.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=shift.frequency;filter.Q.value=shift.direction==='downshift'?1.05:.72;
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(shift.gain,now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+shift.duration);
    burst.connect(filter);filter.connect(gain);gain.connect(master);burst.start(now);burst.stop(now+shift.duration+.01);
   }catch{}
  }
  lastGear=gear;lastThrottle=p.throttle;
 };
 const dispose=()=>{if(!context)return;try{context.close();}catch{}context=null;master=null;nodes=null;noiseBuffer=null;lastGear=null;lastThrottle=0;lastOverrunAt=-Infinity;};
 return Object.freeze({unlock,update,setEnabled,setVolume,dispose,get enabled(){return enabled;},get volume(){return volume;},get available(){return typeof AudioContextClass==='function';}});
}
