import * as THREE from 'three';
import RAPIER from 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.12.0/+esm';
const $=id=>document.getElementById(id),canvas=$('world');
const state={running:false,paused:false,sound:true,gas:false,left:false,right:false,drift:false,boost:false,charge:0,toastTimer:0,elapsed:0,lap:1,checkpoint:0,finished:false};
let scene,camera,renderer,world,carBody,carMesh,wheels=[],wheelData=[],dustParticles=[],clock,audioCtx,props=[],rivals=[],engineOsc,engineGain,audioMaster,tune="balanced";
const mats={},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function material(color,roughness=.8,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
function box(parent,w,h,d,mat,x,y,z,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(opts.rx)m.rotation.x=opts.rx;if(opts.ry)m.rotation.y=opts.ry;if(opts.rz)m.rotation.z=opts.rz;parent.add(m);return m;}
function cylinder(parent,r1,r2,h,mat,x,y,z,n=20){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function addPhysicsBox(x,y,z,hx,hy,hz,mass=0){const desc=mass?RAPIER.RigidBodyDesc.dynamic():RAPIER.RigidBodyDesc.fixed();desc.setTranslation(x,y,z);const body=world.createRigidBody(desc);world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setFriction(.85).setRestitution(.12).setMass(mass||1),body);return body;}
async function init(){
 await RAPIER.init();scene=new THREE.Scene();scene.background=new THREE.Color(0x9c8a72);scene.fog=new THREE.Fog(0x9c8a72,24,65);
 camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,100);camera.position.set(0,6,11);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 scene.add(new THREE.HemisphereLight(0xf8e9cc,0x574332,2));const sun=new THREE.DirectionalLight(0xffe3b5,3.2);sun.position.set(-7,12,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;scene.add(sun);const fill=new THREE.DirectionalLight(0xb2c9db,1.1);fill.position.set(8,5,-8);scene.add(fill);
 world=new RAPIER.World({x:0,y:-9.81,z:0});buildDesk();buildTrack();buildCar();buildProps();setupAudio();buildRivals();clock=new THREE.Clock();addEventListener('resize',resize);bindControls();animate();
}
function buildDesk(){
 mats.wood=material(0x63442e);mats.darkWood=material(0x3e2a20);mats.paper=material(0xd9c9a8);mats.cream=material(0xe8ddc5);mats.red=material(0xc9412d,.38);mats.black=material(0x211f1c,.55);mats.brass=material(0xb18a4d,.28,.65);
 box(scene,42,.65,42,mats.wood,0,-.55,0);addPhysicsBox(0,-.55,0,21,.325,21);for(let i=0;i<15;i++){const l=box(scene,41,.008,.018,i%3?mats.darkWood:mats.brass,0,-.21,-18+i*2.5);l.material.transparent=true;l.material.opacity=.22;}
 box(scene,15,.035,13,mats.paper,-1,-.18,-1);box(scene,5,.055,.36,mats.brass,5,-.12,4);for(let i=0;i<21;i++)box(scene,.025,.018,i%5===0?.25:.12,mats.darkWood,2.65+i*.23,-.085,4);
 const book=box(scene,4,.55,5,mats.red,-11,-.05,-8);book.rotation.y=-.16;box(scene,4.1,.12,5.1,mats.cream,-11,.29,-8).rotation.y=-.16;
 const pencil=cylinder(scene,.075,.075,9,mats.red,12,.02,-7,12);pencil.rotation.z=Math.PI/2;pencil.rotation.y=.2;
 for(let i=0;i<4;i++){const cap=cylinder(scene,.09,.09,.18,mats.brass,8+i*.28,.03,9,12);cap.rotation.x=Math.PI/2;}
}
function buildTrack(){
 const lane=material(0x403b34,.95),stripe=material(0xe9d9b9,.8);[[0,-.2,5,12,.04,2.3],[0,-.2,-6,12,.04,2.3],[-5.1,-.2,-.5,2.3,.04,9],[5.1,-.2,-.5,2.3,.04,9]].forEach(([x,y,z,w,h,d])=>box(scene,w,h,d,lane,x,y,z));
 for(let i=0;i<12;i++){box(scene,.08,.025,.38,stripe,-5.8,-.19,-5.2+i*.85);box(scene,.08,.025,.38,stripe,5.8,-.19,-5.2+i*.85);}
 const ramp=box(scene,3,.65,2.2,material(0xd58b70),0,.01,-7.7);ramp.rotation.x=-.22;const rb=addPhysicsBox(0,-.04,-7.7,1.5,.32,1.1);rb.setRotation({x:Math.sin(-.11),y:0,z:0,w:Math.cos(-.11)});
 const bridge=box(scene,3,.42,5,mats.cream,-8,.11,-2);bridge.rotation.z=.05;addPhysicsBox(-8,.11,-2,1.5,.21,2.5);box(scene,2,.25,3,mats.red,-8,.61,-5.7).rotation.x=-.18;
 for(let i=0;i<5;i++){const x=-3.5+i*1.75;box(scene,.22,.75,.18,mats.cream,x,.4,1.7+(i%2)*.5);}
}
function buildCar(){
 carMesh=new THREE.Group();carMesh.position.set(0,.8,3.5);scene.add(carMesh);box(carMesh,1.15,.32,1.9,mats.red,0,.42,0);box(carMesh,.84,.42,.88,mats.cream,0,.76,-.12);box(carMesh,.65,.1,.13,mats.brass,0,1,-.12);
 box(carMesh,.18,.16,.08,mats.black,-.22,.78,.38);box(carMesh,.18,.16,.08,mats.black,.22,.78,.38);box(carMesh,.25,.06,.08,mats.brass,0,.61,.88);for(let i=0;i<4;i++)box(carMesh,.035,.12,.025,mats.black,-.13+i*.087,.39,.97);
 const key=cylinder(carMesh,.055,.055,.55,mats.brass,0,.57,-1.12,12);key.rotation.x=Math.PI/2;cylinder(carMesh,.06,.06,.34,mats.brass,0,.57,-1.38,12);
 for(const x of [-.65,.65])for(const z of [-.62,.65]){
  const wheel=new THREE.Group();wheel.position.set(x,.25,z);carMesh.add(wheel);
  cylinder(wheel,.26,.26,.18,mats.black,0,0,0,24).rotation.z=Math.PI/2;
  cylinder(wheel,.14,.14,.19,mats.brass,0,0,0,16).rotation.z=Math.PI/2;
  const strut=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.38,10),mats.brass);
  strut.position.set(x*.78,.48,z);carMesh.add(strut);
  const spring=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.29,8),mats.black);
  spring.position.set(x*.78,.48,z);carMesh.add(spring);
  wheelData.push({wheel,strut,spring,homeY:.25,side:x,rear:z<0});wheels.push(wheel);
}
for(let i=0;i<26;i++){
 const puff=new THREE.Mesh(new THREE.SphereGeometry(.055,7,6),new THREE.MeshBasicMaterial({color:0xd9d0bf,transparent:true,opacity:0}));
 scene.add(puff);dustParticles.push({mesh:puff,life:0,velocity:new THREE.Vector3()});
}
 for(const x of [-.36,.36]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshStandardMaterial({color:0xffe7a6,emissive:0x8b5c22,emissiveIntensity:.7}));lamp.position.set(x,.53,.94);carMesh.add(lamp);}
 const desc=RAPIER.RigidBodyDesc.dynamic().setTranslation(0,.8,3.5).setLinearDamping(.08).setAngularDamping(2.1).setCanSleep(false);carBody=world.createRigidBody(desc);world.createCollider(RAPIER.ColliderDesc.cuboid(.55,.25,.92).setMass(2.5).setFriction(.72).setRestitution(.04),carBody);
}
function buildRivals(){const palette=[0x24518f,0xd69a32];palette.forEach((color,i)=>{const mesh=new THREE.Group();scene.add(mesh);const bm=material(color,.32,.45);box(mesh,1.12,.32,1.82,bm,0,.42,0);box(mesh,.78,.38,.78,material(0x1a2831,.2,.25),0,.72,-.08);for(const x of [-.63,.63])for(const z of [-.58,.58])cylinder(mesh,.24,.24,.17,mats.black,x,.24,z,20).rotation.z=Math.PI/2;const x=i===0?-3.4:3.4,z=4.6;const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,.8,z).setLinearDamping(.55).setAngularDamping(3.5).setCanSleep(false));world.createCollider(RAPIER.ColliderDesc.cuboid(.55,.24,.9).setMass(2.1).setFriction(.82).setRestitution(.12),body);rivals.push({mesh,body,phase:i*Math.PI,waypoint:(i*2)%4});});}
function updateRivals(dt){
 const route=[{x:-4.15,z:5.15},{x:4.15,z:5.15},{x:4.15,z:-5.15},{x:-4.15,z:-5.15}];
 rivals.forEach(r=>{
  const p=r.body.translation(),rot=r.body.rotation();
  let target=route[r.waypoint%route.length],dx=target.x-p.x,dz=target.z-p.z;
  if(Math.hypot(dx,dz)<1.45){r.waypoint=(r.waypoint+1)%route.length;target=route[r.waypoint];dx=target.x-p.x;dz=target.z-p.z;}
  const yaw=Math.atan2(2*(rot.w*rot.y+rot.x*rot.z),1-2*(rot.y*rot.y+rot.z*rot.z));
  const desired=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));
  const q=new THREE.Quaternion(rot.x,rot.y,rot.z,rot.w),forward=new THREE.Vector3(0,0,1).applyQuaternion(q),right=new THREE.Vector3(1,0,0).applyQuaternion(q);
  const velocity=r.body.linvel(),lateral=velocity.x*right.x+velocity.z*right.z;
  const speed=Math.hypot(velocity.x,velocity.z),throttle=clamp((9-speed)*1.7,2,13);
  r.body.applyImpulse({x:forward.x*throttle*dt,y:0,z:forward.z*throttle*dt},true);
  r.body.applyImpulse({x:-right.x*lateral*2.4*dt,y:0,z:-right.z*lateral*2.4*dt},true);
  r.body.applyTorqueImpulse({x:0,y:clamp(diff*1.65,-1.25,1.25)*1.7*dt,z:0},true);
  const q2=r.body.rotation();r.mesh.position.set(p.x,p.y,p.z);r.mesh.quaternion.set(q2.x,q2.y,q2.z,q2.w);
 });
}
function buildProps(){
 const dominoMat=material(0xe5d6b9,.55),marbleMat=new THREE.MeshStandardMaterial({color:0x6b8d92,roughness:.12,metalness:.12});
 for(let i=0;i<9;i++){const x=-4.1+i*.95,z=-2.8-(i%2)*.4;const mesh=box(scene,.22,.85,.16,dominoMat,x,.2,z,{rz:i%2?-.08:.05});const body=addPhysicsBox(x,.2,z,.11,.42,.08,.18);props.push({mesh,body});for(let p=0;p<2;p++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),mats.red);dot.position.set(x+(p?-.04:.04),.23,z+.085);scene.add(dot);}}
 for(let i=0;i<8;i++){const x=-6+(i%4)*.8,z=5.5+Math.floor(i/4)*.7;const mesh=new THREE.Mesh(new THREE.SphereGeometry(.24,20,16),marbleMat);mesh.position.set(x,.015,z);mesh.castShadow=true;scene.add(mesh);const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,.015,z).setLinearDamping(.15));world.createCollider(RAPIER.ColliderDesc.ball(.24).setMass(.25).setRestitution(.58).setFriction(.35),body);props.push({mesh,body});}
 for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,r=2+Math.random()*8;const fleck=box(scene,.035,.025,.12,mats.brass,Math.cos(a)*r,-.19,Math.sin(a)*r);fleck.rotation.y=a;}
}
function setupAudio(){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();const master=audioCtx.createGain();master.gain.value=.3;audioMaster=master;master.connect(audioCtx.destination);engineOsc=audioCtx.createOscillator();engineOsc.type="sawtooth";const filter=audioCtx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=360;engineGain=audioCtx.createGain();engineGain.gain.value=.0001;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(master);engineOsc.start();const music=audioCtx.createGain();music.gain.value=.035;music.connect(master);[110,146.83,174.61,220].forEach(h=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.value=h;g.gain.value=.1;o.connect(g);g.connect(music);o.start();});}catch(e){}}
function beep(freq=220,duration=.08,type='triangle',volume=.035){if(!state.sound||!audioCtx)return;try{if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch(e){}}
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove('show'),1800);}
function bindControls(){
 $('startBtn').addEventListener('click',startGame);$('garageBtn').addEventListener('click',()=>$('garage').classList.toggle('hidden'));$('closeGarage').addEventListener('click',()=>$('garage').classList.add('hidden'));$('applyGarage').addEventListener('click',()=>{tune=$('carTune').value;mats.red.color.set($('carPaint').value);toast('MODIFICATIONS INSTALLED');beep(520,.12);});$('pauseBtn').addEventListener('click',pauseGame);$('resumeBtn').addEventListener('click',resumeGame);$('restartBtn').addEventListener('click',()=>{state.elapsed=0;state.lap=1;state.checkpoint=0;state.finished=false;$('lapValue').textContent='1 / 3';$('raceTime').textContent='00:00.0';$('pausePanel').querySelector('h2').innerHTML='ON THE<br><em>DESK.</em>';$('resumeBtn').querySelector('span').textContent='BACK TO THE RACE';$('resumeBtn').onclick=resumeGame;resetCar();resumeGame();});$('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').textContent=state.sound?'♫':'×';if(audioMaster)audioMaster.gain.setTargetAtTime(state.sound ? 0.3 : 0,audioCtx.currentTime,.04);if(state.sound)beep(440);});
 const map={gas:'gas',left:'left',right:'right',drift:'drift',boost:'boost'};
 document.querySelectorAll('[data-control]').forEach(btn=>{const key=map[btn.dataset.control];const down=e=>{e.preventDefault();if(key==='gas'){state.gas=!state.gas;btn.classList.toggle('pressed',state.gas);if(state.gas)beep(390,.05);return;}if(btn.setPointerCapture&&e.pointerId!==undefined){try{btn.setPointerCapture(e.pointerId);}catch(_){}}state[key]=true;btn.classList.add('pressed');if(key==='boost')beep(580,.05);};const up=e=>{e.preventDefault();if(key==='gas')return;state[key]=false;btn.classList.remove('pressed');};btn.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up));});
 addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Shift'].includes(e.key))e.preventDefault();if(e.repeat)return;if(e.key==='ArrowUp'||e.key.toLowerCase()==='w')state.gas=true;if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')state.left=true;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')state.right=true;if(e.key==='Shift'||e.key===' ')state.drift=true;if(e.key.toLowerCase()==='e')state.boost=true;if(e.key==='Escape')state.paused?resumeGame():pauseGame();});
 addEventListener('keyup',e=>{if(e.key==='ArrowUp'||e.key.toLowerCase()==='w')state.gas=false;if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')state.left=false;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')state.right=false;if(e.key==='Shift'||e.key===' ')state.drift=false;if(e.key.toLowerCase()==='e')state.boost=false;});
 addEventListener('blur',()=>{state.gas=state.left=state.right=state.drift=state.boost=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('pressed'));});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){state.gas=state.left=state.right=state.drift=state.boost=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('pressed'));}});
}
function startGame(){if(screen.orientation?.lock){screen.orientation.lock('landscape').catch(()=>{});}state.running=true;state.paused=false;state.elapsed=0;state.lap=1;state.checkpoint=0;state.finished=false;resetCar();$('menu').classList.add('hidden');$('hud').classList.remove('hidden');$('pausePanel').classList.add('hidden');if(audioCtx?.state==='suspended')audioCtx.resume();$('lapValue').textContent='1 / 3';$('raceTime').textContent='00:00.0';toast('FIND YOUR LINE.');beep(330,.12);setTimeout(()=>beep(495,.16),100);}
function pauseGame(){if(!state.running)return;state.paused=true;$('pausePanel').classList.remove('hidden');}
function resumeGame(){state.paused=false;$('pausePanel').classList.add('hidden');}
function resetCar(){carBody.setTranslation({x:0,y:.12,z:3.5},true);carBody.setRotation({x:0,y:0,z:0,w:1},true);carBody.setLinvel({x:0,y:0,z:0},true);carBody.setAngvel({x:0,y:0,z:0},true);carBody.wakeUp();state.gas=state.left=state.right=state.drift=state.boost=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('pressed'));state.charge=0;}
function updatePhysics(dt){
 if(!state.running||state.paused)return;
 const rot=carBody.rotation(),q=new THREE.Quaternion(rot.x,rot.y,rot.z,rot.w);
 const forward=new THREE.Vector3(0,0,1).applyQuaternion(q),right=new THREE.Vector3(1,0,0).applyQuaternion(q);
 const vel=carBody.linvel(),velocity=new THREE.Vector3(vel.x,vel.y,vel.z);
 const planar=new THREE.Vector3(velocity.x,0,velocity.z),forwardSpeed=planar.dot(forward),lateral=planar.dot(right);
 const steer=(state.left?1:0)-(state.right?1:0),onGround=carBody.translation().y<1.2;
 // A velocity-target motor is deliberately used here instead of a tiny force
 // impulse. It gives touch devices predictable acceleration at every frame rate.
 const topSpeed=state.boost?18:13;
 let nextForward=forwardSpeed;
 if(state.gas)nextForward=Math.min(topSpeed,forwardSpeed+(tune==="engine"?19:16)*dt);
 else nextForward=forwardSpeed*Math.max(0,1-(onGround ? .48 : .08)*dt);
 const lateralGrip=state.drift ? .985 : (tune==="grip" ? .82 : .88);
 const nextLateral=lateral*lateralGrip;
 carBody.setLinvel({
  x:forward.x*nextForward+right.x*nextLateral,
  y:velocity.y,
  z:forward.z*nextForward+right.z*nextLateral
 },true);
 if(Math.abs(nextForward)>.5&&steer!==0){
  carBody.applyTorqueImpulse({x:0,y:steer*(state.drift?2.45:1.55)*clamp(Math.abs(nextForward)/5,.25,1.4)*dt,z:0},true);
 }
 if(state.boost&&state.charge>0){
  nextForward=Math.min(18,nextForward+22*dt);
  carBody.setLinvel({x:forward.x*nextForward+right.x*nextLateral,y:velocity.y,z:forward.z*nextForward+right.z*nextLateral},true);
  state.charge=Math.max(0,state.charge-30*dt);
 }
 if(state.drift&&Math.abs(lateral)>.35&&Math.abs(forwardSpeed)>1){
  state.charge=clamp(state.charge+18*dt,0,100);
  $('driftTag').classList.add('active');
 }else $('driftTag').classList.remove('active');
 if(!state.drift&&onGround)state.charge=Math.max(0,state.charge-2*dt);
 const p=carBody.translation();
 if(p.y< -5||Math.abs(p.x)>22||Math.abs(p.z)>22){resetCar();toast('BACK ON THE DESK.');}
 const speed=Math.hypot(carBody.linvel().x,carBody.linvel().z);
 $('speed').textContent=String(Math.round(speed*7.5)).padStart(3,'0');
 $('gear').textContent=speed>10?'3':speed>5?'2':'1';
 $('boostFill').style.width=state.charge+'%';
}
function updateRace(dt){
 if(!state.running||state.paused||state.finished)return;
 state.elapsed+=dt;
 const p=carBody.translation(),ax=Math.abs(p.x),az=Math.abs(p.z);
 // Four ordered gates follow the rectangular desk circuit. Each gate only
 // advances once the racer reaches the correct side of the course.
 const gates=[
  ()=>p.z>5.45&&ax<5.9,
  ()=>p.x>5.45&&az<5.2,
  ()=>p.z< -5.45&&ax<5.9,
  ()=>p.x< -5.45&&az<5.2
 ];
 if(gates[state.checkpoint]?.()){
  state.checkpoint++;
  if(state.checkpoint===4){
   state.checkpoint=0;
   state.lap++;
   if(state.lap>3){
    state.finished=true;state.running=false;
    toast('FINISH — '+formatTime(state.elapsed));
    $('lapValue').textContent='3 / 3';
    $('pausePanel').classList.remove('hidden');
    $('pausePanel').querySelector('h2').innerHTML='RACE<br><em>COMPLETE.</em>';
    $('resumeBtn').querySelector('span').textContent='RACE AGAIN';
    $('resumeBtn').onclick=()=>{ $('resumeBtn').onclick=resumeGame; startGame(); };
   }else{
    $('lapValue').textContent=state.lap+' / 3';
    toast('LAP '+state.lap+' / 3');
    beep(660,.16);
   }
  }else toast('CHECKPOINT '+state.checkpoint+' / 4');
 }
 $('raceTime').textContent=formatTime(state.elapsed);
}
function formatTime(t){const m=Math.floor(t/60),s=Math.floor(t%60),d=Math.floor((t%1)*10);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+d;}
function syncObjects(){for(const item of props){const p=item.body.translation(),r=item.body.rotation();item.mesh.position.set(p.x,p.y,p.z);item.mesh.quaternion.set(r.x,r.y,r.z,r.w);}}
function updateSuspension(dt,speed){
 wheelData.forEach((item,i)=>{
  const wave=Math.sin(performance.now()*.012+i*1.7)*.018;
  const compression=clamp((.8-carBody.translation().y)*.16+Math.abs(carBody.linvel().y)*.012+wave,-.045,.065);
  item.wheel.position.y=item.homeY-compression;
  item.strut.position.y=.48-compression*.45;
  item.spring.position.y=.48-compression*.45;
  item.wheel.rotation.x-=speed*dt*2.8;
 });
 if(state.drift&&speed>4&&Math.random()<.45){
  const p=carBody.translation(),rot=carBody.rotation(),orientation=new THREE.Quaternion(rot.x,rot.y,rot.z,rot.w);
  const rear=new THREE.Vector3(0,.08,-.82).applyQuaternion(orientation);
  const side=new THREE.Vector3((Math.random()<.5?-1:1)*.48,.05,0).applyQuaternion(orientation);
  const particle=dustParticles.find(v=>v.life<=0);
  if(particle){particle.life=.55;particle.mesh.position.set(p.x+rear.x+side.x,p.y+rear.y+side.y,p.z+rear.z+side.z);particle.mesh.scale.setScalar(.55);particle.mesh.material.opacity=.28;particle.velocity.set((Math.random()-.5)*.7,.25+Math.random()*.35,(Math.random()-.5)*.7);}
 }
 dustParticles.forEach(p=>{
  if(p.life<=0)return;p.life-=dt;p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.scale.multiplyScalar(1+dt*1.8);p.mesh.material.opacity=Math.max(0,p.life/.55)*.25;
  if(p.life<=0)p.mesh.material.opacity=0;
 });
}
function updateCamera(dt){const p=carBody.translation(),r=carBody.rotation(),q=new THREE.Quaternion(r.x,r.y,r.z,r.w),back=new THREE.Vector3(0,2.8,-6.8).applyQuaternion(q),target=new THREE.Vector3(p.x+back.x,p.y+back.y,p.z+back.z);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(new THREE.Vector3(p.x,p.y+.45,p.z+1.5));const velocity=carBody.linvel(),planarSpeed=Math.hypot(velocity.x,velocity.z);camera.fov=lerp(camera.fov,52+clamp(planarSpeed*.42,0,12),dt*2);const lookAhead=new THREE.Vector3(velocity.x,0,velocity.z).multiplyScalar(.16);camera.lookAt(new THREE.Vector3(p.x+lookAhead.x,p.y+.45,p.z+1.5+lookAhead.z));camera.updateProjectionMatrix();}
let frame=0,animationErrorShown=false;function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);try{if(state.running&&!state.paused){updatePhysics(dt);updateRivals(dt);world.timestep=dt;world.step();updateRace(dt);syncObjects();updateCamera(dt);const speed=Math.hypot(carBody.linvel().x,carBody.linvel().z);const p=carBody.translation();carMesh.position.set(p.x,p.y,p.z);const r=carBody.rotation();carMesh.quaternion.set(r.x,r.y,r.z,r.w);updateSuspension(dt,speed);frame++;const blur=$("motionBlur");if(blur)blur.style.opacity=String(clamp((speed-5)/20,0,.5));if(engineOsc&&audioCtx&&audioCtx.state==="running"){engineOsc.frequency.setTargetAtTime(48+speed*13,audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(.025+clamp(speed/60,0,.16),audioCtx.currentTime,.08);}if(frame%90===0&&speed>2)beep(85+speed*8,.035,'triangle',.009);}else if(!state.running){camera.position.lerp(new THREE.Vector3(0,8,15),.01);camera.lookAt(0,0,0);carMesh.rotation.y=Math.sin(performance.now()*.0004)*.08;}renderer.render(scene,camera);}catch(err){console.error('Macro Drift frame error:',err);if(!animationErrorShown){animationErrorShown=true;toast('GAME LOOP ERROR — RELOAD AND TRY AGAIN');}}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}
init().catch(err=>{console.error(err);toast('3D ENGINE FAILED TO LOAD — CHECK CONNECTION');});
