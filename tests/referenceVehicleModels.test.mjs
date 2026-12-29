import test from 'node:test';
import assert from 'node:assert/strict';
import {REFERENCE_VEHICLE_MODELS,partitionWheelTriangleIndices} from '../src/referenceVehicleModels.js';

test('four supplied GLB references are mapped to the correct garage vehicles',()=>{
 assert.deepEqual(Object.keys(REFERENCE_VEHICLE_MODELS),['timeAttack','outlaw','kei','jdm']);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.src,/16d1b78d2c3e85729a66d387da247ff0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.outlaw.src,/5c17883cf70517e0ec16e0fef96c1622\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.kei.src,/3d286c81-54f0-488d-9c09-c9168e8a3a47_0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.jdm.src,/7b8515936074d45929f7c5eb3c9fba41\.glb$/);
});

test('all reference GLBs are served from the repository vehicle asset directory',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.ok(entry.src.startsWith('./public/models/'));
  assert.ok(entry.src.endsWith('.glb'));
  assert.ok(entry.label.length>5);
 }
});

test('each inspected reference vehicle has a four-corner wheel calibration',()=>{
 for(const id of ['timeAttack','outlaw','kei','jdm']){
  const layout=REFERENCE_VEHICLE_MODELS[id].wheelLayout;
  assert.equal(layout.centres.length,4);
  assert.ok(layout.radius>0&&layout.halfWidth>0);
  assert.ok([0,2].includes(layout.axis));
 }
});

test('combined mesh partition keeps body triangles and separates four wheel regions',()=>{
 const positions=new Float32Array([
  0,0,0, 0,.05,0, 0,0,.05,
  .1,0,.1, .1,.05,.1, .1,0,.15,
  .5,0,.5, .5,.05,.5, .5,0,.55
 ]);
 const indices=new Uint16Array([0,1,2,3,4,5,6,7,8]);
 const layout={axis:0,radius:.1,halfWidth:.01,centres:[[0,0,0],[.1,0,.1],[.2,0,.2],[.3,0,.3]]};
 const result=partitionWheelTriangleIndices(positions,indices,layout);
 assert.equal(result.wheelIndices[0].length,3);
 assert.equal(result.wheelIndices[1].length,3);
 assert.equal(result.wheelIndices[2].length,0);
 assert.equal(result.wheelIndices[3].length,0);
 assert.equal(result.bodyIndices.length,3);
});
