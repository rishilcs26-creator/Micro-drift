import test from 'node:test';
import assert from 'node:assert/strict';
import { auditImportedMapScene } from '../src/importedMapSceneAudit.js';
import { classifyImportedMapMesh } from '../src/importedMapLayerClassification.js';

test('aggregates world-space bounds and geometry independently by semantic layer',()=>{
 const report=auditImportedMapScene([
  {name:'Road_A',layer:'roads',triangles:12,vertices:36,hierarchy:['World','Roads','Road_A'],materialNames:['Asphalt'],bounds:{min:[-5,1,-2],max:[5,2,2]}},
  {name:'Ground',layer:'terrain',triangles:30,vertices:60,hierarchy:['World','Terrain','Ground'],materialNames:['Soil'],bounds:{min:[-20,-1,-20],max:[20,3,20]}}
 ]);
 assert.equal(report.meshCount,2);assert.equal(report.totalTriangles,42);
 assert.deepEqual(report.worldBounds.min,[-20,-1,-20]);assert.deepEqual(report.worldBounds.max,[20,3,20]);
 assert.deepEqual(report.layers.roads.bounds.dimensions,[10,1,4]);assert.equal(report.layers.roads.triangles,12);
});
test('flags missing and degenerate bounds without inventing spatial coverage',()=>{
 const report=auditImportedMapScene([
  {name:'NoBounds',layer:'other',triangles:2,vertices:6},
  {name:'Flat',layer:'roads',triangles:4,vertices:8,bounds:{min:[0,0,0],max:[1,0,1]}}
 ]);
 assert.equal(report.missingBounds,1);assert.equal(report.zeroAreaBounds,1);
 assert.equal(report.worldBounds.min[1],0);assert.equal(report.worldBounds.max[1],0);
});
test('reports duplicate node names and preserves full hierarchy/material provenance',()=>{
 const report=auditImportedMapScene([
  {name:'Mesh',layer:'other',hierarchy:['Scene','Group A','Mesh'],materialNames:['M1']},
  {name:'Mesh',layer:'other',hierarchy:['Scene','Group B','Mesh'],materialNames:['M2']}
 ]);
 assert.deepEqual(report.duplicateNames,[{name:'Mesh',count:2}]);
 assert.deepEqual(report.meshes[1].hierarchy,['Scene','Group B','Mesh']);
 assert.deepEqual(report.meshes[0].materialNames,['M1']);
});
test('empty scene produces finite zero-valued summary and no bounds',()=>{
 const report=auditImportedMapScene([]);
 assert.equal(report.meshCount,0);assert.equal(report.totalTriangles,0);
 assert.equal(report.worldBounds,null);assert.deepEqual(report.hierarchyDepth,{min:0,max:0});
});

test('preserves semantic source labels and confidence evidence for unclassified geometry',()=>{
 const report=auditImportedMapScene([
  {name:'Mesh_07',layer:'other',confidence:'unclassified',labels:['waikiki asphalt','export layer 4'],materialCount:2,materialNames:['RoadSurface','PBR']},
  {name:'RoadMesh',layer:'roads',confidence:'semantic-label',labels:['Roads','RoadSurface'],materialCount:1,materialNames:['Asphalt']}
 ]);
 assert.deepEqual(report.classificationConfidence,{ 'semantic-label':1,unclassified:1 });
 assert.deepEqual(report.semanticLabelEvidence,[
  {label:'export layer 4',meshCount:1},{label:'Roads',meshCount:1},{label:'RoadSurface',meshCount:1},{label:'waikiki asphalt',meshCount:1}
 ]);
 assert.deepEqual(report.meshes[0].labels,['waikiki asphalt','export layer 4']);
 assert.equal(report.meshes[0].materialCount,2);
});



test('records label source provenance and reports contradictory semantic matches',()=>{
 const road=classifyImportedMapMesh({name:'RoadMesh',userData:{layer:'Roads'},material:{name:'RoadSurface'}},{ancestors:[{name:'Export Group'}]});
 assert.equal(road.layer,'roads');
 assert.equal(road.classificationReason,'single-semantic-layer');
 assert.ok(road.labelEvidence.some(item=>item.source==='mesh-name'&&item.value==='RoadMesh'));
 assert.ok(road.labelEvidence.some(item=>item.source==='mesh-metadata.layer'&&item.value==='Roads'));
 assert.ok(road.labelEvidence.some(item=>item.source==='material-name'&&item.value==='RoadSurface'));
 const conflict=classifyImportedMapMesh({name:'Roads',material:{name:'Terrain'}});
 assert.equal(conflict.layer,'other');
 assert.equal(conflict.classificationReason,'conflicting-semantic-layers');
 assert.deepEqual(conflict.matchedLayers,['terrain','roads']);
});
test('scene audit aggregates semantic label sources and classification reasons',()=>{
 const report=auditImportedMapScene([{name:'Mesh',layer:'other',confidence:'unclassified',classificationReason:'conflicting-semantic-layers',
  labels:['roads','terrain'],labelEvidence:[{source:'mesh-name',value:'Roads',normalized:'roads'},{source:'material-name',value:'Terrain',normalized:'terrain'}]}]);
 assert.deepEqual(report.classificationReasons,{'conflicting-semantic-layers':1});
 assert.deepEqual(report.semanticLabelSources,{'material-name':1,'mesh-name':1});
 assert.deepEqual(report.meshes[0].labelEvidence.map(item=>item.source),['mesh-name','material-name']);
});
