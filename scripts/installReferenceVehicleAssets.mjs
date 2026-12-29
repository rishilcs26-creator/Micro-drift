import {createHash} from 'node:crypto';
import {copyFileSync,existsSync,mkdirSync,readFileSync,renameSync,rmSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectGLBBuffer,REFERENCE_GLB_ASSETS} from './verifyReferenceVehicleAssets.mjs';

function digest(buffer){return createHash('sha256').update(buffer).digest('hex');}

/**
 * Copy the exact supplied GLBs into public/models after checking GLB 2.0,
 * exact byte size and pinned SHA-256. Existing matching files are idempotent;
 * conflicting files are never silently overwritten.
 */
export function installReferenceVehicleAssets(sourceDirectory,publicDirectory,assets=REFERENCE_GLB_ASSETS){
 const source=resolve(sourceDirectory),destination=resolve(publicDirectory,'models');
 mkdirSync(destination,{recursive:true});
 const results=[];
 for(const asset of assets){
  const sourcePath=join(source,asset.file);
  if(!existsSync(sourcePath))throw new Error(`Missing source asset: ${asset.file}`);
  const buffer=readFileSync(sourcePath);
  const inspection=inspectGLBBuffer(buffer);
  if(!inspection.valid)throw new Error(`Invalid source GLB ${asset.file}: ${inspection.reason}`);
  if(buffer.length!==asset.minimumBytes)throw new Error(`Unexpected byte size for ${asset.file}: ${buffer.length}`);
  const sha256=digest(buffer);
  if(asset.sha256&&sha256!==asset.sha256)throw new Error(`SHA-256 mismatch for source asset ${asset.file}`);
  const targetPath=join(destination,basename(asset.file));
  if(existsSync(targetPath)){
   const existing=readFileSync(targetPath);
   if(digest(existing)!==sha256)throw new Error(`Refusing to overwrite different installed asset: ${asset.file}`);
   results.push({id:asset.id,file:asset.file,installed:false,alreadyPresent:true,bytes:buffer.length,sha256});
   continue;
  }
  const temporaryPath=join(destination,`.${asset.file}.installing`);
  try{
   copyFileSync(sourcePath,temporaryPath);
   renameSync(temporaryPath,targetPath);
  }finally{
   rmSync(temporaryPath,{force:true});
  }
  results.push({id:asset.id,file:asset.file,installed:true,alreadyPresent:false,bytes:buffer.length,sha256});
 }
 return results;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const source=process.argv[2];
 const destination=process.argv[3]||resolve(process.cwd(),'public');
 if(!source){
  console.error('Usage: node scripts/installReferenceVehicleAssets.mjs <source-directory> [public-directory]');
  process.exitCode=2;
 }else{
  try{
   for(const result of installReferenceVehicleAssets(source,destination)){
    console.log(`${result.installed?'INSTALLED':'VERIFIED'} ${result.id}: ${result.file} (${result.bytes} bytes)`);
   }
   console.log('All four supplied vehicle GLBs are installed or already match the pinned originals.');
  }catch(error){
   console.error(error.message);
   process.exitCode=1;
  }
 }
}
