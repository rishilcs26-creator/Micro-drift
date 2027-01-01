// Deterministic destination-aware roadside shrubs derived from safe grass candidates.
// Instanced foliage stays outside the drivable corridor and destination districts.
const hash=(index,seed)=>{let n=Math.imul(index+seed,374761393);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const PALETTES=Object.freeze({
 desk:[0x536b43,0x71814a,0x455b3c],pencil:[0x65744d,0x82905a,0x4f6340],domino:[0x6d7747,0x899052,0x56633a],watch:[0x405e4c,0x59765c,0x344b40],painter:[0x66724a,0x858b55,0x4d613d],vinyl:[0x687747,0x879251,0x50613b],carpenter:[0x536d42,0x71834a,0x405b38],scholar:[0x65764e,0x828e60,0x4c6242],mechanic:[0x536b52,0x71816a,0x405746],breakfast:[0x78804a,0x969456,0x5b673b],attic:[0x5d704b,0x7c8958,0x465d3d]
});
export function createOpenWorldShrubPlan({grass=[],destinationId='desk',seed=1,maxCount=108,minSpacing=9.5}={}){
 if(!Array.isArray(grass))throw new TypeError('Shrub grass candidates must be an array');
 if(!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>1200)throw new RangeError('Shrub seed or count is invalid');
 if(!Number.isFinite(minSpacing)||minSpacing<5)throw new RangeError('Shrub spacing must be at least 5 metres');
 const palette=PALETTES[destinationId]||PALETTES.desk,candidates=[];
 grass.forEach((tuft,index)=>{
  if(!tuft||!Number.isFinite(tuft.x)||!Number.isFinite(tuft.z))return;
  const h=hash(index,seed+Math.round(tuft.x*5+tuft.z*7));
  if(unit(h)>.34)return;
  const offsetX=(unit(h^0x9e3779b9)-.5)*2.4,offsetZ=(unit(h^0x85ebca6b)-.5)*2.4;
  const normalX=Number.isFinite(tuft.normalX)?tuft.normalX:0,normalY=Number.isFinite(tuft.normalY)?tuft.normalY:1,normalZ=Number.isFinite(tuft.normalZ)?tuft.normalZ:0;
  const normalLength=Math.hypot(normalX,normalY,normalZ)||1;
  candidates.push({x:tuft.x+offsetX,z:tuft.z+offsetZ,normalX:normalX/normalLength,normalY:normalY/normalLength,normalZ:normalZ/normalLength,rank:h,scale:.9+unit(h^0xc2b2ae35)*1.25,rotation:unit(h^0x27d4eb2d)*Math.PI*2,color:palette[h%palette.length],variant:h%3});
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const shrubs=[];
 for(const item of candidates){
  if(shrubs.every(other=>Math.hypot(item.x-other.x,item.z-other.z)>=minSpacing))shrubs.push(Object.freeze(item));
  if(shrubs.length>=maxCount)break;
 }
 return Object.freeze({shrubs:Object.freeze(shrubs),count:shrubs.length});
}
