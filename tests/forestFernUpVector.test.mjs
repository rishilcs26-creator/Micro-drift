import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('forest fern instancing defines its up vector before quaternion alignment',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const use=main.indexOf('setFromUnitVectors(grassUp,');
 const declaration=main.indexOf('const grassUp=new THREE.Vector3(0,1,0);');
 assert.ok(declaration>=0,'grassUp must be explicitly initialized');
 assert.ok(use>declaration,'grassUp must be initialized before fern orientation uses it');
 assert.match(main,/setFromUnitVectors\(grassUp,new THREE\.Vector3\(plant\.normalX,plant\.normalY,plant\.normalZ\)\)/);
});
