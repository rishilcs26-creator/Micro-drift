const LAYERS=Object.freeze(['terrain','roads','trails','other']);
function finitePoint(point){return Array.isArray(point)&&point.length===3&&point.every(Number.isFinite);}
function unionBounds(current,next){
 if(!next)return current;
 if(!finitePoint(next.min)||!finitePoint(next.max))return current;
 if(!current)return {min:[...next.min],max:[...next.max]};
 return {min:current.min.map((value,index)=>Math.min(value,next.min[index])),max:current.max.map((value,index)=>Math.max(value,next.max[index]))};
}
function dimensions(bounds){return bounds?bounds.min.map((value,index)=>Math.max(0,bounds.max[index]-value)):null;}
/** Read-only imported GLTF scene audit. Bounds are world-space metres after the canonical transform. */
export function auditImportedMapScene(meshes){
 if(!Array.isArray(meshes))throw new TypeError('Imported scene audit requires mesh reports');
 const layers=Object.fromEntries(LAYERS.map(layer=>[layer,{meshes:0,triangles:0,vertices:0,bounds:null}]));
 const names=new Map(),hierarchyDepths=[],labelCounts=new Map(),confidenceCounts=new Map(),sourceCounts=new Map(),reasonCounts=new Map();let sceneBounds=null,missingBounds=0,zeroAreaBounds=0,totalTriangles=0,totalVertices=0;
 const records=[];
 for(const mesh of meshes){
  if(!mesh||!LAYERS.includes(mesh.layer))continue;
  const layer=layers[mesh.layer],bounds=mesh.bounds&&finitePoint(mesh.bounds.min)&&finitePoint(mesh.bounds.max)?mesh.bounds:null;
  const triangles=Number.isFinite(mesh.triangles)?mesh.triangles:0,vertices=Number.isFinite(mesh.vertices)?mesh.vertices:0;
  layer.meshes++;layer.triangles+=triangles;layer.vertices+=vertices;
  layer.bounds=unionBounds(layer.bounds,bounds);sceneBounds=unionBounds(sceneBounds,bounds);
  if(!bounds)missingBounds++;else if(dimensions(bounds).some(value=>value<=1e-6))zeroAreaBounds++;
  totalTriangles+=triangles;totalVertices+=vertices;
  const name=String(mesh.name||'(unnamed)');names.set(name,(names.get(name)||0)+1);
  const labels=[...new Set((Array.isArray(mesh.labels)?mesh.labels:[]).filter(value=>typeof value==='string'&&value.trim()).map(value=>value.trim()))];
  const labelEvidence=(Array.isArray(mesh.labelEvidence)?mesh.labelEvidence:[]).filter(item=>item&&typeof item.source==='string'&&typeof item.value==='string').map(item=>Object.freeze({source:item.source,value:item.value,normalized:String(item.normalized||item.value).trim()}));
  const confidence=String(mesh.confidence||'unknown'),reason=String(mesh.classificationReason||'not-reported');
  confidenceCounts.set(confidence,(confidenceCounts.get(confidence)||0)+1);reasonCounts.set(reason,(reasonCounts.get(reason)||0)+1);
  for(const label of labels)labelCounts.set(label,(labelCounts.get(label)||0)+1);
  for(const item of labelEvidence)sourceCounts.set(item.source,(sourceCounts.get(item.source)||0)+1);
  hierarchyDepths.push(Array.isArray(mesh.hierarchy)?mesh.hierarchy.length:0);
  records.push(Object.freeze({name,hierarchy:Object.freeze([...(mesh.hierarchy||[])]),layer:mesh.layer,confidence,classificationReason:reason,
   matchedLayers:Object.freeze([...(mesh.matchedLayers||[])]),labels:Object.freeze(labels),labelEvidence:Object.freeze(labelEvidence),triangles,vertices,
   materialCount:Number.isFinite(mesh.materialCount)?mesh.materialCount:(mesh.materialNames||[]).length,
   materialNames:Object.freeze([...(mesh.materialNames||[])]),bounds:bounds?Object.freeze({min:Object.freeze([...bounds.min]),max:Object.freeze([...bounds.max])}):null}));
 }
 const duplicateNames=[...names].filter(([,count])=>count>1).map(([name,count])=>Object.freeze({name,count}));
 return Object.freeze({meshCount:records.length,totalTriangles,totalVertices,missingBounds,zeroAreaBounds,
  duplicateNameCount:duplicateNames.length,duplicateNames:Object.freeze(duplicateNames),
  classificationConfidence:Object.freeze(Object.fromEntries([...confidenceCounts].sort((a,b)=>a[0].localeCompare(b[0])))),
  classificationReasons:Object.freeze(Object.fromEntries([...reasonCounts].sort((a,b)=>a[0].localeCompare(b[0])))),
  semanticLabelSources:Object.freeze(Object.fromEntries([...sourceCounts].sort((a,b)=>a[0].localeCompare(b[0])))),
  semanticLabelEvidence:Object.freeze([...labelCounts].map(([label,meshCount])=>Object.freeze({label,meshCount})).sort((a,b)=>b.meshCount-a.meshCount||a.label.localeCompare(b.label))),
  hierarchyDepth:{min:hierarchyDepths.length?Math.min(...hierarchyDepths):0,max:hierarchyDepths.length?Math.max(...hierarchyDepths):0},
  worldBounds:sceneBounds?Object.freeze({min:Object.freeze(sceneBounds.min),max:Object.freeze(sceneBounds.max),dimensions:Object.freeze(dimensions(sceneBounds))}):null,
  layers:Object.freeze(Object.fromEntries(Object.entries(layers).map(([key,value])=>[key,Object.freeze({...value,
   bounds:value.bounds?Object.freeze({min:Object.freeze(value.bounds.min),max:Object.freeze(value.bounds.max),dimensions:Object.freeze(dimensions(value.bounds))}):null})]))),
  meshes:Object.freeze(records)});
}
