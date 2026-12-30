import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('open-world architecture is grouped into kilometre-scale distance-streamed cells',()=>{
  assert.match(source,/architectureCellGroups=new Map\(\)/);
  assert.match(source,/Math\.floor\(x\/1000\),cellZ=Math\.floor\(z\/1000\)/);
  assert.match(source,/createOpenWorldVisibilityBatch\(group,\{x:cellX,z:cellZ\},\{cellSize:1000,enterDistance:4300,exitDistance:4800\}\)/);
  assert.match(source,/openWorldVegetationVisibilityBatches\.push\(createOpenWorldVisibilityBatch\(group/);
});

test('architecture streaming leaves authoritative building collision generation intact',()=>{
  const plan=source.indexOf('const buildingColliders=createOpenWorldSceneryColliders({buildings:architecturePlan.buildings})');
  const render=source.indexOf('buildOpenWorldArchitecture({',plan);
  assert.ok(plan>=0&&render>plan);
  assert.match(source,/mesh\.castShadow=batch\.parent!==scene&&batch\.parent\.userData\?\.castStaticShadows!==false/);
});
