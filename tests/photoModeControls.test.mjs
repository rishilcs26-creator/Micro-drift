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
