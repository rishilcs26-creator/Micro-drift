// Reflective edge posts dedicated to the eight remote scenic access trails.
import {createRoadReflectorPlan} from './openWorldRoadReflectors.js';
const finite=Number.isFinite;
export function createOpenWorldRemoteTrailReflectorPlan(roads,{spacing=48,edgeOffset=2.5,maxPosts=256,seed=1}={}){
 if(!Array.isArray(roads))throw new TypeError('Remote trail roads must be an array');
 if(!finite(spacing)||spacing<20||spacing>80||!finite(edgeOffset)||edgeOffset<1||edgeOffset>6||!Number.isInteger(maxPosts)||maxPosts<16||maxPosts>512||!Number.isInteger(seed))throw new RangeError('Remote trail reflector settings are invalid');
 const trails=roads.filter(road=>road&&road.kind==='remote-scenic-trail');
 if(trails.length!==8||trails.some(road=>![road.x,road.z,road.yaw,road.length,road.width].every(finite)||road.length<70||road.width<=0))throw new TypeError('Eight valid remote scenic trail roads are required');
 const plan=createRoadReflectorPlan(trails,{maxRoads:8,minLength:70,spacing,edgeOffset,maxPosts,seed});
 if(plan.roadCount!==8||plan.count===0)throw new Error('Remote trail reflectors could not be generated for all access trails');
 return Object.freeze({...plan,trailCount:trails.length});
}
