import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldCoverageLedger,recordOpenWorldCoverageLedger,getOpenWorldMapCompletion} from '../src/openWorldFleetCoverageLedger.js';

const report=(mapId,ids,extra={})=>({mapId,agentCount:200,elapsedSeconds:30,processedPhysicsSteps:100,engineErrors:0,nonFiniteFrames:0,recoveryFailureEvents:0,unreachableAgents:0,coverage:{gridColumns:4,gridRows:2,totalCells:8,visitedCells:ids.length,visitedCellIds:ids,halfExtent:5000},mapAudits:{[mapId]:{roadNetworkAudit:{roadCount:10,componentCount:1},roadGradeAudit:{violationCount:0},roadCorridorAudit:{steepTransitionCount:0},waterNetworkAudit:{violationCount:0,uphillSegmentCount:0,unroutedCount:0}}},...extra});

test('coverage ledger accumulates unique observed cells across sessions without counting assigned routes',()=>{
 let ledger=createOpenWorldCoverageLedger();
 ledger=recordOpenWorldCoverageLedger(ledger,report('alpine',[0,1,2]),{sessionId:'run-a',recordedAt:'2026-12-30T10:00:00.000Z'});
 ledger=recordOpenWorldCoverageLedger(ledger,report('alpine',[2,3,4]),{sessionId:'run-b',recordedAt:'2026-12-30T11:00:00.000Z'});
 const completion=getOpenWorldMapCompletion(report('alpine',[2,3,4]),ledger);
 assert.equal(completion.run.percent,37.5);
 assert.equal(completion.cumulative.visitedCells,5);
 assert.equal(completion.cumulative.remainingCells,3);
 assert.equal(completion.cumulative.percent,62.5);
 assert.equal(completion.cumulative.sessions,2);
 assert.equal(ledger.maps.alpine.firstVisitAt[2],'2026-12-30T10:00:00.000Z');
 assert.equal(ledger.maps.alpine.lastVisitAt[2],'2026-12-30T11:00:00.000Z');
});

test('repeated autosaves in one session do not inflate session counts or unique coverage',()=>{
 let ledger=createOpenWorldCoverageLedger();
 const a=report('forest',[0,1]);
 ledger=recordOpenWorldCoverageLedger(ledger,a,{sessionId:'same-run',recordedAt:'2026-12-30T10:00:00.000Z'});
 ledger=recordOpenWorldCoverageLedger(ledger,report('forest',[0,1,2]),{sessionId:'same-run',recordedAt:'2026-12-30T10:01:00.000Z'});
 assert.equal(ledger.maps.forest.sessions,1);
 assert.deepEqual(ledger.maps.forest.visitedCellIds,[0,1,2]);
});

test('100 percent sampled coverage is distinct from full validation completion',()=>{
 let ledger=createOpenWorldCoverageLedger();
 ledger=recordOpenWorldCoverageLedger(ledger,report('desert',[0,1,2,3,4,5,6,7]),{sessionId:'full-grid'});
 const complete=getOpenWorldMapCompletion(report('desert',[0,1,2,3,4,5,6,7]),ledger);
 assert.equal(complete.cumulative.percent,100);
 assert.equal(complete.validation.complete,true);
 const incomplete=getOpenWorldMapCompletion(report('desert',[0,1,2,3,4,5,6,7],{engineErrors:1}),ledger);
 assert.equal(incomplete.cumulative.percent,100);
 assert.equal(incomplete.validation.complete,false);
 assert.equal(incomplete.validation.status,'issues-found');
});

test('missing audit evidence is not counted as a passing validation gate',()=>{
 const r=report('coast',[0,1]);
 delete r.mapAudits.coast.waterNetworkAudit;
 const completion=getOpenWorldMapCompletion(r,createOpenWorldCoverageLedger());
 assert.equal(completion.validation.complete,false);
 assert.equal(completion.validation.gates.find(g=>g.id==='water-flow').status,'not-run');
});

test('rejects malformed ledger and invalid map coverage',()=>{
 assert.throws(()=>recordOpenWorldCoverageLedger({},report('x',[0])),/Unsupported/);
 assert.throws(()=>recordOpenWorldCoverageLedger(createOpenWorldCoverageLedger(),{mapId:'x',coverage:{}}),/valid grid dimensions/);
});
