import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('main samples road corridor terrain against the authoritative apron and exports the report',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/auditOpenWorldRoadCorridors/);
 assert.match(source,/getOpenWorldRuntimeState\(\)\.roadCorridorReport=auditOpenWorldRoadCorridors\(trackData\.roads,apron\.heightAt/);
 assert.match(source,/roadCorridorAudit:getOpenWorldRuntimeState\(\)\.roadCorridorReport/);
 assert.match(source,/roadCorridorReport:null/);
});
