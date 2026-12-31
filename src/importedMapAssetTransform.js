/**
 * Canonical transform for the original imported 3MF destination assets.
 *
 * The 6.25 world-unit conversion is part of the existing game/map contract.
 * It is deliberately NOT an auto-fit factor: never derive it from a bounding
 * box, viewport, device tier, camera distance, or preview dimensions.
 */
export const IMPORTED_MAP_SOURCE_TO_WORLD_SCALE = 6.25;
export const IMPORTED_MAP_SOURCE_UP_AXIS = 'Z';
export const IMPORTED_MAP_WORLD_UP_AXIS = 'Y';

export function applyImportedMapAssetTransform(root) {
  if (!root || !root.rotation || !root.scale || typeof root.scale.setScalar !== 'function') {
    throw new TypeError('Imported map root must expose rotation and scalar scale transforms');
  }
  root.rotation.x = -Math.PI / 2;
  root.scale.setScalar(IMPORTED_MAP_SOURCE_TO_WORLD_SCALE);
  root.updateMatrixWorld?.(true);
  root.userData ??= {};
  root.userData.importedMapTransform = Object.freeze({
    sourceUnits: 'millimetres',
    worldUnits: 'metres',
    metresPerSourceUnit: IMPORTED_MAP_SOURCE_TO_WORLD_SCALE,
    sourceUpAxis: IMPORTED_MAP_SOURCE_UP_AXIS,
    worldUpAxis: IMPORTED_MAP_WORLD_UP_AXIS,
    autoFit: false
  });
  return root;
}
