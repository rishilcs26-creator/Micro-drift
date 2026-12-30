import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTerrainReliefPlan} from '../src/openWorldTerrainRelief.js';
import {createLandscapeApronPlan} from '../src/openWorldLandscapeApron.js';
import {sampleTerrainGridHeight} from '../src/terrainContact.js';
test('rolling relief grid exposes rendered mesh height to physics',()=>{
 const plan=createOpenWorldTerrainReliefPlan({extent:200,segments:24,roads:[],maxRelief:30});
 const height=sampleTerrainGridHeight(65,45,plan);
 assert.ok(Number.isFinite(height));
 assert.ok(height>=0);
 assert.equal(sampleTerrainGridHeight(500,500,plan),0);
});
test('landscape apron grid exposes rendered mesh height to physics',()=>{
 const plan=createLandscapeApronPlan({extent:600,segments:32,roads:[],maxRelief:56});
 const height=sampleTerrainGridHeight(250,180,plan);
 assert.ok(Number.isFinite(height));
 assert.ok(height>=0);
 assert.equal(sampleTerrainGridHeight(900,900,plan),0);
});
test('road-excluded grid cells do not create phantom terrain lifts',()=>{
 const roads=[{x:0,z:0,yaw:0,length:180,width:10}];
 const plan=createOpenWorldTerrainReliefPlan({extent:200,segments:40,roads,roadClearance:36,maxRelief:30});
 assert.equal(sampleTerrainGridHeight(0,0,plan),0);
});
