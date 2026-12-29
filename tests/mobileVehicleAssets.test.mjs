import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createMobileVehicleAssets} from '../scripts/createMobileVehicleAssets.mjs';
import {REFERENCE_GLB_ASSETS} from '../scripts/verifyReferenceVehicleAssets.mjs';

function glb(bytes){
 const buffer=Buffer.alloc(bytes);
 buffer.write('glTF',0,'ascii');buffer.writeUInt32LE(2,4);buffer.writeUInt32LE(bytes,8);
 return buffer;
}

test('mobile LOD generation preserves originals and accepts valid smaller GLBs',()=>{
 const root=mkdtempSync(join(tmpdir(),'macro-drift-mobile-lod-'));
 const source=join(root,'source'),output=join(root,'mobile');mkdirSync(source);
 try{
  for(const asset of REFERENCE_GLB_ASSETS)writeFileSync(join(source,asset.file),glb(4096));
  const results=createMobileVehicleAssets(source,output,{run(_command,args){
   writeFileSync(args[2],glb(2048));return {status:0,stderr:''};
  }});
  assert.equal(results.length,4);
  assert.ok(results.every(item=>item.geometryReduced&&item.mobileBytes===2048));
  assert.equal(readFileSync(join(source,REFERENCE_GLB_ASSETS[0].file)).length,4096);
  const manifest=JSON.parse(readFileSync(join(output,'manifest.json'),'utf8'));
  assert.equal(Object.keys(manifest.vehicles).length,4);
  assert.ok(Object.values(manifest.vehicles).every(item=>item.geometryReduced===true));
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('failed or non-reducing simplification falls back to the intact source GLB',()=>{
 const root=mkdtempSync(join(tmpdir(),'macro-drift-mobile-fallback-'));
 const source=join(root,'source'),output=join(root,'mobile');mkdirSync(source);
 try{
  for(const asset of REFERENCE_GLB_ASSETS)writeFileSync(join(source,asset.file),glb(4096));
  const results=createMobileVehicleAssets(source,output,{run(){return {status:1,stderr:'simplifier unavailable'};}});
  assert.equal(results.length,4);
  assert.ok(results.every(item=>!item.geometryReduced&&item.mobileBytes===4096));
  assert.deepEqual(readFileSync(join(output,REFERENCE_GLB_ASSETS[0].file)),glb(4096));
  const manifest=JSON.parse(readFileSync(join(output,'manifest.json'),'utf8'));
  assert.ok(Object.values(manifest.vehicles).every(item=>item.geometryReduced===false));
 }finally{rmSync(root,{recursive:true,force:true});}
});
