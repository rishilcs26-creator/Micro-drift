import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainWaterfallSprayPlan} from '../src/openWorldWaterfallSpray.js';
const falls=[0,10,0,2,10,0,0,2,0,2,2,0,4,9,5,6,9,5,4,1,5,6,1,5];
test('builds bounded spray around waterfall foot positions',()=>{const p=createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:30});assert.equal(p.fallCount,2);assert.equal(p.dropletCount,30);assert.equal(p.positions.length,90);assert.equal(p.sizes.length,30);});
test('is deterministic and seed-sensitive',()=>{const a=createMountainWaterfallSprayPlan({fallPositions:falls,seed:4});const b=createMountainWaterfallSprayPlan({fallPositions:falls,seed:4});const c=createMountainWaterfallSprayPlan({fallPositions:falls,seed:5});assert.deepEqual(a,b);assert.notDeepEqual(a.positions,c.positions);});
test('handles absent waterfalls and zero budget',()=>{assert.equal(createMountainWaterfallSprayPlan({}).dropletCount,0);assert.equal(createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:0}).dropletCount,0);});
test('rejects malformed geometry and unsafe settings',()=>{assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:[1,2]}),RangeError);assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:[...falls,NaN]}),RangeError);assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:241}),RangeError);});
