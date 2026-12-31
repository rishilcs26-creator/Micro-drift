import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLandscapeApronPlan} from '../src/openWorldLandscapeApron.js';
import {getRoadSurfaceElevationProfile} from '../src/roadSurfaceElevation.js';
import {auditOpenWorldRoadSurfaceClearance} from '../src/openWorldRoadSurfaceClearanceAudit.js';
const roads=[{x:0,z:0,yaw:0,length:120,width:10,kind:'test-road'}];
test('road ribbon layers clear the exact flat terrain corridor used by regional terrain LOD',()=>{
 const apron=createLandscapeApronPlan({roads,extent:600,segments:48,seed:7,roadClearance:34,maxRelief:100,edgeFade:120,detailExtent:0,detailMaxRelief:0});
 const report=auditOpenWorldRoadSurfaceClearance(roads,apron.heightAt,getRoadSurfaceElevationProfile(true),{sampleSpacing:10});
 assert.equal(report.roadCount,1);
 assert.equal(report.violationCount,0);
 assert.ok(report.minimumClearance>=.001);
 assert.equal(report.minimumClearanceByLayer.asphalt,.022);
 assert.ok(report.sampleCount>30);
});
test('audit detects terrain rising above one or more road surface layers',()=>{
 const report=auditOpenWorldRoadSurfaceClearance(roads,()=>.03,getRoadSurfaceElevationProfile(true));
 assert.equal(report.violationCount,1);
 assert.ok(report.minimumClearance<0);
});
test('audit rejects malformed roads, samplers and elevation profiles',()=>{
 assert.throws(()=>auditOpenWorldRoadSurfaceClearance(null,()=>0,getRoadSurfaceElevationProfile(true)),TypeError);
 assert.throws(()=>auditOpenWorldRoadSurfaceClearance(roads,()=>0,{}),RangeError);
 assert.throws(()=>auditOpenWorldRoadSurfaceClearance(roads,()=>NaN,getRoadSurfaceElevationProfile(true)),TypeError);
});

test('runtime exposes and persists the road clearance audit for each open-world map',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/auditOpenWorldRoadSurfaceClearance\(trackData\.roads,apron\.heightAt,getRoadSurfaceElevationProfile\(true\)/);
 assert.match(source,/roadSurfaceClearanceAudit:getOpenWorldRuntimeState\(\)\.roadSurfaceReport/);
 assert.match(source,/roadSurfaceClearanceAudit:getOpenWorldRuntimeState\(\)\.roadSurfaceReport,waterNetworkAudit/);
});
