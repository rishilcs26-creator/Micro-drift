// Compact static collision circles for the full-scale roadside delineator posts.
const finite=Number.isFinite;
export function createOpenWorldRoadReflectorColliders(plan,{radius=.18,maxPosts=120}={}){
 if(!plan||!Array.isArray(plan.posts))throw new TypeError('Road reflector plan is required');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxPosts)||maxPosts<0||maxPosts>512)throw new RangeError('Road reflector collision settings are invalid');
 const circles=[];
 for(const post of plan.posts){
  if(circles.length>=maxPosts)break;
  if(!post||![post.x,post.z].every(finite))continue;
  circles.push(Object.freeze({x:post.x,z:post.z,radius,kind:'road-delineator-post'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
