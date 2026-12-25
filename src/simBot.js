// Macro Drift SimBot — isolated browser QA and diagnostic module.
// The game supplies adapters; this module never owns or rewrites the driving engine.
export function createSimBot(adapters) {
  const {
    getState, getEngine, getCar, getRenderer, getBounds,
    getCheckpoints, getStartPos, resetCar, startGame, applyInput
  } = adapters;

  const bot = {
    active:false, loopMode:false, runCount:0, phase:0, phaseTime:0,
    phaseLabel:'IDLE', steerSign:-1, frames:0, lowFpsFrames:0,
    maxSpeed:0, maxGear:1, driftCharged:false, boostFired:false,
    baselineGeo:null, baselineTex:null, bugs:new Map(),
    consoleOrigError:null, panel:null, logEl:null, statusEl:null,
    checks:{},

    reportBug({code,severity='HIGH',file='src/main.js',title,detail,fixHint}) {
      const st=safeCall(getState,{})||{}, car=safeCall(getCar,null);
      const p=car?.position;
      const snapshot={
        phase:this.phaseLabel,speed:round(st.speed),rpm:round(st.rpm),gear:st.gear,
        throttle:st.throttle,steer:round(st.steer),lap:st.lap,checkpoint:st.checkpoint,
        pos:p?[round(p.x),round(p.y),round(p.z)]:null
      };
      const old=this.bugs.get(code);
      if(old){old.occurrences++;old.lastSnapshot=snapshot;old.detail=detail||old.detail;}
      else this.bugs.set(code,{code,severity,file,title,detail,fixHint,occurrences:1,firstSnapshot:snapshot,lastSnapshot:snapshot});
      this.renderUi();
    },

    installGlobalTraps() {
      if(this.trapsInstalled)return;
      this.trapsInstalled=true;
      addEventListener('error',e=>this.reportBug({
        code:'RUNTIME_'+sanitize(e.message),severity:'CRITICAL',
        file:e.filename?shortPath(e.filename)+':'+e.lineno:'src/main.js',
        title:'Uncaught Runtime Exception',
        detail:`${e.message||'Unknown error'}\n${e.error?.stack||''}`.trim(),
        fixHint:'Fix the uncaught exception and verify imports and startup ordering.'
      }));
      addEventListener('unhandledrejection',e=>{
        const msg=e.reason?.message||String(e.reason||'Unhandled promise rejection');
        this.reportBug({code:'PROMISE_'+sanitize(msg),severity:'CRITICAL',file:'src/main.js',
          title:'Unhandled Promise Rejection',detail:msg,
          fixHint:'Handle rejected async startup, audio, or permission operations.'});
      });
      if(!this.consoleOrigError){
        this.consoleOrigError=console.error.bind(console);
        console.error=(...args)=>{
          this.consoleOrigError(...args);
          const msg=args.map(a=>a instanceof Error?(a.stack||a.message):String(a)).join(' ');
          this.reportBug({code:'CONSOLE_'+sanitize(msg),severity:'HIGH',file:'src/main.js',
            title:'Console Error Logged',detail:msg.slice(0,600),fixHint:'Resolve the root console error.'});
        };
      }
      const renderer=safeCall(getRenderer,null);
      renderer?.domElement?.addEventListener('webglcontextlost',e=>{
        e.preventDefault();
        this.reportBug({code:'WEBGL_CONTEXT_LOST',severity:'CRITICAL',file:'src/main.js',
          title:'WebGL Context Lost',detail:'GPU context was lost during the simulation.',
          fixHint:'Audit GPU memory, resource disposal, and duplicate WebGL renderers.'});
      });
    },

    mountUi() {
      if(this.panel)return;
      this.installGlobalTraps();
      const topbar=document.querySelector('.topbar');
      if(topbar&&!document.getElementById('simBotLaunchers')){
        const wrap=document.createElement('div');wrap.id='simBotLaunchers';
        wrap.style.cssText='display:flex;gap:6px;align-items:center;margin-left:auto;margin-right:10px;';
        wrap.append(makeBtn('AUTO QA',()=>this.start(false)),makeBtn('LOOP QA',()=>this.start(true)));
        const sound=document.getElementById('soundBtn');topbar.insertBefore(wrap,sound||null);
      }
      const panel=document.createElement('aside');panel.id='simBotPanel';
      panel.style.cssText='position:fixed;z-index:40;left:12px;bottom:12px;width:min(370px,94vw);max-height:58vh;display:none;flex-direction:column;gap:8px;padding:10px 12px;background:#14120fee;border:1px solid #d8c29b88;border-radius:10px;font:10px/1.45 ui-monospace,monospace;color:#f0e5ce;box-shadow:0 12px 30px #000a;backdrop-filter:blur(8px);pointer-events:auto;';
      const head=document.createElement('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:6px;';
      const status=document.createElement('strong');status.style.cssText='font-size:11px;color:#f0d09c';status.textContent='SIM BOT IDLE';
      const controls=document.createElement('div');controls.style.cssText='display:flex;gap:5px;';
      controls.append(makeBtn('STOP',()=>this.stop()),makeBtn('HIDE',()=>{panel.style.display='none';}));
      head.append(status,controls);
      const log=document.createElement('pre');log.style.cssText='margin:0;overflow:auto;max-height:30vh;white-space:pre-wrap;word-break:break-word;color:#e5d8c2;';
      const actions=document.createElement('div');actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap;';
      const copy=makeBtn('COPY AI FIX PROMPT',async()=>{
        const ok=await copyText(this.buildVibeCodingPrompt());copy.textContent=ok?'COPIED PROMPT':'COPY FAILED';
        setTimeout(()=>copy.textContent='COPY AI FIX PROMPT',1500);
      });
      actions.append(copy,makeBtn('JSON REPORT',()=>downloadJson('macro-drift-qa-'+this.runCount+'.json',this.getReport())),
        makeBtn('CLEAR BUGS',()=>{this.bugs.clear();this.renderUi();}));
      panel.append(head,log,actions);document.body.appendChild(panel);
      this.panel=panel;this.statusEl=status;this.logEl=log;
      window.__simBot=this;window.__qaReport=()=>this.getReport();
      window.__copyFixPrompt=()=>this.buildVibeCodingPrompt();
      const qa=new URLSearchParams(location.search).get('qa');
      if(qa==='1'||qa==='true')setTimeout(()=>this.start(false),700);
      if(qa==='loop')setTimeout(()=>this.start(true),700);
    },

    start(loop=false) {
      if(this.active)this.stop();
      this.loopMode=loop;this.runCount++;this.active=true;this.phase=0;this.phaseTime=0;
      this.frames=0;this.lowFpsFrames=0;this.maxSpeed=0;this.maxGear=1;
      this.driftCharged=false;this.boostFired=false;
      this.checks={domAndHud:'PENDING',throttleAccel:'PENDING',brakeDownshift:'PENDING',
        steerPolarity:'PENDING',driftAndBoost:'PENDING',chaosAndBounds:'PENDING',
        autoLap:'PENDING',gpuAndPerf:'PENDING'};
      const r=safeCall(getRenderer,null);
      this.baselineGeo=r?.info?.memory?.geometries??null;
      this.baselineTex=r?.info?.memory?.textures??null;
      if(this.panel)this.panel.style.display='flex';
      safeCall(startGame);safeCall(resetCar,true);this.auditDomAndControls();this.renderUi();
    },

    stop() {
      this.active=false;this.loopMode=false;
      safeCall(()=>applyInput({throttle:0,brake:false,steer:0,handbrake:false,boost:false}),null);
      this.renderUi();
    },

    auditDomAndControls() {
      const ids=['world','speed','boostFill','accelerator','brakePedal','handbrakeBtn','boostBtn','steeringWheel','pauseBtn'];
      const missing=ids.filter(id=>!document.getElementById(id));
      if(missing.length){
        this.checks.domAndHud='FAIL';
        this.reportBug({code:'DOM_MISSING_ELEMENTS',severity:'CRITICAL',file:'index.html',
          title:'Missing HUD or control elements',detail:'Missing IDs: '+missing.join(', '),
          fixHint:'Restore the required IDs or update the QA adapter to match the HUD.'});return;
      }
      const rect=document.getElementById('accelerator').getBoundingClientRect();
      if(rect.width<20||rect.height<20){
        this.checks.domAndHud='FAIL';
        this.reportBug({code:'HUD_HIDDEN_CONTROLS',severity:'HIGH',file:'style.css',
          title:'Accelerator hitbox is too small',detail:`Hitbox ${round(rect.width)}x${round(rect.height)}px.`,
          fixHint:'Check HUD visibility and landscape pedal sizing.'});return;
      }
      const eng=safeCall(getEngine,null);
      if(eng){
        const probe=new eng.constructor(eng.config);let snap;
        for(let i=0;i<60;i++)snap=probe.step(1/60,{throttle:true});
        if(!snap||snap.speed<.2)this.reportBug({code:'INPUT_BOOLEAN_THROTTLE_DEAD',severity:'CRITICAL',
          file:'src/engine.js',title:'Boolean throttle does not accelerate',
          detail:`Probe speed was ${round(snap?.speed)} m/s.`,
          fixHint:'Preserve boolean-safe input coercion in engine.setInputs().'});
      }
      this.checks.domAndHud=this.bugs.has('DOM_MISSING_ELEMENTS')||this.bugs.has('HUD_HIDDEN_CONTROLS')?'FAIL':'PASS';
    },

    // Invoke before engine.step() while the game is running.
    beforeStep(dt) {
      if(!this.active)return;
      this.frames++;this.phaseTime+=dt;if(dt>.042)this.lowFpsFrames++;
      const st=safeCall(getState,{})||{},car=safeCall(getCar,null),eng=safeCall(getEngine,null);
      if(this.phase===0){
        this.phaseLabel='1/7 ACCEL & GEARS';
        applyInput({throttle:1,brake:false,steer:0,handbrake:false,boost:false});
        if(this.phaseTime>=2.8){
          if(this.maxSpeed<6){this.checks.throttleAccel='FAIL';this.reportBug({code:'PHYSICS_NO_ACCEL',severity:'CRITICAL',file:'src/engine.js',title:'Car fails to accelerate',detail:`Max speed ${round(this.maxSpeed)} m/s after full throttle.`,fixHint:'Check throttle mapping, wheel force, and rolling resistance.'});}
          else if(this.maxGear<2){this.checks.throttleAccel='FAIL';this.reportBug({code:'GEARBOX_NO_UPSHIFT',file:'src/engine.js',title:'Gearbox did not upshift',detail:`Maximum gear was ${this.maxGear}.`,fixHint:'Check gear ratios and shift RPM thresholds.'});}
          else this.checks.throttleAccel='PASS';
          this.phase=1;this.phaseTime=0;
        }
      } else if(this.phase===1){
        this.phaseLabel='2/7 BRAKE & DOWNSHIFT';
        applyInput({throttle:0,brake:true,steer:0,handbrake:false,boost:false});
        if(this.phaseTime>=1.5){
          if(st.speed>.25){this.checks.brakeDownshift='FAIL';this.reportBug({code:'BRAKE_WEAK',file:'src/engine.js',title:'Car did not stop under braking',detail:`Speed after braking: ${round(st.speed)} m/s.`,fixHint:'Check brake force and brake input mapping.'});}
          else if(st.gear!==1){this.checks.brakeDownshift='FAIL';this.reportBug({code:'GEARBOX_STUCK_HIGH',file:'src/engine.js',title:'Gearbox remained in high gear at stop',detail:`Stopped in gear ${st.gear}.`,fixHint:'Reset gearbox to first gear at low speed.'});}
          else this.checks.brakeDownshift='PASS';
          eng?.reset({x:0,z:0,yaw:0});this.phase=2;this.phaseTime=0;
        }
      } else if(this.phase===2){
        this.phaseLabel='3/7 STEER POLARITY';
        applyInput({throttle:1,brake:false,steer:1,handbrake:false,boost:false});
        if(this.phaseTime>=1&&car){
          if(Math.abs(car.position.x)<.15){this.checks.steerPolarity='FAIL';this.reportBug({code:'STEER_DEAD',severity:'CRITICAL',file:'src/engine.js',title:'Steering produces no turn',detail:`X displacement ${round(car.position.x)} m.`,fixHint:'Check yaw-rate integration and steering input.'});}
          else if(car.position.x>.15){this.checks.steerPolarity='FAIL';this.steerSign=1;this.reportBug({code:'STEER_INVERTED',severity:'CRITICAL',file:'src/engine.js',title:'Steering polarity is inverted',detail:`Positive steer moved car to X=${round(car.position.x)}.`,fixHint:'Keep positive steer mapped to screen-right.'});}
          else {this.checks.steerPolarity='PASS';this.steerSign=-1;}
          safeCall(resetCar,true);this.phase=3;this.phaseTime=0;
        }
      } else if(this.phase===3){
        this.phaseLabel='4/7 DRIFT & BOOST';
        if(this.phaseTime<2.2)applyInput({throttle:1,brake:false,steer:1,handbrake:true,boost:false});
        else if(this.phaseTime<3.4)applyInput({throttle:1,brake:false,steer:0,handbrake:false,boost:true});
        else{
          if(!this.driftCharged){this.checks.driftAndBoost='FAIL';this.reportBug({code:'DRIFT_NO_CHARGE',file:'src/engine.js',title:'Drift failed to charge boost',detail:`Charge ${round(st.charge)}%.`,fixHint:'Check drift threshold and charge rate.'});}
          else if(!this.boostFired){this.checks.driftAndBoost='FAIL';this.reportBug({code:'BOOST_WONT_FIRE',file:'src/main.js',title:'Boost did not activate',detail:'Boost request did not produce boostActive telemetry.',fixHint:'Keep boost request separate from boostActive feedback.'});}
          else this.checks.driftAndBoost='PASS';
          this.phase=4;this.phaseTime=0;
        }
      } else if(this.phase===4){
        this.phaseLabel='5/7 CHAOS STRESS';const t=this.phaseTime;
        applyInput({throttle:Math.sin(t*7)>-.4?1:0,brake:Math.sin(t*11)>.75,
          steer:Math.sin(t*9.3),handbrake:Math.cos(t*5.1)>.3,boost:Math.sin(t*4.2)>.2});
        if(this.phaseTime>=3.5){
          this.checks.chaosAndBounds=this.bugs.has('PHYSICS_NAN')||this.bugs.has('BOUNDS_ESCAPE')?'FAIL':'PASS';
          safeCall(resetCar,true);this.phase=5;this.phaseTime=0;
        }
      } else if(this.phase===5){
        this.phaseLabel='6/7 AUTO LAP';
        const cps=safeCall(getCheckpoints,[])||[],start=safeCall(getStartPos,{x:0,z:5.2});
        const goal=st.checkpoint<cps.length?cps[st.checkpoint]:start;
        if(car&&goal){
          const gx=goal.x??goal.position?.x??0,gz=goal.z??goal.position?.z??0;
          const desired=Math.atan2(gx-car.position.x,gz-car.position.z);
          let diff=desired-st.yaw;while(diff>Math.PI)diff-=Math.PI*2;while(diff< -Math.PI)diff+=Math.PI*2;
          applyInput({throttle:Math.abs(diff)>.85?.45:.85,brake:false,
            steer:Math.max(-1,Math.min(1,this.steerSign*diff*1.8)),handbrake:false,boost:false});
        }
        if(st.lap>=2){this.checks.autoLap='PASS';this.phase=6;this.phaseTime=0;}
        else if(this.phaseTime>=22){this.checks.autoLap='FAIL';this.reportBug({code:'RACE_LAP_UNREACHABLE',severity:'CRITICAL',file:'src/main.js',title:'Auto driver could not complete a lap',detail:`Timed out at lap ${st.lap}, checkpoint ${st.checkpoint}/${cps.length}.`,fixHint:'Check checkpoint order, spawn yaw, lane geometry and gate radius.'});this.phase=6;this.phaseTime=0;}
      } else if(this.phase===6){
        this.phaseLabel='7/7 GPU & PERF AUDIT';
        const r=safeCall(getRenderer,null);let ok=true;
        if(r?.info?.memory){
          const {geometries,textures}=r.info.memory,drawCalls=r.info.render.calls;
          if(this.baselineGeo!==null&&geometries-this.baselineGeo>10){ok=false;this.reportBug({code:'GPU_LEAK_GEOMETRY',file:'src/main.js',title:'Geometry memory growth',detail:`Geometries ${this.baselineGeo} → ${geometries}.`,fixHint:'Reuse geometries and dispose removed resources.'});}
          if(this.baselineTex!==null&&textures-this.baselineTex>5){ok=false;this.reportBug({code:'GPU_LEAK_TEXTURE',file:'src/main.js',title:'Texture memory growth',detail:`Textures ${this.baselineTex} → ${textures}.`,fixHint:'Cache textures and dispose unused resources.'});}
          if(drawCalls>180){ok=false;this.reportBug({code:'HIGH_DRAW_CALLS',severity:'WARN',file:'src/main.js',title:'High WebGL draw-call count',detail:`Draw calls: ${drawCalls}.`,fixHint:'Batch repeated objects with InstancedMesh.'});}
        }
        const ratio=this.frames?this.lowFpsFrames/this.frames:0;
        if(ratio>.25)this.reportBug({code:'PERF_LOW_FPS',severity:'WARN',file:'src/main.js',title:'Frequent frame drops',detail:`${Math.round(ratio*100)}% of frames exceeded 42ms.`,fixHint:'Profile shadows, pixel ratio, allocations and mobile GPU load.'});
        this.checks.gpuAndPerf=ok?'PASS':'FAIL';
        this.phaseLabel=this.loopMode?`LOOP #${this.runCount} DONE`:'COMPLETE';
        if(this.loopMode)this.start(true);else this.stop();
      }
    },

    // Invoke after engine.step() and after the rendered car/state are updated.
    afterStep(sim) {
      if(!this.active||!sim)return;
      this.maxSpeed=Math.max(this.maxSpeed,sim.speed);this.maxGear=Math.max(this.maxGear,sim.gear);
      if(sim.boostCharge>5)this.driftCharged=true;if(sim.boostActive)this.boostFired=true;
      for(const key of ['x','z','yaw','vx','vz','speed','rpm']){
        if(!Number.isFinite(sim[key]))this.reportBug({code:'PHYSICS_NAN_'+key,severity:'CRITICAL',file:'src/engine.js',
          title:'Non-finite physics value: '+key,detail:`sim.${key} = ${sim[key]}.`,fixHint:'Guard invalid inputs and bound integration delta.'});
      }
      const b=safeCall(getBounds,null);
      if(b&&(sim.x<b.minX-.05||sim.x>b.maxX+.05||sim.z<b.minZ-.05||sim.z>b.maxZ+.05))
        this.reportBug({code:'BOUNDS_ESCAPE',severity:'HIGH',file:'src/engine.js',title:'Car escaped world bounds',
          detail:`Position (${round(sim.x)}, ${round(sim.z)}) outside configured bounds.`,fixHint:'Resolve world-bound clamping and outward velocity.'});
      const eng=safeCall(getEngine,null);
      if(eng&&sim.speed>eng.config.maxSpeed+.75)this.reportBug({code:'SPEED_CAP_EXCEEDED',severity:'HIGH',file:'src/engine.js',
        title:'Speed exceeded configured cap',detail:`${round(sim.speed)} m/s vs cap ${eng.config.maxSpeed}.`,
        fixHint:'Clamp the full velocity vector after tyre forces.'});
      if(this.frames%8===0)this.renderUi();
    },

    getReport() {
      const r=safeCall(getRenderer,null);
      return {timestamp:new Date().toISOString(),runCount:this.runCount,active:this.active,loopMode:this.loopMode,
        phase:this.phaseLabel,checks:{...this.checks},
        metrics:{maxSpeedKmh:round(this.maxSpeed*3.6),maxGear:this.maxGear,frames:this.frames,
          lowFpsFrames:this.lowFpsFrames,drawCalls:r?.info?.render?.calls??null,
          geometries:r?.info?.memory?.geometries??null,textures:r?.info?.memory?.textures??null},
        bugs:Array.from(this.bugs.values())};
    },

    buildVibeCodingPrompt() {
      const report=this.getReport();
      if(!report.bugs.length)return [
        `Macro Drift Auto-QA Run #${report.runCount} detected 0 bugs.`,
        `Checks: ${JSON.stringify(report.checks)}`,`Metrics: ${JSON.stringify(report.metrics)}`,
        'Review for subtle edge cases without breaking passing checks.'
      ].join('\n');
      const blocks=report.bugs.map((b,i)=>[
        `### Bug ${i+1}: [${b.severity}] ${b.title} (${b.code})`,
        `- Likely file: ${b.file}`,`- Occurrences: ${b.occurrences}`,
        `- Detail / stack: ${b.detail}`,`- Latest telemetry: ${JSON.stringify(b.lastSnapshot)}`,
        `- Suggested direction: ${b.fixHint}`
      ].join('\n')).join('\n\n');
      return [`Macro Drift Auto-QA found ${report.bugs.length} distinct bug(s) in run #${report.runCount}.`,
        'Find root causes and fix them without regressing passing checks.',
        `Checks: ${JSON.stringify(report.checks)}`,`Metrics: ${JSON.stringify(report.metrics)}`,blocks,
        'List exact files changed and recommend a rerun of affected QA phases.'].join('\n\n');
    },

    renderUi() {
      if(!this.statusEl||!this.logEl)return;
      const bugs=[...this.bugs.values()];
      this.statusEl.textContent=`SIM BOT ${this.active?(this.loopMode?'LOOP':'RUN'):'IDLE'} #${this.runCount} · ${this.phaseLabel} · ${bugs.length} BUG(S)`;
      const lines=Object.entries(this.checks).map(([k,v])=>`${v==='PASS'?'✓':v==='PENDING'?'·':'✗'} ${k}: ${v}`);
      if(bugs.length)lines.push('','DETECTED BUGS:',...bugs.map(b=>`[${b.severity}] ${b.code} (${b.file}) — ${b.title} ×${b.occurrences}`));
      else lines.push('','No bugs detected yet.');
      this.logEl.textContent=lines.join('\n');
    }
  };
  return bot;
}

const round=n=>Number.isFinite(n)?Number(n.toFixed(2)):n;
const safeCall=(fn,fallback)=>{try{return typeof fn==='function'?fn():fallback;}catch{return fallback;}};
const sanitize=s=>String(s||'ERR').toUpperCase().replace(/[^A-Z0-9]+/g,'_').slice(0,28);
const shortPath=url=>{try{return new URL(url).pathname.replace(/^\//,'');}catch{return url;}};
function makeBtn(label,onClick){
  const b=document.createElement('button');b.textContent=label;
  b.style.cssText='padding:5px 9px;border:1px solid #fff4;border-radius:6px;background:#302a23;color:#f0e5ce;font:700 9px ui-monospace,monospace;letter-spacing:.05em;cursor:pointer;';
  b.addEventListener('click',onClick);return b;
}
async function copyText(value){
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return true;}}catch{}
  try{const ta=document.createElement('textarea');ta.value=value;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch{return false;}
}
function downloadJson(filename,data){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
