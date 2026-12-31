// Reflective roadside delineators share one immutable plan between rendering and collision.
export function createRoadDelineatorPlan(roads,{maxPosts=160,spacing=30,edgeOffset=2.2,minSpacing=12}={}){
 if(!Array.isArray(roads))throw new TypeError('Road segments are required');
 if(!Number.isInteger(maxPosts)||maxPosts<0||!Number.isFinite(spacing)||spacing<8||!Number.isFinite(edgeOffset)||edgeOffset<=0||!Number.isFinite(minSpacing)||minSpacing<=0)throw new RangeError('Delineator dimensions are invalid');
 if(maxPosts===0)return Object.freeze([]);
 const candidates=[];
 for(let index=0;index<roads.length;index++){
  const r=roads[index];if(!r||![r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)||r.length<12||r.width<=0)continue;
  const count=Math.max(1,Math.floor(r.length/spacing));
  for(let i=0;i<count;i++)for(const side of [-1,1]){
   const along=-r.length/2+(i+.5)*r.length/count,offset=r.width/2+edgeOffset;
   const x=r.x+Math.sin(r.yaw)*along+Math.cos(r.yaw)*offset*side;
   const z=r.z+Math.cos(r.yaw)*along-Math.sin(r.yaw)*offset*side;
   candidates.push({x,z,yaw:r.yaw,side,clearance:edgeOffset,source:index});
  }
 }
 const chosen=[];
 for(const p of candidates){if(chosen.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=minSpacing))chosen.push(Object.freeze(p));if(chosen.length>=maxPosts)break;}
 return Object.freeze(chosen);
}
export function buildRoadDelineators({roads,plan=null,accent=0xf2d6a0,addBox,mat,maxPosts=160,spacing=30,edgeOffset=2.2}){
 if(typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Delineators require box and material factories');
 const posts=plan??createRoadDelineatorPlan(roads,{maxPosts,spacing,edgeOffset});
 if(!Array.isArray(posts))throw new TypeError('Delineator plan must be an array');
 const post=mat(0x30383b,.58,.38),reflect=mat(accent,.22,.14),base=mat(0x191f22,.72,.22);
 for(const p of posts){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const x=p.x,z=p.z;
  addBox(.34,.12,.34,base,x,.06,z,0,p.yaw,0);
  addBox(.18,.86,.18,post,x,.55,z,0,p.yaw,0);
  addBox(.22,.16,.08,reflect,x,.72,z,0,p.yaw,0);
 }
 return posts.length;
}
