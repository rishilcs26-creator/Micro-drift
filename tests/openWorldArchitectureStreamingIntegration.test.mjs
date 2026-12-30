import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('destination architecture keeps detailed and far-silhouette representations in 500m HLOD cells',()=>{
 assert.match(source,/createOpenWorldArchitectureLodCells\(architecturePlan\.buildings,\{cellSize:500\}\)/);
 assert.match(source,/open-world-architecture-detail-cell-/);
 assert.match(source,/open-world-architecture-proxy-cell-/);
 assert.match(source,/createOpenWorldVisibilityBatch\(detailGroup,[\s\S]*proxyMesh:proxyGroup/);
});

test('far architecture silhouettes skip static shadow casting while detailed nearby buildings retain it',()=>{
 assert.match(source,/proxyGroup\.userData\.castStaticShadows=false/);
 assert.match(source,/mesh\.castShadow=batch\.parent!==scene&&batch\.parent\.userData\?\.castStaticShadows!==false/);
 assert.doesNotMatch(source,/architectureCellGroups=new Map\(\)/);
});
