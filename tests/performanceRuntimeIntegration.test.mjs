import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('runtime exposes read-only PC GPU timer lifecycle diagnostics',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes('pcGpuFrameTimer.js?v=pc-gpu-frame-timer-diagnostics-2'));
 assert.ok(source.includes('pcGpuTiming:pcGpuFrameTimer?.getStats?.()??null'));
});

test('runtime gates only completed vegetation sweeps and lets unfinished cursors continue',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(source.includes('openWorldVisibilitySweepGate.js?v=coalesced-vegetation-sweep-gate-1'));
 assert.ok(source.includes('openWorldVegetationVisibilityGate.reset()'));
 assert.ok(source.includes('openWorldVegetationVisibilityGate.shouldRun(sim.x,sim.z,visibilityNow,openWorldVegetationVisibilityCursor)'));
 assert.ok(source.includes('if(visibilitySweep.nextCursor===0)openWorldVegetationVisibilityGate.markComplete'));
});
