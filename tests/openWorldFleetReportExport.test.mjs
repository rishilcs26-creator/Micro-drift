import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFleetExportPacket,serializeOpenWorldFleetExportPacket,formatOpenWorldFleetSummary,createOpenWorldFleetCompactPacket,serializeOpenWorldFleetCompactPacket,expandOpenWorldFleetCompactPacket} from '../src/openWorldFleetReportExport.js';

test('fleet export packet includes live report, persisted map history and audit fields',()=>{
 const fleet={current:{mapId:'desk',agentCount:200,totalSamples:42},history:{pencil:{mapId:'pencil',totalSamples:12}},mapAudits:{attic:{waterNetworkAudit:{violationCount:0}}},roadGradeAudit:{violations:2},roadNetworkAudit:{components:1},roadCorridorAudit:{steepTransitions:4}};
 const packet=createOpenWorldFleetExportPacket(fleet,{generatedAt:'2026-12-30T12:00:00.000Z'});
 assert.equal(packet.format,'macro-drift-autonomous-qa-fleet');
 assert.deepEqual(packet.summary.mapIds,['attic','desk','pencil']);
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
 const summary=formatOpenWorldFleetSummary({current:{mapId:'desk',agentCount:200,elapsedSeconds:60,totalSamples:120,coverage:{percent:25,visitedCells:625,totalCells:2500},collisionEvents:2,impactEvents:1,stuckEvents:3,offRouteEvents:4,recoveryEvents:5,recoveryFailureEvents:1,unreachableAgents:1,meanSpeed:8,maxSlipAngle:Math.PI/6,maxDeviation:22,processedPhysicsSteps:16802,agents:[{id:'coverage-117',collisionEvents:2,impactEvents:0,stuckEvents:1,offRouteEvents:5,recoveryFailures:0}],incidents:[{vehicleId:'coverage-117',type:'off-route',x:-1410.5,z:1120.8,surface:'sand'}],surfaceStats:[{surface:'sand',samples:10,meanSlipAngleDegrees:20,maxSlipAngleDegrees:82.3,maxWheelSlipRatio:2.9}],engineErrors:0,nonFiniteFrames:0,performance:{meanFrameUpdateMs:2,maxFrameUpdateMs:5,budgetMs:4.5,lastFrameTimeMs:17,targetFrameMs:16.7,phaseTimings:{scheduler:{lastMs:1},physics:{lastMs:2},vehicleSnapshot:{lastMs:0.2}},snapshotMs:0.4},recoverySuccessEvents:1,coverage:{percent:25,visitedCells:625,totalCells:2500,visitCounts:[0,0,3]}},history:{pencil:{mapId:'pencil',agentCount:200,coverage:{percent:100,visitedCells:2500,totalCells:2500}}},roadGradeAudit:{roadCount:12,violationCount:3,maximumLongitudinalGrade:.2},roadCorridorAudit:{roadCount:12,steepTransitionCount:8,maxLateralGrade:.4},mapAudits:{desk:{roadNetworkAudit:{roadCount:12,componentCount:1},roadGradeAudit:{violationCount:0},roadCorridorAudit:{steepTransitionCount:0},waterNetworkAudit:{pathCount:4,violationCount:0,uphillSegmentCount:0,waterfallCandidates:2}}}});
 assert.match(summary,/ACTIVE MAP — desk/);
 assert.match(summary,/Coverage this run: 25%/);
 assert.match(summary,/coverage incomplete/);
 assert.match(summary,/peak fleet update exceeded its time budget/);
 assert.match(summary,/max slip 30°/);
 assert.match(summary,/mean update 2 ms, peak update 5 ms/);
 assert.match(summary,/last frame 17 ms \(target 16.7 ms\)/);
 assert.match(summary,/Cost breakdown: scheduler/);
 assert.match(summary,/successful rejoins/);
 assert.match(summary,/Surface extremes: sand 10 samples, mean\/max slip angle 20°\/82.3°, max traction-demand ratio 2.9/);
 assert.match(summary,/requested drive force \/ available driven grip/);
 assert.match(summary,/coverage-117 .*last \(-1410.5, 1120.8\) sand/);
 assert.match(summary,/peak cell visits 3/)
 assert.match(summary,/recovery failures need review/);
 assert.match(summary,/SAVED MAP — pencil/);
 assert.match(summary,/WORLD AUDITS BY MAP/);
 assert.match(summary,/desk: roads 12 \/ 1 components/);
 assert.match(summary,/Road grade audit: roads 12, violations 3/);
 assert.doesNotMatch(summary,/undefined/);
});
test('summary lists map-specific road and water audits independently',()=>{const summary=formatOpenWorldFleetSummary({mapAudits:{domino:{roadNetworkAudit:{roadCount:275,componentCount:1},roadGradeAudit:{violationCount:0},roadCorridorAudit:{steepTransitionCount:0},waterNetworkAudit:{pathCount:4,violationCount:4,uphillSegmentCount:21,waterfallCandidates:52,unroutedCount:4}},attic:{roadNetworkAudit:{roadCount:281,componentCount:1},roadGradeAudit:{violationCount:0},roadCorridorAudit:{steepTransitionCount:0},waterNetworkAudit:{pathCount:4,violationCount:0,uphillSegmentCount:0,waterfallCandidates:0,unroutedCount:0}}}});assert.match(summary,/WORLD AUDITS BY MAP/);assert.match(summary,/domino: roads 275/);assert.match(summary,/attic: roads 281/);assert.match(summary,/4 violations, 21 uphill segments/);});

