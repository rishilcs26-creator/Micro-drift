const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

// Convert authoritative vehicle telemetry into synchronized audio controls.
// All envelopes are derived from the same physics snapshot used to render the car.
export function deriveAdaptiveAudioState(sim={}){
 const clamp01=v=>clamp(Number.isFinite(Number(v))?Number(v):0,0,1);
 const speed= Math.max(0,Number(sim.speed)||0), idleRpm=Number(sim.idleRpm)||1050, redlineRpm=Math.max(idleRpm+1000,Number(sim.redlineRpm)||8000), rpm=clamp(((Number(sim.rpm)||idleRpm)-idleRpm)/(redlineRpm-idleRpm),0,1);
 const throttle=clamp01(sim.throttle), brake=clamp01(sim.brake), slip=clamp(Math.abs(Number(sim.slipAngle)||0)/.62,0,1);
 const clutch=clamp01(sim.clutchSlip), grip=clamp((Number(sim.tireGrip)||1)/1.4,.35,1);
 const engineLoad=clamp01(sim.engineLoad??(throttle*(.42+rpm*.58)*(sim.neutral?.42:1)));
 const speedNorm=clamp(speed/18.5,0,1);
 const drift=sim.drifting?slip:0;
 const handbrake=clamp01(sim.handbrake), reverse=Boolean(sim.reverse);
 const handbrakeSlip=handbrake*speedNorm*.72;
 const effectiveSlip=Math.max(drift,handbrakeSlip);
 const wheelSlip=clamp(Math.max(Number(sim.wheelSlipRatio)||0,effectiveSlip*.82),0,1.5);
 const surfaceTone=({asphalt:.72,rubber:.48,wood:.62,cardboard:.84,paper:.9,metal:.55,sandpaper:1,cloth:.7,plastic:.66,oak:.68})[sim.surface]??.72;
 return {rpm,throttle,brake,speedNorm,engineLoad,slip,drift,handbrake,reverse,effectiveSlip,wheelSlip,surfaceTone,
  engineGain:clamp(.16+engineLoad*.34+rpm*.08,.0001,.54),
  // Give the uploaded recording a much wider, RPM-led pitch sweep. Throttle
  // adds a small loaded-engine rise so acceleration is audible before speed builds.
  engineRate:clamp(.82+rpm*.48+engineLoad*.07+throttle*.035-(reverse?.025:0),.80,1.42),
  roadGain:speedNorm>.025?.0001+speedNorm*(.012+surfaceTone*.018):.0001,
  tyreGain:effectiveSlip>.015?clamp(effectiveSlip*(.08+.08/grip),.0001,.24):.0001,
  brakeSquealGain:speedNorm>.04?clamp(brake*speedNorm*.045+handbrake*speedNorm*.035,.0001,.075):.0001,
  wheelspinGain:wheelSlip>.035?clamp(wheelSlip*.052,.0001,.085):.0001,
  turboGain:sim.boostActive?clamp(.025+rpm*.045+throttle*.025,.0001,.11):(throttle>.72&&rpm>.72?clamp((rpm-.72)*.035,.0001,.018):.0001),
  surfacePitch:900+surfaceTone*850+slip*260,
  roadPitch:220+speedNorm*1650+surfaceTone*400,
  tyrePitch:1050+slip*950+surfaceTone*280
 };
}
export class DrivingAudioEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.masterGain = null;
    this.engOsc = null;
    this.subOsc = null;
    this.exhaustOsc = null;
    this.exhaustGain = null;
    this.engFilter = null;
    this.engGain = null;
    this.screechGain = null;
    this.screechFilter = null;
    this.roadNoiseGain = null;
    this.roadNoiseFilter = null;
    this.wheelspinGain = null;
    this.wheelspinFilter = null;
    this.turboGain = null;
    this.turboOsc = null;
    this._lastGear = 1;
    this._lastThrottle = 0;
    this.assetBuffers = {}; this.assetLoops = {}; this._lastSpeed = 0; this._startPending = false; this._assetLoadPromise = null; this._adaptiveState=null; this._shiftPitchStart=-1; this._shiftPitchEnd=-1; this._shiftPitchFloor=.86; this._engineStartPlayed=false; this._ignitionBlendStart=-1; this._ignitionBlendDuration=.72; this._lastBoostActive=false; this._driveByArmed=true; this.assetLoadErrors=[];
  }


  async loadAudioAssets() {
    if(this._assetLoadPromise)return this._assetLoadPromise;
    if(!this.ctx)return;
    const files={'engine-loop':'engine-loop-user.wav','turbo-whoosh':'turbo-whoosh-user.wav','impact-thump':'impact-user.wav','engine-start':'engine-start-user.wav','drive-by':'drive-by-user.wav'};
    this._assetLoadPromise=(async()=>{
      await Promise.all(Object.entries(files).map(async ([name,file])=>{try {
        const response=await fetch(new URL('../assets/audio/'+file,import.meta.url));
        if(!response.ok)throw new Error('Audio asset unavailable: '+name);
        this.assetBuffers[name]=await this.ctx.decodeAudioData(await response.arrayBuffer());
      } catch (error) { this.assetLoadErrors.push({name,file,message:String(error?.message||error)}); } }));
      this.startAssetLoop('engine-loop','engine');
      if(this._startPending&&this.enabled&&!this._engineStartPlayed&&this.assetBuffers['engine-start']){this._engineStartPlayed=true;this._startPending=false;this.playAsset('engine-start',.30,.92); this._ignitionBlendStart=this.ctx?.currentTime??-1;}
    })();
    return this._assetLoadPromise;
  }

  startAssetLoop(name,key) {
    if(!this.ctx||!this.assetBuffers[name]||this.assetLoops[key])return;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.assetBuffers[name];source.loop=true;gain.gain.value=.0001;
    source.connect(gain);gain.connect(this.masterGain || this.ctx.destination);source.start();
    this.assetLoops[key]={source,gain};
  }

  playAsset(name,volume=.35,rate=1) {
    if(!this.ctx||!this.enabled||!this.assetBuffers[name])return;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.assetBuffers[name];source.playbackRate.value=rate;gain.gain.value=.0001;
    source.connect(gain);gain.connect(this.masterGain || this.ctx.destination);
    const now=this.ctx.currentTime;gain.gain.setValueAtTime?.(.0001,now);gain.gain.setTargetAtTime(volume,now,.008);
    source.onended=()=>{try{source.disconnect();gain.disconnect();}catch(_){}};source.start();
  }

  init() {
    if (this.ctx || typeof window === 'undefined') return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 1;
    this.masterGain.connect(ctx.destination);
    this.loadAudioAssets();

    // Dual-oscillator engine synth (sawtooth main + triangle sub-harmonic)
    this.engFilter = ctx.createBiquadFilter();
    this.engFilter.type = 'lowpass';
    this.engFilter.frequency.value = 520;
    this.engFilter.Q.value = 2.4;

    this.engGain = ctx.createGain();
    this.engGain.gain.value = 0.0001;

    this.engOsc = ctx.createOscillator();
    this.engOsc.type = 'sawtooth';
    this.engOsc.frequency.value = 55;

    this.subOsc = ctx.createOscillator();
    this.subOsc.type = 'triangle';
    this.subOsc.frequency.value = 27.5;

    this.engOsc.connect(this.engFilter);
    this.subOsc.connect(this.engFilter);
    this.engFilter.connect(this.engGain);
    this.engGain.connect(this.masterGain);
    this.engOsc.start();
    this.subOsc.start();

    // A separate low-mid exhaust harmonic adds body to the engine note.
    this.exhaustOsc = ctx.createOscillator();
    this.exhaustOsc.type = 'square';
    this.exhaustOsc.frequency.value = 82;
    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = 'lowpass';
    exhaustFilter.frequency.value = 520;
    exhaustFilter.Q.value = 1.1;
    this.exhaustGain = ctx.createGain();
    this.exhaustGain.gain.value = 0.0001;
    this.exhaustOsc.connect(exhaustFilter);
    exhaustFilter.connect(this.exhaustGain);
    this.exhaustGain.connect(this.masterGain);
    this.exhaustOsc.start();

    // Subtle high-pitched turbo spool whine
    this.turboOsc = ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboOsc.frequency.value = 950;
    this.turboGain = ctx.createGain();
    this.turboGain.gain.value = 0.0001;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);
    this.turboOsc.start();

    // Looped white noise -> resonant bandpass filter for tyre drift screech
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;
    noiseSrc.loop = true;

    this.screechFilter = ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1450;
    this.screechFilter.Q.value = 6.0;

    this.screechGain = ctx.createGain();
    this.screechGain.gain.value = 0.0001;

    noiseSrc.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.masterGain);
    noiseSrc.start();

    // Continuous tyre/road texture: filtered rolling noise changes with
    // vehicle speed and the physical surface under the car.
    const roadNoise = ctx.createBufferSource();
    roadNoise.buffer = buf;
    roadNoise.loop = true;
    this.roadNoiseFilter = ctx.createBiquadFilter();
    this.roadNoiseFilter.type = 'lowpass';
    this.roadNoiseFilter.frequency.value = 380;
    this.roadNoiseFilter.Q.value = .7;
    this.roadNoiseGain = ctx.createGain();
    this.roadNoiseGain.gain.value = .0001;
    roadNoise.connect(this.roadNoiseFilter);
    this.roadNoiseFilter.connect(this.roadNoiseGain);
    this.roadNoiseGain.connect(this.masterGain);
    roadNoise.start();

    // Brake scrub is distinct from lateral tyre squeal and follows brake input.
    const brakeNoise=ctx.createBufferSource();
    brakeNoise.buffer=buf;
    brakeNoise.loop=true;
    this.brakeFilter=ctx.createBiquadFilter();
    this.brakeFilter.type='bandpass';
    this.brakeFilter.frequency.value=2850;
    this.brakeFilter.Q.value=3.4;
    this.brakeGain=ctx.createGain();
    this.brakeGain.gain.value=.0001;
    brakeNoise.connect(this.brakeFilter);
    this.brakeFilter.connect(this.brakeGain);
    this.brakeGain.connect(this.masterGain);
    brakeNoise.start();

    // A distinct high-frequency tyre scrub layer reports driven-wheel slip
    // independently of the sustained lateral-drift screech.
    const wheelspinNoise = ctx.createBufferSource();
    wheelspinNoise.buffer = buf;
    wheelspinNoise.loop = true;
    this.wheelspinFilter = ctx.createBiquadFilter();
    this.wheelspinFilter.type = 'bandpass';
    this.wheelspinFilter.frequency.value = 2100;
    this.wheelspinFilter.Q.value = 2.2;
    this.wheelspinGain = ctx.createGain();
    this.wheelspinGain.gain.value = 0.0001;
    wheelspinNoise.connect(this.wheelspinFilter);
    this.wheelspinFilter.connect(this.wheelspinGain);
    this.wheelspinGain.connect(this.masterGain);
    wheelspinNoise.start();
  }

  armEngineStart() { this._engineStartPlayed=false; this._startPending=false; }

  startEngine() {
    if(this._engineStartPlayed||this._startPending)return;
    if(!this.enabled)return;
    if(this.assetBuffers['engine-start']){
      this._engineStartPlayed=true;
      this.playAsset('engine-start',.30,.92); this._ignitionBlendStart=this.ctx?.currentTime??-1;
    }else{
      this._startPending=true;
    }
  }

  playImpact(intensity = 1.0) {
    if(this.assetBuffers['impact-thump']){this.playAsset('impact-thump',clamp(.12+intensity*.045,.12,.28),.92);return;}
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.min(180, intensity * 40), t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      gain.gain.setValueAtTime(Math.min(0.28, intensity * 0.08), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch (_) {}
  }

  playShiftPop(upshift = true) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(upshift ? 185 : 240, t);
      osc.frequency.exponentialRampToValueAtTime(upshift ? 65 : 120, t + 0.08);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (_) {}
  }

  playTurboBlowOff() {
    if(this.assetBuffers['turbo-whoosh']){this.playAsset('turbo-whoosh',.22,.92);return;}
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.16);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2600, t);
      flt.frequency.exponentialRampToValueAtTime(1100, t + 0.15);
      flt.Q.value = 4.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      src.connect(flt);
      flt.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      src.start(t);
    } catch (_) {}
  }

  update(sim, active = true) {
    if (!this.ctx || !this.engOsc || !this.engGain) return;
    if (this.ctx.state === 'suspended' && this.enabled && active) {
      this.ctx.resume().catch(() => {});
    }

    const t = this.ctx.currentTime;
    const muted = !this.enabled || !active;
    // A single master envelope also fades one-shot samples already playing,
    // not just the persistent engine/road/tyre loops.
    this.masterGain?.gain.setTargetAtTime(muted ? 0.0001 : 1, t, 0.012);
    const adaptive=deriveAdaptiveAudioState(sim);
    this._adaptiveState=adaptive;
    if(active&&this.enabled&&this._driveByArmed&&adaptive.speedNorm>.78){this.playAsset('drive-by',.16,clamp((sim.speed||20)/26,.92,1.18));this._driveByArmed=false;}
    if(adaptive.speedNorm<.62)this._driveByArmed=true;
    this._lastSpeed=sim.speed||0;
    const rpmNorm=adaptive.rpm,uploadedEngine=this.assetLoops.engine;
    if(uploadedEngine){
      const shiftProgress=this._shiftPitchEnd>t?clamp((t-this._shiftPitchStart)/Math.max(.001,this._shiftPitchEnd-this._shiftPitchStart),0,1):1;
      const shiftPitch=this._shiftPitchEnd>t?this._shiftPitchFloor+(1-this._shiftPitchFloor)*shiftProgress:1;
      uploadedEngine.source.playbackRate.setTargetAtTime(clamp(.82+rpmNorm*.48+adaptive.engineLoad*.07+adaptive.throttle*.035,.82,1.42)*shiftPitch,t,.045);
      const ignitionBlend=this._ignitionBlendStart<0?1:clamp((t-this._ignitionBlendStart)/this._ignitionBlendDuration,0,1);
      uploadedEngine.gain.gain.setTargetAtTime(muted?.0001:adaptive.engineGain*(.22+.78*ignitionBlend),t,.075);
      this.engGain.gain.setTargetAtTime(.0001,t,.02);this.exhaustGain.gain.setTargetAtTime(.0001,t,.02);
    }
        this.screechFilter.frequency.setTargetAtTime(adaptive.tyrePitch,t,.035);
    this.screechGain.gain.setTargetAtTime(.0001,t,.04);
    this.roadNoiseFilter.frequency.setTargetAtTime(adaptive.roadPitch,t,.07);
    this.roadNoiseGain.gain.setTargetAtTime(muted?.0001:adaptive.roadGain,t,.09);
    this.brakeFilter.frequency.setTargetAtTime(2450+adaptive.speedNorm*1100,t,.035);
    this.brakeGain.gain.setTargetAtTime(.0001,t,.035);
    this.wheelspinFilter.frequency.setTargetAtTime(1750+adaptive.wheelSlip*1050,t,.025);
    this.wheelspinGain.gain.setTargetAtTime(.0001,t,.03);
    this.turboOsc.frequency.setTargetAtTime(880+rpmNorm*1650+(sim.boostActive?450:0),t,.045);
    this.turboGain.gain.setTargetAtTime(.0001,t,.055);
    // Gear-change exhaust pop + throttle-lift turbo flutter
    if (active && this.enabled) {
      if (sim.gear !== this._lastGear && sim.speed > 2.5) {
        const upshift = sim.gear > this._lastGear;
        if(uploadedEngine){this._shiftPitchStart=t;this._shiftPitchEnd=t+.14;this._shiftPitchFloor=upshift?.84:.94;}
        // Keep synthetic metallic shift clicks out of the uploaded engine mix.
        if(!uploadedEngine)this.playShiftPop(upshift);
        // Brief drivetrain torque interruption gives each gear change a
        // perceptible engine-load dip, followed by a clean return to power.
        // Keep the uploaded engine recording authoritative: gear-shift
        // synthesis may add a transient only when the recording is unavailable.
        if(!uploadedEngine){
          const shiftTime = this.ctx.currentTime;
          const baseGain = 0.06 + (sim.throttle || 0) * 0.08 + rpmNorm * 0.06;
          this.engGain.gain.cancelScheduledValues(shiftTime);
          this.engGain.gain.setTargetAtTime(Math.max(0.0001, baseGain * (upshift ? 0.48 : 0.7)), shiftTime, 0.012);
          this.engGain.gain.setTargetAtTime(baseGain, shiftTime + (upshift ? 0.075 : 0.045), 0.035);
          const pitchDip = upshift ? 0.82 : 0.94;
          this.engOsc.frequency.setTargetAtTime((46 + rpmNorm * 175) * pitchDip, shiftTime, 0.012);
          this.engOsc.frequency.setTargetAtTime(46 + rpmNorm * 175, shiftTime + 0.07, 0.045);
          this.exhaustGain.gain.setTargetAtTime(Math.max(0.0001, (0.018 + rpmNorm * 0.026) * (upshift ? 0.62 : 0.82)), shiftTime, 0.012);
          this.exhaustGain.gain.setTargetAtTime(0.018 + rpmNorm * 0.026, shiftTime + 0.07, 0.04);
        }
      }
      if (Boolean(sim.boostActive) !== this._lastBoostActive) {
        if (!sim.boostActive && this._lastBoostActive) this.playTurboBlowOff();
      }
    }
    this._lastGear = sim.gear;
    this._lastThrottle = sim.throttle;
    this._lastBoostActive = Boolean(sim.boostActive);

    // Synth fallback follows the same adaptive envelope when uploaded WAVs fail to load.
    this.engOsc.frequency.setTargetAtTime(46+rpmNorm*175,t,.035);
    this.subOsc.frequency.setTargetAtTime(23+rpmNorm*87,t,.035);
    this.exhaustOsc.frequency.setTargetAtTime(72+rpmNorm*245,t,.04);
    this.engFilter.frequency.setTargetAtTime(340+rpmNorm*1400+adaptive.engineLoad*420,t,.045);
    if(!uploadedEngine)this.engGain.gain.setTargetAtTime(muted?.0001:adaptive.engineGain*.42,t,.055);
    if(!uploadedEngine)this.exhaustGain.gain.setTargetAtTime(muted?.0001:(.012+adaptive.engineLoad*.04),t,.06);

  }
}

// ============================================================================
// 6. UNIFIED DROP-IN DRIVING SYSTEM FACTORY
// ============================================================================