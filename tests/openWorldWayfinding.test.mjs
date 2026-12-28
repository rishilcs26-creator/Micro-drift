import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, buildOpenWorldGeometry } from '../src/maps.js';
import { createOpenWorldWayfindingPlan } from '../src/openWorldWayfinding.js';

test('each destination receives deterministic, map-authentic free-roam wayfinding',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  const a=createOpenWorldWayfindingPlan(map,layout),b=createOpenWorldWayfindingPlan(map,layout);
  assert.equal(a.length,8,map.id);
  assert.deepEqual(a,b,map.id);
  assert.equal(new Set(a.map(item=>item.id)).size,8,map.id);
  assert.ok(a.every(item=>Number.isFinite(item.x)&&Number.isFinite(item.z)&&Number.isFinite(item.yaw)),map.id);
  assert.ok(a.every(item=>typeof item.label==='string'&&item.label.length>0),map.id);
 }
});
test('wayfinding remains scenery-only and validates unsafe planner inputs',()=>{
 const map=MAPS.desk,layout=buildOpenWorldGeometry(map),markers=createOpenWorldWayfindingPlan(map,layout);
 assert.ok(markers.every(item=>item.roadIndex>=0));
 assert.deepEqual(layout.colliders,{segments:[],circles:[]});
 assert.throws(()=>createOpenWorldWayfindingPlan(null,layout),/needs a map/);
 assert.throws(()=>createOpenWorldWayfindingPlan(map,layout,{count:0}),/settings are invalid/);
 assert.throws(()=>createOpenWorldWayfindingPlan(map,layout,{roadOffset:-1}),/settings are invalid/);
});

import { readFile } from 'node:fs/promises';
test('free-roam signboards render their destination labels as readable textures',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/signCanvas.width=512;signCanvas.height=256/);
 assert.match(main,/signContext.fillText(sign.label/);
 assert.match(main,/new THREE.CanvasTexture(signCanvas)/);
});
