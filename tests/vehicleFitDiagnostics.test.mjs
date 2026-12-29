import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicleFitDiagnostics} from '../src/vehicleFitDiagnostics.js';

test('reports a correctly aligned Z-longitudinal vehicle without warnings',()=>{
 const r=createVehicleFitDiagnostics({sourceDimensions:{width:1.8,height:1.2,length:4.1},scale:.5,fittedDimensions:{width:.9,height:.6,length:2.05},rotationY:0,targetDimensions:{width:1.62,height:1.34,length:2.24}});
 assert.equal(r.valid,true);assert.equal(r.horizontalLongAxis,'z');assert.deepEqual(r.warnings,[]);
});

test('flags an X-longitudinal asset when no quarter-turn is applied',()=>{
 const r=createVehicleFitDiagnostics({sourceDimensions:{width:4.1,height:1.2,length:1.8},scale:.5,fittedDimensions:{width:2.05,height:.6,length:.9},rotationY:0});
 assert.ok(r.warnings.includes('source-long-axis-x-but-no-quarter-turn-applied'));
});

test('does not silently rotate an ambiguous source bounding box',()=>{
 const r=createVehicleFitDiagnostics({sourceDimensions:{width:2,height:1.2,length:2.1},scale:1,fittedDimensions:{width:2,height:1.2,length:2.1},rotationY:0});
 assert.equal(r.horizontalLongAxis,'ambiguous');assert.equal(r.valid,true);
});

test('rejects invalid fit measurements',()=>{
 const r=createVehicleFitDiagnostics({sourceDimensions:{width:0,height:1,length:2},scale:1,fittedDimensions:{width:1,height:1,length:2}});
 assert.equal(r.valid,false);assert.ok(r.errors.includes('invalid-fit-measurements'));
});
