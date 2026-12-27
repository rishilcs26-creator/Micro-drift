import {attachWetSurfaceEffect} from './wetSurfaceMaterial.js';

// Owns the bridge between a renderer material and the shared weather state.
// Disposal unregisters the material so map changes cannot leave stale sinks.
export function registerWetSurfaceMaterial(weatherController,material,id,options={}){
 if(!weatherController||typeof weatherController.registerSurface!=='function')
  throw new TypeError('A weather surface controller is required.');
 if(!material||typeof material!=='object'||typeof material.dispose!=='function')
  throw new TypeError('A disposable Three.js material is required.');
 if(typeof id!=='string'||!id.trim())throw new TypeError('A stable material id is required.');
 material.userData=material.userData||{};
 if(material.userData.wetSurfaceRegistration)
  throw new Error('Material is already registered with the weather controller.');
 const effect=attachWetSurfaceEffect(material,options);
 const unregister=weatherController.registerSurface(id,effect);
 const originalDispose=material.dispose;
 let disposed=false;
 material.dispose=function(...args){
  if(!disposed){disposed=true;unregister();delete this.userData.wetSurfaceRegistration;}
  return originalDispose.apply(this,args);
 };
 material.userData.wetSurfaceRegistration=Object.freeze({id,get disposed(){return disposed;}});
 return Object.freeze({effect,dispose(){material.dispose();}});
}
