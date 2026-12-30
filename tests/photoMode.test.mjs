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
