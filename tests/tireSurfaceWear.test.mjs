import test from 'node:test';
import assert from 'node:assert/strict';
import {stepTireWear,stepTireTemperature,tireSurfaceAbrasionFactor,TIRE_SURFACE_ABRASION} from '../src/tireWear.js';
import {MacroDriftEngine} from '../src/engine.js';

test('surface abrasion differentiates pavement, wet pavement and rough off-road terrain',()=>{
 assert.equal(tireSurfaceAbrasionFactor('asphalt'),1);
 assert.ok(tireSurfaceAbrasionFactor('wetAsphalt')<tireSurfaceAbrasionFactor('asphalt'));
 assert.ok(tireSurfaceAbrasionFactor('gravel')>tireSurfaceAbrasionFactor('asphalt'));
 assert.ok(tireSurfaceAbrasionFactor('rock')>tireSurfaceAbrasionFactor('dirt'));
 assert.ok(tireSurfaceAbrasionFactor('mud')<tireSurfaceAbrasionFactor('gravel'));
 assert.deepEqual(Object.keys(TIRE_SURFACE_ABRASION).length>=25,true);
});

test('equal tyre abuse wears rough gravel faster than asphalt and wet asphalt slower',()=>{
 const options={wheelSlipRatio:1,slipAngle:.35,drifting:true,load:.25,compound:'street'};
 const asphalt=stepTireWear(1,10,{...options,surface:'asphalt'});
 const gravel=stepTireWear(1,10,{...options,surface:'gravel'});
 const wet=stepTireWear(1,10,{...options,surface:'wetAsphalt'});
 assert.ok(gravel<asphalt);
 assert.ok(asphalt<wet);
});

test('elevated tread temperature increases wear within a bounded thermal multiplier',()=>{
 const options={wheelSlipRatio:1,slipAngle:.4,drifting:true,surface:'asphalt',compound:'street'};
 const normal=stepTireWear(1,30,{...options,temperature:75});
 const hot=stepTireWear(1,30,{...options,temperature:160});
 assert.ok(hot<normal);
 assert.ok(1-hot<=(1-normal)*1.23);
 assert.equal(stepTireWear(.7,0,{...options,temperature:160}),.7);
});

test('ambient air temperature changes passive tyre cooldown target',()=>{
 const cold=stepTireTemperature(90,1,{speed:0,ambient:5});
 const warm=stepTireTemperature(90,1,{speed:0,ambient:45});
 assert.ok(warm>cold);
 assert.ok(cold<90&&warm<90);\n assert.ok(Number.isFinite(stepTireTemperature(90,1,{ambient:NaN})));
});

test('engine forwards live ambient temperature into all four tyre thermal states',()=>{
 const cold=new MacroDriftEngine(),warm=new MacroDriftEngine();
 for(let i=0;i<120;i++){
  cold.step(.1,{throttle:0,ambientTemperature:5});
  warm.step(.1,{throttle:0,ambientTemperature:45});
 }
 assert.ok(warm.snapshot().tireTemperature>cold.snapshot().tireTemperature);
 assert.ok(warm.tireTemperature.every(Number.isFinite));
 assert.ok(cold.tireTemperature.every(Number.isFinite));
});

test('configured ambient initializes tyre state and tyre service resets to current climate',()=>{
 const engine=new MacroDriftEngine({ambientTemperature:38});
 assert.ok(engine.tireTemperature.every(value=>value===38));
 engine.tireTemperature=[110,112,108,115];
 engine.serviceTires();
 assert.ok(engine.tireTemperature.every(value=>value===38));
});
