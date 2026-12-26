import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('Settings exposes live session diagnostics and repair-packet actions', () => {
  for (const id of ['runtimeDiagnosticsReport','runtimeHealth','refreshRuntimeDiagnosticsBtn','copyRuntimeDiagnosticsBtn','exportRuntimeDiagnosticsBtn']) {
    assert.ok(html.includes('id="'+id+'"'), 'missing diagnostics control: '+id);
  }
  assert.ok(main.includes('window.__macroDriftRuntime?.snapshot?.()'));
  assert.ok(main.includes('navigator.clipboard?.writeText'));
  assert.ok(main.includes('macro-drift-runtime-repair-packet.json'));
  assert.ok(main.includes('lastRuntimeError'));
});

test('session diagnostics distinguish idle menu, active driving and a stalled physics loop', () => {
  assert.ok(main.includes("let sessionReason='menu',sessionChangedAt=performance.now()"));
  assert.ok(main.includes("setDrivingSession(true,'launch')"));
  assert.ok(main.includes("setDrivingSession(false,'paused')"));
  assert.ok(main.includes("setDrivingSession(true,'menu-resume')"));
  assert.ok(main.includes("status:snap.started?(snap.lastPhysicsStepAt&&now-snap.lastPhysicsStepAt<1000?'LIVE':'STALLED'):'IDLE'"));
  assert.ok(main.includes("health.textContent=report.error?'ERROR':stalled?'PHYSICS STALLED':active?'LIVE':'IDLE · MENU'"));
});
