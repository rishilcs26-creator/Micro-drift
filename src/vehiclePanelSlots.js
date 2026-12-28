// Scene-graph capability discovery for vehicle livery.
// Only explicitly authored mesh nodes are eligible; generic groups such as
// "bodywork" are intentionally never promoted to decal targets.
const PANEL_NAME_PREFIX = 'panel:';
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/i;

function panelIdForNode(node) {
  const authored = node?.userData?.vehiclePanelId;
  const named = typeof node?.name === 'string' && node.name.startsWith(PANEL_NAME_PREFIX)
    ? node.name.slice(PANEL_NAME_PREFIX.length)
    : null;
  const id = typeof authored === 'string' ? authored : named;
  return typeof id === 'string' && ID_PATTERN.test(id) ? id : null;
}

function collectNodes(root) {
  const nodes = [];
  if (!root || typeof root !== 'object') return nodes;
  if (typeof root.traverse === 'function') {
    root.traverse(node => nodes.push(node));
  } else {
    const visit = node => {
      if (!node || typeof node !== 'object') return;
      nodes.push(node);
      if (Array.isArray(node.children)) node.children.forEach(visit);
    };
    visit(root);
  }
  return nodes;
}

export function buildVehiclePanelManifest(root, graphicIds = []) {
  const nodes = collectNodes(root);
  const panels = new Map();
  const duplicates = new Set();
  for (const node of nodes) {
    const id = panelIdForNode(node);
    if (!id || node.isMesh !== true) continue;
    if (panels.has(id)) duplicates.add(id);
    else panels.set(id, node);
  }
  for (const id of duplicates) panels.delete(id);
  return {
    panelIds: [...panels.keys()].sort(),
    graphicIds: [...new Set(graphicIds.filter(id => typeof id === 'string' && ID_PATTERN.test(id)))].sort(),
    duplicatePanelIds: [...duplicates].sort(),
    getPanelNode(id) { return panels.get(id) || null; }
  };
}

export function isDecalProjectionSurface(surfaceNormal, projectionNormal, maxAngleDeg = 45) {
  if (!Array.isArray(surfaceNormal) || !Array.isArray(projectionNormal) ||
      surfaceNormal.length !== 3 || projectionNormal.length !== 3 ||
      !surfaceNormal.every(Number.isFinite) || !projectionNormal.every(Number.isFinite) ||
      !Number.isFinite(maxAngleDeg)) return false;
  const aLength = Math.hypot(...surfaceNormal);
  const bLength = Math.hypot(...projectionNormal);
  if (aLength < 1e-8 || bLength < 1e-8) return false;
  const angleLimit = Math.max(1, Math.min(89, maxAngleDeg));
  const dot = surfaceNormal.reduce((sum, value, index) => sum + value * projectionNormal[index], 0) / (aLength * bLength);
  return dot >= Math.cos(angleLimit * Math.PI / 180);
}

export function resolveVehiclePanelNode(root, panelId) {
  if (typeof panelId !== 'string' || !ID_PATTERN.test(panelId)) return null;
  const manifest = buildVehiclePanelManifest(root);
  return manifest.getPanelNode(panelId);
}
