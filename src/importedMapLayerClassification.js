const TOKEN_RULES = Object.freeze([
  { layer: 'roads', pattern: /(?:^|[^a-z0-9])(?:road|roads|roadway|highway|street|pavement|carriageway|asphalt)(?:$|[^a-z0-9])/ },
  { layer: 'trails', pattern: /(?:^|[^a-z0-9])(?:trail|trails|path|paths|footpath|walkway|track|tracks|ski trail)(?:$|[^a-z0-9])/ },
  { layer: 'terrain', pattern: /(?:^|[^a-z0-9])(?:base|terrain|ground|landform|elevation|topography)(?:$|[^a-z0-9])/ }
]);
function normalize(value) { return typeof value === 'string' ? value.toLowerCase().replace(/[_./-]+/g, ' ').replace(/\\s+/g, ' ').trim() : ''; }
function metadataLabels(value, output, source, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 2) return;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string' && /^(?:name|layer|layername|category|type|sourcelayer|ifctype)$/i.test(key)) output.push({source:source+'.'+key,value:item});
    else if (item && typeof item === 'object' && /^(?:extras|metadata|properties|userData)$/i.test(key)) metadataLabels(item, output, source+'.'+key, depth + 1);
  }
}
function addLabel(output,source,value){if(typeof value==='string'&&value.trim())output.push({source,value});}
export function classifyImportedMapMesh(node, { ancestors = [] } = {}) {
  const evidence = [];
  addLabel(evidence,'mesh-name',node?.name);
  metadataLabels(node?.userData,evidence,'mesh-metadata');
  for (const ancestor of ancestors) {
    if (typeof ancestor === 'string') addLabel(evidence,'ancestor-name',ancestor);
    else if (ancestor && typeof ancestor === 'object') { addLabel(evidence,'ancestor-name',ancestor.name); metadataLabels(ancestor.userData,evidence,'ancestor-metadata'); }
  }
  const materials = Array.isArray(node?.material) ? node.material : node?.material ? [node.material] : [];
  for (const material of materials) { addLabel(evidence,'material-name',material?.name); metadataLabels(material?.userData,evidence,'material-metadata'); }
  const labelEvidence=evidence.map(item=>Object.freeze({...item,normalized:normalize(item.value)})).filter(item=>item.normalized);
  const labels=[...new Set(labelEvidence.map(item=>item.normalized))];
  const matches=TOKEN_RULES.map(rule=>({layer:rule.layer,evidence:labelEvidence.filter(item=>rule.pattern.test(item.normalized))})).filter(match=>match.evidence.length);
  const distinct=[...new Set(matches.map(match=>match.layer))];
  const layer=distinct.length===1?distinct[0]:'other';
  const geometry=node?.geometry,positionCount=geometry?.attributes?.position?.count||0;
  const indexCount=geometry?.index?.count||0;
  return Object.freeze({layer,confidence:distinct.length===1?'semantic-label':'unclassified',
    classificationReason:distinct.length===1?'single-semantic-layer':distinct.length>1?'conflicting-semantic-layers':'no-semantic-match',
    matchedLayers:Object.freeze(distinct),labelEvidence:Object.freeze(labelEvidence),
    matchedEvidence:Object.freeze(matches.map(match=>Object.freeze({layer:match.layer,evidence:Object.freeze(match.evidence)}))),
    labels:Object.freeze(labels),triangles:Math.floor((indexCount||positionCount)/3),
    vertices:positionCount,hasVertexColors:!!geometry?.attributes?.color,materialCount:materials.length});
}
export function summarizeImportedMapMeshes(meshes) {
  if (!Array.isArray(meshes)) throw new TypeError('Imported map meshes must be an array');
  const layers = { terrain: { meshes: 0, triangles: 0, vertices: 0 }, roads: { meshes: 0, triangles: 0, vertices: 0 }, trails: { meshes: 0, triangles: 0, vertices: 0 }, other: { meshes: 0, triangles: 0, vertices: 0 } };
  for (const mesh of meshes) { if (!mesh || !layers[mesh.layer]) continue; const target = layers[mesh.layer]; target.meshes++; target.triangles += Number.isFinite(mesh.triangles) ? mesh.triangles : 0; target.vertices += Number.isFinite(mesh.vertices) ? mesh.vertices : 0; }
  return Object.freeze({ meshCount: Object.values(layers).reduce((sum, layer) => sum + layer.meshes, 0),
    triangleCount: Object.values(layers).reduce((sum, layer) => sum + layer.triangles, 0),
    classifiedMeshCount: layers.terrain.meshes + layers.roads.meshes + layers.trails.meshes, unclassifiedMeshCount: layers.other.meshes,
    layers: Object.freeze(Object.fromEntries(Object.entries(layers).map(([key, value]) => [key, Object.freeze(value)]))) });
}
