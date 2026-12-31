// Compose the rendered regional heightfield with the existing surface-specific tyre-contact micro profile.
// The macro sampler is supplied as a callback so a rebuilt destination never leaves a stale height function.
import {sampleTerrainHeight} from './terrainContact.js?v=terrain-contact-1';

export function createOpenWorldGroundContactSampler({
 terrainHeightAt=()=>0,
 surfaceAt=()=> 'paper',
 isOpenWorld=()=>true
}={}){
 if(typeof terrainHeightAt!=='function'||typeof surfaceAt!=='function'||typeof isOpenWorld!=='function'){
  throw new TypeError('Ground contact sampler requires terrain, surface and mode callbacks');
 }
 return function sampleGroundContactHeight(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return 0;
  let macroHeight=0;
  if(isOpenWorld()){
   const sampled=terrainHeightAt(x,z);
   if(Number.isFinite(sampled))macroHeight=sampled;
  }
  return macroHeight+sampleTerrainHeight(x,z,surfaceAt(x,z));
 };
}
