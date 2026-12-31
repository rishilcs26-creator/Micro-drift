/**
 * Builds two full-scale perimeter connector roads for each imported destination.
 * The outbound gate leads to the next destination in the closed itinerary;
 * the inbound gate is reached from the previous destination. Coordinates are
 * raw regional-road units here; maps.js applies its established world scale.
 */
export function createDestinationLoopGatePlan({
 mapId, mapIds, outerNodes, worldScale = 8, gateRadiusRaw = 620,
 connectorWidth = 13.2
} = {}) {
 if (typeof mapId !== 'string' || !Array.isArray(mapIds) || mapIds.length < 3 ||
     new Set(mapIds).size !== mapIds.length || !mapIds.includes(mapId)) {
  throw new TypeError('Destination loop gate requires a known map in a unique loop');
 }
 if (!Array.isArray(outerNodes) || outerNodes.length < 6 ||
     !outerNodes.every(p => Number.isFinite(p?.x) && Number.isFinite(p?.z))) {
  throw new TypeError('Destination loop gate requires a valid regional outer ring');
 }
 if (![worldScale, gateRadiusRaw, connectorWidth].every(Number.isFinite) ||
     worldScale <= 0 || gateRadiusRaw <= 0 || connectorWidth <= 0) {
  throw new RangeError('Destination loop gate dimensions must be positive and finite');
 }
 const index = mapIds.indexOf(mapId), outboundIndex = index % outerNodes.length;
 const inboundIndex = (outboundIndex + Math.floor(outerNodes.length / 2)) % outerNodes.length;
 const makeGate = (nodeIndex, role) => {
  const node = outerNodes[nodeIndex], length = Math.hypot(node.x, node.z);
  if (length < 1 || length >= gateRadiusRaw) throw new RangeError('Regional ring node is outside connector gate bounds');
  const ux = node.x / length, uz = node.z / length, tx = -uz, tz = ux;
  const bend = (index % 2 ? 1 : -1) * (role === 'outbound' ? 9 : -9);
  const points = [
   [node.x, node.z],
   [ux * (length + 35), uz * (length + 35)],
   [ux * (gateRadiusRaw - 35) + tx * bend, uz * (gateRadiusRaw - 35) + tz * bend],
   [ux * gateRadiusRaw, uz * gateRadiusRaw]
  ];
  const position = Object.freeze({ x: ux * gateRadiusRaw * worldScale, z: uz * gateRadiusRaw * worldScale });
  const outwardYaw = Math.atan2(ux, uz);
  return Object.freeze({
   role, nodeIndex, position, outwardYaw,
   entryYaw: role === 'inbound' ? outwardYaw + Math.PI : outwardYaw,
   path: Object.freeze(points.map(point => Object.freeze(point)))
  });
 };
 const outbound = makeGate(outboundIndex, 'outbound');
 const inbound = makeGate(inboundIndex, 'inbound');
 return Object.freeze({
  mapId, previousMapId: mapIds[(index - 1 + mapIds.length) % mapIds.length],
  nextMapId: mapIds[(index + 1) % mapIds.length],
  outbound, inbound,
  paths: Object.freeze([
   Object.freeze({ points: outbound.path, width: connectorWidth, kind: 'inter-map-loop-connector', closed: false, gateRole: 'outbound' }),
   Object.freeze({ points: inbound.path, width: connectorWidth, kind: 'inter-map-loop-connector', closed: false, gateRole: 'inbound' })
  ]),
  snapshot: Object.freeze({ connectorCount: 2, gateCount: 2, worldScale, gateRadius: gateRadiusRaw * worldScale })
 });
}
