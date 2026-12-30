import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeOpenWorldFleet} from '../src/openWorldFleetIntelligence.js';

const base={
 mapId:'desk',totalSamples:1200,elapsedSeconds:90,collisionEvents:0,impactEvents:0,
 recoveryFailureEvents:0,unreachableAgents:0,nonFiniteFrames:0,engineErrors:0,boundaryEvents:0,
 coverage:{gridColumns:4,gridRows:4,halfExtent:100,percent:75,visitCounts:[0,4,8,2,1,5,9,3,4,4,4,4,2,2,2,2]},
 surfaceStats:[],incidents:[]
};

test('reports unvisited terrain cells without claiming they are defects',()=>{
 const result=analyzeOpenWorldFleet(base);
 const gap=result.findings.find(f=>f.id==='coverage-gaps');
 assert.ok(gap);
 assert.match(gap.evidence,/1 of 16/);
 assert.match(gap.recommendation,/unvisited regions/);
 assert.equal(result.status,'needs-attention');
});

test('ranks physics integrity errors above other findings',()=>{
 const report={...base,nonFiniteFrames:2,engineErrors:1,recoveryFailureEvents:3};
 const result=analyzeOpenWorldFleet(report);
 assert.equal(result.status,'critical');
 assert.equal(result.findings[0].id,'physics-integrity');
 assert.equal(result.findings[0].severity,'critical');
});

test('finds incident hotspots using the same world coverage grid',()=>{
 const incidents=Array.from({length:4},(_,i)=>({type:i%2?'impact':'collision',x:-75,z:-75,time:i+1}));
 const result=analyzeOpenWorldFleet({...base,incidents});
 const hotspot=result.findings.find(f=>f.id.startsWith('incident-hotspot-'));
 assert.ok(hotspot);
 assert.match(hotspot.evidence,/4 recent incidents/);
});

test('surface warnings require sufficient evidence and measured thresholds',()=>{
 const thin={surface:'mud',samples:8,collisionEvents:8,meanSlipAngle:50,meanWheelSlipRatio:.8};
 const thick={surface:'snow',samples:80,collisionEvents:8,meanSlipAngle:35,meanWheelSlipRatio:.5};
 const result=analyzeOpenWorldFleet({...base,surfaceStats:[thin,thick]});
 assert.equal(result.findings.some(f=>f.id==='surface-collisions-0'),false);
 assert.equal(result.findings.some(f=>f.id==='surface-grip-1'),true);
 assert.equal(result.findings.some(f=>f.id==='surface-collisions-1'),true);
});

test('ignores malformed grids and coordinates outside the map envelope',()=>{
 const report={...base,coverage:{gridColumns:4,gridRows:4,halfExtent:100,visitCounts:[0,1]},incidents:[{type:'impact',x:1000,z:1000}]};
 const result=analyzeOpenWorldFleet(report);
 assert.equal(result.findings.some(f=>f.id==='coverage-gaps'),false);
 assert.equal(result.findings.some(f=>f.id.startsWith('incident-hotspot-')),false);
 assert.equal(result.generatedFrom.mapId,'desk');
});

test('returns bounded, stable finding payload with explicit limitations',()=>{
 const result=analyzeOpenWorldFleet({...base,engineErrors:1,nonFiniteFrames:1});
 assert.ok(result.findings.length<=20);
 assert.equal(result.version,1);
 assert.equal(result.limitations.length,3);
});
