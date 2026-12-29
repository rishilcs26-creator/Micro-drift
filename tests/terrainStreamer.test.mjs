import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createTerrainStreamer} from '../src/terrainStreamer.js';

function setup(opts={}){const scene=new THREE.Scene(),built=[];const streamer=createTerrainStreamer({scene,opts,buildChunkGeometry(cx,cz,tier){built.push({cx,cz,tier});return new THREE.PlaneGeometry(100,100,Math.max(1,4>>tier),Math.max(1,4>>tier));}});return {scene,built,streamer};}
test('streams only visual LOD chunks and caps construction per frame',()=>{const {streamer,built}=setup({chunkSize:100,viewRadiusChunks:1,maxBuildsPerFrame:2,lodDistances:[0,100,200]});const camera=new THREE.PerspectiveCamera();let state=streamer.update({x:0,z:0},camera,.016);assert.equal(state.built,2);assert.ok(state.queued>0);for(let i=0;i<20&&streamer.queuedChunkCount;i++)streamer.update({x:0,z:0},camera,.016);assert.equal(streamer.activeChunkCount,9);assert.equal(built.length,27);streamer.dispose();assert.equal(streamer.activeChunkCount,0);});
test('uses shared atmosphere uniform objects across LOD tiers',()=>{const atmosphere={fog:{color:new THREE.Color(0x8899aa)}};const {streamer}=setup({viewRadiusChunks:1});const camera=new THREE.PerspectiveCamera();streamer.update({x:0,z:0},camera);const lod=streamer.root.children[0];const meshes=lod.children;assert.equal(meshes.length,3);assert.equal(streamer.envUniforms.uFogBaseY.value,0);assert.ok(streamer.envUniforms.uHeightFogColor.value.isColor);streamer.dispose();});
test('invalid player coordinates do not enqueue or create terrain',()=>{const {streamer}=setup();const camera=new THREE.PerspectiveCamera();const state=streamer.update({x:NaN,z:0},camera);assert.equal(state.active,0);assert.equal(state.queued,0);streamer.dispose();});
test('streamed terrain never becomes a physics query source',()=>{const {streamer}=setup();assert.equal(typeof streamer.sampleHeight,'undefined');assert.equal(typeof streamer.surfaceAt,'undefined');streamer.dispose();});
