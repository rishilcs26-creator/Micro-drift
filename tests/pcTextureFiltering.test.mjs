import test from 'node:test';
import assert from 'node:assert/strict';
import {selectPCTextureFiltering,applyPCTextureFiltering} from '../src/pcTextureFiltering.js';
test('PC texture filtering selects scalable anisotropy tiers',()=>{
 assert.deepEqual(selectPCTextureFiltering({hardwareConcurrency:4,deviceMemory:8,maxAnisotropy:16}),{tier:'standard',anisotropy:8});
 assert.deepEqual(selectPCTextureFiltering({hardwareConcurrency:8,deviceMemory:8,maxAnisotropy:16}),{tier:'high',anisotropy:12});
 assert.deepEqual(selectPCTextureFiltering({hardwareConcurrency:16,deviceMemory:16,maxAnisotropy:16}),{tier:'ultra',anisotropy:16});
});
test('filtering never exceeds GPU anisotropy capability',()=>{
 assert.equal(selectPCTextureFiltering({hardwareConcurrency:16,deviceMemory:32,maxAnisotropy:4}).anisotropy,4);
});
test('texture filtering applies anisotropy and mipmaps to available maps',()=>{
 const textures=[{},null,{}];assert.equal(applyPCTextureFiltering(textures,{anisotropy:12}),2);
 assert.equal(textures[0].anisotropy,12);assert.equal(textures[0].generateMipmaps,true);
});
