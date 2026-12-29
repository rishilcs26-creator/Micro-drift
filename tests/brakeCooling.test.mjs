import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleBrakeCooling,sampleFourWheelBrakeCooling} from '../src/brakeCooling.js';

test('brake airflow cooling rises with road speed and wheel rotation',()=>{
 const slow=sampleBrakeCooling({speed:2,wheelSpeed:2,temperature:500});
 const fast=sampleBrakeCooling({speed:35,wheelSpeed:35,temperature:500});
 assert.ok(fast>slow);
});
test('front and rear wheel ducts produce independent stable cooling factors',()=>{
 const factors=sampleFourWheelBrakeCooling({speed:28,wheelSpeeds:[25,26,25,26],temperatures:[420,440,410,430],baseCooling:1});
 assert.equal(factors.length,4);
 assert.ok(factors[1]>factors[0]&&factors[3]>factors[2]);
 assert.ok(factors.every(v=>Number.isFinite(v)&&v>=.5&&v<=2.5));
});
test('airborne cooling and invalid telemetry remain bounded',()=>{
 const grounded=sampleBrakeCooling({speed:30,wheelSpeed:30,temperature:600});
 const airborne=sampleBrakeCooling({speed:30,wheelSpeed:30,temperature:600,airborne:true});
 assert.ok(airborne<grounded);
 const invalid=sampleBrakeCooling({speed:NaN,wheelSpeed:Infinity,temperature:NaN,baseCooling:NaN});
 assert.ok(Number.isFinite(invalid)&&invalid>=.5&&invalid<=2.5);
});
test('hot brakes receive greater thermal-gradient cooling than cool brakes',()=>{
 const cool=sampleBrakeCooling({speed:24,wheelSpeed:24,temperature:80});
 const hot=sampleBrakeCooling({speed:24,wheelSpeed:24,temperature:700});
 assert.ok(hot>cool);
});
