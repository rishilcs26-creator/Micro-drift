export function createWorldSceneScope({disposeScene}={}) {
 if(typeof disposeScene!=='function')throw new TypeError('World scene scope requires a scene disposer');
 const owned=new Set();let current=null,disposed=false;
 function adopt(scene,{active=true}={}) {
  if(disposed)throw new Error('Cannot adopt a scene into a disposed world scope');
  if(!scene||typeof scene!=='object')throw new TypeError('World scene scope can only adopt a scene object');
  owned.add(scene);if(active)current=scene;return scene;
 }
 function dispose(scene) {if(!owned.has(scene))return false;owned.delete(scene);if(current===scene)current=null;disposeScene(scene);return true;}
 function activate(scene,{disposePrevious=true}={}){if(disposed)throw new Error('Cannot activate a scene in a disposed world scope');if(!owned.has(scene))throw new Error('Cannot activate a scene not owned by this world scope');const previous=current;current=scene;if(disposePrevious&&previous&&previous!==scene)dispose(previous);return previous;}
 function disposeCurrent(){return current?dispose(current):false;}
 function disposeAll(){if(disposed)return 0;const scenes=[...owned];let count=0;for(const scene of scenes)if(dispose(scene))count++;current=null;disposed=true;return count;}
 return Object.freeze({adopt,activate,dispose,disposeCurrent,disposeAll,getCurrent:()=>current,has:scene=>owned.has(scene),get size(){return owned.size;},get disposed(){return disposed;}});
}