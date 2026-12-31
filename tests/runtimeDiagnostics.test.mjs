import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const htmlFiles=['index.html','classic-race.html'].map(path=>readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('player settings contain no testing cards, fleet reports or runtime diagnostic controls',()=>{
  for(const html of htmlFiles)for(const token of ['QA tools','background testing-car','DRIVE SYSTEM DIAGNOSTICS','LIVE GAMEPLAY DIAGNOSTICS','drive-diagnostics','runtime-diagnostics','runDriveDiagnosticsBtn','copyDriveDiagnosticsBtn','runtimeDiagnosticsReport','runtimeHealth','refreshRuntimeDiagnosticsBtn','copyRuntimeDiagnosticsBtn','exportRuntimeDiagnosticsBtn','driveDebug','gesture-compat-hitbox','build-567-map-wide-qa-fleet-1','build-570-adaptive-qa-fleet-budget-1','build-571-diverse-driving-swarm-1','build-572-open-world-qa-mode-gate-1','build-573-worldwide-terrain-survey-1','build-578-surface-aware-swarm-1'])assert.ok(!html.includes(token),'player-facing testing UI must not include '+token);
  for(const token of ['createWorldDriveQaFleetRuntime','createSimBot','window.__macroDriftRuntime','window.__macroDriftQaFleet','runDriveDiagnosticsBtn','runtimeDiagnosticsReport','simBot.mountUi'])assert.ok(!main.includes(token),'production runtime must not include '+token);
});
