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


test('photo mode reports live world coordinates, heading and movement speed',()=>{
 assert.match(main,/photoModeReadout/);
 assert.match(main,/p\.x\.toFixed\(1\)/);
 assert.match(main,/p\.y\.toFixed\(1\)/);
 assert.match(main,/p\.z\.toFixed\(1\)/);
 assert.match(main,/photoYaw\*180\/Math\.PI/);
 assert.match(html,/id="photoModeReadout"/);
 assert.match(css,/\.photo-mode-readout/);
});


test('photo mode provides a one-tap return to a known map-start inspection view',()=>{
 assert.match(main,/function resetPhotoCameraToMapStart\(\)/);
 assert.match(main,/photoCameraResetBtn/);
 assert.match(main,/camera\.position\.set\(START_POS\.x,28,START_POS\.z\+42\)/);
 assert.match(html,/id="photoCameraResetBtn"/);
 assert.match(css,/\.photo-camera-reset/);
});
