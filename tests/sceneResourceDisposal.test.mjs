import test from 'node:test';
import assert from 'node:assert/strict';
import {disposeUniqueSceneResources} from '../src/sceneResourceDisposal.js';

function scene(objects){return {traverse(visitor){for(const object of objects)visitor(object);}};}
function resource(){return {calls:0,dispose(){this.calls++;}};}

test('shared geometries and materials are disposed once across scene objects',()=>{
  const geometry=resource(),material=resource(),extra=resource();
  const result=disposeUniqueSceneResources(scene([{geometry,material},{geometry,material},{geometry,material:[material,extra]}]));
  assert.equal(geometry.calls,1);assert.equal(material.calls,1);
  assert.equal(result.geometryCount,1);assert.equal(result.materialCount,2);
  assert.equal(result.geometryDisposals,1);assert.equal(result.materialDisposals,2);
  assert.equal(result.failures,0);
});

test('preserved singleton geometry is never disposed',()=>{
  const shared=resource(),owned=resource();
  const result=disposeUniqueSceneResources(scene([{geometry:shared},{geometry:owned}]),{preserveGeometry:shared});
  assert.equal(shared.calls,0);assert.equal(owned.calls,1);assert.equal(result.geometryCount,1);
});

test('disposer failures do not block release of other resources',()=>{
  const broken={calls:0,dispose(){this.calls++;throw new Error('gpu release failed');}},healthy=resource();
  const result=disposeUniqueSceneResources(scene([{geometry:broken},{geometry:healthy}]));
  assert.equal(broken.calls,1);assert.equal(healthy.calls,1);
  assert.equal(result.failures,1);assert.equal(result.geometryDisposals,1);
});

test('invalid scene roots fail clearly',()=>{
  assert.throws(()=>disposeUniqueSceneResources(null),/traversable scene root/);
});


test('shared skeletons release their bone textures once across skinned meshes',()=>{
  const skeleton=resource(),geometry=resource(),material=resource();
  const result=disposeUniqueSceneResources(scene([
    {isSkinnedMesh:true,skeleton,geometry,material},
    {isSkinnedMesh:true,skeleton,geometry,material},
    {skeleton,geometry,material}
  ]));
  assert.equal(skeleton.calls,1);
  assert.equal(result.skeletonCount,1);
  assert.equal(result.skeletonDisposals,1);
  assert.equal(result.failures,0);
});

test('skeleton disposal failures do not block remaining skeleton cleanup',()=>{
  const broken={calls:0,dispose(){this.calls++;throw new Error('bone texture release failed');}};
  const healthy=resource();
  const result=disposeUniqueSceneResources(scene([{skeleton:broken},{skeleton:healthy}]));
  assert.equal(broken.calls,1);
  assert.equal(healthy.calls,1);
  assert.equal(result.skeletonCount,2);
  assert.equal(result.skeletonDisposals,1);
  assert.equal(result.failures,1);
});

test('non-disposable skeleton-like references are ignored',()=>{
  const result=disposeUniqueSceneResources(scene([{skeleton:{boneTexture:{}}}]));
  assert.equal(result.skeletonCount,0);
  assert.equal(result.skeletonDisposals,0);
});
