import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('wet asphalt film darkens the lit surface before adding water reflections',()=>{
 const darken='outgoingLight *= 1.0 - macroRoadWetMask * 0.085 - macroRoadPuddle * 0.045;';
 const reflection='vec3 macroRoadReflectTint = mix(';
 assert.ok(main.includes(darken));
 assert.ok(main.indexOf(darken)<main.indexOf(reflection));
 assert.ok(main.includes('macroRoadWetMask'));
 assert.ok(main.includes('macroRoadPuddle'));
});
test('wet asphalt film shader and entry point invalidate cached programs',()=>{
 assert.ok(main.includes('|wet-asphalt-film-darkening-1'));
 assert.ok(html.includes('wet-asphalt-film-darkening-1'));
});
