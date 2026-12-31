import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('regional world build audits the same terrain sampler used for wheel contact',()=>{
  assert.match(main,/import \{ auditOpenWorldRoadGrades \} from '\.\/openWorldRoadGradeAudit\.js/);
  assert.match(main,/getOpenWorldRuntimeState\(\)\.roadGradeReport=auditOpenWorldRoadGrades\(trackData\.roads,apron\.heightAt/);
  assert.match(main,/roadGradeAudit:getOpenWorldRuntimeState\(\)\.roadGradeReport/);
  assert.match(main,/roadGradeReport:null/);
});
