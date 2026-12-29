import test from 'node:test';
import assert from 'node:assert/strict';
import {createSoftGroundRutState,sampleSoftGroundRutHeight,stepSoftGroundRuts} from '../src/softGroundRuts.js';
const wheel=(x,surface='dirt',load=.65)=>({x,z:0,surface,load,patchArea:.014});
test('soft ground develops a rut under a loaded moving tyre',()=>{
 const state=createSoftGroundRutState();
 stepSoftGroundRuts(state,.1,[wheel(0),wheel(0),wheel(0),wheel(0)]);
 stepSoftGroundRuts(state,.1,[wheel(.7),wheel(.7),wheel(.7),wheel(.7)]);
 assert.ok(sampleSoftGroundRutHeight(state,.7,0)>.01);
});
test('hard surfaces do not deform',()=>{
 const state=createSoftGroundRutState();
 stepSoftGroundRuts(state,.1,[wheel(0,'asphalt'),wheel(0,'concrete'),wheel(0,'metal'),wheel(0,'ice')]);
 stepSoftGroundRuts(state,.1,[wheel(.8,'asphalt'),wheel(.8,'concrete'),wheel(.8,'metal'),wheel(.8,'ice')]);
 assert.equal(sampleSoftGroundRutHeight(state,.8,0),0);
});
test('heavier contact produces deeper deformation within safe bounds',()=>{
 const light=createSoftGroundRutState(),heavy=createSoftGroundRutState();
 for(const state of [light,heavy])stepSoftGroundRuts(state,.1,[wheel(0),wheel(0),wheel(0),wheel(0)]);
 stepSoftGroundRuts(light,.1,[wheel(.7,'dirt',.2),wheel(.7,'dirt',.2),wheel(.7,'dirt',.2),wheel(.7,'dirt',.2)]);
 stepSoftGroundRuts(heavy,.1,[wheel(.7,'dirt',1.5),wheel(.7,'dirt',1.5),wheel(.7,'dirt',1.5),wheel(.7,'dirt',1.5)]);
 assert.ok(sampleSoftGroundRutHeight(heavy,.7,0)>sampleSoftGroundRutHeight(light,.7,0));
 assert.ok(sampleSoftGroundRutHeight(heavy,.7,0)<=.06);
});
test('rut depression fades and eventually expires',()=>{
 const state=createSoftGroundRutState();
 stepSoftGroundRuts(state,.1,[wheel(0),wheel(0),wheel(0),wheel(0)]);
 stepSoftGroundRuts(state,.1,[wheel(.7),wheel(.7),wheel(.7),wheel(.7)]);
 const initial=sampleSoftGroundRutHeight(state,.7,0);
 for(let i=0;i<1000;i++)stepSoftGroundRuts(state,.05,[]);
 assert.ok(sampleSoftGroundRutHeight(state,.7,0)<initial);
 assert.equal(sampleSoftGroundRutHeight(state,.7,0),0);
});
test('rut history is bounded and deterministic',()=>{
 const a=createSoftGroundRutState({capacity:16}),b=createSoftGroundRutState({capacity:16});
 for(let i=0;i<100;i++){const wheels=[0,1,2,3].map(k=>wheel(i*.7+k*.01,'sand'));stepSoftGroundRuts(a,.1,wheels);stepSoftGroundRuts(b,.1,wheels);}
 assert.deepEqual(a,b);assert.equal(a.events.length,16);assert.ok(a.cursor>0);
});
test('malformed samples never return invalid terrain offsets',()=>{
 assert.equal(sampleSoftGroundRutHeight(null,0,0),0);
 const state=createSoftGroundRutState();
 stepSoftGroundRuts(state,NaN,[{x:NaN,z:Infinity,surface:'mud'}]);
 assert.equal(sampleSoftGroundRutHeight(state,0,0),0);
});

test('each visible rut retains its travel heading and source surface',()=>{
 const state=createSoftGroundRutState();
 stepSoftGroundRuts(state,.1,[wheel(0,'mud'),wheel(0,'mud'),wheel(0,'mud'),wheel(0,'mud')]);
 stepSoftGroundRuts(state,.1,[wheel(.7,'mud'),wheel(.7,'mud'),wheel(.7,'mud'),wheel(.7,'mud')]);
 const rut=state.events.find(item=>Number.isFinite(item.age));
 assert.equal(rut.surface,'mud');
 assert.ok(Math.abs(rut.heading-Math.PI/2)<1e-9);
});
