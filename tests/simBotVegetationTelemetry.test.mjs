import test from 'node:test';
import assert from 'node:assert/strict';
import {createSimBot} from '../src/simBot.js';

test('QA report includes live vegetation visibility telemetry without controlling gameplay',()=>{
 const vegetation={batchCount:12,visibleBatchCount:8,hiddenBatchCount:4,visibleRatio:2/3,proxyBatchCount:10,visibleProxyCount:6,crossfadeBatchCount:2,cursor:3,lastSweepProcessed:128,lastSweepChanged:9,lastSweepElapsedMilliseconds:.8,lastSweepDeferredCount:4,lastSweepBudgetExceeded:true,lastSweepComplete:false};
 const bot=createSimBot({getVegetationVisibility:()=>vegetation});
 const report=bot.getReport();
 assert.equal(report.vegetationVisibility,vegetation);
 const packet=bot.buildVibeCodingPrompt();
 assert.match(packet,/VEGETATION VISIBILITY REPORT:/);
 assert.match(packet,/"lastSweepDeferredCount":4/);
 assert.equal(bot.active,false);
 assert.equal(bot.loopMode,false);
});

test('QA report safely represents unavailable vegetation telemetry',()=>{
 const bot=createSimBot({getVegetationVisibility:()=>{throw new Error('world not ready');}});
 assert.equal(bot.getReport().vegetationVisibility,null);
});
