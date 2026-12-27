const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function deriveAdaptiveAudioState(sim={}){
  const idleRpm=Number(sim.idleRpm)||1050;
  const redlineRpm=Math.max(idleRpm+1000,Number(sim.redlineRpm)||8000);
  const rpm=clamp(((Number(sim.rpm)||idleRpm)-idleRpm)/(redlineRpm-idleRpm),0,1);
  const throttle=clamp(Number(sim.throttle)||0,0,1);
  const engineLoad=clamp(Number(sim.engineLoad??(throttle*(.42+rpm*.58)))||0,0,1);
  const reverse=Boolean(sim.reverse);
  const loadBlend=clamp(Math.max(engineLoad*.9,rpm*.86),0,1);
  return {
    rpm,throttle,engineLoad,loadBlend,reverse,
    engineGain:clamp(.48+engineLoad*.18,.42,.66),
    idleRate:clamp(.96+rpm*.38-(reverse?.025:0),.92,1.38),
    loadRate:clamp(.92+rpm*.24+engineLoad*.08-(reverse?.02:0),.9,1.25),
    boostActive:Boolean(sim.boostActive),
    driftGain:(Number(sim.speed)||0)>4?clamp(Math.max(
      (Math.abs(Number(sim.slipAngle)||0)-.12)/.48,
      sim.drifting?clamp((Math.abs(Number(sim.slipAngle)||0)-.08)/.38,0,1):0
    ),0,1)*.34:0
  };
}

export class DrivingAudioEngine{
  constructor(){
    this.enabled=true;
    this.ctx=null;
    this.masterGain=null;
    this.assetBuffers={};
    this.assetLoops={};
    this.engineLoopBuffers={};
    this.assetLoadErrors=[];
    this._assetLoadPromise=null;
    this._startPending=false;
    this._engineStartPlayed=false;
    this._lastBoostActive=false;
    this._lastGear=1;
    this._shiftStart=-1;
    this._shiftEnd=-1;
    this._shiftFloor=.92;
    this._impactLastAt=-Infinity;
    this._activeImpact=null;
    this._ignitionAt=-Infinity;
    this._lastDriftActive=false;
    this._engineTone=null;
    this.engineBass=null;
    this._engineCompressor=null;
    this._tyreFilter=null;
    this.driftLoop=null;
    this._driftFilter=null;
    this._driftHighpass=null;
  }

  async loadAudioAssets(){
    if(this._assetLoadPromise)return this._assetLoadPromise;
    if(!this.ctx)return;
    const files={
      'engine-loop':'engine-loop-user.wav',
      'engine-start':'engine-start-user.wav',
      'turbo-whoosh':'turbo-whoosh-user.wav',
      'impact':'impact-user.wav',
      'drive-by':'drive-by-user.wav',
    };
    this._assetLoadPromise=(async()=>{
      await Promise.all(Object.entries(files).map(async([name,file])=>{
        try{
          const response=await fetch(new URL('../assets/audio/'+file,import.meta.url));
          if(!response.ok)throw new Error('Audio asset unavailable: '+file);
          this.assetBuffers[name]=await this.ctx.decodeAudioData(await response.arrayBuffer());
        }catch(error){
          this.assetLoadErrors.push({name,file,message:String(error?.message||error)});
        }
      }));
      const recording=this.assetBuffers['engine-loop'];
      if(recording){
        // The 34.4 s upload contains multiple changing rev sections. Never loop
        // the entire take: use stable, measured idle and loaded-engine regions.
        this.engineLoopBuffers.idle=this.createSeamlessLoop(recording,29.8,2.5,.12);
        this.engineLoopBuffers.load=this.createSeamlessLoop(recording,17.8,2.5,.12);
        if(this.engineLoopBuffers.idle)this.startAssetLoop('engine-idle',this.engineLoopBuffers.idle);
        if(this.engineLoopBuffers.load)this.startAssetLoop('engine-load',this.engineLoopBuffers.load);
      }
      this.startDriftTexture();
      if(this._startPending&&this.enabled&&this.assetBuffers['engine-start'])this.playIgnition();
    })();
    return this._assetLoadPromise;
  }

