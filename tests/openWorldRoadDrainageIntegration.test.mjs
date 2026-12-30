import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('regional drainage pipes and headwalls use the authoritative terrain elevation',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const call=source.indexOf('const drainage=createRoadDrainagePlan');
 const pipe=source.indexOf('pipeTransform.position.set(culvert.x,culvert.y,culvert.z)');
 assert.ok(call>=0&&pipe>call);
 assert.match(source,/createRoadDrainagePlan\(trackData\.roads,\{[^}]*heightAt:apron\.heightAt/);
 assert.match(source,/wallMaterial,x,culvert\.y\+\.39,z/);
});
