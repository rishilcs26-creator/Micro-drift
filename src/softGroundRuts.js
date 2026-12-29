// Bounded, fading tyre ruts in deformable ground; hard surfaces remain unchanged.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,f)=>Number.isFinite(v)?v:f;
const SOFT_SURFACES=Object.freeze({
 grass:{depth:.022,radius:.29,life:32},
 dirt:{depth:.034,radius:.31,life:48},
 gravel:{depth:.012,radius:.27,life:24},
 sand:{depth:.048,radius:.34,life:55},
 mud:{depth:.052,radius:.35,life:60},
 snow:{depth:.04,radius:.33,life:50}
});
export function createSoftGroundRutState({capacity=96}={}){
 const count=Math.round(clamp(finite(capacity,96),16,160));
 return {capacity:count,cursor:0,events:Array.from({length:count},()=>({x:0,z:0,heading:0,surface:'grass',age:Infinity,depth:0,radius:.3,life:1})),wheels:Array.from({length:4},()=>({x:0,z:0,elapsed:0,initialized:false}))};
}
export function sampleSoftGroundRutHeight(state,x,z){
 if(!state||!Array.isArray(state.events)||!Number.isFinite(x)||!Number.isFinite(z))return 0;
 let depression=0;
 for(const rut of state.events){
  if(!Number.isFinite(rut.age)||rut.age<0||rut.age>=rut.life||rut.depth<=0)continue;
  const dx=x-rut.x,dz=z-rut.z,distSq=dx*dx+dz*dz,reach=rut.radius*2;
  if(distSq>=reach*reach)continue;
  const ageFade=1-rut.age/rut.life;
  const spatial=Math.exp(-distSq/(2*rut.radius*rut.radius));
  depression=Math.max(depression,rut.depth*ageFade*spatial);
 }
 return clamp(depression,0,.06);
}
export function stepSoftGroundRuts(state,dt,wheels=[]){
 if(!state||!Array.isArray(state.events)||!Array.isArray(state.wheels))throw new TypeError('A soft-ground rut state is required');
 const delta=clamp(finite(dt,0),0,.05);
 for(const rut of state.events)if(Number.isFinite(rut.age))rut.age+=delta;
 for(let i=0;i<4;i++){
  const wheel=wheels[i]??{},track=state.wheels[i];
  const x=finite(wheel.x,track.x),z=finite(wheel.z,track.z);
  const material=SOFT_SURFACES[wheel.surface];
  if(track.initialized){
   const moved=Math.hypot(x-track.x,z-track.z);
   track.elapsed+=delta;
   if(material&&moved>=.58&&track.elapsed>=.04){
    const load=clamp(finite(wheel.load,.25),.12,1.65);
    const patchScale=clamp(finite(wheel.patchArea,.014)/.014,.55,1.8);
    const rut=state.events[state.cursor++%state.capacity];
    rut.x=x;rut.z=z;rut.heading=Math.atan2(x-track.x,z-track.z);rut.surface=wheel.surface;rut.age=0;rut.life=material.life;
    rut.radius=material.radius*clamp(Math.sqrt(patchScale),.8,1.25);
    rut.depth=clamp(material.depth*(.45+.55*load/.65)*clamp(patchScale,.7,1.3),.004,.06);
    track.elapsed=0;
   }
  }else track.initialized=true;
  track.x=x;track.z=z;
 }
 for(const rut of state.events)if(rut.age>=rut.life){rut.age=Infinity;rut.depth=0;}
 return state;
}
