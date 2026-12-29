import test from 'node:test';
import assert from 'node:assert/strict';
import {WHEEL_DIAGNOSTIC_PROFILES} from '../scripts/diagnoseReferenceVehicleWheels.mjs';

test('wheel diagnostic profiles define four independently calibrated corners for every supplied vehicle',()=>{
 for(const [id,p] of Object.entries(WHEEL_DIAGNOSTIC_PROFILES)){
  assert.ok(['timeAttack','outlaw','kei','jdm'].includes(id));
  assert.ok([0,1,2].includes(p.axis));
  assert.deepEqual(Object.keys(p.centres).sort(),['frontLeft','frontRight','rearLeft','rearRight']);
  for(const point of Object.values(p.centres))assert.equal(point.length,3);
  assert.ok(p.radius>0&&p.halfWidth>0);
 }
});
