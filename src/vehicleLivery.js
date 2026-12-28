// Data-only vehicle livery model. Rendering and Three.js objects stay outside this module.
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = value => typeof value === 'number' && Number.isFinite(value);
const vector = (value, length, fallback) => Array.isArray(value) && value.length === length && value.every(finite)
  ? value.slice()
  : fallback.slice();
const normaliseVector = value => {
  const magnitude = Math.hypot(...value);
  return magnitude > 1e-8 ? value.map(component => component / magnitude) : [0, 0, 1];
};
const normaliseDegrees = value => ((value + 180) % 360 + 360) % 360 - 180;
const validId = value => typeof value === 'string' && ID_PATTERN.test(value);

export const DEFAULT_VEHICLE_FINISH = Object.freeze({
  bodyPaint: Object.freeze({ colour: '#d7dce2', metallic: 0.72, roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
  secondaryPaint: Object.freeze({ enabled: false, colour: '#20242b' }),
  glassTint: 0,
  wheelFinish: Object.freeze({ colour: '#252a31', metallic: 0.82, roughness: 0.28 })
});

export function createVehicleLiveryState(overrides = {}) {
  const source = overrides && typeof overrides === 'object' && !Array.isArray(overrides) ? overrides : {};
  const finish = source.finish && typeof source.finish === 'object' ? source.finish : {};
  return {
    version: 1,
    finish: {
      bodyPaint: { ...DEFAULT_VEHICLE_FINISH.bodyPaint, ...(finish.bodyPaint || {}) },
      secondaryPaint: { ...DEFAULT_VEHICLE_FINISH.secondaryPaint, ...(finish.secondaryPaint || {}) },
      glassTint: finish.glassTint ?? DEFAULT_VEHICLE_FINISH.glassTint,
      wheelFinish: { ...DEFAULT_VEHICLE_FINISH.wheelFinish, ...(finish.wheelFinish || {}) }
    },
    decals: Array.isArray(source.decals) ? source.decals.filter(decal => decal && typeof decal === 'object' && !Array.isArray(decal)).map(decal => ({ ...decal })) : []
  };
}

function cleanPaintLayer(input, fallback) {
  const value = input && typeof input === 'object' ? input : {};
  const colour = typeof value.colour === 'string' && /^#[0-9a-f]{6}$/i.test(value.colour) ? value.colour.toLowerCase() : fallback.colour;
  return {
    colour,
    metallic: clamp(finite(value.metallic) ? value.metallic : fallback.metallic, 0, 1),
    roughness: clamp(finite(value.roughness) ? value.roughness : fallback.roughness, 0.04, 1),
    clearcoat: clamp(finite(value.clearcoat) ? value.clearcoat : (fallback.clearcoat ?? 0), 0, 1),
    clearcoatRoughness: clamp(finite(value.clearcoatRoughness) ? value.clearcoatRoughness : (fallback.clearcoatRoughness ?? 0.2), 0.02, 1)
  };
}

function cleanDecal(input, panelIds, graphicIds) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Decal entry must be an object.' };
  if (!validId(input.id)) return { error: 'Decal has an invalid stable ID.' };
  if (!validId(input.graphicId) || !graphicIds.has(input.graphicId)) return { error: 'Decal ' + input.id + ' references an unsupported graphic.' };
  if (!validId(input.panelId) || !panelIds.has(input.panelId)) return { error: 'Decal ' + input.id + ' targets an unsupported vehicle panel.' };

  const position = vector(input.position, 3, [0, 0, 0]);
  if (position.some(component => Math.abs(component) > 10)) return { error: 'Decal ' + input.id + ' has an out-of-bounds panel-local position.' };
  const scale = vector(input.scale, 2, [1, 1]);
  if (scale.some(component => component <= 0 || component > 4)) return { error: 'Decal ' + input.id + ' has an invalid scale.' };
  const normal = normaliseVector(vector(input.normal, 3, [0, 0, 1]));
  const rotationDeg = finite(input.rotationDeg) ? normaliseDegrees(input.rotationDeg) : 0;
  const maxAngleDeg = clamp(finite(input.maxAngleDeg) ? input.maxAngleDeg : 45, 1, 89);
  const layerOrder = clamp(Number.isInteger(input.layerOrder) ? input.layerOrder : 0, 0, 999);
  const opacity = clamp(finite(input.opacity) ? input.opacity : 1, 0, 1);
  const tint = typeof input.tint === 'string' && /^#[0-9a-f]{6}$/i.test(input.tint) ? input.tint.toLowerCase() : '#ffffff';

  return { decal: {
    id: input.id,
    graphicId: input.graphicId,
    panelId: input.panelId,
    position,
    rotationDeg,
    scale,
    normal,
    maxAngleDeg,
    layerOrder,
    opacity,
    tint,
    mirrored: input.mirrored === true
  }};
}

// Capabilities come from the selected vehicle's authored panel/graphic manifest.
// Unknown panels are rejected instead of allowing decals to bleed across the whole car.
export function validateVehicleLivery(input, capabilities = {}) {
  const panelIds = new Set(Array.isArray(capabilities.panelIds) ? capabilities.panelIds.filter(validId) : []);
  const graphicIds = new Set(Array.isArray(capabilities.graphicIds) ? capabilities.graphicIds.filter(validId) : []);
  const warnings = [];
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const finish = source.finish && typeof source.finish === 'object' ? source.finish : {};
  const bodyPaint = cleanPaintLayer(finish.bodyPaint, DEFAULT_VEHICLE_FINISH.bodyPaint);
  const wheelFinish = cleanPaintLayer(finish.wheelFinish, DEFAULT_VEHICLE_FINISH.wheelFinish);
  const secondary = finish.secondaryPaint && typeof finish.secondaryPaint === 'object' ? finish.secondaryPaint : {};
  const secondaryPaint = {
    enabled: secondary.enabled === true,
    colour: typeof secondary.colour === 'string' && /^#[0-9a-f]{6}$/i.test(secondary.colour) ? secondary.colour.toLowerCase() : DEFAULT_VEHICLE_FINISH.secondaryPaint.colour
  };
  const glassTint = clamp(finite(finish.glassTint) ? finish.glassTint : 0, 0, 0.85);
  if (source.version !== undefined && source.version !== 1) warnings.push('Unsupported livery version; loaded supported fields only.');

  const decals = [];
  const seen = new Set();
  if (Array.isArray(source.decals)) {
    for (const entry of source.decals) {
      const result = cleanDecal(entry, panelIds, graphicIds);
      if (result.error) { warnings.push(result.error); continue; }
      if (seen.has(result.decal.id)) { warnings.push('Duplicate decal ID ' + result.decal.id + ' was skipped.'); continue; }
      seen.add(result.decal.id);
      decals.push(result.decal);
    }
  } else if (source.decals !== undefined) {
    warnings.push('Decal collection must be an array; using an empty collection.');
  }
  decals.sort((a, b) => a.layerOrder - b.layerOrder || a.id.localeCompare(b.id));

  return {
    state: { version: 1, finish: { bodyPaint, secondaryPaint, glassTint, wheelFinish }, decals },
    warnings
  };
}
