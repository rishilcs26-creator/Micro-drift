import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const photoModeStart=main.indexOf('function setPhotoMode(enabled)');
const bindStart=main.indexOf('function bind(){');
const frameStart=main.indexOf('function frame(){');

test('Photo Mode keyboard state is module-scoped and available to setPhotoMode',()=>{
  assert.ok(photoModeStart>0&&bindStart>photoModeStart,'Photo Mode and bind functions must exist in expected order');
  const moduleScope=main.slice(0,photoModeStart);
  assert.match(moduleScope,/const keys\s*=\s*new Set\(\)/,'keyboard state must be declared outside bind()');
  const bindBody=main.slice(bindStart,frameStart>bindStart?frameStart:undefined);
  assert.doesNotMatch(bindBody,/const keys\s*=\s*new Set\(\)/,'bind() must not shadow module keyboard state');
  const photoModeBody=main.slice(photoModeStart,main.indexOf('function updatePhotoCamera',photoModeStart));
  assert.match(photoModeBody,/keys\.clear\(\)/,'Photo Mode must clear held driving keys on entry and exit');
});

import {readFileSync as readHtml} from 'node:fs';
const html=readHtml(new URL('../index.html',import.meta.url),'utf8');
test('the published entry point invalidates the JavaScript module cache for the Photo Mode fix',()=>{
  const moduleScript=html.match(/<script type="module" src="\.\/src\/main\.js\?([^"]+)"/);
  assert.ok(moduleScript,'main module script URL must exist');
  assert.match(moduleScript[1],/photo-mode-key-scope-fix-1/,'main module URL must carry the current Photo Mode cache version');
});

test('Photo Mode look drag is captured above HUD overlays and ignores its controls',()=>{
  const bindBody=main.slice(main.indexOf('function bindPhotoMode'),main.indexOf('function resetCar',main.indexOf('function bindPhotoMode')));
  assert.match(bindBody,/document\.addEventListener\('pointerdown',[\s\S]*?\{capture:true\}\)/,'pointerdown must be captured at document level');
  assert.match(bindBody,/document\.addEventListener\('pointermove',[\s\S]*?\{capture:true\}\)/,'pointermove must be captured at document level');
  assert.match(bindBody,/photoModePanel,#photoModeBtn,#pauseBtn,button,\[data-photo-key\]/,'camera look must not steal control-button gestures');
  assert.match(bindBody,/photoYaw-=dx\*\.004/,'horizontal drag must rotate camera yaw');
  assert.match(bindBody,/photoPitch=THREE\.MathUtils\.clamp\(photoPitch-dy\*\.004/,'vertical drag must rotate camera pitch');
});
