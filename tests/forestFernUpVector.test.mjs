import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('world-up vector is declared in buildWorld scope for all vegetation batches',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const buildWorld=main.indexOf('function buildWorld() {');
 const declaration=main.indexOf('const grassUp=new THREE.Vector3(0,1,0);',buildWorld);
 const firstNestedBlock=main.indexOf('worldReplacementLifecycle.replace({',buildWorld);
 assert.ok(buildWorld>=0,'buildWorld must exist');
 assert.ok(declaration>buildWorld && declaration<firstNestedBlock,'grassUp must be initialized in buildWorld scope before nested callbacks and conditionals');
 assert.equal((main.match(/const grassUp=new THREE\.Vector3\(0,1,0\);/g)||[]).length,1,'there must be exactly one shared buildWorld up-vector');
 for(const match of main.matchAll(/setFromUnitVectors\(grassUp,/g)){
   assert.ok(match.index>declaration,'every grassUp use must follow the shared declaration');
 }
 assert.match(main,/setFromUnitVectors\(grassUp,new THREE\.Vector3\(plant\.normalX,plant\.normalY,plant\.normalZ\)\)/);
});


test('grassNormal scratch vector is declared once in buildWorld scope before every use',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const buildWorld=main.indexOf('function buildWorld() {');
 const declaration=main.indexOf('const grassNormal=new THREE.Vector3();',buildWorld);
 assert.ok(declaration>buildWorld,'grassNormal must be initialized in buildWorld scope');
 assert.equal(main.split('const grassNormal=new THREE.Vector3();').length-1,1,'there must be exactly one shared grassNormal scratch vector');
 const usePositions=[...main.matchAll(/grassNormal/g)].map(match=>match.index);
 assert.ok(usePositions.length>=4,'expected the shared declaration and roadside-grass uses');
 assert.ok(usePositions.every(position=>position>=declaration),'all grassNormal references must follow its declaration');
});


test('all shared vegetation normal vectors are declared in buildWorld before use',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const buildWorld=main.indexOf('function buildWorld() {');
 for(const name of ['grassNormal','floorNormal','logNormal','talusNormal','lichenNormal','meadowNormal']){
  const declaration=main.indexOf(name+'=new THREE.Vector3',buildWorld);
  assert.ok(declaration>buildWorld, name+' must have a buildWorld-scoped Vector3 declaration');
  const references=[...main.matchAll(new RegExp(name,'g'))].map(match=>match.index);
  assert.ok(references.length>=2,name+' should have a declaration and runtime use');
  assert.ok(references.every(position=>position>=declaration),name+' must be declared before every use');
 }
});
