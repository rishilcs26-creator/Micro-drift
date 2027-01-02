import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

test('photo mode touch controls capture and release each movement key', () => {
  assert.match(main, /button\.setPointerCapture\?\.\(e\.pointerId\)/);
  assert.match(main, /photoMoveKeys\.add\(key\)/);
  assert.match(main, /photoMoveKeys\.delete\(key\)/);
  assert.match(main, /button\.addEventListener\('pointercancel',up\)/);
});

test('photo mode keeps the pause control visible and reachable', () => {
  assert.match(css, /\.hud\.photo-mode #pauseBtn\{display:block!important/);
  assert.match(css, /\.hud\.photo-mode #pauseBtn\{[^}]*pointer-events:auto/);
  assert.match(main, /if\(photoMode\)setPhotoMode\(false\);togglePause/);
});

test('photo mode touch controls have a usable touch target', () => {
  assert.match(css, /\.photo-touch-controls button\{[^}]*min-width:48px;min-height:42px/);
});

import {photoLensFov,photoRollRadians,photoHourToElapsed,photoElapsedToHour} from '../src/photoModeControls.js';
test('photo lens presets produce progressively narrower perspective fields of view',()=>{
 const f=[24,35,50,85].map(value=>photoLensFov(value));
 assert.ok(f[0]>f[1]&&f[1]>f[2]&&f[2]>f[3]);
 assert.ok(Math.abs(f[0]-53.1301)<.01);
 assert.ok(Math.abs(f[3]-16.0695)<.01);
});
test('unsupported focal lengths safely fall back to 35mm',()=>assert.equal(photoLensFov(70),photoLensFov(35)));
test('photo roll is clamped to plus or minus fifteen degrees',()=>{
 assert.ok(Math.abs(photoRollRadians(15)-Math.PI/12)<1e-10);
 assert.ok(Math.abs(photoRollRadians(-99)+Math.PI/12)<1e-10);
 assert.equal(photoRollRadians(NaN),0);
});
test('photo time round-trips across destination-specific lighting phase offsets',()=>{
 const profile={cycleSeconds:720,phaseOffset:.014};
 for(const hour of [0,5.5,12,18,23.75]){
  const restored=photoElapsedToHour(profile,photoHourToElapsed(profile,hour));
  const error=Math.min(Math.abs(restored-hour),24-Math.abs(restored-hour));
  assert.ok(error<1e-8);
 }
});
test('photo time input clamps to the daily range',()=>{
 assert.equal(photoHourToElapsed({cycleSeconds:600},-5),photoHourToElapsed({cycleSeconds:600},0));
 assert.equal(photoHourToElapsed({cycleSeconds:600},40),photoHourToElapsed({cycleSeconds:600},24));
});

test('photo mode wires lens, roll, sun-time and shutter controls',()=>{
 assert.match(main,/photoLensSelect.*setPhotoLens/);
 assert.match(main,/photoRoll.*photoRollDegrees/);
 assert.match(main,/photoSunHour.*photoSunHour/);
 assert.match(main,/photoShutter.*capturePhoto/);
 assert.match(main,/toDataURL\('image\/png'\)/);
});
test('photo sun-time override is limited to Photo Mode and restores the live clock',()=>{
 assert.match(main,/if\(photoMode&&Number\.isFinite\(photoSunHour\).*photoHourToElapsed/);
 assert.match(main,/else\{photoSunHour=null/);
});
test('photo camera panel exposes all focal-length presets and local PNG capture',()=>{
 assert.match(main,/photo-mode-pro-camera-1/);
 assert.match(css,/\.photo-tool-grid/);
 assert.match(main,/photoLensFov\(photoLensMm\)/);
});