  createDriftTexture(){
    if(!this.ctx?.createBuffer)return null;
    const sampleRate=this.ctx.sampleRate||22050;
    const length=sampleRate*2;
    const buffer=this.ctx.createBuffer(2,length,sampleRate);
    const left=buffer.getChannelData(0);
    const right=buffer.getChannelData(1);
    let lowLeft=0,lowRight=0;
    for(let i=0;i<length;i++){
      const whiteLeft=Math.random()*2-1;
      const whiteRight=Math.random()*2-1;
      lowLeft=lowLeft*.985+whiteLeft*.015;
      lowRight=lowRight*.985+whiteRight*.015;
      left[i]=lowLeft*5.5;
      right[i]=lowRight*5.5;
    }
    return buffer;
  }

  startDriftTexture(){
    if(!this.ctx||this.driftLoop)return;
    const buffer=this.createDriftTexture();
    if(!buffer)return;
    const source=this.ctx.createBufferSource();
    const gain=this.ctx.createGain();
    source.buffer=buffer;source.loop=true;gain.gain.value=.0001;
    source.connect(gain);
    let output=gain;
    if(this.ctx.createBiquadFilter){
      const highpass=this.ctx.createBiquadFilter();highpass.type='highpass';highpass.frequency.value=58;highpass.Q.value=.5;
      const lowpass=this.ctx.createBiquadFilter();lowpass.type='lowpass';lowpass.frequency.value=520;lowpass.Q.value=.45;
      gain.connect(highpass);highpass.connect(lowpass);output=lowpass;
      this._driftHighpass=highpass;this._driftFilter=lowpass;
    }
    let pan=null;
    if(this.ctx.createStereoPanner){pan=this.ctx.createStereoPanner();output.connect(pan);pan.connect(this.masterGain||this.ctx.destination);}
    else output.connect(this.masterGain||this.ctx.destination);
    source.start();this.driftLoop={source,gain,pan,buffer};
  }

  createSeamlessLoop(sourceBuffer,startSeconds,durationSeconds,crossfadeSeconds=.09){
    if(!this.ctx||!sourceBuffer?.getChannelData)return null;
    const sampleRate=sourceBuffer.sampleRate;
    const start=Math.max(0,Math.floor(startSeconds*sampleRate));
    const length=Math.min(Math.floor(durationSeconds*sampleRate),sourceBuffer.length-start);
    if(length<Math.floor(sampleRate*.5))return null;
    const channels=sourceBuffer.numberOfChannels||1;
    const result=this.ctx.createBuffer(channels,length,sampleRate);
    const fade=Math.min(Math.floor(crossfadeSeconds*sampleRate),Math.floor(length/4));
    for(let channel=0;channel<channels;channel++){
      const input=sourceBuffer.getChannelData(channel);
      const output=result.getChannelData(channel);
      for(let i=0;i<length;i++)output[i]=input[start+i];
      for(let i=0;i<fade;i++){
        const blend=(i+1)/fade;
        const tail=length-fade+i;
        output[tail]=output[tail]*(1-blend)+output[i]*blend;
      }
    }
    return result;
  }

