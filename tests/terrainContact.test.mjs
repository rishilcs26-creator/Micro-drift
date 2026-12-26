import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleTerrainHeight} from '../src/terrainContact.js';
import {solveFourWheelContacts} from '../src/wheelContactPhysics.js';
test('terrain profile is deterministic, finite and bounded for every surface sample',()=>{
 for(const surface of ['asphalt','paper','wood','cardboard','cloth','metal'])for(const [x,z] of [[0,0],[17.2,-8.4],[-120,91]]){
  const h=sampleTerrainHeight(x,z,surface);assert.ok(Number.isFinite(h));assert.equal(h,sampleTerrainHeight(x,z,surface));assert.ok(Math.abs(h)<.03);
 }
});
test('rough surface produces independent wheel heights and valid contact normals',()=>{
 const contacts=solveFourWheelContacts({x:3.1,z:-2.4,yaw:.4,height:0},{terrainHeightAt:(x,z)=>sampleTerrainHeight(x,z,'cardboard')});
 assert.equal(contacts.length,4);assert.ok(new Set(contacts.map(c=>c.height)).size>1);
 assert.ok(contacts.every(c=>c.normalY>.99&&c.normalY<=1));
});
test('smooth asphalt profile has less variation than rough cloth profile',()=>{
 const spread=surface=>{const c=solveFourWheelContacts({x:2.4,z:4.7,yaw:.7,height:0},{terrainHeightAt:(x,z)=>sampleTerrainHeight(x,z,surface)});return Math.max(...c.map(x=>x.height))-Math.min(...c.map(x=>x.height));};
 assert.ok(spread('cloth')>spread('asphalt'));
});
