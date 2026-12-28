// Full-scale roadside delineator posts with paired reflective faces.
export function createRoadReflectorPlan(roads,{maxRoads=8,minLength=70,spacing=24,edgeOffset=3.2,maxPosts=120,seed=1}={}){
 if(!Array.isArray(roads)||!Number.isInteger(maxRoads)||maxRoads<0||!Number.isFinite(minLength)||minLength<0||!Number.isFinite(spacing)||spacing<=0||!Number.isFinite(edgeOffset)||edgeOffset<0||!Number.isInteger(maxPosts)||maxPosts<0)throw new RangeError('Road reflector settings are invalid');
 const candidates=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>=minLength&&r.width>0).slice().sort((a,b)=>b.length-a.length).slice(0,maxRoads);
 const posts=[];
 for(let ri=0;ri<candidates.length&&posts.length<maxPosts;ri++){
  const r=candidates[ri],count=Math.max(2,Math.floor(r.length/spacing));
  for(const side of [-1,1]){
   for(let i=0;i<=count&&posts.length<maxPosts;i++){
    const along=-r.length*.5+r.length*i/count;
    const lateral=side*(r.width*.5+edgeOffset);
    posts.push(Object.freeze({x:r.x+Math.sin(r.yaw)*along+Math.cos(r.yaw)*lateral,z:r.z+Math.cos(r.yaw)*along-Math.sin(r.yaw)*lateral,yaw:r.yaw,side,roadIndex:ri,phase:(i+ri+seed)%2}));
   }
  }
 }
 return Object.freeze({posts:Object.freeze(posts),count:posts.length,roadCount:candidates.length});
}
