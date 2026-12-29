import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleTrafficHeadlightResponse} from '../src/openWorldTrafficLighting.js';

test('traffic headlights remain restrained in clear daylight',()=>{const day=sampleTrafficHeadlightResponse();assert.equal(day.visibilityDemand,0);assert.equal(day.opacity,.12);assert.equal(day.emissiveIntensity,.2);});
test('night progressively raises traffic headlight output',()=>{const dusk=sampleTrafficHeadlightResponse({nightBlend:.45}),night=sampleTrafficHeadlightResponse({nightBlend:1});assert.ok(night.visibilityDemand>dusk.visibilityDemand);assert.ok(night.opacity>dusk.opacity);assert.ok(night.emissiveIntensity>dusk.emissiveIntensity);});
test('rain and mist increase headlight visibility response',()=>{const clear=sampleTrafficHeadlightResponse({nightBlend:.25}),rain=sampleTrafficHeadlightResponse({nightBlend:.25,rainIntensity:1}),mist=sampleTrafficHeadlightResponse({nightBlend:.25,mistIntensity:1});assert.ok(rain.visibilityDemand>clear.visibilityDemand);assert.ok(mist.visibilityDemand>clear.visibilityDemand);});
test('headlight response is finite and bounded for malformed weather',()=>{const response=sampleTrafficHeadlightResponse({nightBlend:Infinity,rainIntensity:NaN,mistIntensity:-5});assert.deepEqual(response,{opacity:.12,emissiveIntensity:.2,visibilityDemand:0});const extreme=sampleTrafficHeadlightResponse({nightBlend:9,rainIntensity:8,mistIntensity:4});assert.ok(extreme.opacity<=.98);assert.ok(extreme.emissiveIntensity<=2.4);});
