import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('frame loop reaches input helpers only through module-scope hooks', () => {
  const frame = main.slice(main.indexOf('function frame(){'));
  assert.ok(!frame.includes('syncInputs();'), 'frame must not call bind-local syncInputs directly');
  assert.ok(frame.includes('frameSyncInputs();'));
  assert.ok(main.includes('let frameSyncInputs=()=>{},frameClearHeldControls=()=>{},frameClearBoostRequest=()=>{};'));
  assert.ok(main.includes('frameSyncInputs=syncInputs;frameClearHeldControls=clearHeldControls;'));
  assert.ok(main.includes("function togglePause(trigger={source:'unknown'}){if(!state.started)return;lastPauseAction="));
});

test('helpers used by gear, boost, and load UI and phone touch are declared', () => {
  assert.ok(main.includes('function showToast('));
  assert.ok(main.includes('driveTouchId=null'));
});

test('runtime snapshot reports frame, physics, input and JavaScript errors', () => {
  assert.ok(main.includes('window.__macroDriftRuntime={snapshot:'));
  assert.ok(main.includes('runtimeFrameCount++'));
  assert.ok(main.includes('runtimePhysicsStepCount++'));
  assert.ok(main.includes("addEventListener('error'"));
  assert.ok(main.includes("addEventListener('unhandledrejection'"));
  assert.ok(main.includes('lastRuntimeError'));
  assert.ok(main.includes('lastRuntimeErrorStack'));
  assert.ok(main.includes('event.error?.stack'));
  assert.ok(main.includes('event.reason?.stack'));
  assert.ok(main.includes('errorStack:snap.lastRuntimeErrorStack'));
  assert.ok(main.includes('lastPhysicsStepAt'));
});


test('scene resource cleanup safely ignores non-disposable material values', () => {
  assert.ok(main.includes('function disposeSceneResource(object)'));
  assert.ok(main.includes("typeof object.geometry.dispose==='function'"));
  assert.ok(main.includes("typeof material.dispose==='function'"));
  assert.ok(main.includes('scene.traverse(disposeSceneResource)'));
  assert.ok(main.includes('oldCar.traverse(disposeSceneResource)'));
});


test('optional modification label is guarded so missing garage markup cannot abort gameplay startup',()=>{assert.match(main,/const node=\$\(label\);if\(node\)node\.textContent=value/);});


test('settings menu tolerates pages without the optional modification vehicle label',()=>{assert.match(main,/const modsVehicleLabel=\$\('modsVehicleLabel'\);if\(modsVehicleLabel\)modsVehicleLabel\.textContent/);});

test('garage display sync never reads the frame-local sim variable',()=>{
  const match=main.match(/function syncGarageDisplay\(\)\{([\s\S]*?)\n\}/);
  assert.ok(match,'garage display sync function must exist');
  assert.ok(!match[1].includes('updateEngineAudio'),'garage sync must not depend on a removed audio system');
  assert.ok(!/\bsim\b/.test(match[1]),'garage sync must not reference frame-local sim');
});

test('selected-game launch resets the vehicle exactly once through startGame',()=>{
  const launch=main.match(/function launchSelectedGame\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  const start=main.match(/function startGame\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
  assert.ok(launch.includes('resetRaceProgress()'));
  assert.ok(launch.includes('startGame()'));
  assert.ok(!/\bresetCar\(\)/.test(launch),'launch wrapper must not reset the vehicle before startGame resets it');
  assert.equal((start.match(/\bresetCar\(\)/g)||[]).length,1,'startGame must perform one vehicle reset');
});


test('custom audio system and all player-facing audio controls are removed without touching vehicle simulation',async()=>{
  assert.ok(!main.includes('DrivingAudioEngine'));
  const [index,classic]=await Promise.all([readFileSync(new URL('../index.html', import.meta.url),'utf8'),readFileSync(new URL('../classic-race.html', import.meta.url),'utf8')]);
  for(const html of [index,classic])assert.doesNotMatch(html,/id="(?:settingsSoundBtn|soundBtn)"/);
  assert.ok(!main.includes('AudioContext'));
  assert.ok(!main.includes('drivingAudio'));
  assert.ok(!main.includes('playImpact('));
  assert.ok(!main.includes('playDriveBy('));
  assert.ok(!main.includes('function beep('));
  assert.ok(main.includes('engine.step(dt,'));
  assert.ok(main.includes('updateExhaustEffects(dt,sim)'));
});

test('mobile 3D startup imports the shadow-map tier helper it invokes',()=>{
  assert.match(main,/import \{[^}]*mobileShadowMapSize[^}]*\} from '\.\/mobilePerformance\.js/);
  assert.ok(main.includes('mobileShadowMapSize(mobilePerformanceState.qualityTier)'));
});


test('iPadOS desktop-site Safari is classified as mobile graphics, not a PC GPU',()=>{
  assert.ok(main.includes("const ipadOSDesktopMode=navigator.maxTouchPoints>1&&(navigator.platform==='MacIntel'||/Macintosh/.test(navigator.userAgent));"));
  assert.ok(main.includes("const mobileGraphics=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||ipadOSDesktopMode;"));
  assert.ok(main.includes("const pcGraphicsDevice=!mobileGraphics&&!/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);"));
  assert.ok(main.includes('deviceClass:{platform:navigator.platform,mobileGraphics,pcGraphicsDevice,maxTouchPoints:navigator.maxTouchPoints}'));
});


test('waterfall spray shader injects real GLSL line breaks rather than literal backslash sequences',()=>{
  assert.match(main,/#include <common>\\nattribute float aSprayPhase/);
  assert.match(main,/#include <begin_vertex>\\nfloat sprayAge/);
  assert.match(main,/#include <common>\\nvarying float vSprayFade/);
  assert.doesNotMatch(main,/#include <common>\\\\nattribute float aSprayPhase/);
  assert.ok(main.includes("gl_PointSize = size*aSpraySize"));
  assert.ok(main.includes("diffuseColor.a*=vSprayFade"));
});


test('waterfall mist particles use a soft circular alpha falloff instead of square point sprites',()=>{
  assert.ok(main.includes('float sprayDisc=length(gl_PointCoord-vec2(0.5));'));
  assert.ok(main.includes('diffuseColor.a*=1.0-smoothstep(0.24,0.5,sprayDisc);'));
  assert.ok(main.includes("'animated-waterfall-mist-v2'"));
});
