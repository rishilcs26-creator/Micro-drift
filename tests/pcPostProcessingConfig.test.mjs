import test from 'node:test';
import assert from 'node:assert/strict';
import {getPCPostProcessingProfile,getPCPostProcessingOptions} from '../src/pcPostProcessingConfig.js';

test('PC post-processing quality profiles scale SSAO and MSAA deliberately',()=>{
 const standard=getPCPostProcessingProfile('standard');
 const ultra=getPCPostProcessingProfile('ultra');
 assert.equal(standard.multisampling,0);
 assert.equal(ultra.multisampling,4);
 assert.ok(ultra.ssaoSamples>standard.ssaoSamples);
 assert.ok(ultra.ssaoResolutionScale>standard.ssaoResolutionScale);
});
test('HDR pipeline options preserve highlight headroom and final ACES ownership',()=>{
 const options=getPCPostProcessingOptions('ultra');
 assert.equal(options.frameBufferType,'half-float');
 assert.equal(options.rendererToneMapping,'none');
 assert.equal(options.finalToneMapping,'aces-filmic');
 assert.equal(options.bloomSelective,true);
});
test('unknown graphics tier safely falls back to standard',()=>{
 assert.deepEqual(getPCPostProcessingProfile('unknown'),getPCPostProcessingProfile('standard'));
});
