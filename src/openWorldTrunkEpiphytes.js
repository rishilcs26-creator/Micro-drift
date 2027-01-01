// Deterministic moss and crustose lichen colonies on shaded tree trunks.
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const PALETTES=Object.freeze({
 desk:[0x566b3d,0x77804c,0x8b8c63],pencil:[0x64764a,0x8b8056,0x9a9473],domino:[0x6b7546,0x8b8554,0xa39a70],
 watch:[0x3d634e,0x5b795c,0x81906c],painter:[0x65734a,0x8e8158,0xa18a70],vinyl:[0x6e7946,0x9b8b53,0xa69b71],
 carpenter:[0x506b43,0x79834b,0x968d62],scholar:[0x65765a,0x8c8b70,0xa7a28b],mechanic:[0x657269,0x858a79,0xa2a294],
 breakfast:[0x7b8747,0x9c9657,0xb1a477],attic:[0x5c6d4d,0x827e5c,0x99907a]
});
export function createOpenWorldTrunkEpiphytePlan({trees=[],destinationId='desk',seed=1,trunkHeight=7.5,trunkRadiusTop=.28,trunkRadiusBottom=.44,maxCount=1800,minHeight=.14,maxHeight=.9,minPatchScale=.18,maxPatchScale=.62,canopyShapes=[]}={}){
 if(!Array.isArray(trees)||!Array.isArray(canopyShapes))throw new TypeError('Trunk epiphyte trees and canopy shapes must be arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>3200||
 ![trunkHeight,trunkRadiusTop,trunkRadiusBottom,minHeight,maxHeight,minPatchScale,maxPatchScale].every(Number.isFinite)||
 trunkHeight<1||trunkHeight>20||trunkRadiusTop<=0||trunkRadiusBottom<=0||trunkRadiusTop>2||trunkRadiusBottom>2||
 minHeight<.05||maxHeight>1||minHeight>=maxHeight||minPatchScale<.08||maxPatchScale>1.5||minPatchScale>maxPatchScale)throw new RangeError('Trunk epiphyte settings are invalid');
 const palette=PALETTES[destinationId]||PALETTES.desk,colonies=[];let invalidTreeCount=0,mossCount=0,lichenCount=0;
 const ranked=[];
 for(let i=0;i<trees.length;i++){
  const tree=trees[i];if(!tree||![tree.x,tree.y,tree.z,tree.scale,tree.rotation].every(Number.isFinite)||tree.scale<=0||tree.scale>4){invalidTreeCount++;continue;}
  const h=hash(i*31,Math.round(tree.x*3+tree.z*5),seed),cover=clamp(.38+unit(h^0x9e3779b9)*.62,.38,1);
  if(unit(h^0x85ebca6b)>.34+.52*cover)continue;
  const count=unit(h^0x68bc21eb)>.68?2:1,shapeCount=Math.max(1,canopyShapes.length);
  const shape=canopyShapes.length?canopyShapes[((Number.isInteger(tree.variant)?tree.variant:0)%shapeCount+shapeCount)%shapeCount]:'irregular';
  for(let j=0;j<count;j++){
   const q=hash(i,j,seed^0x51ed270b);
   const mossProbability=clamp(.48+(cover-.5)*.35+((shape==='broadleaf'||shape==='umbrella')?.14:shape==='conifer'?-.12:0),.18,.82);
   const kind=unit(q^0x7feb352d)<mossProbability?'moss':'lichen';
   const low=Math.max(minHeight,kind==='moss'?.14:.38),high=Math.min(maxHeight,kind==='moss'?.62:.9);
   if(low>=high)continue;
   const heightFraction=low+unit(q^0xc2b2ae35)*(high-low),angle=unit(q^0x27d4eb2d)*Math.PI*2;
   const scale=minPatchScale+unit(q^0x165667b1)*(maxPatchScale-minPatchScale);
   const radius=(trunkRadiusBottom+(trunkRadiusTop-trunkRadiusBottom)*heightFraction)*tree.scale;
   const variant=hash(i,j,seed^0x165667b1)%palette.length,width=scale*(kind==='moss'?1.12:.82),height=scale*(kind==='moss'?.78:1.08);
   ranked.push(Object.freeze({x:tree.x+Math.sin(angle)*(radius+.012),y:tree.y+trunkHeight*tree.scale*heightFraction,z:tree.z+Math.cos(angle)*(radius+.012),yaw:angle,scaleX:width,scaleY:height,scaleZ:kind==='moss'?.035:.022,color:palette[variant],variant,kind,treeIndex:i,heightFraction,canopyCover:cover,treeScale:tree.scale,rank:q}));
  }
 }
 ranked.sort((a,b)=>a.rank-b.rank);
 for(const colony of ranked){if(colonies.length>=maxCount)break;colonies.push(colony);if(colony.kind==='moss')mossCount++;else lichenCount++;}
 return Object.freeze({colonies:Object.freeze(colonies),count:colonies.length,mossCount,lichenCount,invalidTreeCount,sourceTreeCount:trees.length});
}
