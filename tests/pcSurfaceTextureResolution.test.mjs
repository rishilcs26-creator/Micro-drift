import test from 'node:test';
import assert from 'node:assert/strict';
import {selectPCSurfaceTextureResolution} from '../src/pcSurfaceTextureResolution.js';
test('asphalt receives the highest PC texture resolution tier',()=>{
 assert.equal(selectPCSurfaceTextureResolution({kind:'asphalt',hardwareConcurrency:4,deviceMemory:8}).resolution,512);
 assert.equal(selectPCSurfaceTextureResolution({kind:'asphalt',hardwareConcurrency:8,deviceMemory:8}).resolution,768);
 assert.equal(selectPCSurfaceTextureResolution({kind:'asphalt',hardwareConcurrency:16,deviceMemory:16}).resolution,1024);
});
test('vehicle finish textures scale below road texture memory cost',()=>{
 assert.equal(selectPCSurfaceTextureResolution({kind:'paint',hardwareConcurrency:16,deviceMemory:16}).resolution,768);
 assert.equal(selectPCSurfaceTextureResolution({kind:'grass',hardwareConcurrency:16,deviceMemory:16}).resolution,256);
});
test('resolution remains bounded for unknown hardware',()=>{
 assert.equal(selectPCSurfaceTextureResolution({kind:'asphalt',hardwareConcurrency:NaN,deviceMemory:NaN}).resolution,512);
});
