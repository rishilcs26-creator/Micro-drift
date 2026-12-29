import test from 'node:test';
import assert from 'node:assert/strict';
import {createTerrainStreamer} from '../src/terrainStreamer.js';

class Group{constructor(){this.children=[];this.parent=null;this.position={set(){}};}add(o){o.parent=this;this.children.push(o);}remove(o){this.children=this.children.filter(x=>x!==o);o.parent=null;}}
class LOD extends Group{addLevel(mesh,distance){this.add(mesh);mesh.distance=distance;}update(){}}
class Geometry{constructor(){this.isBufferGeometry=true;this.disposed=false;}dispose(){this.disposed=true;}}
class Material{constructor(){this.userData={};this.needsUpdate=false;}dispose(){this.disposed=true;}}
class Mesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={};}}
class Color{constructor(hex=0){this.setHex(hex);}setHex(hex){this.r=((hex>>16)&255)/255;this.g=((hex>>8)&255)/255;this.b=(hex&255)/255;this.isColor=true;return this;}copy(c){this.r=c.r;this.g=c.g;this.b=c.b;return this;}}
const THREE={Group,LOD,Mesh,MeshStandardMaterial:Material,Color,Vector3:class{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}copy(v){Object.assign(this,v);return this;}negate(){this.x=-this.x;this.y=-this.y;this.z=-this.z;return this;}normalize(){const l=Math.hypot(this.x,this.y,this.z)||1;this.x/=l;this.y/=l;this.z/=l;return this;}}};
function setup(opts={}){const scene=new Group(),built=[];const streamer=createTerrainStreamer({scene,opts:{THREE,...opts},buildChunkGeometry(cx,cz,tier){built.push({cx,cz,tier});return new Geometry();}});return {scene,built,streamer};}
test('streams only visual LOD chunks and caps construction per frame',()=>{const {streamer,built}=setup({chunkSize:100,viewRadiusChunks:1,maxBuildsPerFrame:2,lodDistances:[0,100,200]});const camera={};let state=streamer.update({x:0,z:0},camera,.016);assert.equal(state.built,2);assert.ok(state.queued>0);for(let i=0;i<20&&streamer.queuedChunkCount;i++)streamer.update({x:0,z:0},camera,.016);assert.equal(streamer.activeChunkCount,9);assert.equal(built.length,27);streamer.dispose();assert.equal(streamer.activeChunkCount,0);});
test('uses shared atmosphere uniform objects across LOD tiers',()=>{const atmosphere={fog:{color:new Color(0x8899aa)}};const {streamer}=setup({viewRadiusChunks:1,atmosphere});const camera={};streamer.update({x:0,z:0},camera);const lod=streamer.root.children[0];assert.equal(lod.children.length,3);assert.equal(streamer.envUniforms.uFogBaseY.value,0);assert.ok(streamer.envUniforms.uHeightFogColor.value.isColor);streamer.dispose();});
test('invalid player coordinates do not enqueue or create terrain',()=>{const {streamer}=setup();const state=streamer.update({x:NaN,z:0},{});assert.equal(state.active,0);assert.equal(state.queued,0);streamer.dispose();});
test('streamed terrain never becomes a physics query source',()=>{const {streamer}=setup();assert.equal(typeof streamer.sampleHeight,'undefined');assert.equal(typeof streamer.surfaceAt,'undefined');streamer.dispose();});
