import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('wet puddles receive a narrow boundary transition distinct from their interiors',()=>{
 assert.ok(main.includes('macroRoadPuddleBoundary = (1.0 - smoothstep(0.015, 0.12, abs(macroRoadPattern - 0.64))) * uRoadPuddleContrast'));
 assert.ok(main.includes('macroRoadPuddleBoundary * 0.035 * macroRoadWetMask'));
 assert.ok(main.includes('macroRoadPuddleBoundary * 0.018 * macroRoadWetMask'));
});
test('puddle boundary shader cache is invalidated',()=>{
 assert.ok(main.includes('|puddle-boundary-wet-rims-1'));
 assert.ok(html.includes('puddle-boundary-wet-rims-1'));
});
