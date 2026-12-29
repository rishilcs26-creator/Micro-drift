import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {inspectGLBBuffer,REFERENCE_GLB_ASSETS} from './verifyReferenceVehicleAssets.mjs';

/**
 * Builds separate, lossy mobile geometry LODs from the pinned source GLBs.
 * Original PC hero assets are never modified. If simplification fails for an
 * individual model, the original is copied as a safe visual fallback.
 */
export function createMobileVehicleAssets(sourceDirectory,outputDirectory,{run=spawnSync}={}) {
 const source=resolve(sourceDirectory),output=resolve(outputDirectory);
 mkdirSync(output,{recursive:true});
 const results=[];
 for(const asset of REFERENCE_GLB_ASSETS){
  const input=join(source,asset.file),target=join(output,basename(asset.file));
  const original=readFileSync(input);
  const sourceCheck=inspectGLBBuffer(original);
  if(!sourceCheck.valid)throw new Error('Invalid source GLB '+asset.file+': '+sourceCheck.reason);
  const optimized=run('gltf-transform',['simplify',input,target,'--ratio','0.35','--error','0.005'],{encoding:'utf8',stdio:'pipe'});
  let usedSimplified=false,warning='';
  if(optimized.status===0){
   try{
    const candidate=readFileSync(target);
    const check=inspectGLBBuffer(candidate);
    if(check.valid&&candidate.length>1024&&candidate.length<original.length)usedSimplified=true;
    else warning='simplifier output was invalid or not smaller';
   }catch{warning='simplifier did not produce an output file';}
  }else warning=(optimized.stderr||optimized.error?.message||'simplifier exited unsuccessfully').toString().slice(0,500);
  if(!usedSimplified)copyFileSync(input,target);
  const outputBuffer=readFileSync(target),outputCheck=inspectGLBBuffer(outputBuffer);
  if(!outputCheck.valid)throw new Error('Mobile fallback GLB invalid for '+asset.id);
  results.push({id:asset.id,file:asset.file,sourceBytes:original.length,mobileBytes:outputBuffer.length,geometryReduced:usedSimplified,warning});
 }
 const manifest=Object.fromEntries(results.map(item=>[item.id,{file:item.file,geometryReduced:item.geometryReduced,sourceBytes:item.sourceBytes,mobileBytes:item.mobileBytes}]));
 writeFileSync(join(output,'manifest.json'),JSON.stringify({version:1,vehicles:manifest},null,2)+'\\n');
 return results;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [source,output]=process.argv.slice(2);
 if(!source||!output){console.error('Usage: node scripts/createMobileVehicleAssets.mjs <source-model-dir> <output-dir>');process.exitCode=2;}
 else{
  try{
   for(const item of createMobileVehicleAssets(source,output))
    console.log((item.geometryReduced?'LOD':'FALLBACK')+' '+item.id+': '+item.sourceBytes+' → '+item.mobileBytes+' bytes'+(item.warning?' ('+item.warning+')':''));
   console.log('Mobile vehicle package contains four valid GLBs; original PC assets remain unchanged.');
  }catch(error){console.error(error.message);process.exitCode=1;}
 }
}
