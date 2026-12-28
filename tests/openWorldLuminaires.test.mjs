import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadsideLuminairePlan,sampleRoadsideLuminaireState} from '../src/openWorldLuminaires.js';
const roads=[{x:0,z:0,length:240,width:12,yaw:0},{x:100,z:30,length:180,width:10,yaw:Math.PI/2}];
test('luminaire plans are deterministic and capped',()=>{const a=createRoadsideLuminairePlan(roads,{seed:12}),b=createRoadsideLuminairePlan(roads,{seed:12});assert.deepEqual(a,b);assert.ok(a.length<=6);assert.ok(Object.isFrozen(a));});
test('luminaires remain beyond road shoulders',()=>{for(const p of createRoadsideLuminairePlan(roads)){const r=roads.reduce((best,x)=>Math.abs(x.x-p.x)+Math.abs(x.z-p.z)<Math.abs(best.x-p.x)+Math.abs(best.z-p.z)?x:best,roads[0]);const c=Math.cos(r.yaw),s=Math.sin(r.yaw),dx=p.x-r.x,dz=p.z-r.z;const side=Math.abs(dx*c-dz*s);assert.ok(side>=r.width*.5+4.5-1e-6);}});
test('short, invalid and zero-cap road plans are safe',()=>{assert.equal(createRoadsideLuminairePlan([{x:0,z:0,length:20,width:8,yaw:0}]).length,0);assert.equal(createRoadsideLuminairePlan(roads,{maxLights:0}).length,0);assert.equal(createRoadsideLuminairePlan([null,{}]).length,0);});
test('lamp intensity fades with night and responds to rain',()=>{const day=sampleRoadsideLuminaireState(0,0),night=sampleRoadsideLuminaireState(1,0),wet=sampleRoadsideLuminaireState(1,1);assert.equal(day.lightIntensity,0);assert.ok(night.lightIntensity>0);assert.ok(wet.lightIntensity>night.lightIntensity);});
