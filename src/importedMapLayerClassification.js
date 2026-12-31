const TOKEN_RULES = Object.freeze([
  { layer: 'roads', pattern: /(?:^|[^a-z0-9])(?:road|roads|roadway|highway|street|pavement|carriageway|asphalt)(?:$|[^a-z0-9])/ },
  { layer: 'trails', pattern: /(?:^|[^a-z0-9])(?:trail|trails|path|paths|footpath|walkway|track|tracks|ski trail)(?:$|[^a-z0-9])/ },
  { layer: 'terrain', pattern: /(?:^|[^a-z0-9])(?:base|terrain|ground|landform|elevation|topography)(?:$|[^a-z0-9])/ }
]);
function normalize(value) { return typeof value === 'string' ? value.toLowerCase().replace(/[_./-]+/g, ' ').replace(/\s+/g, ' ').trim() : ''; }
function metadataLabels(value, output, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 2) return;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string' && /^(?:name|layer|layername|category|type|sourcelayer|ifctype)$/i.test(key)) output.push(item);
    else if (item && typeof item === 'object' && /^(?:extras|metadata|properties|userData)$/i.test(key)) metadataLabels(item, output, depth + 1);
  }
}
export function classifyImportedMapMesh(node, { ancestors = [] } = {}) {
  const labels = [];
  if (typeof node?.name === 'string') labels.push(node.name);
  metadataLabels(node?.userData, labels);
  for (const ancestor of ancestors) {
    if (typeof ancestor === 'string') labels.push(ancestor);
    else if (ancestor && typeof ancestor === 'object') { if (typeof ancestor.name === 'string') labels.push(ancestor.name); metadataLabels(ancestor.userData, labels); }
  }
  const materials = Array.isArray(node?.material) ? node.material : node?.material ? [node.material] : [];
  for (const material of materials) { if (typeof material?.name === 'string') labels.push(material.name); metadataLabels(material?.userData, labels); }
  const normalizedLabels = labels.map(normalize).filter(Boolean);
  const matches = TOKEN_RULES.filter(rule => normalizedLabels.some(label => rule.pattern.test(label)));
  const distinct = [...new Set(matches.map(match => match.layer))];
  const layer = distinct.length === 1 ? distinct[0] : 'other';
  const geometry = node?.geometry, positionCount = geometry?.attributes?.position?.count || 0;
  const indexCount = geometry?.index?.count || 0;
  return Object.freeze({ layer, confidence: distinct.length === 1 ? 'semantic-label' : 'unclassified',
    labels: Object.freeze(normalizedLabels), triangles: Math.floor((indexCount || positionCount) / 3),
    vertices: positionCount, hasVertexColors: !!geometry?.attributes?.color, materialCount: materials.length });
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
