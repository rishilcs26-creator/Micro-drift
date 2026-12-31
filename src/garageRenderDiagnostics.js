/** Capture the effective visibility and framing state of the garage vehicle. */
export function snapshotGarageRenderState({car=null,rig=null,studio=null,menu=null,camera=null,THREE=null}={}){
 const studioVisible=!!studio&&!studio.classList?.contains('hidden');
 const menuVisible=!!menu&&!menu.classList?.contains('hidden');
 const garageMenuVisible=menuVisible&&!!menu.querySelector?.('[data-menu-view="garage"]')?.classList?.contains('active');
 const chainVisible=node=>{for(let current=node;current;current=current.parent)if(current.visible===false)return false;return !!node;};
 let meshCount=0,visibleMeshCount=0,hiddenMeshCount=0,materialHiddenMeshCount=0,triangleCount=0;
 if(car?.traverse)car.traverse(node=>{
  if(!node.isMesh)return;
  meshCount++;
  const visible=chainVisible(node);
  if(visible)visibleMeshCount++;else hiddenMeshCount++;
  const materials=Array.isArray(node.material)?node.material:[node.material];
  if(!materials.some(material=>material&&material.visible!==false&&(material.opacity??1)>0))materialHiddenMeshCount++;
  const geometry=node.geometry;
  const indexCount=geometry?.index?.count;
  const positionCount=geometry?.attributes?.position?.count;
  triangleCount+=Math.floor((Number.isFinite(indexCount)?indexCount:Number.isFinite(positionCount)?positionCount:0)/3);
 });
 let bounds=null;
 try{
  if(car&&THREE?.Box3&&THREE?.Vector3){
   car.updateWorldMatrix?.(true,true);
   const box=new THREE.Box3().setFromObject(car);
   if(!box.isEmpty())bounds={min:{x:box.min.x,y:box.min.y,z:box.min.z},max:{x:box.max.x,y:box.max.y,z:box.max.z},size:{x:box.max.x-box.min.x,y:box.max.y-box.min.y,z:box.max.z-box.min.z}};
  }
 }catch{}
 const rigChainVisible=chainVisible(rig);
 const cameraPosition=camera?.position?{x:camera.position.x,y:camera.position.y,z:camera.position.z}:null;
 const cameraDirection=camera?.getWorldDirection&&THREE?.Vector3?(()=>{try{const v=camera.getWorldDirection(new THREE.Vector3());return {x:v.x,y:v.y,z:v.z};}catch{return null;}})():null;
 return {studioVisible,menuVisible,garageMenuVisible,studioOrGarageMenuVisible:studioVisible||garageMenuVisible,rigExists:!!rig,rigVisible:rig?.visible??false,rigAncestorChainVisible:rigChainVisible,carExists:!!car,carVisible:chainVisible(car),meshCount,visibleMeshCount,hiddenMeshCount,materialHiddenMeshCount,triangleCount,worldBounds:bounds,cameraPosition,cameraDirection};
}
