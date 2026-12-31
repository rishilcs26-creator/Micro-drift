import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('main reports regional road topology in the existing QA export',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/auditOpenWorldRoadNetwork/);
 assert.match(source,/getOpenWorldRuntimeState\(\)\.roadNetworkReport=openWorldLayout\?auditOpenWorldRoadNetwork/);
 assert.match(source,/roadNetworkAudit:getOpenWorldRuntimeState\(\)\.roadNetworkReport/);
 assert.match(source,/auditOpenWorldRoadNetwork/);
 assert.match(source,/roadNetworkReport:null/);
});
