import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const moduleMatch = html.match(/<script type="module">([\\s\\S]*?)<\\/script>/);
assert.ok(moduleMatch, 'Adventure Sandbox must contain its inline module script');
const moduleSource = moduleMatch[1].replace(/^\\s*import\\s+.*?;\\s*$/gm, '');

test('Adventure Sandbox inline module parses as valid JavaScript', () => {
  assert.doesNotThrow(() => new vm.Script(moduleSource, { filename: 'adventure-sandbox.inline.js' }));
});

test('zero-button gesture, mouse and keyboard controls are present', () => {
  for (const token of ['touchstart', 'touchmove', 'touchend', 'leftSpeedVal', 'rightSteerVal', 'rightDriftVal', 'mouseSteer', 'mouseLMB', 'mouseRMB', 'wheel', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyE', 'KeyQ', 'Space', 'KeyF']) {
    assert.ok(moduleSource.includes(token), `missing input mechanic: ${token}`);
  }
  assert.match(moduleSource, /changedTouches/);
  assert.match(moduleSource, /leftId/);
  assert.match(moduleSource, /rightId/);
});

test('five-speed sequential gearbox and wind-up boost are wired', () => {
  assert.match(moduleSource, /const GEAR_PROFILES = \\[\s*\\{[\\s\\S]*?label: 'R'[\\s\\S]*?label: 'N'[\\s\\S]*?label: '1'[\\s\\S]*?label: '2'[\\s\\S]*?label: '3'[\\s\\S]*?label: '4'[\\s\\S]*?label: '5'/);
  assert.match(moduleSource, /function shiftUp/);
  assert.match(moduleSource, /function shiftDown/);
  assert.match(moduleSource, /function triggerBoost/);
  assert.match(moduleSource, /car\\.windCharge >= 0\\.22/);
});

test('all four camera directors and diegetic telemetry are included', () => {
  for (const name of ['CockpitPOVCamera', 'DynamicChaseCamera', 'AdaptiveCinematicCamera', 'AdaptiveActionCamera']) {
    assert.ok(moduleSource.includes(`class ${name}`), `missing camera: ${name}`);
  }
  for (const id of ['hud-speed', 'hud-gear', 'hud-gear-tag', 'hud-rpm-bar', 'hud-boost-bar', 'telemetry-strip', 'drift-callout', 'btn-cam']) {
    assert.ok(html.includes(`id="${id}"`), `missing HUD element: ${id}`);
  }
  assert.match(moduleSource, /rearLeds/);
  assert.match(moduleSource, /dashLeds/);
  assert.match(moduleSource, /windKeyGroup/);
  assert.match(moduleSource, /brakeLightMat/);
  assert.match(moduleSource, /reverseLightMat/);
  assert.match(moduleSource, /exhaustFlames/);
});

test('miniature adventure surfaces, persistent skid marks and procedural audio remain', () => {
  for (const token of ['sandpaper', 'honey', 'eraser', 'dominoes', 'marbles', 'paintSkidSegment', 'skidTexture', 'AudioEngine', 'playBOVFlutter', 'playExhaustCrack', 'oscTurbo', 'oscRevWhine']) {
    assert.ok(moduleSource.includes(token), `missing sandbox feature: ${token}`);
  }
  assert.match(moduleSource, /class AdaptiveCinematicCamera/);
  assert.match(html, /cinema-bar-top/);
  assert.match(html, /welcome-overlay/);
});
