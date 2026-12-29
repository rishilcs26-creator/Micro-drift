import test from 'node:test';import assert from 'node:assert/strict';import {loadGarageSave,saveGarageSave} from '../src/garagePersistence.js';
const ids=['timeAttack','outlaw','kei','jdm'],defaults=Object.fromEntries(ids.map(id=>[id,{tires:'street',engine:'stock'}]));
function store(initial=null){let v=initial;return {getItem:()=>v,setItem:(_k,n)=>v=n};}
test('garage save restores independent builds and all four tyre conditions per car',()=>{const s=store(),v=loadGarageSave(s,ids,defaults);v.timeAttack.build.tires='slick';v.timeAttack.tireCondition=[.9,.8,.7,.6];v.kei.tireCondition=[.4,.5,.6,.7];assert.equal(saveGarageSave(v,s,ids,defaults),true);const r=loadGarageSave(s,ids,defaults);assert.equal(r.timeAttack.build.tires,'slick');assert.deepEqual(r.timeAttack.tireCondition,[.9,.8,.7,.6]);assert.deepEqual(r.kei.tireCondition,[.4,.5,.6,.7]);assert.deepEqual(r.outlaw.tireCondition,[1,1,1,1]);});
test('garage save sanitizes malformed, missing and out-of-range wheel data',()=>{const s=store(JSON.stringify({version:1,vehicles:{timeAttack:{build:{tires:'drift'},tireCondition:[-.5,1.4,'bad',null]},outlaw:{build:[],tireCondition:'bad'}}}));const r=loadGarageSave(s,ids,defaults);assert.deepEqual(r.timeAttack.tireCondition,[0,1,1,1]);assert.deepEqual(r.outlaw.tireCondition,[1,1,1,1]);assert.deepEqual(r.outlaw.build,defaults.outlaw);assert.deepEqual(r.kei.tireCondition,[1,1,1,1]);});
test('garage save safely handles corrupt JSON and denied storage',()=>{assert.deepEqual(loadGarageSave(store('{broken'),ids,defaults).jdm.tireCondition,[1,1,1,1]);const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};assert.deepEqual(loadGarageSave(blocked,ids,defaults).timeAttack.build,defaults.timeAttack);assert.equal(saveGarageSave({},blocked,ids,defaults),false);});
test('garage save persists four-wheel tyre temperatures and clamps malformed values',()=>{const s=store(),v=loadGarageSave(s,ids,defaults);v.timeAttack.tireTemperature=[44,58,76,91];v.kei.tireTemperature=[200,NaN,-4,22];assert.equal(saveGarageSave(v,s,ids,defaults),true);const r=loadGarageSave(s,ids,defaults);assert.deepEqual(r.timeAttack.tireTemperature,[44,58,76,91]);assert.deepEqual(r.kei.tireTemperature,[180,22,15,22]);});

test('untouched legacy Kei factory setup migrates the protruding half-cage to off without changing custom builds',()=>{
 const defaults={
  kei:{bodyKit:'widebody',engine:'streetTurbo',rollCage:'off'},
  timeAttack:{bodyKit:'stock',engine:'stock',rollCage:'off'},
  outlaw:{bodyKit:'stock',engine:'stock',rollCage:'off'},
  jdm:{bodyKit:'stock',engine:'stock',rollCage:'off'}
 };
 const legacy=store(JSON.stringify({version:1,vehicles:{
  kei:{build:{bodyKit:'widebody',engine:'streetTurbo',rollCage:'half'}},
  timeAttack:{build:{bodyKit:'stock',engine:'stock',rollCage:'off'}}
 }}));
 const migrated=loadGarageSave(legacy,ids,defaults);
 assert.equal(migrated.kei.build.rollCage,'off');
 const custom=store(JSON.stringify({version:1,vehicles:{
  kei:{build:{bodyKit:'stock',engine:'streetTurbo',rollCage:'half'}}
 }}));
 assert.equal(loadGarageSave(custom,ids,defaults).kei.build.rollCage,'half');
});
