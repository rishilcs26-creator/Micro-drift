import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const htmlFiles=['index.html','classic-race.html'].map(path=>readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('player settings contain no testing cards, fleet reports or runtime diagnostic controls',()=>{
  for(const html of htmlFiles)for(const token of ['QA tools','background testing-car','DRIVE SYSTEM DIAGNOSTICS','LIVE GAMEPLAY DIAGNOSTICS','drive-diagnostics','runtime-diagnostics','runDriveDiagnosticsBtn','copyDriveDiagnosticsBtn','runtimeDiagnosticsReport','runtimeHealth','refreshRuntimeDiagnosticsBtn','copyRuntimeDiagnosticsBtn','exportRuntimeDiagnosticsBtn'])assert.ok(!html.includes(token),'player-facing testing UI must not include '+token);
  for(const token of ['createWorldDriveQaFleetRuntime','createSimBot','window.__macroDriftRuntime','window.__macroDriftQaFleet','runDriveDiagnosticsBtn','runtimeDiagnosticsReport','simBot.mountUi'])assert.ok(!main.includes(token),'production runtime must not include '+token);
});
