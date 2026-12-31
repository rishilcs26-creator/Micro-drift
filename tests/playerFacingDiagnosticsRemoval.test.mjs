import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('player entrypoints no longer expose drive or live-session diagnostics cards',()=>{
 for(const file of ['../index.html','../classic-race.html']){
  const html=read(file);
  for(const token of ['drive-diagnostics','runtime-diagnostics','runDriveDiagnosticsBtn','copyDriveDiagnosticsBtn','runtimeDiagnosticsReport','refreshRuntimeDiagnosticsBtn','exportRuntimeDiagnosticsBtn','background testing-car report','QA tools ·'])
   assert.ok(!html.toLowerCase().includes(token.toLowerCase()),file+' must not expose '+token);
 }
});

test('diagnostic styling and public runtime report bridges are absent',()=>{
 for(const file of ['../style.css','../hybrid-interface.css']){
  const css=read(file);
  assert.doesNotMatch(css,/\.drive-diagnostics\s*[{,]/);
  assert.doesNotMatch(css,/\.runtime-diagnostics\s*[{,]/);
  assert.doesNotMatch(css,/#runtimeHealth\s*[{,]/);
 }
 const main=read('../src/main.js');
 for(const token of ['window.__macroDriftRuntime','window.__macroDriftQaFleet','runDriveDiagnosticsBtn','renderRuntimeReport','copyDiagnosticsPacket','runtimeDiagnosticsReport'])
  assert.ok(!main.includes(token),'production main must not expose '+token);
});

test('the hidden autonomous QA fleet remains active and isolated from the player UI',()=>{
 const main=read('../src/main.js'),runtime=read('../src/worldDriveQaFleetRuntime.js');
 assert.match(main,/createWorldDriveQaFleetRuntime/);
 assert.match(main,/agentsPerMap:200/);
 assert.match(main,/qaFleetRuntime\.start\(\)/);
 assert.match(main,/setMapCollisionQuery/);
 assert.match(main,/setMapTerrainSampler/);
 assert.match(runtime,/createWorldDriveQaFleet/);
 assert.match(runtime,/terrainHeightAt:terrainSampler\?\.groundContactHeightAt/);
 assert.match(runtime,/terrainGradeAt:terrainSampler\?\.heightAt/);
});
