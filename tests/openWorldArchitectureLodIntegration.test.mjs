import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('open-world architecture uses cell HLOD while keeping full building colliders authoritative',()=>{
  const collisionAt=main.indexOf('OPEN_WORLD_ARCHITECTURE_COLLIDERS=createOpenWorldArchitectureColliders(architecturePlan)');
  const lodAt=main.indexOf('createOpenWorldArchitectureLodCells(architecturePlan.buildings');
  assert.ok(collisionAt>=0&&lodAt>collisionAt,'full orientation-aware building collision plan must be created before render LOD partitioning');
  assert.doesNotMatch(main,/createOpenWorldSceneryColliders\(\{buildings:architecturePlan\.buildings\}\)/,'legacy scenery building walls must not duplicate the architecture collision plan');
  assert.match(main,/proxyGroup\.name='open-world-architecture-proxy-cell-/);
  assert.match(main,/detailDistance:1800,detailExitDistance:2100/);
  assert.match(main,/proxyMesh:proxyGroup/);
  assert.match(main,/getWorldEnvironmentState\('vegetationVisibility'\)\?\.batches\.push\(createOpenWorldVisibilityBatch\(detailGroup/);
  assert.match(main,/import \{ createOpenWorldArchitectureLodCells \} from '\.\/openWorldArchitectureLod\.js/);
});
