/** Destination-level ownership and readiness boundary. */
export function createWorldRuntimeBundle({mapId,scene,terrain,collision}={}) {
 if(typeof mapId!=='string'||!mapId)throw new TypeError('World runtime bundle requires a map id');
 if(!scene||typeof scene!=='object')throw new TypeError('World runtime bundle requires a scene');
 if(!terrain||terrain.mapId!==mapId||typeof terrain.heightAt!=='function')throw new TypeError('World runtime bundle requires matching terrain ownership');
 if(!collision||collision.mapId!==mapId||typeof collision.queryReady!=='function')throw new TypeError('World runtime bundle requires matching collision ownership');
 let disposed=false,status='staged';
 const ready=()=>!disposed&&!terrain.disposed&&!collision.disposed&&collision.queryReady();
 function activate({activateScene}={}) {
  if(disposed)throw new Error('Cannot activate a disposed world runtime bundle');
  if(status==='active')return false;
  if(!ready())throw new Error('Cannot activate an unready world runtime bundle');
  if(typeof activateScene!=='function')throw new TypeError('World activation requires a scene-scope activation callback');
  const result=activateScene(scene);
  if(result&&typeof result.then==='function')throw new TypeError('World scene activation must be synchronous');
  status='active';return true;
 }
 function dispose(){if(disposed)return false;disposed=true;status='disposed';collision.dispose();terrain.dispose();return true;}
 return Object.freeze({mapId,scene,terrain,collision,activate,get disposed(){return disposed;},get status(){return status;},get ready(){return ready();},dispose});
}