  startAssetLoop(key,buffer){
    if(!this.ctx||!buffer||this.assetLoops[key])return;
    const source=this.ctx.createBufferSource();
    const gain=this.ctx.createGain();
    source.buffer=buffer;
    source.loop=true;
    gain.gain.value=.0001;
    source.connect(gain);
    const destination=this.masterGain||this.ctx.destination;
    if(key.startsWith('engine-')){
      let pan=null;
      if(this.ctx.createStereoPanner){
        pan=this.ctx.createStereoPanner();pan.pan.value=key==='engine-idle'?.08:-.08;
        gain.connect(pan);pan.connect(destination);
      }else gain.connect(destination);
      source.start();this.assetLoops[key]={source,gain,pan};
      if(key==='engine-load'&&this.ctx.createBiquadFilter){
        const bassSource=this.ctx.createBufferSource();
        const bassFilter=this.ctx.createBiquadFilter();
        const bassGain=this.ctx.createGain();
        bassSource.buffer=buffer;bassSource.loop=true;bassSource.playbackRate.value=.5;
        bassFilter.type='lowpass';bassFilter.frequency.value=190;bassFilter.Q.value=.55;
        bassGain.gain.value=.0001;
        bassSource.connect(bassFilter);bassFilter.connect(bassGain);bassGain.connect(destination);
        bassSource.start();
        this.engineBass={source:bassSource,filter:bassFilter,gain:bassGain};
      }
      return;
    }
    gain.connect(destination);
    source.start();
    this.assetLoops[key]={source,gain};
  }

  playAsset(name,volume=.25,rate=1,durationSeconds=null){
    const buffer=this.assetBuffers[name];
    if(!this.ctx||!this.enabled||!buffer)return false;
    const source=this.ctx.createBufferSource();
    const gain=this.ctx.createGain();
    source.buffer=buffer;
    source.playbackRate.value=rate;
    gain.gain.value=.0001;
    source.connect(gain);
    gain.connect(this.masterGain||this.ctx.destination);
    const now=this.ctx.currentTime;
    gain.gain.setValueAtTime?.(.0001,now);
    gain.gain.setTargetAtTime(clamp(volume,0,1),now,.012);
    source.onended=()=>{if(this._activeImpact?.source===source)this._activeImpact=null;try{source.disconnect();gain.disconnect();}catch(_){}};
    const duration=durationSeconds==null?null:Math.min(durationSeconds,buffer.duration||durationSeconds);
    if(duration)source.start(0,0,duration);
    else source.start();
    return {source,gain};
  }

  init(){
    if(this.ctx||typeof window==='undefined')return;
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    this.ctx=new AudioContextClass();
    this.masterGain=this.ctx.createGain();
    this.masterGain.gain.value=1;
    let output=this.masterGain;
    if(this.ctx.createBiquadFilter){
      this._engineTone=this.ctx.createBiquadFilter();this._engineTone.type='lowshelf';this._engineTone.frequency.value=105;this._engineTone.gain.value=5.5;
      this.masterGain.connect(this._engineTone);output=this._engineTone;
    }
    if(this.ctx.createDynamicsCompressor){
      this._engineCompressor=this.ctx.createDynamicsCompressor();
      this._engineCompressor.threshold.value=-18;this._engineCompressor.knee.value=18;this._engineCompressor.ratio.value=2.6;
      this._engineCompressor.attack.value=.012;this._engineCompressor.release.value=.22;
      output.connect(this._engineCompressor);output=this._engineCompressor;
    }
    output.connect(this.ctx.destination);
    this.loadAudioAssets();
  }

  armEngineStart(){
    this._engineStartPlayed=false;
    this._startPending=false;
  }

  playIgnition(){
    if(this._engineStartPlayed||!this.enabled||!this.assetBuffers['engine-start'])return false;
    this._engineStartPlayed=true;
    this._startPending=false;
    this._ignitionAt=this.ctx?.currentTime??0;
    return this.playAsset('engine-start',.42,.98,3.35);
  }

  startEngine(){
    if(this._engineStartPlayed||this._startPending||!this.enabled)return;
    if(this.assetBuffers['engine-start'])this.playIgnition();
    else this._startPending=true;
  }

  playImpact(intensity=1){
    if(!this.ctx||!this.enabled)return false;
    const now=this.ctx.currentTime;
    if(now-this._impactLastAt<.12)return false;
    if(this._activeImpact){
      const previous=this._activeImpact;
      try{
        previous.gain.gain.cancelScheduledValues?.(now);
        previous.gain.gain.setTargetAtTime(.0001,now,.01);
        previous.source.stop(now+.06);
      }catch(_){}
    }
    this._impactLastAt=now;
    const volume=clamp(.14+Math.max(0,intensity)*.035,.14,.28);
    this._activeImpact=this.playAsset('impact',volume,1,2.6);
    return Boolean(this._activeImpact);
  }

