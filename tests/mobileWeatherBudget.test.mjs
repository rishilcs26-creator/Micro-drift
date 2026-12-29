import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileWeatherParticleBudget} from '../src/mobileWeatherBudget.js';
test('mobile rain and tyre spray budgets scale down by quality tier',()=>{
 const a=getMobileWeatherParticleBudget(0),b=getMobileWeatherParticleBudget(1),c=getMobileWeatherParticleBudget(2);
 assert.ok(a.rainCount>b.rainCount&&b.rainCount>c.rainCount);
 assert.ok(a.sprayCapacity>b.sprayCapacity&&b.sprayCapacity>c.sprayCapacity);
});
test('mobile weather particle budget clamps invalid tiers safely',()=>{
 assert.deepEqual(getMobileWeatherParticleBudget(-5),getMobileWeatherParticleBudget(0));
 assert.deepEqual(getMobileWeatherParticleBudget(99),getMobileWeatherParticleBudget(2));
 assert.deepEqual(getMobileWeatherParticleBudget(NaN),getMobileWeatherParticleBudget(0));
});
