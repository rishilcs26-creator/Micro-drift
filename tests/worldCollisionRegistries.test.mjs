import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldCollisionRegistries,WORLD_COLLISION_REGISTRY_KEYS} from '../src/worldCollisionRegistries.js';

test('every map collision registry is independently initialized for each destination',()=>{
 const a=createWorldCollisionRegistries(),b=createWorldCollisionRegistries();
 assert.equal(WORLD_COLLISION_REGISTRY_KEYS.length,18);
 for(const key of WORLD_COLLISION_REGISTRY_KEYS){assert.deepEqual(a[key],{segments:[],circles:[]});assert.notEqual(a[key],b[key]);assert.notEqual(a[key].segments,b[key].segments);assert.notEqual(a[key].circles,b[key].circles);}
});
test('mutating one destination collision registry cannot leak into another',()=>{
 const a=createWorldCollisionRegistries(),b=createWorldCollisionRegistries();
 a.OPEN_WORLD_ROADSIDE_COLLIDERS.segments.push({id:'roadside-a'});
 a.OPEN_WORLD_TRAFFIC_COLLIDERS.circles.push({id:'traffic-a'});\n a.OPEN_WORLD_SCENERY_COLLIDERS.segments.push({id:'scenery-a'});
 assert.equal(b.OPEN_WORLD_ROADSIDE_COLLIDERS.segments.length,0);
 assert.equal(b.OPEN_WORLD_TRAFFIC_COLLIDERS.circles.length,0);\n assert.equal(b.OPEN_WORLD_SCENERY_COLLIDERS.segments.length,0);
});
