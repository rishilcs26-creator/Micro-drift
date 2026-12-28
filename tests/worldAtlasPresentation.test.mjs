import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
test('World Atlas retains all eleven selectable destinations',()=>{const ids=[...html.matchAll(/class="map-card(?: selected)?" data-map="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,11);assert.equal(new Set(ids).size,11);for(const id of ids)assert.ok(css.includes('data-map="'+id+'"'));});
test('World Atlas includes responsive and keyboard-focus layouts',()=>{assert.match(css,/@media\(max-width:760px\)[\s\S]*?\.menu-view \.map-picker\{grid-template-columns:repeat\(2/);assert.match(css,/@media\(orientation:landscape\) and \(max-height:500px\)[\s\S]*?\.menu-view \.map-picker\{grid-template-columns:repeat\(4/);assert.match(css,/\.menu-view \.map-card:focus-visible/);});
