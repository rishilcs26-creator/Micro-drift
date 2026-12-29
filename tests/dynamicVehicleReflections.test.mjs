import test from 'node:test';
import assert from 'node:assert/strict';
import {createDynamicReflectionSchedule,shouldUpdateDynamicReflection,DYNAMIC_REFLECTION_PROFILES} from '../src/dynamicVehicleReflections.js';
import {readFile} from 'node:fs/promises';

test('dynamic reflection profiles scale capture resolution and update cadence',()=>{
 assert.deepEqual(DYNAMIC_REFLECTION_PROFILES.standard,{size:128,interval:30});
 assert.ok(DYNAMIC_REFLECTION_PROFILES.high.size>DYNAMIC_REFLECTION_PROFILES.standard.size);
 assert.ok(DYNAMIC_REFLECTION_PROFILES.ultra.size>DYNAMIC_REFLECTION_PROFILES.high.size);
 assert.ok(DYNAMIC_REFLECTION_PROFILES.ultra.interval<DYNAMIC_REFLECTION_PROFILES.high.interval);
});
test('reflection capture is scheduled at a bounded cadence',()=>{
 const schedule=createDynamicReflectionSchedule('high');
 for(let i=0;i<19;i++)assert.equal(shouldUpdateDynamicReflection(schedule),false);
 assert.equal(shouldUpdateDynamicReflection(schedule),true);
 assert.equal(schedule.updates,1);
});
test('unknown quality profile safely falls back to standard',()=>{
 assert.deepEqual(createDynamicReflectionSchedule('unknown').size,128);
});
test('vehicle reflections use a scene capture and hide the player vehicle during capture',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/new THREE\.CubeCamera/);
 assert.match(source,/dynamicReflectionCamera\.update\(renderer,scene\)/);
 assert.match(source,/car\.visible=false/);
 assert.match(source,/vehicleReflectionMaterials/);
});
