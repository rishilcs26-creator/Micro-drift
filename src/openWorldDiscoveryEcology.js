// Destination-specific natural and built-edge details around optional discovery pull-offs.
// Every prop is static, deterministic and instanced; nothing enters vehicle collision or frame simulation.
const THEMES=Object.freeze({
 desk:{foliage:'conifer',feature:'boulder',greens:[0x344c3c,0x53694a,0x71805a],earth:[0x77766c,0x9b927e,0x5b625e]},
 pencil:{foliage:'dune-grass',feature:'driftwood',greens:[0x8c9a69,0xb2a36e,0x667f75],earth:[0x8a7961,0xb5a17e,0x6d766f]},
 domino:{foliage:'canyon-scrub',feature:'sandstone',greens:[0x66734b,0x8b8959,0x4e6249],earth:[0x9b7154,0xb18a67,0x735a4b]},
 watch:{foliage:'fern',feature:'fallen-log',greens:[0x315b42,0x47724c,0x6c8250],earth:[0x5e4936,0x766047,0x493e34]},
 painter:{foliage:'reeds',feature:'wet-rock',greens:[0x637d58,0x8b9561,0x526f68],earth:[0x53676a,0x7e8880,0x45565c]},
 vinyl:{foliage:'coastal-grass',feature:'driftwood',greens:[0x9a925d,0xc0a56a,0x687b62],earth:[0x8c755d,0xb49a76,0x6c7168]},
 carpenter:{foliage:'redwood-sapling',feature:'fallen-log',greens:[0x315c3e,0x49734b,0x6b8051],earth:[0x634a35,0x806044,0x493c31]},
 scholar:{foliage:'ivy-planter',feature:'heritage-stone',greens:[0x41634b,0x67805a,0x7b8b60],earth:[0x82796b,0xa19680,0x5b5b55]},
 mechanic:{foliage:'salt-grass',feature:'weathered-concrete',greens:[0x65796c,0x87927a,0x536b65],earth:[0x777b78,0x9a9b91,0x565d5c]},
 breakfast:{foliage:'prairie-grass',feature:'fieldstone',greens:[0x7d8747,0xa0a05b,0x687747],earth:[0x8d8268,0xb1a07a,0x6b7059]},
 attic:{foliage:'hardy-shrub',feature:'cairn-stone',greens:[0x586d48,0x778052,0x435d47],earth:[0x82715d,0xa08a6a,0x5c625b]}
});
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const point=(stop,along,outward)=>({x:stop.x+Math.sin(stop.yaw)*along+Math.cos(stop.yaw)*outward,z:stop.z+Math.cos(stop.yaw)*along-Math.sin(stop.yaw)*outward});
export function createDiscoveryEcologyPlan({stops=[],landmarkPlan,destinationId='desk'}={}){
 if(!Array.isArray(stops)||!landmarkPlan||!Array.isArray(landmarkPlan.sites))throw new TypeError('Discovery ecology requires stops and landmark sites');
 const theme=THEMES[destinationId]||THEMES.desk,sites=[];
 for(let i=0;i<Math.min(stops.length,landmarkPlan.sites.length);i++){
  const stop=stops[i],landmark=landmarkPlan.sites[i];
  if(!stop||!landmark||![stop.x,stop.z,stop.yaw,stop.side,stop.width].every(Number.isFinite))continue;
  const foliage=Array.from({length:9},(_,j)=>{const side=j%2?1:-1,p=point(stop,(hash(i*211+j*31)-.5)*11,stop.side*(7.8+hash(i*223+j*37)*7.2));return Object.freeze({...p,y:0,scale:.72+hash(i*227+j*41)*.72,rotation:hash(i*229+j*43)*Math.PI*2,variant:j%3,lean:(hash(i*233+j*47)-.5)*.32});});
  const features=Array.from({length:5},(_,j)=>{const side=j%2?1:-1,p=point(stop,side*(2.8+hash(i*239+j*53)*4.4),stop.side*(10.2+hash(i*241+j*59)*5.5));return Object.freeze({...p,y:0,scale:.68+hash(i*251+j*61)*.9,rotation:hash(i*257+j*67)*Math.PI*2,variant:j%3});});
  sites.push(Object.freeze({id:landmark.id,foliage:Object.freeze(foliage),features:Object.freeze(features)}));
 }
 return Object.freeze({destinationId,theme:theme.foliage,feature:theme.feature,foliageColors:theme.greens,featureColors:theme.earth,sites:Object.freeze(sites),foliageCount:sites.reduce((n,s)=>n+s.foliage.length,0),featureCount:sites.reduce((n,s)=>n+s.features.length,0)});
}
export function buildDiscoveryEcology({plan,THREE,scene,mat,groundY=()=>0}={}){
 if(!plan||!Array.isArray(plan.sites)||!THREE||!scene||typeof mat!=='function'||typeof groundY!=='function')throw new TypeError('Discovery ecology rendering dependencies are required');
 const foliage=plan.sites.flatMap(site=>site.foliage),features=plan.sites.flatMap(site=>site.features);
 const geometryFor=(kind)=>{
  if(kind==='conifer'||kind==='redwood-sapling')return new THREE.ConeGeometry(.62,2.35,6);
  if(kind==='dune-grass'||kind==='coastal-grass'||kind==='prairie-grass'||kind==='salt-grass'||kind==='reeds'||kind==='fern'||kind==='ivy-planter'||kind==='canyon-scrub'||kind==='hardy-shrub')return new THREE.ConeGeometry(.34,1.12,5);
  if(kind==='driftwood'||kind==='fallen-log')return new THREE.CylinderGeometry(.16,.22,1.65,6);
  if(kind==='heritage-stone'||kind==='weathered-concrete')return new THREE.BoxGeometry(1.1,.55,.82);
  return new THREE.IcosahedronGeometry(.72,1);
 };
 const makeBatch=(name,items,kind,colors,material)=>{
  if(!items.length)return null;
  const geometry=geometryFor(kind),mesh=new THREE.InstancedMesh(geometry,material,items.length),pose=new THREE.Object3D();
  items.forEach((item,index)=>{
   const y=Number(groundY(item.x,item.z))||0;
   pose.position.set(item.x,y+(kind==='conifer'||kind==='redwood-sapling'?1.6:kind==='driftwood'||kind==='fallen-log'?.22:kind==='boulder'||kind==='sandstone'||kind==='wet-rock'||kind==='fieldstone'||kind==='cairn-stone'?.72:.6)*item.scale,item.z);
   pose.rotation.set(kind==='driftwood'||kind==='fallen-log'?Math.PI/2:0,item.rotation,kind==='conifer'||kind==='redwood-sapling'?item.lean:0);
   const height=kind==='conifer'||kind==='redwood-sapling'?1.35:kind==='dune-grass'||kind==='coastal-grass'||kind==='prairie-grass'||kind==='salt-grass'||kind==='reeds'||kind==='fern'||kind==='ivy-planter'||kind==='canyon-scrub'||kind==='hardy-shrub'?1.05:.62;
   pose.scale.set(item.scale,item.scale*height,item.scale);pose.updateMatrix();mesh.setMatrixAt(index,pose.matrix);
   if(typeof mesh.setColorAt==='function')mesh.setColorAt(index,new THREE.Color(colors[item.variant%colors.length]));
  });
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 };
 const foliageMaterial=mat(0xffffff,.96,0),featureMaterial=mat(0xffffff,.94,.02);
 const foliageMesh=makeBatch('destination-discovery-'+plan.theme,foliage,plan.theme,plan.foliageColors,foliageMaterial);
 const featureMesh=makeBatch('destination-discovery-'+plan.feature,features,plan.feature,plan.featureColors,featureMaterial);
 return Object.freeze({foliageCount:foliage.length,featureCount:features.length,foliageMesh,featureMesh});
}
