import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');

test('photo mode is restricted to an active open-world session',()=>{
 assert.match(main,/activeGameMode!==\x27openWorld\x27/);
 assert.match(main,/if\(state\.started&&!photoMode\)/);
});

test('photo camera has independent look and six-axis movement controls',()=>{
 for(const key of ['w','a','s','d','q','e'])assert.ok(main.includes("photoMoveKeys.has('"+key+"')"));
 assert.match(main,/photoYaw-=dx\*\.004/);
 assert.match(main,/photoPitch=THREE\.MathUtils\.clamp/);
 assert.match(main,/photoSpeed=THREE\.MathUtils\.clamp/);
});

test('photo mode exposes desktop and touch controls without replacing the driving HUD permanently',()=>{
 assert.match(html,/id="photoModeBtn"/);
 assert.match(html,/id="photoModePanel"/);
 for(const key of ['w','a','s','d','q','e'])assert.ok(html.includes('data-photo-key="'+key+'"'));
 assert.match(css,/\.hud\.photo-mode/);
 assert.match(main,/if\(photoMode\)\{updatePhotoCamera\(dt\)\}/);
});
