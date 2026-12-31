import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {collectProjectMap,renderProjectSystemMap} from '../scripts/generateProjectSystemMap.mjs';

test('project map discovers local source dependencies, map identities and direct test links',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'macro-drift-map-'));
 try{
  for(const dir of ['src','tests','scripts','.github/workflows','docs'])fs.mkdirSync(path.join(root,dir),{recursive:true});
  fs.writeFileSync(path.join(root,'src/main.js'),"import './engine.js?v=1'; import './maps.js';");
  fs.writeFileSync(path.join(root,'src/engine.js'),"import './tyre.js';");
  fs.writeFileSync(path.join(root,'src/tyre.js'),'export const tyre=true;');
  fs.writeFileSync(path.join(root,'src/maps.js'),"export const MAPS={alpine:{id:'alpine',name:'Alpine Valley'}};");
  fs.writeFileSync(path.join(root,'src/simBot.js'),'export const qa=true;');
  fs.writeFileSync(path.join(root,'tests/engine.test.mjs'),"import '../src/engine.js';");
  fs.writeFileSync(path.join(root,'.github/workflows/validate.yml'),['name: Validate','on:','  pull_request:',''].join('\n'));
  const data=collectProjectMap(root);
  assert.equal(data.sourceFiles.length,5);
  assert.deepEqual(data.maps,[{key:'alpine',id:'alpine',name:'Alpine Valley'}]);
  assert.ok(data.reachable.includes('src/tyre.js'));
  assert.deepEqual(data.moduleTests['src/engine.js'],['tests/engine.test.mjs']);
  assert.ok(data.workflowNames.some(w=>w.name==='Validate'));
  const markdown=renderProjectSystemMap(data);
  assert.match(markdown,/mindmap/);
  assert.match(markdown,/MSP terrain LOD spatial identity/);
  assert.match(markdown,/signed world chunk coordinates/);
  assert.match(markdown,/MSP road graph and routing/);
  assert.match(markdown,/MSP road graph runtime integration/);
  assert.match(markdown,/roadGraphBuildMs/);
  assert.match(markdown,/at-grade X\/T junctions/);
  assert.match(markdown,/Alpine Valley/);
  assert.match(markdown,/Directly imported by test files/);
  assert.match(markdown,/Garage and original vehicle presentation/);
  assert.match(markdown,/effective visible mesh counts/);
  assert.match(markdown,/player-selected add-on groups/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('project map renderer explicitly documents that inventories are not proof of runtime completion',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'macro-drift-empty-map-'));
 try{
  for(const dir of ['src','tests','scripts','.github/workflows','docs'])fs.mkdirSync(path.join(root,dir),{recursive:true});
  const markdown=renderProjectSystemMap(collectProjectMap(root));
  assert.match(markdown,/does not claim that every feature is complete/);
  assert.match(markdown,/Node tests do not compile WebGL shaders/);
  assert.match(markdown,/200 isolated logical QA agents per destination/i);
  assert.match(markdown,/actual generated map ribbons/i);
  assert.match(markdown,/no QA agent shares or mutates the player engine/i);
  assert.match(markdown,/nineteen discoveries per destination/i);
  assert.match(markdown,/5\.8 m access ribbon/i);
  assert.match(markdown,/Remote lookout access aprons/i);
  assert.match(markdown,/ground-height-sampled asphalt segments/i);
  assert.match(markdown,/Remote trail reflective delineators/i);
  assert.match(markdown,/paired reflective edge posts/i);
  assert.match(markdown,/Terrain-following road reflectors/i);
  assert.match(markdown,/sampleOpenWorldGroundHeight\(post.x, post.z\)/i);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
