import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('normal gameplay never creates or schedules an autonomous QA test-car fleet',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.doesNotMatch(main,/worldDriveQaFleet|qaFleetRuntime|__macroDriftQaFleet|syncQaFleetRuntime/);
 assert.match(main,/removeItem\('macro-drift\.qa-fleet-checkpoint\.v1'\)/);
 assert.match(main,/removeItem\('macro-drift\.qa-fleet-checkpoint\.v1\.previous'\)/);
});
