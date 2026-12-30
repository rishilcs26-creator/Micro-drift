import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFleetExportPacket,serializeOpenWorldFleetExportPacket,formatOpenWorldFleetSummary} from '../src/openWorldFleetReportExport.js';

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

test('ChatGPT-ready summary reports coverage, incidents, performance and audit warnings without inventing missing data',()=>{
 const summary=formatOpenWorldFleetSummary({current:{mapId:'desk',agentCount:200,elapsedSeconds:60,totalSamples:120,coverage:{percent:25,visitedCells:625,totalCells:2500},collisionEvents:2,impactEvents:1,stuckEvents:3,offRouteEvents:4,recoveryEvents:5,recoveryFailureEvents:1,unreachableAgents:1,meanSpeed:8,maxSlipAngle:12,maxDeviation:22,engineErrors:0,nonFiniteFrames:0,performance:{maxFrameUpdateMs:5,budgetMs:4.5,lastFrameTimeMs:17}},history:{pencil:{mapId:'pencil',agentCount:200,coverage:{percent:100,visitedCells:2500,totalCells:2500}}},roadGradeAudit:{roadCount:12,violationCount:3,maximumLongitudinalGrade:.2},roadCorridorAudit:{roadCount:12,steepTransitionCount:8,maxLateralGrade:.4}});
 assert.match(summary,/ACTIVE MAP — desk/);
 assert.match(summary,/Coverage: 25%/);
 assert.match(summary,/coverage incomplete/);
 assert.match(summary,/fleet update exceeded its time budget/);
 assert.match(summary,/recovery failures need review/);
 assert.match(summary,/SAVED MAP — pencil/);
 assert.match(summary,/Road grade audit: roads 12, violations 3/);
 assert.doesNotMatch(summary,/undefined/);
});
test('ChatGPT-ready summary handles an empty report honestly',()=>{
 const summary=formatOpenWorldFleetSummary({});
 assert.match(summary,/No fleet telemetry has been recorded yet/);
});
