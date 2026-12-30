import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('road shader applies multi-scale aggregate albedo independently of wet-road response',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const colorInjection=source.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>'");
 const roughnessInjection=source.indexOf("shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>'");
 assert.ok(colorInjection>=0);
 assert.ok(roughnessInjection>colorInjection);
 const aggregate=source.slice(colorInjection,roughnessInjection);
 assert.match(aggregate,/macroRoadAggregateA/);
 assert.match(aggregate,/macroRoadAggregateB/);
 assert.match(aggregate,/macroRoadAggregateC/);
 assert.match(aggregate,/diffuseColor\.rgb \*= 1\.0 \+ macroRoadAggregate/);
 assert.match(aggregate,/1\.0 - uRoadWetness \* 0\.72/);
});

test('road shader cache key invalidates the dry asphalt aggregate variant',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/dry-asphalt-aggregate-albedo-1/);
});
