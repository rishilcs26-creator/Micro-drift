import test from 'node:test';import assert from 'node:assert/strict';
import {distanceToRoadEnvelope,minimumRoadEnvelopeDistance,isOutsideRoadEnvelopes} from '../src/openWorldRoadSafety.js';
const horizontal={x:0,z:0,yaw:0,length:100,width:10};
test('oriented road rectangle reports zero inside asphalt and exact shoulder clearance',()=>{
 assert.equal(distanceToRoadEnvelope(0,0,horizontal),0);
 assert.equal(distanceToRoadEnvelope(0,7,horizontal),2);
 assert.equal(distanceToRoadEnvelope(0,56,horizontal),6);
 assert.ok(Math.abs(distanceToRoadEnvelope(8,56,horizontal)-Math.hypot(6,3))<1e-9);
});
test('rotated road envelopes preserve local longitudinal and lateral axes',()=>{
 const diagonal={x:20,z:-15,yaw:Math.PI/4,length:80,width:12};
 const side= {x:20+Math.cos(Math.PI/4)*10,z:-15-Math.sin(Math.PI/4)*10};
 assert.equal(distanceToRoadEnvelope(side.x,side.z,diagonal),4);
});
test('junctions use the nearest complete road envelope and invalid roads are ignored',()=>{
 const vertical={x:30,z:0,yaw:Math.PI/2,length:80,width:8};
 assert.equal(minimumRoadEnvelopeDistance(30,0,[horizontal,vertical]),0);
 assert.equal(minimumRoadEnvelopeDistance(0,20,[null,{x:NaN,z:0,yaw:0,length:10,width:5}]),Infinity);
 assert.equal(isOutsideRoadEnvelopes(0,7,[horizontal],1),true);
 assert.equal(isOutsideRoadEnvelopes(0,7,[horizontal],3),false);
 assert.throws(()=>isOutsideRoadEnvelopes(0,0,[horizontal],-1),RangeError);
});
