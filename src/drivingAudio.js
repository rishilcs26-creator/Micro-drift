const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class DrivingAudioEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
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
    this.assetBuffers = {}; this.assetLoops = {}; this._lastSpeed = 0; this._startPending = false; this._assetLoadPromise = null;
  }


  async loadAudioAssets() {
    if(this._assetLoadPromise)return this._assetLoadPromise;
    if(!this.ctx)return;
    const files={'engine-loop':'engine-loop-user.wav','tyre-screech':'tyre-screech.wav','turbo-whoosh':'turbo-whoosh-user.wav','impact-thump':'impact-user.wav','engine-start':'engine-start-user.wav','drive-by':'drive-by-user.wav'};
    this._assetLoadPromise=(async()=>{
      await Promise.all(Object.entries(files).map(async ([name,file])=>{try {
        const response=await fetch(new URL('../assets/audio/'+file,import.meta.url));
        if(!response.ok)throw new Error('Audio asset unavailable: '+name);
        this.assetBuffers[name]=await this.ctx.decodeAudioData(await response.arrayBuffer());
      } catch (_) {} }));
      this.startAssetLoop('engine-loop','engine');
      this.startAssetLoop('tyre-screech','tyre');
      if(this._startPending&&this.enabled){this._startPending=false;this.playAsset('engine-start',.48,.96);}
    })();
    return this._assetLoadPromise;
  }

  startAssetLoop(name,key) {
    if(!this.ctx||!this.assetBuffers[name]||this.assetLoops[key])return;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.assetBuffers[name];source.loop=true;gain.gain.value=.0001;
    source.connect(gain);gain.connect(this.ctx.destination);source.start();
    this.assetLoops[key]={source,gain};
  }

  playAsset(name,volume=.35,rate=1) {
    if(!this.ctx||!this.enabled||!this.assetBuffers[name])return;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.assetBuffers[name];source.playbackRate.value=rate;gain.gain.value=volume;
    source.connect(gain);gain.connect(this.ctx.destination);source.start();
  }

  init() {
    if (this.ctx || typeof window === 'undefined') return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    this.ctx = ctx;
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
    this.engGain.connect(ctx.destination);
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
    this.exhaustGain.connect(ctx.destination);
    this.exhaustOsc.start();

    // Subtle high-pitched turbo spool whine
    this.turboOsc = ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboOsc.frequency.value = 950;
    this.turboGain = ctx.createGain();
    this.turboGain.gain.value = 0.0001;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(ctx.destination);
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
    this.screechGain.connect(ctx.destination);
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
    this.roadNoiseGain.connect(ctx.destination);
    roadNoise.start();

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
    this.wheelspinGain.connect(ctx.destination);
    wheelspinNoise.start();
  }

  startEngine() {
    this._startPending=true;
    if(this.assetBuffers['engine-start']&&this.enabled){this._startPending=false;this.playAsset('engine-start',.48,.96);}
  }

  playImpact(intensity = 1.0) {
    this.playAsset('impact-thump',Math.min(.3,intensity*.075),.92);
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
      gain.connect(this.ctx.destination);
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
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (_) {}
  }

  playTurboBlowOff() {
    this.playAsset('turbo-whoosh',.28,.92);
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
      gain.connect(this.ctx.destination);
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
    if(active&&this.enabled&&(sim.speed||0)>20&&this._lastSpeed<=20)this.playAsset('drive-by',.22,clamp((sim.speed||20)/24,.9,1.35));
    this._lastSpeed=sim.speed||0;
    const rpmNorm = clamp((sim.rpm - 1050) / 6950, 0, 1);
    const uploadedEngine=this.assetLoops.engine;
    if(uploadedEngine){
      const engineRate=clamp(.78+rpmNorm*.62+(sim.throttle||0)*.12,.78,1.55);
      uploadedEngine.source.playbackRate.setTargetAtTime(engineRate,t,.09);
      uploadedEngine.gain.gain.setTargetAtTime(muted?0.0001:(.24+(sim.throttle||0)*.2+rpmNorm*.18),t,.06);
      // The uploaded recording is the engine voice; silence the old oscillator
      // engine so it cannot mask or blend into the replacement sample.
      this.engGain.gain.setTargetAtTime(0.0001,t,.025);
      this.exhaustGain.gain.setTargetAtTime(0.0001,t,.025);
    }
    if(this.assetLoops.tyre)this.assetLoops.tyre.gain.gain.setTargetAtTime(muted?0.0001:(sim.drifting?Math.min(.22,Math.abs(sim.slipAngle)*.42):0.0001),t,.05);

    // Gear-change exhaust pop + throttle-lift turbo flutter
    if (active && this.enabled) {
      if (sim.gear !== this._lastGear && sim.speed > 2.5) {
        const upshift = sim.gear > this._lastGear;
        this.playShiftPop(upshift);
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
      if (this._lastThrottle > 0.65 && sim.throttle < 0.15 && rpmNorm > 0.45) {
        this.playTurboBlowOff();
      }
    }
    this._lastGear = sim.gear;
    this._lastThrottle = sim.throttle;

    // Continuous engine pitch, filter sweep & volume
    this.engOsc.frequency.setTargetAtTime(46 + rpmNorm * 175, t, 0.03);
    this.subOsc.frequency.setTargetAtTime(23 + rpmNorm * 87, t, 0.03);
    this.exhaustOsc.frequency.setTargetAtTime(72 + rpmNorm * 245, t, 0.035);
    this.engFilter.frequency.setTargetAtTime(340 + rpmNorm * 1400 + sim.throttle * 420, t, 0.04);
    if(!uploadedEngine)this.engGain.gain.setTargetAtTime(muted ? 0.0001 : 0.06 + sim.throttle * 0.08 + rpmNorm * 0.06, t, 0.04);
    const load = clamp(sim.engineLoad ?? sim.throttle * rpmNorm, 0, 1);
    // Closed-throttle overrun adds a restrained exhaust note while the gearbox
    // keeps the engine coupled to the moving car; neutral and near-stop coast
    // remain quiet rather than sounding like a loaded engine.
    const overrun = clamp((1 - sim.throttle) * clamp((sim.speed || 0) / 8, 0, 1) * (sim.gear > 1 ? 1 : 0.55), 0, 1);
    this.exhaustOsc.frequency.setTargetAtTime(72 + rpmNorm * 245 - overrun * 18, t, 0.035);
    if(!uploadedEngine)this.exhaustGain.gain.setTargetAtTime(muted ? 0.0001 : 0.018 + rpmNorm * 0.026 + load * 0.045 + overrun * 0.012, t, 0.045);

    // Turbo spool pitch & volume
    const boostVol = sim.throttle > 0.4 && rpmNorm > 0.3 ? (rpmNorm * 0.028 + (sim.boostActive ? 0.03 : 0)) : 0.0001;
    this.turboOsc.frequency.setTargetAtTime(880 + rpmNorm * 1650 + (sim.boostActive ? 450 : 0), t, 0.05);
    this.turboGain.gain.setTargetAtTime(muted ? 0.0001 : boostVol, t, 0.05);

    // Tyre screech volume & pitch linked to slip angle and surface
    const slipVol = sim.drifting ? Math.min(0.11, Math.abs(sim.slipAngle) * 0.22) : 0.0001;
    const surfacePitch = sim.surface === 'sandpaper' ? 1750 : (sim.surface === 'paper' ? 1200 : 1450);
    this.screechFilter.frequency.setTargetAtTime(surfacePitch + Math.abs(sim.slipAngle) * 320, t, 0.05);
    this.screechGain.gain.setTargetAtTime(muted ? 0.0001 : slipVol, t, 0.05);

    const speedNorm = clamp((sim.speed || 0) / 25.5, 0, 1);
    const surfaceRumble = ({asphalt:.72,rubber:.38,wood:.58,cardboard:.82,paper:.92,metal:.48,sandpaper:1,cloth:.68})[sim.surface] ?? .7;
    this.roadNoiseFilter.frequency.setTargetAtTime(240 + speedNorm * 1750 + surfaceRumble * 420, t, .08);
    const rollingVolume = speedNorm > .025 ? .004 + speedNorm * (.018 + surfaceRumble * .016) : .0001;
    this.roadNoiseGain.gain.setTargetAtTime(muted ? .0001 : rollingVolume, t, .12);

    const wheelSlip = clamp(Number(sim.wheelSlipRatio) || 0, 0, 2);
    const wheelspinVolume = wheelSlip > .035 ? Math.min(.075, .012 + wheelSlip * .045) : .0001;
    this.wheelspinFilter.frequency.setTargetAtTime(1750 + wheelSlip * 1050, t, .035);
    this.wheelspinGain.gain.setTargetAtTime(muted ? .0001 : wheelspinVolume, t, .045);
  }
}

// ============================================================================
// 6. UNIFIED DROP-IN DRIVING SYSTEM FACTORY
// ============================================================================