import test from 'node:test';
import assert from 'node:assert/strict';
import {deriveVehiclePBRDetailPixels} from '../src/vehiclePBRDetailMaps.js';

test('derives neutral tangent normals and bounded paint roughness from a flat albedo',()=>{
 const rgba=new Uint8Array(4*4*4);
 for(let i=0;i<16;i++){rgba[i*4]=120;rgba[i*4+1]=120;rgba[i*4+2]=120;rgba[i*4+3]=255;}
 const result=deriveVehiclePBRDetailPixels(rgba,4,4);
 assert.ok(result);
 assert.equal(result.normal.length,rgba.length);
 assert.equal(result.roughness.length,rgba.length);
 for(let i=0;i<rgba.length;i+=4){
  assert.ok(Math.abs(result.normal[i]-128)<=1);
  assert.ok(Math.abs(result.normal[i+1]-128)<=1);
  assert.equal(result.normal[i+2],255);
  assert.ok(result.roughness[i]>=173&&result.roughness[i]<=250);
  assert.equal(result.roughness[i+3],255);
 }
});

test('surface transitions create finite normal variation without unbounded roughness',()=>{
 const width=5,height=5,rgba=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=(y*width+x)*4,value=x<2?30:220;
  rgba[p]=value;rgba[p+1]=value;rgba[p+2]=value;rgba[p+3]=255;
 }
 const result=deriveVehiclePBRDetailPixels(rgba,width,height);
 assert.ok(result);
 const normals=[];
 const roughness=[];
 for(let i=0;i<result.normal.length;i+=4){normals.push(result.normal[i]);roughness.push(result.roughness[i]);}
 assert.ok(Math.max(...normals)-Math.min(...normals)>10);
 assert.ok(roughness.every(value=>value>=173&&value<=250));
});

test('rejects invalid image buffers and dimensions safely',()=>{
 assert.equal(deriveVehiclePBRDetailPixels(null,4,4),null);
 assert.equal(deriveVehiclePBRDetailPixels(new Uint8Array(8),4,4),null);
 assert.equal(deriveVehiclePBRDetailPixels(new Uint8Array(64),1,4),null);
});
