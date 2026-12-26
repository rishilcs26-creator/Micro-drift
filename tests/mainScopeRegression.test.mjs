import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('frame loop reaches input helpers only through module-scope hooks', () => {
  const frame = main.slice(main.indexOf('function frame(){'));
  assert.doesNotMatch(frame, /(^|[^.\\w])syncInputs\\(\\)/m);
  assert.match(frame, /frameSyncInputs\\(\\);/);
  assert.match(main, /let frameSyncInputs=\\(\\)=>\\{\\},frameClearHeldControls=\\(\\)=>\\{\\};/);
  assert.match(main, /frameSyncInputs=syncInputs;frameClearHeldControls=clearHeldControls;/);
  assert.match(main, /function togglePause\\(\\)[\\s\\S]*?frameClearHeldControls\\(\\);/);
});

test('helpers used by gear, boost, and load UI and phone touch are declared', () => {
  assert.match(main, /function showToast\\(/);
  assert.match(main, /driveTouchId=null/);
});
