import test from 'node:test';
import assert from 'node:assert/strict';
import {buildVehicleFenderFlareData} from '../src/vehicleFenderFlare.js';

test('widebody flare forms a smooth curved arch strip rather than a rectangular block',()=>{
 const data=buildVehicleFenderFlareData({side:1,wheelZ:.68,segments:32});
 assert.equal(data.vertexCount,66);
 assert.equal(data.positions.length,198);
 assert.equal(data.indices.length,192);
 const points=[];
 for(let i=0;i<=32;i++){
  const offset=i*6;
  points.push([data.positions[offset],data.positions[offset+1],data.positions[offset+2]]);
 }
 assert.ok(points[0][1] < .31);
 assert.ok(points[16][1] > .62);
 assert.ok(points[32][1] < .31);
 assert.ok(points[0][2] > points[32][2]);
 assert.ok(points.every(point=>point.every(Number.isFinite)));
});

test('left and right flares mirror across the vehicle centreline',()=>{
 const left=buildVehicleFenderFlareData({side:-1,wheelZ:-.68});
 const right=buildVehicleFenderFlareData({side:1,wheelZ:-.68});
 for(let i=0;i<left.positions.length;i+=3){
  assert.ok(Math.abs(left.positions[i]+right.positions[i])<1e-6);
  assert.ok(Math.abs(left.positions[i+1]-right.positions[i+1])<1e-6);
  assert.ok(Math.abs(left.positions[i+2]-right.positions[i+2])<1e-6);
 }
});

test('fender flare builder rejects invalid geometry settings',()=>{
 assert.throws(()=>buildVehicleFenderFlareData({side:0}),TypeError);
 assert.throws(()=>buildVehicleFenderFlareData({innerRadius:.5,outerRadius:.4}),TypeError);
 assert.throws(()=>buildVehicleFenderFlareData({segments:4}),TypeError);
});

test('fender arch face winding points outward on both vehicle sides',()=>{
 for(const side of [-1,1]){
  const data=buildVehicleFenderFlareData({side});
  const [a,b,c]=[data.indices[0],data.indices[1],data.indices[2]];
  const p=data.positions;
  const ax=p[a*3],ay=p[a*3+1],az=p[a*3+2];
  const abx=p[b*3]-ax,aby=p[b*3+1]-ay,abz=p[b*3+2]-az;
  const acx=p[c*3]-ax,acy=p[c*3+1]-ay,acz=p[c*3+2]-az;
  const normalX=aby*acz-abz*acy;
  assert.equal(Math.sign(normalX),side);
 }
});
