import test from 'node:test';
import assert from 'node:assert/strict';
import {auditOpenWorldRoadGrades} from '../src/openWorldRoadGradeAudit.js';

const roads=[{x:0,z:0,yaw:0,length:100,width:10,kind:'arterial'}];

test('flat road corridor reports zero longitudinal grade, crossfall and offset',()=>{
 const report=auditOpenWorldRoadGrades(roads,()=>0);
 assert.equal(report.roadCount,1);
 assert.equal(report.sampleCount,18);
 assert.equal(report.violationCount,0);
 assert.equal(report.maximumLongitudinalGrade,0);
 assert.equal(report.maximumCrossfall,0);
});

test('detects excessive longitudinal terrain grade using the authoritative sampler',()=>{
 const report=auditOpenWorldRoadGrades(roads,(x,z)=>z*.25,{sampleSpacing:10,maxLongitudinalGrade:.12});
 assert.equal(report.violationCount,1);
 assert.equal(report.violations[0].longitudinalExceeded,true);
});

test('detects excessive crossfall across the road width',()=>{
 const report=auditOpenWorldRoadGrades(roads,(x,z)=>x*.3,{maxCrossfall:.16});
 assert.equal(report.violationCount,1);
 assert.equal(report.violations[0].crossfallExceeded,true);
});

test('ignores malformed roads but rejects invalid sampler output',()=>{
 const report=auditOpenWorldRoadGrades([null,{x:0,z:0,yaw:0,length:0,width:8}],()=>0);
 assert.equal(report.roadCount,0);
 assert.equal(report.sampleCount,0);
 assert.throws(()=>auditOpenWorldRoadGrades(roads,()=>NaN),/non-finite/);
});

test('validates options and required inputs',()=>{
 assert.throws(()=>auditOpenWorldRoadGrades(null,()=>0),/required/);
 assert.throws(()=>auditOpenWorldRoadGrades(roads,()=>0,{sampleSpacing:0}),/invalid/);
});
