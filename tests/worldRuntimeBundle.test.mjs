import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldRuntimeBundle} from '../src/worldRuntimeBundle.js';
function fixture(){
 const calls=[],scene={id:'scene'};
 const terrain={mapId:'agumbe',heightAt:()=>12,disposed:false,dispose(){if(this.disposed)return false;this.disposed=true;calls.push('terrain');return true;}};
 const collision={mapId:'agumbe',disposed:false,queryReady(){return !this.disposed;},dispose(){if(this.disposed)return false;this.disposed=true;calls.push('collision');return true;}};
 return {calls,scene,terrain,collision};
}
test('runtime bundle validates and exposes one ready destination identity',()=>{const f=fixture(),bundle=createWorldRuntimeBundle({mapId:'agumbe',...f});assert.equal(bundle.ready,true);assert.equal(bundle.scene,f.scene);assert.equal(bundle.terrain,f.terrain);assert.equal(bundle.collision,f.collision);});
test('runtime bundle rejects mismatched or incomplete subsystem ownership',()=>{const f=fixture();assert.throws(()=>createWorldRuntimeBundle({mapId:'bigsur',...f}),/matching terrain/);assert.throws(()=>createWorldRuntimeBundle({mapId:'agumbe',scene:f.scene,terrain:f.terrain}),/matching collision/);});
test('runtime bundle disposes collision and terrain once and becomes unready',()=>{const f=fixture(),bundle=createWorldRuntimeBundle({mapId:'agumbe',...f});assert.equal(bundle.dispose(),true);assert.equal(bundle.dispose(),false);assert.deepEqual(f.calls,['collision','terrain']);assert.equal(bundle.ready,false);});
