// Distant, quiet bird flocks add life to optional open-world scenic stops.
// The birds glide above the landscape; they are visual-only and never enter vehicle physics.
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const stringSeed=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};

export function createDiscoveryWildlifePlan({stops=[],landmarkPlan,destinationId='desk'}={}){
 if(!Array.isArray(stops)||!landmarkPlan||!Array.isArray(landmarkPlan.sites))throw new TypeError('Discovery wildlife requires stops and landmark sites');
 const seed=stringSeed(destinationId),sites=[];
 for(let i=0;i<Math.min(stops.length,landmarkPlan.sites.length);i++){
  const stop=stops[i],landmark=landmarkPlan.sites[i];
  if(!stop||!landmark||![stop.x,stop.z,stop.yaw].every(Number.isFinite))continue;
  const birds=Array.from({length:7},(_,j)=>Object.freeze({
   offset:(j-3)*1.45,
   phase:hash(seed+i*131+j*17)*Math.PI*2,
   radius:21+hash(seed+i*173+j*23)*7,
   height:14+hash(seed+i*197+j*29)*6,
   scale:.78+hash(seed+i*223+j*31)*.34,
   bobPhase:hash(seed+i*251+j*37)*Math.PI*2
  }));
  sites.push(Object.freeze({id:landmark.id,x:stop.x,z:stop.z,phase:hash(seed+i*271+41)*Math.PI*2,speed:.075+hash(seed+i*293+43)*.045,birds:Object.freeze(birds)}));
 }
 const birdCount=sites.reduce((n,site)=>n+site.birds.length,0);
 return Object.freeze({destinationId,sites:Object.freeze(sites),birdCount});
}

export function sampleDiscoveryWildlife(plan,timeSeconds=0){
 if(!plan||!Array.isArray(plan.sites))throw new TypeError('A discovery wildlife plan is required');
 const time=Number.isFinite(timeSeconds)?timeSeconds:0,samples=[];
 for(const site of plan.sites){
  const angle=site.phase+time*site.speed;
  const centerX=site.x+Math.cos(angle)*site.birds[0].radius;
  const centerZ=site.z+Math.sin(angle)*site.birds[0].radius;
  for(const bird of site.birds){
   const x=centerX-Math.sin(angle)*bird.offset;
   const z=centerZ+Math.cos(angle)*bird.offset;
   samples.push(Object.freeze({x,y:bird.height+Math.sin(time*.72+bird.bobPhase)*.62,z,yaw:Math.atan2(-Math.sin(angle),Math.cos(angle)),scale:bird.scale}));
  }
 }
 return samples;
}

export function buildDiscoveryWildlife({plan,THREE,scene,mat}={}){
 if(!plan||!Array.isArray(plan.sites)||!THREE||!scene||typeof mat!=='function')throw new TypeError('Discovery wildlife rendering dependencies are required');
 if(!plan.birdCount)return Object.freeze({birdCount:0,update(){}});
 const geometry=new THREE.ConeGeometry(.11,.72,3),material=mat(0x343b3c,.96,0);
 const left=new THREE.InstancedMesh(geometry,material,plan.birdCount),right=new THREE.InstancedMesh(geometry,material,plan.birdCount);
 left.name='scenic-discovery-wildlife-left-wings';right.name='scenic-discovery-wildlife-right-wings';
 for(const mesh of [left,right]){mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;scene.add(mesh);}
 const pose=new THREE.Object3D();
 const update=timeSeconds=>{
  const samples=sampleDiscoveryWildlife(plan,timeSeconds);
  samples.forEach((bird,index)=>{
   pose.position.set(bird.x,bird.y,bird.z);pose.rotation.set(0,bird.yaw,1.08);pose.scale.set(bird.scale,bird.scale*.13,bird.scale*.24);pose.updateMatrix();left.setMatrixAt(index,pose.matrix);
   pose.rotation.set(0,bird.yaw,-1.08);pose.updateMatrix();right.setMatrixAt(index,pose.matrix);
  });
  left.instanceMatrix.needsUpdate=true;right.instanceMatrix.needsUpdate=true;
 };
 update(0);
 return Object.freeze({birdCount:plan.birdCount,left,right,update});
}
