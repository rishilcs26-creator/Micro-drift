import test from 'node:test';
import assert from 'node:assert/strict';
import {updatePCShadowFocus} from '../src/pcShadowFocus.js';
function mockLight(){
 const camera={updateProjectionMatrix(){this.updated=true;}};
 return {position:{x:-380,y:520,z:300,set(x,y,z){this.x=x;this.y=y;this.z=z;}},target:{position:{x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}}},shadow:{camera,mapSize:{x:2048,y:2048},needsUpdate:false}};
}
test('PC shadow camera follows the vehicle while preserving sun direction',()=>{
 const light=mockLight();assert.equal(updatePCShadowFocus(light,{x:40,y:2,z:-25}),true);
 assert.equal(light.target.position.x,40);assert.equal(light.target.position.y,2);assert.equal(light.target.position.z,-25);
 assert.equal(light.position.x,-340);assert.equal(light.position.y,522);assert.equal(light.position.z,275);
 assert.equal(light.shadow.camera.updated,true);assert.equal(light.shadow.needsUpdate,true);
});
test('shadow focus snaps to texel increments to reduce shimmer',()=>{
 const light=mockLight();updatePCShadowFocus(light,{x:1,y:0,z:1});
 const first=light.target.position.x;updatePCShadowFocus(light,{x:1.01,y:0,z:1.01});
 assert.equal(light.target.position.x,first);assert.equal(light.target.position.z,first);
});
test('invalid light or position is safely ignored',()=>{
 assert.equal(updatePCShadowFocus(null,{x:0,y:0,z:0}),false);
 assert.equal(updatePCShadowFocus(mockLight(),null),false);
});
test('shadow coverage remains within configured bounds',()=>{
 const light=mockLight();updatePCShadowFocus(light,{x:0,y:0,z:0},{halfExtent:900});
 assert.equal(light.shadow.camera.left,-320);assert.equal(light.shadow.camera.right,320);
});
