import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {buildTrackRibbon} from '../src/trackRibbon.js';

const triangleArea=(a,b,c)=>{
 const abx=b[0]-a[0],abz=b[2]-a[2],acx=c[0]-a[0],acz=c[2]-a[2];
 return Math.abs(abx*acz-abz*acx)*.5;
};

test('every destination ribbon produces finite, non-degenerate road triangles',()=>{
 let ribbonCount=0,triangleCount=0;
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  for(const ribbon of layout.ribbons){
   const mesh=buildTrackRibbon(ribbon.points,ribbon.width,ribbon.closed);
   assert.ok(mesh.positions.length>=12,map.name+' ribbon has vertices');
   assert.ok(mesh.indices.length>=6&&mesh.indices.length%3===0,map.name+' ribbon has triangles');
   assert.ok(mesh.positions.every(Number.isFinite),map.name+' ribbon positions are finite');
   assert.ok(mesh.uvs.every(Number.isFinite),map.name+' ribbon UVs are finite');
   for(let i=0;i<mesh.indices.length;i+=3){
    const a=mesh.indices[i]*3,b=mesh.indices[i+1]*3,c=mesh.indices[i+2]*3;
    const area=triangleArea(mesh.positions.slice(a,a+3),mesh.positions.slice(b,b+3),mesh.positions.slice(c,c+3));
    assert.ok(area>1e-5,map.name+' '+ribbon.kind+' contains a degenerate road triangle at index '+i);
    triangleCount++;
   }
   ribbonCount++;
  }
 }
 assert.ok(ribbonCount>1000,'all regional and settlement ribbons are audited');
 assert.ok(triangleCount>10000,'road mesh triangle coverage is substantial');
});
