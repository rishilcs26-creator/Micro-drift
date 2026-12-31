import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldCollisionBundle} from '../src/worldCollisionBundle.js';
function make(overrides={}){const grids=[];const bundle=createWorldCollisionBundle({mapId:'agumbe',segments:[{id:'s1'}],circles:[{id:'c1'}],dynamicSegments:[{id:'d1'}],dynamicCircles:[],createSpatialGrid:data=>{const grid={data};grids.push(grid);return grid;},createQueryView:grid=>({grid}),...overrides});return {bundle,grids};}
test('world collision bundle owns static broadphase and separate dynamic layer',()=>{const {bundle,grids}=make();assert.equal(grids.length,1);assert.equal(bundle.query.spatialGrid,grids[0]);assert.deepEqual(bundle.staticCounts,{segments:1,circles:1});assert.deepEqual(bundle.query.dynamicSegments,[{id:'d1'}]);});
test('dynamic traffic updates do not rebuild or mutate static broadphase',()=>{const {bundle,grids}=make();const grid=bundle.query.spatialGrid;assert.equal(bundle.setDynamic({segments:[{id:'d2'}],circles:[{id:'d3'}]}),true);assert.equal(bundle.query.spatialGrid,grid);assert.equal(grids.length,1);assert.deepEqual(bundle.query.dynamicSegments,[{id:'d2'}]);assert.deepEqual(bundle.query.dynamicCircles,[{id:'d3'}]);});
test('dispose clears dynamic references and prevents later updates',()=>{const {bundle}=make();assert.equal(bundle.dispose(),true);assert.equal(bundle.dispose(),false);assert.equal(bundle.disposed,true);assert.deepEqual(bundle.query.dynamicSegments,[]);assert.equal(bundle.setDynamic({segments:[],circles:[]}),false);});
test('invalid map, collider arrays and broadphase factories are rejected',()=>{assert.throws(()=>make({mapId:''}),/map id/);assert.throws(()=>make({segments:null}),/collider arrays/);assert.throws(()=>make({createSpatialGrid:null}),/factories/);});

test('query readiness is exposed for runtime activation and becomes false after disposal',()=>{const {bundle}=make();assert.equal(bundle.queryReady(),true);bundle.dispose();assert.equal(bundle.queryReady(),false);});
