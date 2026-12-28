import {attachWetSurfaceEffect} from './wetSurfaceMaterial.js';

// Keep registration ownership outside material.userData: Three.js clones userData,
// so an ordinary road-material clone must never inherit its parent's registration.
const registrations=new WeakMap();
const inheritedWetKeys=['wetSurfaceRegistration','wetSurfaceUniforms','setWetness','wetSurfacePatchApplied'];

// Bridges a renderer material to the shared weather state and unregisters it on disposal.
export function registerWetSurfaceMaterial(weatherController,material,id,options={}){
 if(!weatherController||typeof weatherController.registerSurface!=='function')
  throw new TypeError('A weather surface controller is required.');
 if(!material||typeof material!=='object'||typeof material.dispose!=='function')
  throw new TypeError('A disposable Three.js material is required.');
 if(typeof id!=='string'||!id.trim())throw new TypeError('A stable material id is required.');
 if(registrations.has(material))throw new Error('Material is already registered with the weather controller.');
 material.userData=material.userData||{};
 // A cloned material may carry serialized metadata from the registered source.
 // These fields belong to the source material, not the new clone.
 for(const key of inheritedWetKeys)delete material.userData[key];
 const effect=attachWetSurfaceEffect(material,options);
 const unregister=weatherController.registerSurface(id,effect);
 const originalDispose=material.dispose;
 let disposed=false;
 material.dispose=function(...args){
  if(!disposed){disposed=true;unregister();registrations.delete(this);}
  return originalDispose.apply(this,args);
 };
 registrations.set(material,{id,get disposed(){return disposed;}});
 return Object.freeze({effect,dispose(){material.dispose();}});
}
