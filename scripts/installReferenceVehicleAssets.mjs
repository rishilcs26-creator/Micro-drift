import {createHash} from 'node:crypto';
import {copyFileSync,existsSync,mkdirSync,readFileSync,renameSync,rmSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectGLBBuffer,REFERENCE_GLB_ASSETS} from './verifyReferenceVehicleAssets.mjs';

function digest(buffer){return createHash('sha256').update(buffer).digest('hex');}

/**
 * Validate the complete source set and every existing destination before writing.
 * Newly copied files are rolled back if a later filesystem operation fails.
 */
export function installReferenceVehicleAssets(sourceDirectory,publicDirectory,assets=REFERENCE_GLB_ASSETS){
 const source=resolve(sourceDirectory),destination=resolve(publicDirectory,'models');
 const plan=[];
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
  const alreadyPresent=existsSync(targetPath);
  if(alreadyPresent&&digest(readFileSync(targetPath))!==sha256)
   throw new Error(`Refusing to overwrite different installed asset: ${asset.file}`);
  plan.push({asset,sourcePath,targetPath,bytes:buffer.length,sha256,alreadyPresent});
 }
 mkdirSync(destination,{recursive:true});
 const installed=[];
 try{
  for(const item of plan){
   if(item.alreadyPresent)continue;
   const temporaryPath=join(destination,`.${item.asset.file}.installing`);
   try{
    copyFileSync(item.sourcePath,temporaryPath);
    renameSync(temporaryPath,item.targetPath);
    installed.push(item.targetPath);
   }finally{rmSync(temporaryPath,{force:true});}
  }
 }catch(error){
  for(const path of installed)rmSync(path,{force:true});
  throw error;
 }
 return plan.map(({asset,bytes,sha256,alreadyPresent})=>({
  id:asset.id,file:asset.file,installed:!alreadyPresent,alreadyPresent,bytes,sha256
 }));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const source=process.argv[2];
 const destination=process.argv[3]||resolve(process.cwd(),'public');
 if(!source){
  console.error('Usage: node scripts/installReferenceVehicleAssets.mjs <source-directory> [public-directory]');
  process.exitCode=2;
 }else{
  try{
   for(const result of installReferenceVehicleAssets(source,destination))
    console.log(`${result.installed?'INSTALLED':'VERIFIED'} ${result.id}: ${result.file} (${result.bytes} bytes)`);
   console.log('All four supplied vehicle GLBs are installed or already match the pinned originals.');
  }catch(error){
   console.error(error.message);
   process.exitCode=1;
  }
 }
}
