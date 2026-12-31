import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const htmlFiles=['index.html','classic-race.html'].map(path=>readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('player-facing testing cards, hidden QA hooks and diagnostic exports are absent',()=>{
  for(const html of htmlFiles)for(const token of ['QA tools','background testing-car','DRIVE SYSTEM DIAGNOSTICS','LIVE GAMEPLAY DIAGNOSTICS','drive-diagnostics','runtime-diagnostics','runDriveDiagnosticsBtn','copyDriveDiagnosticsBtn','runtimeDiagnosticsReport','runtimeHealth','refreshRuntimeDiagnosticsBtn','copyRuntimeDiagnosticsBtn','exportRuntimeDiagnosticsBtn','driveDebug','gesture-compat-hitbox'])assert.ok(!html.includes(token),'player HTML must not include '+token);
  for(const token of ['createWorldDriveQaFleetRuntime','createSimBot','qaFleetRuntime','window.__macroDriftRuntime','window.__macroDriftQaFleet','runDriveDiagnosticsBtn','runtimeDiagnosticsReport','simBot.mountUi'])assert.ok(!main.includes(token),'production main must not include '+token);
});
