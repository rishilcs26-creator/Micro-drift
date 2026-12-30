import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainWaterfallSprayPlan} from '../src/openWorldWaterfallSpray.js';
const falls=[0,10,0,2,10,0,0,2,0,2,2,0,4,9,5,6,9,5,4,1,5,6,1,5];
test('builds bounded spray around waterfall foot positions',()=>{const p=createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:30});assert.equal(p.fallCount,2);assert.equal(p.dropletCount,30);assert.equal(p.positions.length,90);assert.equal(p.sizes.length,30);assert.equal(p.phases.length,30);assert.equal(p.velocities.length,90);assert.ok(p.velocities.every(Number.isFinite));});
test('is deterministic and seed-sensitive',()=>{const a=createMountainWaterfallSprayPlan({fallPositions:falls,seed:4});const b=createMountainWaterfallSprayPlan({fallPositions:falls,seed:4});const c=createMountainWaterfallSprayPlan({fallPositions:falls,seed:5});assert.deepEqual(a,b);assert.notDeepEqual(a.positions,c.positions);assert.notDeepEqual(a.phases,c.phases);assert.notDeepEqual(a.velocities,c.velocities);});
test('handles absent waterfalls and zero budget',()=>{const empty=createMountainWaterfallSprayPlan({});assert.equal(empty.dropletCount,0);assert.equal(empty.phases.length,0);assert.equal(empty.velocities.length,0);assert.equal(createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:0}).dropletCount,0);});
test('rejects malformed geometry and unsafe settings',()=>{assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:[1,2]}),RangeError);assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:[...falls,NaN]}),RangeError);assert.throws(()=>createMountainWaterfallSprayPlan({fallPositions:falls,maxDroplets:241}),RangeError);});


test('waterfall spray density scales with PC graphics tier and mobile budget',()=>{
  const {getMountainWaterfallSprayBudget}=await import('../src/openWorldWaterfallSpray.js');
  assert.equal(getMountainWaterfallSprayBudget({mobile:true,pcTier:'ultra'}),96);
  assert.equal(getMountainWaterfallSprayBudget({mobile:false,pcTier:'standard'}),144);
  assert.equal(getMountainWaterfallSprayBudget({mobile:false,pcTier:'high'}),192);
  assert.equal(getMountainWaterfallSprayBudget({mobile:false,pcTier:'ultra'}),240);
});

test('waterfall spray density rejects unsupported quality tiers',async()=>{
  const {getMountainWaterfallSprayBudget}=await import('../src/openWorldWaterfallSpray.js');
  assert.throws(()=>getMountainWaterfallSprayBudget({pcTier:'extreme'}),RangeError);
});
