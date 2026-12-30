import test from 'node:test';
import assert from 'node:assert/strict';
import {auditOpenWorldRoadCorridors} from '../src/openWorldRoadCorridorAudit.js';

const road={x:0,z:20,yaw:0,length:40,width:8};
test('flat road shoulders have zero lateral terrain grade and relief',()=>{
 const report=auditOpenWorldRoadCorridors([road],()=>0);
 assert.equal(report.roadCount,1);
 assert.equal(report.maxLateralGrade,0);
 assert.equal(report.maxTerrainRelief,0);
 assert.equal(report.steepTransitionCount,0);
});
test('lateral terrain ramps are measured on both sides of the road',()=>{
 const report=auditOpenWorldRoadCorridors([road],(x)=>Math.abs(x)*.2,{sampleSpacing:20,maxLateralGrade:.15});
 assert.ok(report.maxLateralGrade>.15);
 assert.ok(report.maxTerrainRelief>0);
 assert.ok(report.steepTransitionCount>0);
 assert.equal(report.roads[0].withinGradeLimit,false);
});
test('invalid roads and non-finite terrain samples are safely handled',()=>{
 const report=auditOpenWorldRoadCorridors([road,{...road,length:0}],(x,z)=>x>0?NaN:0);
 assert.equal(report.roadCount,1);
 assert.equal(report.invalidRoadCount,1);
 assert.ok(report.totalSamples>0);
});
test('settings and sampler are validated',()=>{
 assert.throws(()=>auditOpenWorldRoadCorridors([],null),TypeError);
 assert.throws(()=>auditOpenWorldRoadCorridors([],{ }),TypeError);
 assert.throws(()=>auditOpenWorldRoadCorridors([] ,()=>0,{sampleSpacing:1}),RangeError);
 assert.throws(()=>auditOpenWorldRoadCorridors([] ,()=>0,{lateralOffsets:[0,2,2]}),RangeError);
});
