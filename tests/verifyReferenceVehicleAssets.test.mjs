import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectGLBBuffer,verifyReferenceVehicleAssets,REFERENCE_GLB_ASSETS} from '../scripts/verifyReferenceVehicleAssets.mjs';

function glb(length=12){
 const data=Buffer.alloc(length);
 data.write('glTF',0,'ascii');data.writeUInt32LE(2,4);data.writeUInt32LE(length,8);
 return data;
}

test('GLB readiness validator accepts a valid GLB 2.0 header and exact length',()=>{
 assert.deepEqual(inspectGLBBuffer(glb()),{valid:true,version:2,bytes:12});
});

test('GLB readiness validator rejects truncated, wrong-magic, wrong-version and mismatched files',()=>{
 assert.equal(inspectGLBBuffer(Buffer.alloc(8)).reason,'truncated-header');
 const wrongMagic=glb();wrongMagic.write('NOPE',0,'ascii');
 assert.equal(inspectGLBBuffer(wrongMagic).reason,'invalid-magic');
 const wrongVersion=glb();wrongVersion.writeUInt32LE(1,4);
 assert.equal(inspectGLBBuffer(wrongVersion).reason,'unsupported-version');
 const wrongLength=glb();wrongLength.writeUInt32LE(99,8);
 assert.equal(inspectGLBBuffer(wrongLength).reason,'length-mismatch');
});

test('asset readiness report identifies missing user-supplied files without claiming they are installed',()=>{
 const root=mkdtempSync(join(tmpdir(),'macro-drift-assets-'));
 try{
  const results=verifyReferenceVehicleAssets(root,REFERENCE_GLB_ASSETS.map(asset=>({...asset,minimumBytes:12})));
  assert.equal(results.length,4);
  assert.ok(results.every(item=>!item.present&&!item.valid&&item.reason==='missing'));
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('asset readiness report accepts all four exact GLB files when staged',()=>{
 const root=mkdtempSync(join(tmpdir(),'macro-drift-assets-'));
 try{
  mkdirSync(join(root,'models'));
  for(const asset of REFERENCE_GLB_ASSETS)writeFileSync(join(root,'models',asset.file),glb(asset.minimumBytes));
  const results=verifyReferenceVehicleAssets(root,REFERENCE_GLB_ASSETS.map(asset=>({...asset,minimumBytes:12})));
  assert.ok(results.every(item=>item.valid));
  assert.deepEqual(results.map(item=>item.bytes),REFERENCE_GLB_ASSETS.map(item=>item.minimumBytes));
 }finally{rmSync(root,{recursive:true,force:true});}
});