test('ChatGPT-ready summary includes worker round-trip latency',()=>{const summary=formatOpenWorldFleetSummary({current:{mapId:'worker-rtt',agentCount:1,elapsedSeconds:1,totalSamples:0,execution:{mode:'worker',pendingSeconds:0,droppedSeconds:0,workerRoundTripMs:{lastMs:2,meanMs:1,maxMs:3,samples:4}}}});assert.match(summary,/worker RTT last\/mean\/max 2 ms\/1 ms\/3 ms \(4 samples\)/);});

test('ChatGPT-ready summary handles an empty report honestly',()=>{
 const summary=formatOpenWorldFleetSummary({});
 assert.match(summary,/No fleet telemetry has been recorded yet/);
});

test('lossless compact QA packet round-trips every fleet field and compresses repeated coverage arrays',()=>{
 const fleet={current:{mapId:'desk',agents:[{id:'a',finite:true},{id:'b',finite:false}],coverage:{visitCounts:[0,0,0,4,4,4,4,0,0,0],firstVisitSeconds:[null,null,1,1,1,1,1,null,null,null]},recentSamples:[{time:1,speed:2},{time:2,speed:3}]},history:{mapA:{incidents:[{kind:'impact',x:4}] }},roadGradeAudit:{violations:2}};
 const packet=createOpenWorldFleetCompactPacket(fleet,{generatedAt:'2026-12-30T12:00:00.000Z'});
 assert.deepEqual(expandOpenWorldFleetCompactPacket(packet),fleet);
 const compact=serializeOpenWorldFleetCompactPacket(packet);
 assert.ok(compact.length<JSON.stringify(fleet,null,2).length);
 assert.match(compact,/"macro-drift-qa-compact"/);
});
test('lossless compact QA packet rejects invalid envelopes and timestamps',()=>{
 assert.throws(()=>createOpenWorldFleetCompactPacket(null),/object/);
 assert.throws(()=>createOpenWorldFleetCompactPacket({}, {generatedAt:'bad'}),/timestamp/);
 assert.throws(()=>expandOpenWorldFleetCompactPacket({format:'wrong',version:1,keys:[],data:{}}),/Unsupported/);
});

test('fleet report summary exposes worker execution mode and dropped backlog warnings',()=>{
 const summary=formatOpenWorldFleetSummary({current:{mapId:'worker-map',agentCount:200,elapsedSeconds:3,totalSamples:10,coverage:{percent:1,visitedCells:1,totalCells:100},performance:{meanFrameUpdateMs:3,maxFrameUpdateMs:9,budgetMs:4.5,lastFrameTimeMs:16.7,targetFrameMs:16.7},execution:{mode:'worker',pendingSeconds:.2,droppedSeconds:.1}},history:{}});
 assert.match(summary,/Execution: worker \| pending 0\.2 s \| dropped 0\.1 s/);
 assert.match(summary,/worker frame backlog exceeded its queue limit/);
 assert.match(summary,/last frame 16.7 ms/)
});

test('summary distinguishes cumulative sampled coverage from complete validation and missing audit evidence',()=>{
 const fleet={current:{mapId:'alpine',agentCount:200,elapsedSeconds:60,totalSamples:200,processedPhysicsSteps:500,engineErrors:0,nonFiniteFrames:0,recoveryFailureEvents:0,unreachableAgents:0,coverage:{visitedCells:2500,totalCells:2500,percent:100,gridColumns:50,gridRows:50,visitedCellIds:Array.from({length:2500},(_,i)=>i)},mapAudits:{}},coverageLedger:{format:'macro-drift-coverage-ledger',version:1,maps:{alpine:{gridColumns:50,gridRows:50,totalCells:2500,visitedCellIds:Array.from({length:2500},(_,i)=>i),sessions:3}}},mapAudits:{alpine:{roadGradeAudit:{violationCount:0},roadCorridorAudit:{steepTransitionCount:0}}}};
 const summary=formatOpenWorldFleetSummary(fleet);
 assert.match(summary,/Cumulative observed coverage: 100% \(2500 \/ 2500 unique cells; 0 remaining across 3 sessions\)/);
 assert.match(summary,/Validation completion: 6 \/ 8 gates/);
 assert.match(summary,/Water flow audit: not-run/);
 assert.match(summary,/map validation incomplete/);
});

test('ChatGPT-ready summary reports live fleet execution and browser persistence boundaries',()=>{
 const summary=formatOpenWorldFleetSummary({runtime:{status:'running',visibility:'visible',lastStepAgeMs:16,lastPersistAt:'2026-12-30T12:00:00.000Z',executionBoundary:'Runs while open.'}});
 assert.match(summary,/FLEET EXECUTION: RUNNING/);
 assert.match(summary,/page visibility visible/);
 assert.match(summary,/last step 16 ms ago/);
 assert.match(summary,/Execution boundary: Runs while open/);
});
