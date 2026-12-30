import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sampleVehicleVisualGroundOffset} from '../src/vehicleGrounding.js';

test('grounded vehicle follows the mean of independent terrain contact heights',()=>{
 const sim={grounded:true,height:0,suspension:[{contactHeight:.12},{contactHeight:.14},{contactHeight:.1},{contactHeight:.12}]};
 assert.ok(Math.abs(sampleVehicleVisualGroundOffset(sim)-.12)<1e-9);
});

test('grounding offset ignores airborne height and ramp elevation already represented by ballistic height',()=>{
 assert.equal(sampleVehicleVisualGroundOffset({grounded:false,height:2,suspension:[{contactHeight:2},{contactHeight:2},{contactHeight:2},{contactHeight:2}]}),0);
 assert.equal(sampleVehicleVisualGroundOffset({grounded:true,height:.4,suspension:[{contactHeight:.4},{contactHeight:.4},{contactHeight:.4},{contactHeight:.4}]}),0);
});

test('grounding offset clamps malformed or extreme contact samples and needs at least three wheels',()=>{
 assert.equal(sampleVehicleVisualGroundOffset({grounded:true,height:0,suspension:[{contactHeight:2},{contactHeight:2},{contactHeight:2},{contactHeight:2}]}),.35);
 assert.equal(sampleVehicleVisualGroundOffset({grounded:true,height:0,suspension:[{contactHeight:-2},{contactHeight:-2},{contactHeight:-2},{contactHeight:-2}]}),-.35);
 assert.equal(sampleVehicleVisualGroundOffset({grounded:true,height:0,suspension:[{contactHeight:.2},{contactHeight:NaN}]}),0);\n assert.ok(Math.abs(sampleVehicleVisualGroundOffset({grounded:true,height:0,suspension:[{contactHeight:25.12},{contactHeight:25.12},{contactHeight:25.12},{contactHeight:25.12}]},25)-.12)<1e-9);
 assert.equal(sampleVehicleVisualGroundOffset(null),0);
});

test('player vehicle render applies terrain grounding offset without replacing the supplied GLB',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/car\.position\.set\(sim\.x,\.08\+sim\.height\+sampleVehicleVisualGroundOffset\(sim\)\+sampleOpenWorldGroundHeight\(sim\.x,sim\.z\),sim\.z\)/);
 assert.match(main,/loadReferenceVehicleModel\(car,selectedVehicleId/);
});
