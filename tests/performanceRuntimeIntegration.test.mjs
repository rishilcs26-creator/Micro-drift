import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('PC GPU timer remains internal to adaptive rendering and is not exposed in a player diagnostic packet',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes('pcGpuFrameTimer.js?v=pc-gpu-frame-timer-diagnostics-2'));
 assert.ok(source.includes('pcGpuFrameTimer.poll()'));
 assert.doesNotMatch(source,/pcGpuTiming:pcGpuFrameTimer|window\\.__macroDriftRuntime/);
});

test('runtime gates only completed vegetation sweeps and lets unfinished cursors continue',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes('openWorldVisibilitySweepGate.js?v=coalesced-vegetation-sweep-gate-1'));
 assert.ok(source.includes('openWorldVegetationVisibilityGate.reset()'));
 assert.ok(source.includes('openWorldVegetationVisibilityGate.shouldRun(sim.x,sim.z,visibilityNow,openWorldVegetationVisibilityCursor)'));
 assert.ok(source.includes('if(visibilitySweep.nextCursor===0)openWorldVegetationVisibilityGate.markComplete'));
});
