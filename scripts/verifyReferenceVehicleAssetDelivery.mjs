import {createHash} from 'node:crypto';
import {REFERENCE_GLB_ASSETS,inspectGLBBuffer} from './verifyReferenceVehicleAssets.mjs';

function sha256(buffer){return createHash('sha256').update(buffer).digest('hex');}

/**
 * Verify the actual HTTP-served vehicle files, not just the local source folder.
 * This is intended for a local preview or deployed static origin after the
 * original GLB binaries have been installed.
 */
export async function verifyReferenceVehicleAssetDelivery(baseUrl,{fetchImpl=globalThis.fetch,assets=REFERENCE_GLB_ASSETS}={}){
 if(typeof fetchImpl!=='function')throw new Error('A Fetch-compatible implementation is required');
 const origin=String(baseUrl||'').replace(/\/+$/,'');
 if(!/^https?:\/\//i.test(origin))throw new Error('Base URL must be an absolute HTTP(S) URL');
 const results=await Promise.all(assets.map(async asset=>{
  const url=`${origin}/models/${asset.file}`;
  try{
   const response=await fetchImpl(url,{cache:'no-store'});
   if(!response?.ok)return {id:asset.id,file:asset.file,url,valid:false,reason:`http-${response?.status??'error'}`};
   const buffer=Buffer.from(await response.arrayBuffer());
   const inspection=inspectGLBBuffer(buffer);
   if(!inspection.valid)return {id:asset.id,file:asset.file,url,valid:false,...inspection};
   const digest=sha256(buffer);
   const valid=buffer.length===asset.minimumBytes&&digest===asset.sha256;
   return {id:asset.id,file:asset.file,url,valid,bytes:buffer.length,sha256:digest,...(!valid?{reason:buffer.length!==asset.minimumBytes?'unexpected-size':'checksum-mismatch'}:{})};
  }catch(error){
   return {id:asset.id,file:asset.file,url,valid:false,reason:'request-failed',detail:String(error?.message||error)};
  }
 }));
 return {valid:results.every(item=>item.valid),results};
}

if(process.argv[1]&&process.argv[1].endsWith('verifyReferenceVehicleAssetDelivery.mjs')){
 const baseUrl=process.argv[2];
 if(!baseUrl){console.error('Usage: node scripts/verifyReferenceVehicleAssetDelivery.mjs <http(s)://host>');process.exitCode=2;}
 else{
  const report=await verifyReferenceVehicleAssetDelivery(baseUrl);
  for(const item of report.results)console.log(`${item.valid?'OK':'FAILED'} ${item.id}: ${item.file}${item.bytes? ` (${item.bytes} bytes)`:''}${item.reason? ` — ${item.reason}`:''}`);
  console.log(report.valid?'All four original vehicle GLBs are being served with matching sizes and SHA-256 digests.':'HTTP vehicle asset delivery is incomplete or differs from the supplied originals.');
  if(!report.valid)process.exitCode=1;
 }
}
