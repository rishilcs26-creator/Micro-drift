import * as THREE from 'three';

const $ = id => document.getElementById(id);
const canvas = $('world');
const state = { started:false, gas:false, steer:0, drift:false, boost:false, brake:false, speed:0, yaw:0, charge:0, sound:true, lap:1, checkpoint:0, raceTime:0, finished:false };
let scene, camera, renderer, car, wheels=[], clock, velocity=new THREE.Vector3(), tiltZero=null, tiltValue=0, motionReady=false, touchStart=null, touchSteer=0;
const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function addBox(parent, w,h,d, material, x,y,z, rx=0, ry=0, rz=0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); mesh.rotation.set(rx,ry,rz); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function makeCar() {
  const group = new THREE.Group();
  const red=mat(0xb92f20,.32,.42), cream=mat(0xe5d5b4,.48,.18), black=mat(0x171717,.82), brass=mat(0xb58b4d,.28,.75), glass=mat(0x24333a,.18,.35);
  addBox(group,1.18,.34,2.05,red,0,.48,0);
  addBox(group,.86,.48,.95,cream,0,.84,-.12);
  addBox(group,.72,.34,.82,glass,0,.86,-.13);
  addBox(group,.9,.08,.18,brass,0,.66,.91);
  addBox(group,.18,.12,.12,cream,-.37,.57,1.02); addBox(group,.18,.12,.12,cream,.37,.57,1.02);
  // wind-up key and visible brass details
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.48,12),brass); stem.position.set(0,.86,-1.05); stem.rotation.x=Math.PI/2; group.add(stem);
  const key=new THREE.Mesh(new THREE.TorusGeometry(.19,.035,8,20),brass); key.position.set(0,.86,-1.31); group.add(key);
  for (const x of [-.66,.66]) for (const z of [-.67,.68]) {
    const wheel=new THREE.Group(); wheel.position.set(x,.31,z); group.add(wheel);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.19,24),black); tire.rotation.z=Math.PI/2; tire.castShadow=true; wheel.add(tire);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.205,16),brass); hub.rotation.z=Math.PI/2; wheel.add(hub); wheels.push(wheel);
  }
  for(const x of [-.42,.42]) {
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),new THREE.MeshStandardMaterial({color:0xffe7ae,emissive:0x9a5718,emissiveIntensity:1.1}));
    lamp.position.set(x,.56,1.04); group.add(lamp);
  }
  return group;
}
function buildWorld() {
  scene=new THREE.Scene(); scene.background=new THREE.Color(0x9b8a75); scene.fog=new THREE.Fog(0x9b8a75,35,100);
  camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,150);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
  scene.add(new THREE.HemisphereLight(0xffe8c8,0x51402f,2.1));
  const sun=new THREE.DirectionalLight(0xffdfad,3.4); sun.position.set(-12,18,10); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
  const fill=new THREE.DirectionalLight(0xb9d0e3,1.2); fill.position.set(10,8,-12); scene.add(fill);
  const wood=mat(0x503725,.72), paper=mat(0xd7c6a4,.94), track=mat(0x38332d,.94), edge=mat(0xe6d7bb,.8), book=mat(0x743126,.55), brass=mat(0xb18a4e,.28,.7);
  addBox(scene,48,.8,48,wood,0,-.55,0);
  addBox(scene,15,.055,15,paper,0,-.115,0);
  // A simple, continuous rectangular circuit with wide, forgiving lanes.
  addBox(scene,12,.055,2.8,track,0,-.06,5.2); addBox(scene,12,.055,2.8,track,0,-.06,-5.2);
  addBox(scene,2.8,.055,8,track,-4.6,-.06,0); addBox(scene,2.8,.055,8,track,4.6,-.06,0);
  for(let i=0;i<12;i++){addBox(scene,.09,.025,.42,edge,-5.8,-.015,-4.8+i*.87);addBox(scene,.09,.025,.42,edge,5.8,-.015,-4.8+i*.87);}
  for(let i=0;i<8;i++){addBox(scene,.5,.035,.1,edge,-5.5+i*.16,-.012,3.7);}
  // desk-scale props: book, ruler, pencil and dominoes
  addBox(scene,4,.62,5,book,-11,-.05,-8,0,-.12,0); addBox(scene,4.1,.12,5.1,edge,-11,.32,-8,0,-.12,0);
  addBox(scene,7,.09,.22,brass,10,-.05,5.8,0,0,.02);
  for(let i=0;i<5;i++) addBox(scene,.22,.8,.14,edge,-3.2+i*.8,.35,-2.2+(i%2)*.35,0,0,(i%2?-.08:.08));
  // Stage 01 route markers and a clearly visible start/finish stripe.
  const gateMat=mat(0xd8c29b,.45,.25), gateDark=mat(0x29231d,.72);
  const gate=(x,z)=>{addBox(scene,.12,1.05,.12,gateDark,x,.48,z);addBox(scene,.12,1.05,.12,gateDark,x+1.65,.48,z);addBox(scene,1.8,.12,.12,gateMat,x+.825,1.02,z);};
  gate(-.9,6.35); gate(3.75,-.8); gate(-.9,-6.35); gate(-5.45,-.8);
  for(let i=0;i<12;i++) addBox(scene,.22,.025,.55,i%2?blackWhite():edge,-1.32+i*.24,-.015,3.72);
  const ramp=addBox(scene,2.6,.42,2.2,book,0,.08,-7.5,-.18,0,0);
  const pencil=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,8,12),book); pencil.rotation.z=Math.PI/2; pencil.position.set(12,.05,-7); scene.add(pencil);
  car=makeCar(); car.position.set(0,.08,3.5); scene.add(car);
  camera.position.set(0,5,11); camera.lookAt(0,0,0);
}
function resetCar(){car.position.set(0,.08,3.5);car.rotation.set(0,0,0);velocity.set(0,0,0);state.speed=0;state.yaw=0;state.charge=0;state.gas=false;state.brake=false;state.drift=false;state.boost=false;updateHud();}
function formatTime(seconds){const m=Math.floor(seconds/60),ss=Math.floor(seconds%60),cs=Math.floor((seconds%1)*100);return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+String(cs).padStart(2,'0');}
const routeCheckpoints=[new THREE.Vector3(0,0,6.1),new THREE.Vector3(4.6,0,0),new THREE.Vector3(0,0,-5.2),new THREE.Vector3(-4.6,0,0)];
function updateRace(){
  if(state.finished)return;
  const target=routeCheckpoints[state.checkpoint];
  if(target && car.position.distanceTo(target)<1.65){state.checkpoint++;beep(620);}
  if(state.checkpoint>=4 && car.position.distanceTo(new THREE.Vector3(0,0,3.5))<1.55){
    state.lap++;state.checkpoint=0;beep(760);
    if(state.lap>3){state.finished=true;state.started=false;$('finishTitle').textContent='STAGE COMPLETE';$('finishTime').textContent='TIME  '+formatTime(state.raceTime);$('finishPanel').classList.remove('hidden');}
  }
}
function blackWhite(){return mat(0x171512,.8);}
function updateHud(){
  $('speed').textContent=String(Math.round(Math.abs(state.speed)*7)).padStart(3,'0');
  $('boostFill').style.width=state.charge+'%';
  const brakeLabel=$('brakeHint');if(brakeLabel)brakeLabel.textContent=state.brake?'BRAKING':'SWIPE DOWN TO BRAKE';
  const debug=$('driveDebug');
  if(debug) debug.textContent='AUTO DRIVE  ·  '+state.speed.toFixed(1)+' M/S';
  const race=$('raceStats');if(race)race.textContent='STAGE 01  ·  LAP '+Math.min(state.lap,3)+'/3  ·  '+formatTime(state.raceTime);
  const hint=$('driveHint');if(hint)hint.textContent=state.boost?'WIND-UP BOOST ACTIVE':state.drift?'DRIFTING · CHARGING BOOST':motionReady?'TILT TO STEER · AUTO DRIVE':'DRAG LEFT / RIGHT TO STEER';
}
async function startGame(){
  if(!renderer){$('error').textContent='3D ENGINE IS NOT READY — '+($('error').textContent||'Please reload the page.');$('error').classList.remove('hidden');return;}
  if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function') {
    try { motionReady=(await DeviceOrientationEvent.requestPermission())==='granted'; } catch { motionReady=false; }
  } else { motionReady=typeof DeviceOrientationEvent!=='undefined'; }
  tiltZero=null; tiltValue=0; state.started=true;
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  resetCar(); clock.getDelta();
  if(audioContext?.state==='suspended') audioContext.resume().catch(()=>{});
  $('motionStatus').textContent=motionReady?'MOTION STEERING READY':'TOUCH-DRAG STEERING ACTIVE';
}
function togglePause(){state.started=false;$('pausePanel').classList.remove('hidden');}
function resume(){state.started=true;$('pausePanel').classList.add('hidden');}
let audioContext;
function beep(freq=420){if(!state.sound)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();const o=audioContext.createOscillator(),g=audioContext.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.035,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.09);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.1);}catch{}}
function bind(){
  $('startBtn').addEventListener('click',startGame);
  $('pauseBtn').addEventListener('click',togglePause);
  $('resumeBtn').addEventListener('click',resume);
  $('restartBtn').addEventListener('click',()=>{resetCar();resume();});
  $('stageAgainBtn').addEventListener('click',()=>{state.lap=1;state.checkpoint=0;state.raceTime=0;state.finished=false;$('finishPanel').classList.add('hidden');resetCar();state.started=true;});
  $('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').textContent=state.sound?'♫':'×';});
  // Motion steering is primary. If sensor access is unavailable, horizontal screen drag is the fallback.
  addEventListener('deviceorientation',e=>{
    const angle=screen.orientation?.angle ?? window.orientation ?? 0;
    const tilt=(angle===90 || angle===-90)?e.beta:e.gamma;
    if(tilt===null || tilt===undefined)return;
    if(tiltZero===null)tiltZero=tilt;
    tiltValue=THREE.MathUtils.clamp((tilt-tiltZero)/22,-1,1);
    if(motionReady)state.steer=THREE.MathUtils.clamp(tiltValue+touchSteer,-1,1);
  },true);
  canvas.addEventListener('pointerdown',e=>{
    if(!state.started)return;
    touchStart={x:e.clientX,y:e.clientY,id:e.pointerId,braking:false};
    try{canvas.setPointerCapture(e.pointerId);}catch{}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!touchStart || touchStart.id!==e.pointerId)return;
    const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;
    if(dy>36){touchStart.braking=true;state.brake=true;}
    if(!motionReady){touchSteer=THREE.MathUtils.clamp(dx/(innerWidth*.22),-1,1);state.steer=touchSteer;}
  });
  const endGesture=e=>{
    if(!touchStart || (e && touchStart.id!==e.pointerId))return;
    touchStart=null;state.brake=false;touchSteer=0;
    if(!motionReady)state.steer=0;
  };
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>canvas.addEventListener(t,endGesture));
  addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='arrowup'||k==='w')state.gas=true;if(k==='arrowleft'||k==='a')state.steer=-1;if(k==='arrowright'||k==='d')state.steer=1;if(k===' '||k==='shift')state.drift=true;if(k==='e')state.boost=true;});
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowup'||k==='w')state.gas=false;if(k==='arrowleft'||k==='a'||k==='arrowright'||k==='d')state.steer=0;if(k===' '||k==='shift')state.drift=false;if(k==='e')state.boost=false;});
  addEventListener('blur',()=>{state.steer=0;state.gas=false;state.brake=false;state.drift=state.boost=false;touchStart=null;});
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
}
function frame(){
  requestAnimationFrame(frame);
  const dt=Math.min(clock.getDelta(),.033);
  if(state.started){
    const steer=THREE.MathUtils.clamp(state.steer,-1,1);
    if(state.charge>=99)state.boost=true;

    // Split the real velocity into forward motion and sideways slip.
    const forward=new THREE.Vector3(Math.sin(state.yaw),0,Math.cos(state.yaw));
    const right=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw));
    let longitudinal=velocity.dot(forward);
    let lateral=velocity.dot(right);
    if(!Number.isFinite(longitudinal)||!Number.isFinite(lateral)){
      velocity.set(0,0,0);longitudinal=0;lateral=0;
    }

    // Apply engine/brake forces to the same velocity that moves the car.
    if(state.brake){
      longitudinal=Math.max(0,longitudinal-30*dt);
      lateral*=Math.exp(-5*dt);
    }else{
      longitudinal+=((state.boost&&state.charge>0)?23:12)*dt;
      longitudinal*=Math.exp(-.22*dt);
      longitudinal=Math.min(longitudinal, state.boost?18:12.5);
    }

    const actualSpeed=Math.hypot(longitudinal,lateral);
    state.drift=Math.abs(steer)>.62&&actualSpeed>3.8&&!state.brake;
    const steeringAuthority=THREE.MathUtils.clamp(actualSpeed/4,0,1);
    const yawRate=steer*(state.drift?1.95:1.35)*steeringAuthority;
    state.yaw+=yawRate*dt;
    car.rotation.y=state.yaw;

    // Rebuild velocity in the new heading, retaining controlled drift slip.
    const newForward=new THREE.Vector3(Math.sin(state.yaw),0,Math.cos(state.yaw));
    const newRight=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw));
    lateral*=Math.exp(-(state.drift ? .65 : 5.2)*dt);
    velocity.copy(newForward).multiplyScalar(longitudinal).addScaledVector(newRight,lateral);
    car.position.addScaledVector(velocity,dt);

    // Soft, energy-losing impacts at the desk-circuit edges.
    if(Math.abs(car.position.x)>7.1){
      car.position.x=Math.sign(car.position.x)*7.1;
      velocity.x*=-.22;
    }
    if(Math.abs(car.position.z)>8.2){
      car.position.z=Math.sign(car.position.z)*8.2;
      velocity.z*=-.22;
    }
    state.speed=velocity.length();
    car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,-steer*Math.min(state.speed,12)*.012,Math.min(1,dt*8));

    updateRace();
    if(state.drift&&Math.abs(steer)>.15&&state.speed>2){
      state.charge=Math.min(100,state.charge+22*dt);
    }
    if(state.boost&&state.charge>0){
      state.charge=Math.max(0,state.charge-34*dt);
      if(state.charge<=0)state.boost=false;
    }else if(state.charge<=0&&!state.drift){
      state.boost=false;
    }
    state.raceTime+=dt;
    wheels.forEach((w,i)=>{
      w.rotation.x-=state.speed*dt*2.5;
      w.position.y=.31+Math.sin(performance.now()*.012+i*1.7)*.008+Math.abs(steer)*.012;
    });
    updateHud();
  }
  const offset=new THREE.Vector3(0,4.2,-8).applyAxisAngle(new THREE.Vector3(0,1,0),state.yaw);
  const desired=car.position.clone().add(offset);
  camera.position.lerp(desired,1-Math.pow(.001,dt));
  camera.lookAt(car.position.x,car.position.y+.35,car.position.z+1.3);
  renderer.render(scene,camera);
}
async function init(){
  try{bind();buildWorld();clock=new THREE.Clock();window.__macroBooted=true;updateHud();frame();}
  catch(err){console.error(err);$('error').textContent='3D START ERROR: '+(err?.message||'Unknown error');$('error').classList.remove('hidden');}
}
init();
