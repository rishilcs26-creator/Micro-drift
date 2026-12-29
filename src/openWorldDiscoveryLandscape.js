// Natural approach trails and low roadside ecology around optional discovery landmarks.
const hash=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x));};
const point=(stop,along,side)=>({x:stop.x+Math.sin(stop.yaw)*along+Math.cos(stop.yaw)*side,z:stop.z+Math.cos(stop.yaw)*along-Math.sin(stop.yaw)*side});
export function createDiscoveryLandscapeTransitionPlan({stops=[],landmarkPlan}={}){
 if(!Array.isArray(stops)||!landmarkPlan||!Array.isArray(landmarkPlan.sites))throw new TypeError('Landscape transitions require stops and landmark sites');
 const sites=[];
 for(let i=0;i<Math.min(stops.length,landmarkPlan.sites.length);i++){
  const stop=stops[i],site=landmarkPlan.sites[i];
  if(!stop||!site||![stop.x,stop.z,stop.yaw,stop.side,stop.length,stop.width].every(Number.isFinite))continue;
  const stones=Array.from({length:5},(_,j)=>{const p=point(stop,(hash(i*71+j*13)-.5)*.65,stop.side*(2.6+j*1.22));return Object.freeze({...p,y:.09+hash(i*97+j*17)*.025,scale:.82+hash(i*113+j*19)*.34,rotation:(hash(i*131+j*23)-.5)*.34});});
  const rocks=[];
  for(let j=0;j<8;j++){const side=j%2===0?-1:1,along=(side*1.0)*(2.35+hash(i*151+j*29)*1.2),outward=stop.side*(4.1+Math.floor(j/2)*.92+hash(i*163+j*31)*.5),p=point(stop,along,outward);rocks.push(Object.freeze({...p,y:.18,scale:.58+hash(i*173+j*37)*.88,rotation:hash(i*179+j*41)*Math.PI*2,variant:j%3}));}
  const shrubs=[];
  for(let j=0;j<10;j++){const along=(hash(i*191+j*43)-.5)*8.2,outward=stop.side*(4.8+hash(i*197+j*47)*3.1),p=point(stop,along,outward);shrubs.push(Object.freeze({...p,y:.04,scale:.55+hash(i*199+j*53)*.8,rotation:hash(i*211+j*59)*Math.PI*2,variant:j%3}));}
  sites.push(Object.freeze({id:site.id,index:i,yaw:stop.yaw,trailYaw:stop.yaw+Math.PI/2,stones:Object.freeze(stones),rocks:Object.freeze(rocks),shrubs:Object.freeze(shrubs)}));
 }
 return Object.freeze({sites:Object.freeze(sites),stoneCount:sites.reduce((n,s)=>n+s.stones.length,0),rockCount:sites.reduce((n,s)=>n+s.rocks.length,0),shrubCount:sites.reduce((n,s)=>n+s.shrubs.length,0)});
}
export function buildDiscoveryLandscapeTransitions({plan,THREE,scene,addBox,mat}={}){
 if(!plan||!Array.isArray(plan.sites)||!THREE||!scene||typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Landscape transition rendering dependencies are required');
 const trailMat=mat(0x77766d,.96,.02),trailEdge=mat(0x9a8c75,.94,.03);
 const rockMat=[mat(0x696a65,.98,0),mat(0x817b70,.98,0),mat(0x555d5c,.98,0)];
 const shrubMat=[mat(0x435d42,.98,0),mat(0x65734a,.98,0),mat(0x77764b,.98,0)];
 const rocks=[],shrubs=[];
 for(const site of plan.sites){
  for(let i=0;i<site.stones.length;i++){
   const stone=site.stones[i];addBox(scene,1.02*stone.scale,.13,.78*stone.scale,i%2?trailMat:trailEdge,stone.x,stone.y,stone.z,0,site.trailYaw+stone.rotation,0);
  }
  for(const rock of site.rocks)rocks.push(rock);
  for(const shrub of site.shrubs)shrubs.push(shrub);
 }
 const makeBatch=(name,items,geometry,materials,kind)=>{
  if(!items.length)return null;
  const mesh=new THREE.InstancedMesh(geometry,materials[0],items.length);
  const transform=new THREE.Object3D();
  items.forEach((item,index)=>{
   transform.position.set(item.x,item.y,item.z);
   transform.rotation.set(0,item.rotation,0);
   const scale=kind==='rock'?item.scale:item.scale;
   transform.scale.set(scale,scale*(kind==='rock'?.72:1),scale*(kind==='rock'?.9:1));
   transform.updateMatrix();mesh.setMatrixAt(index,transform.matrix);
   if(typeof mesh.setColorAt==='function'){
    const palette=materials;
    const color=new THREE.Color(palette[item.variant%palette.length].color);
    mesh.setColorAt(index,color);
   }
  });
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 };
 const rockMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.98,metalness:0});
 const shrubMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.98,metalness:0});
 const rockPalette=rockMat.map((m)=>({color:m.color})),shrubPalette=shrubMat.map((m)=>({color:m.color}));
 const rockMesh=makeBatch('discovery-landscape-rounded-rocks',rocks,new THREE.IcosahedronGeometry(1,1),rockPalette,'rock');
 const shrubMesh=makeBatch('discovery-landscape-low-shrubs',shrubs,new THREE.ConeGeometry(.55,1.35,5),shrubPalette,'shrub');
 // Reuse one material per batch; vertex instance colours carry the destination-neutral variation.
 if(rockMesh)rockMesh.material=rockMaterial;if(shrubMesh)shrubMesh.material=shrubMaterial;
 return Object.freeze({stoneCount:plan.stoneCount,rockCount:rocks.length,shrubCount:shrubs.length});
}
