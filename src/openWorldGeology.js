// Deterministic low roadside geology for full-scale open-world destinations.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const PALETTES=Object.freeze({
 desk:[0x77736a,0x8a857a,0x625f58],
 pencil:[0x8b7770,0xa18b80,0x75635f],
 domino:[0x9a927e,0xb0a68e,0x777365],
 watch:[0x53665c,0x6d796b,0x414f49],
 painter:[0x88776a,0xa08a76,0x6e655d],
 vinyl:[0x8d887d,0xa9a18f,0x6d6a63],
 carpenter:[0x776b59,0x91816a,0x5f594e],
 scholar:[0x89877d,0xa6a394,0x6d706b],
 mechanic:[0x777d80,0x92999a,0x5e666a],
 breakfast:[0x9b8c70,0xb0a080,0x796c58],
 attic:[0x77716d,0x938780,0x615d5b]
});
const roadDistance=(x,z,roads)=>{
 let best=Infinity;
 for(const road of roads){
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite))continue;
  const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;
  const ax=road.x-dx,az=road.z-dz,vx=dx*2,vz=dz*2,l2=vx*vx+vz*vz;
  const t=l2?clamp(((x-ax)*vx+(z-az)*vz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-ax-vx*t,z-az-vz*t)-road.width/2);
 }
 return best;
};
export function createOpenWorldGeologyPlan({roads=[],districts=[],seed=1,destinationId='desk',maxCount=144,extent=520,minSpacing=8.8}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Geology roads and districts must be arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>320)throw new RangeError('Geology seed or count is invalid');
 if(!Number.isFinite(extent)||extent<120||!Number.isFinite(minSpacing)||minSpacing<4)throw new RangeError('Geology placement bounds are invalid');
 const palette=PALETTES[destinationId]||PALETTES.desk,candidates=[];
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<24||road.width<3)return;
  const steps=Math.max(2,Math.ceil(road.length/28));
  for(let step=1;step<steps;step++)for(const side of [-1,1]){
   const h=hash(index*37+step,side*29,seed),t=step/steps+(unit(h)-.5)*.045;
   const along=road.length*(t-.5),offset=road.width/2+13+unit(h^0x9e3779b9)*12;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   if(Math.hypot(x,z)<54||Math.abs(x)>extent||Math.abs(z)>extent)continue;
   const scaleX=1.8+unit(h^0x85ebca6b)*3.6,scaleZ=1.5+unit(h^0x27d4eb2d)*3.1;
   const footprint=Math.hypot(scaleX,scaleZ);
   if(roadDistance(x,z,roads)<footprint+8)continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+16))continue;
   candidates.push({x,z,rank:h,scaleX,scaleY:.75+unit(h^0xc2b2ae35)*1.5,scaleZ,rotation:unit(h^0x165667b1)*Math.PI*2,tiltX:(unit(h^0x51ed270b)-.5)*.22,tiltZ:(unit(h^0x68bc21eb)-.5)*.2,color:palette[h%palette.length]});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const rocks=[];
 for(const rock of candidates){
  if(rocks.every(other=>Math.hypot(rock.x-other.x,rock.z-other.z)>=minSpacing))rocks.push(Object.freeze({...rock}));
  if(rocks.length>=maxCount)break;
 }
 return Object.freeze({rocks:Object.freeze(rocks),count:rocks.length});
}
