import test from 'node:test';
import assert from 'node:assert/strict';
import { createBrakeThermalSystem } from '../src/fullScaleBrakeThermalSystem.js';

test('four brake corners begin at ambient temperature',()=>{
 const brakes=createBrakeThermalSystem({ambientTemperatureC:24});
 assert.deepEqual(brakes.getState().temperaturesC,[24,24,24,24]);
});

test('each corner heats independently from its own brake torque and wheel speed',()=>{
 const brakes=createBrakeThermalSystem({ambientTemperatureC:20});
 const result=brakes.step({
  brakeTorquesNm:[500,0,0,0],
  wheelOmegaRadS:[40,40,40,40],
  dtSeconds:.02
 });
 assert.ok(result.temperaturesC[0]>20);
 assert.equal(result.temperaturesC[1],20);
 assert.equal(result.temperaturesC[2],20);
 assert.equal(result.temperaturesC[3],20);
});

test('left-right and front-rear thermal states remain independent',()=>{
 const brakes=createBrakeThermalSystem();
 brakes.step({brakeTorquesNm:[100,200,300,400],wheelOmegaRadS:[20,20,20,20],dtSeconds:.02});
 const t=brakes.getState().temperaturesC;
 assert.ok(t[0]<t[1]&&t[1]<t[2]&&t[2]<t[3]);
});

test('returned effectiveness is per-corner and does not mutate commanded torque',()=>{
 const brakes=createBrakeThermalSystem({fadeStartC:100,fadeEndC:200});
 const command=[500,500,500,500];
 const result=brakes.step({brakeTorquesNm:command,wheelOmegaRadS:[100,0,0,0],dtSeconds:.05});
 assert.ok(result.effectiveness[0]<=1);
 assert.deepEqual(command,[500,500,500,500]);
 assert.equal(result.effectiveness[1],1);
});

test('reset restores all corners to the requested common temperature',()=>{
 const brakes=createBrakeThermalSystem();
 brakes.step({brakeTorquesNm:[400,300,200,100],wheelOmegaRadS:[30,30,30,30],dtSeconds:.02});
 const state=brakes.reset({temperatureC:35});
 assert.deepEqual(state.temperaturesC,[35,35,35,35]);
});

test('invalid corner array sizes are rejected',()=>{
 const brakes=createBrakeThermalSystem();
 assert.throws(()=>brakes.step({brakeTorquesNm:[1,2],wheelOmegaRadS:[1,2,3,4]}),TypeError);
});

test('dispose is idempotent and blocks further state access',()=>{
 const brakes=createBrakeThermalSystem();
 brakes.dispose();
 brakes.dispose();
 assert.throws(()=>brakes.getState(),/disposed/);
 assert.throws(()=>brakes.step(),/disposed/);
});

test('malformed corner telemetry is safely treated as zero input',()=>{
 const brakes=createBrakeThermalSystem();
 const result=brakes.step({brakeTorquesNm:[NaN,Infinity,0,0],wheelOmegaRadS:[NaN,10,0,0]});
 for(const value of result.temperaturesC)assert.ok(Number.isFinite(value));
});
