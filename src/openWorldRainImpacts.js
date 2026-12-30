// Deterministic pooled rain-impact rings around the active player camera.
// Visual-only particles: impacts follow the authoritative rendered ground height and never create collision bodies.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
function nextRandom(state){state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;return state.seed/4294967296;}
export function createOpenWorldRainImpactState({capacity=128,seed=1,radius=24}={}){
 if(!Number.isInteger(capacity)||capacity<1||capacity>512)throw new RangeError('Rain impact capacity must be between 1 and 512');
 if(!Number.isFinite(seed)||!Number.isFinite(radius)||radius<4||radius>80)throw new RangeError('Rain impact placement settings are invalid');
 const particles=Array.from({length:capacity},()=>({active:false,x:0,y:0,z:0,age:0,lifetime:.5,size:.4,intensity:0,fade:0,scale:0}));
 return {capacity,radius,seed:(Math.floor(seed)>>>0)||1,cursor:0,spawnAccumulator:0,particles,activeCount:0};
}
export function stepOpenWorldRainImpacts(state,dt,{rainIntensity=0,anchorX=0,anchorZ=0,windX=0,windZ=0,surfaceAt=()=>0}={}){
 if(!state||!Array.isArray(state.particles)||state.particles.length!==state.capacity)throw new TypeError('A valid rain impact state is required');
 const delta=clamp(finite(dt,0),0,.1),rain=clamp(finite(rainIntensity,0),0,1),ax=finite(anchorX,0),az=finite(anchorZ,0),wx=finite(windX,0),wz=finite(windZ,0);
 for(const p of state.particles){
  if(!p.active)continue;
  p.age+=delta;
  if(p.age>=p.lifetime){p.active=false;p.fade=0;p.scale=0;continue;}
  const progress=clamp(p.age/p.lifetime,0,1);p.fade=Math.pow(1-progress,1.45);p.scale=p.size*(.32+progress*1.38);
 }
 if(rain<=.001)state.spawnAccumulator=0;else state.spawnAccumulator+=delta*rain*54;
 const spawnCount=Math.min(state.capacity,Math.floor(state.spawnAccumulator));
 state.spawnAccumulator-=spawnCount;
 for(let i=0;i<spawnCount;i++){
  const p=state.particles[state.cursor];state.cursor=(state.cursor+1)%state.capacity;
  const angle=nextRandom(state)*Math.PI*2,distance=Math.sqrt(nextRandom(state))*state.radius;
  p.x=ax+Math.cos(angle)*distance+wx*.22;p.z=az+Math.sin(angle)*distance+wz*.22;
  const ground=typeof surfaceAt==='function'?surfaceAt(p.x,p.z):0;p.y=finite(ground,0)+.018;
  p.age=0;p.lifetime=.32+nextRandom(state)*.48;p.size=.24+nextRandom(state)*.34;p.intensity=.5+rain*.5;p.fade=p.intensity;p.scale=p.size*.32;p.active=true;
 }
 let activeCount=0;for(const p of state.particles)if(p.active)activeCount++;
 state.activeCount=activeCount;
 return Object.freeze({activeCount,spawnCount,particles:state.particles});
}
