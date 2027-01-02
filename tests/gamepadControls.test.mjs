import test from 'node:test';
import assert from 'node:assert/strict';
import {createGamepadController,sampleGamepad} from '../src/gamepadControls.js';
const makePad=({axes=[0,0],buttons=[],index=0}={})=>({connected:true,index,id:'Test Controller',axes,buttons:Array.from({length:16},(_,i)=>buttons[i]??{pressed:false,value:0})});
test('samples analogue steering and triggers with deadzone',()=>{const p=makePad({axes:[.7,0],buttons:{7:{pressed:true,value:.62},6:{pressed:true,value:.2}}});const v=sampleGamepad(p,20);assert.ok(v.steer>.5);assert.equal(v.throttle,.62);assert.equal(v.brake,.2);});
test('reverse is gated at low speed and suppresses brake',()=>{const p=makePad({buttons:{1:{pressed:true},6:{pressed:true,value:.8}}});assert.equal(sampleGamepad(p,0).reverse,true);assert.equal(sampleGamepad(p,0).brake,0);assert.equal(sampleGamepad(p,12).reverse,false);});
test('buttons emit one action per press edge',()=>{const p=makePad({buttons:{9:{pressed:true},3:{pressed:true},5:{pressed:true}}});let actions=[];const c=createGamepadController({getGamepads:()=>[p],onAction:a=>actions.push(a)});c.poll();c.poll();assert.deepEqual(actions,['pause','camera','shiftUp']);p.buttons[9].pressed=false;p.buttons[3].pressed=false;p.buttons[5].pressed=false;c.poll();p.buttons[9].pressed=true;p.buttons[3].pressed=true;p.buttons[5].pressed=true;c.poll();assert.deepEqual(actions,['pause','camera','shiftUp','pause','camera','shiftUp']);});
test('disconnect returns neutral controls',()=>{let pads=[makePad()];const c=createGamepadController({getGamepads:()=>pads});assert.equal(c.poll().active,true);pads=[];const v=c.poll();assert.equal(v.active,false);assert.equal(v.throttle,0);assert.equal(v.steer,0);assert.equal(c.connected,false);});
test('malformed axes and button values remain finite',()=>{const v=sampleGamepad({axes:[NaN,Infinity],buttons:[{pressed:false,value:NaN}]});for(const x of [v.steer,v.throttle,v.brake])assert.ok(Number.isFinite(x));});

test('boost face button does not act as an accelerator',()=>{
 const p=makePad({buttons:{2:{pressed:true,value:1}}});
 const v=sampleGamepad(p,0);assert.equal(v.boost,true);assert.equal(v.throttle,0);
});

test('haptic feedback is bounded and rate-limited',()=>{
 let time=1000,calls=[];const pad=makePad();pad.vibrationActuator={playEffect:(type,options)=>{calls.push({type,options});return Promise.resolve();},reset:()=>{}};
 const c=createGamepadController({getGamepads:()=>[pad],now:()=>time});c.poll();
 c.updateHaptics(.016,{slipAngle:9,surface:'gravel',boost:true,airborne:true});
 c.updateHaptics(.016,{slipAngle:9,surface:'gravel',boost:true,airborne:true});
 assert.equal(calls.length,1);assert.equal(calls[0].type,'dual-rumble');
 assert.ok(calls[0].options.strongMagnitude<=.72);assert.ok(calls[0].options.weakMagnitude<=.396);
 time+=110;c.updateHaptics(.016,{slipAngle:9,boost:true});
 assert.equal(calls.length,2);
});
