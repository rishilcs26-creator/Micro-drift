import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {installReferenceVehicleAssets} from '../scripts/installReferenceVehicleAssets.mjs';

function glb(length=12){
 const data=Buffer.alloc(length);
 data.write('glTF',0,'ascii');data.writeUInt32LE(2,4);data.writeUInt32LE(length,8);
 return data;
}
function fixtureAssets(){
 const buffer=glb();
 return [{id:'test-car',file:'test-car.glb',minimumBytes:buffer.length,sha256:createHash('sha256').update(buffer).digest('hex')}];
}
function setup(){
 const root=mkdtempSync(join(tmpdir(),'macro-drift-install-'));
 const source=join(root,'source'),publicDir=join(root,'public');
 mkdirSync(source);
 return {root,source,publicDir};
}

test('installer copies a verified exact GLB into public/models',()=>{
 const env=setup(),assets=fixtureAssets();
 try{
  writeFileSync(join(env.source,assets[0].file),glb());
  const result=installReferenceVehicleAssets(env.source,env.publicDir,assets);
  assert.equal(result[0].installed,true);
  assert.deepEqual(readFileSync(join(env.publicDir,'models',assets[0].file)),glb());
 }finally{rmSync(env.root,{recursive:true,force:true});}
});

test('installer is idempotent when the installed file already matches',()=>{
 const env=setup(),assets=fixtureAssets();
 try{
  writeFileSync(join(env.source,assets[0].file),glb());
  installReferenceVehicleAssets(env.source,env.publicDir,assets);
  const result=installReferenceVehicleAssets(env.source,env.publicDir,assets);
  assert.equal(result[0].installed,false);
  assert.equal(result[0].alreadyPresent,true);
 }finally{rmSync(env.root,{recursive:true,force:true});}
});

test('installer refuses to overwrite a different existing vehicle model',()=>{
 const env=setup(),assets=fixtureAssets();
 try{
  writeFileSync(join(env.source,assets[0].file),glb());
  mkdirSync(join(env.publicDir,'models'),{recursive:true});
  writeFileSync(join(env.publicDir,'models',assets[0].file),Buffer.from('different'));
  assert.throws(()=>installReferenceVehicleAssets(env.source,env.publicDir,assets),/Refusing to overwrite/);
 }finally{rmSync(env.root,{recursive:true,force:true});}
});

test('installer rejects a source file whose checksum does not match the pinned original',()=>{
 const env=setup(),assets=fixtureAssets();
 try{
  writeFileSync(join(env.source,assets[0].file),glb());
  assets[0].sha256='0'.repeat(64);
  assert.throws(()=>installReferenceVehicleAssets(env.source,env.publicDir,assets),/SHA-256 mismatch/);
  assert.equal(existsSync(join(env.publicDir,'models',assets[0].file)),false);
 }finally{rmSync(env.root,{recursive:true,force:true});}
});

test('installer rejects missing and malformed GLB source files',()=>{
 const env=setup(),assets=fixtureAssets();
 try{
  assert.throws(()=>installReferenceVehicleAssets(env.source,env.publicDir,assets),/Missing source asset/);
  writeFileSync(join(env.source,assets[0].file),Buffer.from('not a GLB'));
  assert.throws(()=>installReferenceVehicleAssets(env.source,env.publicDir,assets),/Invalid source GLB/);
 }finally{rmSync(env.root,{recursive:true,force:true});}
});

test('installer preflights the full set before copying any vehicle',()=>{
 const env=setup(),first=fixtureAssets()[0],secondBuffer=glb(16);
 const assets=[first,{id:'second-car',file:'second-car.glb',minimumBytes:secondBuffer.length,sha256:'0'.repeat(64)}];
 try{
  writeFileSync(join(env.source,first.file),glb());
  writeFileSync(join(env.source,assets[1].file),secondBuffer);
  assert.throws(()=>installReferenceVehicleAssets(env.source,env.publicDir,assets),/SHA-256 mismatch/);
  assert.equal(existsSync(join(env.publicDir,'models',first.file)),false);
 }finally{rmSync(env.root,{recursive:true,force:true});}
});
