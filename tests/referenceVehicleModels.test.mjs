import test from 'node:test';
import assert from 'node:assert/strict';
import {REFERENCE_VEHICLE_MODELS,findWheelComponentFaceIndices} from '../src/referenceVehicleModels.js';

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


test('combined GLB wheel component extraction selects a circular connected wheel and excludes distant bodywork',()=>{
 const positions=[],indices=[],segments=12;
 for(let i=0;i<segments;i++){
  const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;
  for(const x of [-.03,.03])for(const angle of [a,b])positions.push(x,Math.cos(angle)*.08,Math.sin(angle)*.08);
  const base=i*4;
  indices.push(base,base+1,base+3,base,base+3,base+2);
 }
 const bodyBase=positions.length/3;
 positions.push(.5,0,0,.5,.02,0,.5,0,.02);
 indices.push(bodyBase,bodyBase+1,bodyBase+2);
 const faces=findWheelComponentFaceIndices(new Float32Array(positions),new Uint32Array(indices),[0,0,0],0);
 assert.equal(faces.length,segments*2);
 assert.ok(!Array.from(faces).includes(segments*2));
});
