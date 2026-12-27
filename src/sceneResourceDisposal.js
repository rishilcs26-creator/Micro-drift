// Release GPU-backed resources owned by a scene object. Shared geometry is
// intentionally excluded because callers may reuse it across scene rebuilds.
export function disposeSceneResource(object, sharedGeometry = null) {
  if (!object) return;

  if (object.geometry && object.geometry !== sharedGeometry && typeof object.geometry.dispose === 'function') {
    object.geometry.dispose();
  }

  const boneTexture = object.skeleton?.boneTexture;
  if (boneTexture && typeof boneTexture.dispose === 'function') {
    boneTexture.dispose();
  }

  if (!object.material) return;
  const materials = Array.isArray(object.material) ? object.material : [object.material];
  for (const material of materials) {
    if (!material) continue;
    const disposedTextures = new Set();
    for (const value of Object.values(material)) {
      if (value?.isTexture && typeof value.dispose === 'function' && !disposedTextures.has(value)) {
        disposedTextures.add(value);
        value.dispose();
      }
    }
    if (typeof material.dispose === 'function') material.dispose();
  }
}
