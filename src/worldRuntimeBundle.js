/**
 * Joins scene, terrain and collision ownership into one destination runtime
 * bundle. Scene teardown remains delegated to worldSceneScope to preserve its
 * existing Three.js resource traversal and deduplication.
 */
export function createWorldRuntimeBundle({mapId,scene,terrain,collision}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World runtime bundle requires a map id');
 if(!scene||typeof scene!=='object')throw new TypeError('World runtime bundle requires a scene');
 if(!terrain||terrain.mapId!==mapId||typeof terrain.heightAt!=='function')throw new TypeError('World runtime bundle requires matching terrain ownership');
 if(!collision||collision.mapId!==mapId||typeof collision.queryReady!=='function')throw new TypeError('World runtime bundle requires matching collision ownership');
 let disposed=false;
 const ready=()=>!disposed&&!terrain.disposed&&!collision.disposed&&collision.queryReady();
 function dispose(){
  if(disposed)return false;disposed=true;
  collision.dispose();terrain.dispose();return true;
 }
 return Object.freeze({mapId,scene,terrain,collision,get disposed(){return disposed;},get ready(){return ready();},dispose});
}
