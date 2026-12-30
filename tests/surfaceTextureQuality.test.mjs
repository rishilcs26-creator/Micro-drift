import test from 'node:test';
import assert from 'node:assert/strict';
import {getSurfaceTextureQualityProfile} from '../src/surfaceTextureQuality.js';

test('PC procedural PBR surfaces use a higher-resolution, deterministic microdetail profile',()=>{
 const first=getSurfaceTextureQualityProfile({pc:true});
 const second=getSurfaceTextureQualityProfile({pc:true});
 assert.equal(first.resolution,512);
 assert.equal(first.micrograinCount,2200);
 assert.ok(first.micrograinAlpha>0&&first.micrograinAlpha<=.05);
 assert.deepEqual(first,second);
});

test('touch devices retain the existing 256px procedural texture budget',()=>{
 const profile=getSurfaceTextureQualityProfile({pc:false});
 assert.equal(profile.resolution,256);
 assert.equal(profile.micrograinCount,0);
 assert.equal(profile.micrograinAlpha,0);
});
