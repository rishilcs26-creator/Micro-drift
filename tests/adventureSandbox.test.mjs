import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
test('main entry remains the original multi-map Macro Drift race game',()=>{
 assert.match(html,/MACRO DRIFT — Desk Rally/);assert.match(html,/id="mapSelectionPanel"/);assert.match(html,/id="garageStudio"/);
 for(const map of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.ok(html.includes('data-map="'+map+'"'));
 for(const car of ['timeAttack','outlaw','kei','jdm'])assert.ok(html.includes('data-vehicle="'+car+'"'));
 assert.match(html,/src="\.\/src\/main\.js/);assert.doesNotMatch(html,/ADVENTURE SANDBOX/);
});
test('sandbox-inspired telemetry is display-only and reads original race state',()=>{
 for(const id of ['macroTelemetry','macroRpm','macroGear','macroRpmFill','macroBoostValue','macroBoostFill','macroDriftCallout','macroDriftAngle','macroDriftSurface'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(main,/state\.rpm/);assert.match(main,/state\.gear/);assert.match(main,/state\.charge/);assert.match(main,/latestSim\?\.slipAngle/);
 assert.match(main,/engine\.step\(dt,/);assert.match(main,/state\.steer,/);assert.match(css,/\.macro-telemetry/);assert.match(css,/\.macro-drift-callout\.visible/);
 assert.doesNotMatch(main,/autoDrive|autopilot|sandboxCar/);
});
test('original player controls and four camera modes remain available',()=>{
 for(const id of ['accelerator','brakePedal','reverseBtn','handbrakeBtn','boostBtn','recoverBtn','startRaceBtn'])assert.ok(html.includes('id="'+id+'"'));
 for(const mode of ['chase','cockpit','cinema','action'])assert.ok(html.includes('data-race-camera="'+mode+'"'));
 assert.match(main,/raceCountdown/);
});