  playTurboWhoosh(){
    return this.playAsset('turbo-whoosh',.22,1,1.65);
  }

  // Invoked only by a real rival/player pass event, never by player speed.
  playDriveBy(relativeSpeed=12){
    const volume=clamp(.12+Math.max(0,relativeSpeed)*.009,.12,.28);
    return this.playAsset('drive-by',volume,1,2.1);
  }

  update(sim={},active=true){
    if(!this.ctx||!this.masterGain)return;
    if(this.ctx.state==='suspended'&&this.enabled&&active)this.ctx.resume().catch(()=>{});
    const now=this.ctx.currentTime;
    const muted=!this.enabled||!active;
    this.masterGain.gain.setTargetAtTime(muted?.0001:1,now,.018);
    const state=deriveAdaptiveAudioState(sim);
    const blend=state.loadBlend;
    const ignitionAge=now-this._ignitionAt;
    const ignitionEnvelope=clamp((ignitionAge-2.25)/.85,0,1);
    const launchEnvelope=clamp(((Number(sim.speed)||0)-2.5)/2.5,0,1);
    const startEnvelope=this._engineStartPlayed?Math.max(ignitionEnvelope,launchEnvelope):1;
    const shiftProgress=this._shiftEnd>now?clamp((now-this._shiftStart)/Math.max(.001,this._shiftEnd-this._shiftStart),0,1):1;
    const shiftPitch=this._shiftEnd>now?this._shiftFloor+(1-this._shiftFloor)*shiftProgress:1;
    const idle=this.assetLoops['engine-idle'];
    const loaded=this.assetLoops['engine-load'];
    if(idle&&loaded){
      const idleLevel=state.engineGain*Math.cos(blend*Math.PI*.5)*startEnvelope;
      // The loaded section measures about 2.8x the idle section's RMS level.
      const loadLevel=state.engineGain*.36*Math.sin(blend*Math.PI*.5)*startEnvelope;
      idle.gain.gain.setTargetAtTime(muted?.0001:idleLevel,now,.075);
      loaded.gain.gain.setTargetAtTime(muted?.0001:loadLevel,now,.075);
      idle.source.playbackRate.setTargetAtTime(state.idleRate*shiftPitch,now,.055);
      loaded.source.playbackRate.setTargetAtTime(state.loadRate*shiftPitch,now,.055);
      if(this.engineBass){
        const bassLevel=loadLevel*.22;
        this.engineBass.gain.gain.setTargetAtTime(muted?.0001:bassLevel,now,.11);
        this.engineBass.source.playbackRate.setTargetAtTime(state.loadRate*.5*shiftPitch,now,.08);
        this.engineBass.filter.frequency.setTargetAtTime(155+state.loadBlend*95,now,.14);
      }
    }
    const drift=this.driftLoop;
    if(drift){
      const driftLevel=state.driftGain*.48;
      drift.gain.gain.setTargetAtTime(muted?.0001:driftLevel,now,state.driftGain>0?.12:.24);
      if(this._driftFilter)this._driftFilter.frequency.setTargetAtTime(380+state.driftGain*760,now,.16);
      if(drift.pan)drift.pan.pan.setTargetAtTime(clamp(Math.sin(Number(sim.slipAngle)||0)*.72,-.72,.72),now,.18);
    }
    if(active&&this.enabled&&state.boostActive&&!this._lastBoostActive)this.playTurboWhoosh();
    if(active&&this.enabled&&sim.gear!==this._lastGear&&(Number(sim.speed)||0)>2.5){
      this._shiftStart=now;
      this._shiftEnd=now+.15;
      this._shiftFloor=sim.gear>this._lastGear?.91:.96;
    }
    this._lastGear=sim.gear??this._lastGear;
    this._lastBoostActive=state.boostActive;
    this._lastDriftActive=state.driftGain>.02;
  }
}
