// Full-scale, scenery-only landmark structures at optional roadside discovery stops.
// Deliberately uses a small number of boxes per site: no physics colliders or per-frame work.
const PALETTES=Object.freeze({
 desk:[0x75624c,0xd0b68b,0x303b40,0x8f9a91],pencil:[0x526d78,0xd4b06c,0x29383d,0x9eb8b5],
 domino:[0x765344,0xc86a4a,0x34302d,0xb59b7b],watch:[0x3b5849,0xc4a36a,0x252f2c,0x839b84],
 painter:[0x586b70,0xd6b77e,0x34454a,0x9eb6b2],vinyl:[0x76514a,0xe0ad68,0x302b30,0xa77d74],
 carpenter:[0x63472f,0xc49a5c,0x343c35,0x9b805a],scholar:[0x71543b,0xd0b77f,0x3b4141,0xa99a7a],
 mechanic:[0x58666a,0xbba16b,0x283237,0x8d9b9b],breakfast:[0x8a7656,0xe0bd74,0x48534b,0xb5a47c],
 attic:[0x70533b,0xd7a653,0x3a342f,0xa78b65]
});
const point=(stop,along,side)=>({x:stop.x+Math.sin(stop.yaw)*along+Math.cos(stop.yaw)*side,z:stop.z+Math.cos(stop.yaw)*along-Math.sin(stop.yaw)*side});
export function createOpenWorldDiscoveryLandmarkPlan({stops=[],discoveries=[]}={}){
 if(!Array.isArray(stops)||!Array.isArray(discoveries))throw new TypeError('Landmark stops and discoveries must be arrays');
 const sites=[];
 for(let i=0;i<Math.min(stops.length,discoveries.length);i++){
  const stop=stops[i],discovery=discoveries[i];
  if(!stop||!discovery||![stop.x,stop.z,stop.yaw,stop.length,stop.width].every(Number.isFinite)||typeof discovery.id!=='string')continue;
  const anchor=point(stop,-stop.length*.29,0);
  sites.push(Object.freeze({id:discovery.id,index:i,x:anchor.x,z:anchor.z,yaw:stop.yaw,style:i%3}));
 }
 return Object.freeze({sites:Object.freeze(sites)});
}
export function buildOpenWorldDiscoveryLandmarks({plan,destinationId='desk',scene,addBox,mat}={}){
 if(!plan||!Array.isArray(plan.sites)||typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('A valid landmark plan, scene, addBox and material factory are required');
 const palette=PALETTES[destinationId]||PALETTES.desk;
 const [stoneColor,accentColor,darkColor,lightColor]=palette;
 const stone=mat(stoneColor,.9,.04),accent=mat(accentColor,.52,.34),dark=mat(darkColor,.84,.12),light=mat(lightColor,.62,.16);
 const box=(w,h,d,material,x,y,z,yaw)=>addBox(scene,w,h,d,material,x,y,z,0,yaw,0);
 for(const site of plan.sites){
  const {x,z,yaw,style}=site;
  // Low plinth and inset marker make each structure read at road level.
  box(4.2,.28,3.8,stone,x,.2,z,yaw);
  box(2.6,.12,2.3,accent,x,.4,z,yaw);
  if(style===0){
   // Alpine/canyon-style standing waymarker with a distinct tapered-looking crown.
   box(1.45,2.7,1.25,stone,x,1.8,z,yaw);
   box(1.85,.32,1.62,accent,x,3.28,z,yaw);
   const face=point(site,0,.69);box(.24,1.8,.12,light,face.x,1.95,face.z,yaw);
   box(1.08,.2,.16,dark,face.x,2.7,face.z,yaw);
  }else if(style===1){
   // Open portal frame: a strong silhouette that can be read from the approach.
   for(const side of [-1,1]){
    const p=point(site,0,side*1.42);box(.52,3.15,.58,stone,p.x,1.95,p.z,yaw);
    const cap=point(site,0,side*1.42);box(.78,.22,.82,accent,cap.x,3.62,cap.z,yaw);
   }
   box(3.35,.48,.72,accent,x,3.58,z,yaw);
   const plaque=point(site,0,.4);box(1.85,.72,.16,dark,plaque.x,2.55,plaque.z,yaw);
  }else{
   // Compact lookout shelter with a floating roof and warm seating.
   for(const along of [-1.28,1.28])for(const side of [-1.15,1.15]){
    const p=point(site,along,side);box(.28,2.65,.28,stone,p.x,1.72,p.z,yaw);
   }
   box(3.25,.3,3.05,accent,x,3.16,z,yaw);
   box(2.35,.2,.48,light,x,1.05,z+1.05,yaw);
  }
 }
 return plan.sites.length;
}
