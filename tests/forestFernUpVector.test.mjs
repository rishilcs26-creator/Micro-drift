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
