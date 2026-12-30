import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegionalRoadExpansion} from '../src/openWorldRegionalRoads.js';
const roads=[{x:0,z:0,length:400,width:9,yaw:0},{x:0,z:0,length:400,width:9,yaw:Math.PI/2}];
test('regional expansion adds connected radial roads, a ring and eight districts',()=>{
 const plan=createRegionalRoadExpansion({roads,seed:7,spokeCount:8,innerRadius:220,outerRadius:900});
 assert.equal(plan.paths.length,9);
 assert.equal(plan.districts.length,8);
 assert.equal(plan.roads.length,plan.paths.reduce((n,p)=>n+p.length-1,0));
 assert.ok(plan.districts.every(d=>Number.isFinite(d.x)&&Number.isFinite(d.z)&&d.radius>0));
});
test('regional expansion is deterministic for the same destination seed',()=>{
 const a=createRegionalRoadExpansion({roads,seed:41}),b=createRegionalRoadExpansion({roads,seed:41});
 assert.deepEqual(a.paths,b.paths);assert.deepEqual(a.districts,b.districts);
});
test('rejects incomplete or unsafe regional road settings',()=>{
 assert.throws(()=>createRegionalRoadExpansion({roads:[]}),RangeError);
 assert.throws(()=>createRegionalRoadExpansion({roads,spokeCount:3}),RangeError);
 assert.throws(()=>createRegionalRoadExpansion({roads,outerRadius:400,innerRadius:460}),RangeError);
});
