// Full-scale open-world landscape dressing. All placements are deterministic,
// scenery-only, and kept clear of the drivable road network and destination POIs.
import { minimumRoadEnvelopeDistance } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=(n)=>((n>>>0)%1000003)/1000003;
export function createOpenWorldLandscapePlan({roads=[],districts=[],seed=1,treeCount=180,extent=520}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Landscape roads and districts must be arrays');
 if(!Number.isInteger(treeCount)||treeCount<0||treeCount>2400)throw new RangeError('Landscape tree count must be between 0 and 2400');
 if(!Number.isFinite(extent)||extent<120)throw new RangeError('Landscape extent must be at least 120 metres');
 const trees=[],occupied=districts.map(d=>({x:d.x,z:d.z,radius:Math.max(28,Number(d.radius)||24)}));
 const gridStep=22,limit=Math.ceil(extent/gridStep);
 for(let gx=-limit;gx<=limit&&trees.length<treeCount;gx++)for(let gz=-limit;gz<=limit&&trees.length<treeCount;gz++){
  const h=hash(gx,gz,seed),jitterX=(unit(h)-.5)*13,jitterZ=(unit(h^0x9e3779b9)-.5)*13;
  const x=gx*gridStep+jitterX,z=gz*gridStep+jitterZ;
  if(Math.hypot(x,z)<42||Math.abs(x)>extent||Math.abs(z)>extent)continue;
  if(minimumRoadEnvelopeDistance(x,z,roads)<12)continue;
  if(occupied.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius))continue;
  const scale=.78+unit(h^0x85ebca6b)*.72;
  trees.push(Object.freeze({x,z,scale,variant:h%3,rotation:unit(h^0xc2b2ae35)*Math.PI*2}));
 }
 // A broad, broken horizon of low ridgelines supplies distance cues without
 // enclosing the playable area or creating collision geometry.
 const ridges=Array.from({length:48},(_,index)=>{
  const angle=index/48*Math.PI*2,h=hash(index,seed,seed+71);
  return Object.freeze({angle,radius:1120+unit(h)*360,height:42+unit(h^0x27d4eb2d)*92,width:52+unit(h^0x165667b1)*76});
 });
 return Object.freeze({trees:Object.freeze(trees),ridges:Object.freeze(ridges),treeCount:trees.length});
}
