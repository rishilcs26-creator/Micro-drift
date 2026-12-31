/**
 * Deterministic closed itinerary across every imported destination.
 * The loop is a destination-level route graph; local road geometry remains authored
 * by each map and is never rescaled or stitched by modifying source meshes.
 */
export function createDestinationLoop(mapIds, { startId = mapIds?.[0] } = {}) {
  if (!Array.isArray(mapIds) || mapIds.length < 3 ||
      mapIds.some(id => typeof id !== 'string' || !id.trim()) ||
      new Set(mapIds).size !== mapIds.length) {
    throw new TypeError('Destination loop requires at least three unique map IDs');
  }
  if (!mapIds.includes(startId)) throw new RangeError('Destination loop start map is unknown');
  const start = mapIds.indexOf(startId);
  const order = Object.freeze([...mapIds.slice(start), ...mapIds.slice(0, start)]);
  const legs = Object.freeze(order.map((from, index) => Object.freeze({
    index, from, to: order[(index + 1) % order.length],
    closesLoop: index === order.length - 1
  })));
  const indexById = new Map(order.map((id, index) => [id, index]));
  function getLeg(mapId) {
    const index = indexById.get(mapId);
    return index === undefined ? null : legs[index];
  }
  function getPrevious(mapId) {
    const index = indexById.get(mapId);
    return index === undefined ? null : order[(index - 1 + order.length) % order.length];
  }
  function getNext(mapId) {
    return getLeg(mapId)?.to ?? null;
  }
  return Object.freeze({
    order, legs, startId, getLeg, getNext, getPrevious,
    snapshot: Object.freeze({ destinationCount: order.length, legCount: legs.length, closed: true })
  });
}
