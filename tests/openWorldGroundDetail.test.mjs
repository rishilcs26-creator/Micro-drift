import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGroundDetailConfig} from '../src/openWorldGroundDetail.js';

test('ground detail exposes ordered world-space scales with stable defaults',()=>{
 const config=createOpenWorldGroundDetailConfig();
 assert.deepEqual(config,{macroScale:.018,mesoScale:.115,microScale:.72});
 assert.ok(Object.isFrozen(config));
 assert.ok(config.macroScale<config.mesoScale&&config.mesoScale<config.microScale);
});
test('ground detail accepts bounded custom scales',()=>{
 assert.deepEqual(createOpenWorldGroundDetailConfig({macroScale:.01,mesoScale:.08,microScale:.6}),{macroScale:.01,mesoScale:.08,microScale:.6});
});
test('ground detail rejects non-finite, non-positive, excessive and unordered scales',()=>{
 for(const value of [0,-1,NaN,Infinity,8.1])assert.throws(()=>createOpenWorldGroundDetailConfig({macroScale:value}));
 assert.throws(()=>createOpenWorldGroundDetailConfig({macroScale:.2,mesoScale:.1,microScale:.7}),/increase/);
});
