import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const REFERENCE_GLB_ASSETS=Object.freeze([
 {id:'timeAttack',file:'16d1b78d2c3e85729a66d387da247ff0.glb',minimumBytes:21993264,sha256:'f1cc33c02710eec3a7f88262441466f9c2cc212f3c2fffa117bf50ca0351477a'},
 {id:'outlaw',file:'5c17883cf70517e0ec16e0fef96c1622.glb',minimumBytes:43857800,sha256:'a7f291d36d4aa2ce550901c737418c89fecb1970a725e3f61d6cd44aa646d0e6'},
 {id:'kei',file:'3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',minimumBytes:20634072,sha256:'5940ac20aa42a2c078c5ecaa8deebd69eb14f0d1c4e7d3d92134adefd42fab02'},
 {id:'jdm',file:'7b8515936074d45929f7c5eb3c9fba41.glb',minimumBytes:23296660,sha256:'89ed7668ee600592ca25a152ad1c5459631218dee1618921142213f5fac4415a'}
]);

export function inspectGLBBuffer(buffer){
 if(!Buffer.isBuffer(buffer)||buffer.length<12)return {valid:false,reason:'truncated-header'};
 const magic=buffer.toString('ascii',0,4);
 const version=buffer.readUInt32LE(4);
 const declaredLength=buffer.readUInt32LE(8);
 if(magic!=='glTF')return {valid:false,reason:'invalid-magic'};
 if(version!==2)return {valid:false,reason:'unsupported-version',version};
 if(declaredLength!==buffer.length)return {valid:false,reason:'length-mismatch',declaredLength,actualLength:buffer.length};
 return {valid:true,version,bytes:buffer.length};
}

export function verifyReferenceVehicleAssets(publicDirectory=resolve(process.cwd(),'public'),assets=REFERENCE_GLB_ASSETS){
 return assets.map(asset=>{
  const path=resolve(publicDirectory,'models',asset.file);
  try{
   const buffer=readFileSync(path);
   const inspection=inspectGLBBuffer(buffer);
   if(!inspection.valid)return {...asset,path,present:true,...inspection,valid:false};
   if(buffer.length<asset.minimumBytes)return {...asset,path,present:true,...inspection,valid:false,reason:'unexpectedly-small'};
   const sha256=createHash('sha256').update(buffer).digest('hex');
   if(asset.sha256&&sha256!==asset.sha256)return {...asset,path,present:true,...inspection,valid:false,reason:'checksum-mismatch',sha256};
   return {...asset,path,present:true,sha256,...inspection};
  }catch(error){
   return {...asset,path,present:false,valid:false,reason:error?.code==='ENOENT'?'missing':'read-error'};
  }
 });
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const publicDirectory=process.argv[2]||resolve(process.cwd(),'public');
 const results=verifyReferenceVehicleAssets(publicDirectory);
 for(const item of results)console.log(`${item.valid?'OK':'MISSING/INVALID'} ${item.id}: ${item.file}${item.bytes?` (${item.bytes} bytes)`:''}${item.reason?` — ${item.reason}`:''}`);
 const ready=results.every(item=>item.valid);
 console.log(ready?'All four supplied vehicle assets match their GLB structure, size and SHA-256 manifest.':'Vehicle asset package is incomplete or does not match the supplied originals; procedural fallback remains necessary.');
 if(!ready)process.exitCode=1;
}
