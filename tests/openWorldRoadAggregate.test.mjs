import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('road shader applies world-space asphalt aggregate with distance-aware detail fading',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.indexOf('function registerOpenWorldRoadWetnessMaterial');
 const end=source.indexOf('\nfunction createOpenWorldWeatherVisuals',start);
 assert.ok(start>=0&&end>start);
 const roadShader=source.slice(start,end);
 const colorInjection=roadShader.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>'");
 const roughnessInjection=roadShader.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>'");
 assert.ok(colorInjection>=0);
 assert.ok(roughnessInjection>colorInjection);
 const aggregate=roadShader.slice(colorInjection,roughnessInjection);
 for(const scale of ['macroRoadAggregateA','macroRoadAggregateB','macroRoadAggregateC'])assert.ok(aggregate.includes(scale));
 assert.match(aggregate,/macroRoadAggregateDistanceFade/);
 assert.match(aggregate,/diffuseColor\.rgb \*= 1\.0 \+ macroRoadAggregate/);
 assert.match(aggregate,/1\.0 - uRoadWetness \* 0\.72/);
});

test('road shader cache key invalidates the dry asphalt aggregate variant',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/dry-asphalt-aggregate-albedo-1/);
});
