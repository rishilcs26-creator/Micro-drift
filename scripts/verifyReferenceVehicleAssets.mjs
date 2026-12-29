import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const REFERENCE_GLB_ASSETS=Object.freeze([
 {id:'timeAttack',file:'16d1b78d2c3e85729a66d387da247ff0.glb',minimumBytes:21993264},
 {id:'outlaw',file:'5c17883cf70517e0ec16e0fef96c1622.glb',minimumBytes:43857800},
 {id:'kei',file:'3d286c81-54f0-488d-9c09-c9168e8a3a47_0.glb',minimumBytes:20634072},
 {id:'jdm',file:'7b8515936074d45929f7c5eb3c9fba41.glb',minimumBytes:23296660}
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
   if(!inspection.valid)return {...asset,path,present:true,valid:false,...inspection};
   if(buffer.length<asset.minimumBytes)return {...asset,path,present:true,valid:false,reason:'unexpectedly-small',...inspection};
   return {...asset,path,present:true,...inspection};
  }catch(error){
   return {...asset,path,present:false,valid:false,reason:error?.code==='ENOENT'?'missing':'read-error'};
  }
 });
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const results=verifyReferenceVehicleAssets();
 for(const item of results)console.log(`${item.valid?'OK':'MISSING/INVALID'} ${item.id}: ${item.file}${item.bytes?` (${item.bytes} bytes)`:''}${item.reason?` — ${item.reason}`:''}`);
 const ready=results.every(item=>item.valid);
 console.log(ready?'All four supplied vehicle assets are present and structurally valid.':'Vehicle asset package is incomplete; procedural fallback remains necessary.');
 if(!ready)process.exitCode=1;
}
