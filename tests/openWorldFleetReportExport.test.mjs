import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFleetExportPacket,serializeOpenWorldFleetExportPacket} from '../src/openWorldFleetReportExport.js';

test('fleet export packet includes live report, persisted map history and audit fields',()=>{
 const fleet={current:{mapId:'desk',agentCount:200,totalSamples:42},history:{pencil:{mapId:'pencil',totalSamples:12}},roadGradeAudit:{violations:2},roadNetworkAudit:{components:1},roadCorridorAudit:{steepTransitions:4}};
 const packet=createOpenWorldFleetExportPacket(fleet,{generatedAt:'2026-12-30T12:00:00.000Z'});
 assert.equal(packet.format,'macro-drift-autonomous-qa-fleet');
 assert.deepEqual(packet.summary.mapIds,['desk','pencil']);
 assert.equal(packet.summary.hasCurrent,true);
 assert.equal(packet.fleet.roadGradeAudit.violations,2);
 assert.equal(packet.fleet.roadNetworkAudit.components,1);
 assert.equal(packet.fleet.roadCorridorAudit.steepTransitions,4);
 assert.equal(JSON.parse(serializeOpenWorldFleetExportPacket(packet)).fleet.current.totalSamples,42);
});
test('fleet export packet rejects invalid reports and timestamps',()=>{
 assert.throws(()=>createOpenWorldFleetExportPacket(null),/must be an object/);
 assert.throws(()=>createOpenWorldFleetExportPacket({},{generatedAt:'not-a-date'}),/valid timestamp/);
 assert.throws(()=>serializeOpenWorldFleetExportPacket({}),/Unsupported/);
});
test('fleet export packet does not retain mutable references to source data',()=>{
 const fleet={history:{desk:{samples:1}}};
 const packet=createOpenWorldFleetExportPacket(fleet,{generatedAt:'2026-12-30T12:00:00.000Z'});
 fleet.history.desk.samples=99;
 assert.equal(packet.fleet.history.desk.samples,1);
});
