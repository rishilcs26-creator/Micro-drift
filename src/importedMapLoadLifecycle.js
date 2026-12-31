/**
 * Generation-safe lifecycle for asynchronously loaded imported world assets.
 * A stale result is always disposed and can never attach to a newer world.
 */
export function createImportedMapLoadLifecycle({ load, dispose, isTargetCurrent }) {
  if (typeof load !== 'function' || typeof dispose !== 'function' || typeof isTargetCurrent !== 'function') {
    throw new TypeError('Map load lifecycle requires load, dispose and isTargetCurrent functions');
  }
  let generation = 0;
  let disposed = false;

  function invalidate() {
    generation += 1;
    return generation;
  }

  function request({ asset, target, onReady, onError }) {
    const requestGeneration = ++generation;
    if (disposed || !asset || !target) return requestGeneration;
    const current = () => !disposed && requestGeneration === generation && isTargetCurrent(target);
    const fail = error => {
      if (current()) onError?.(error, { asset, generation: requestGeneration });
    };
    try {
      load(asset, result => {
        const root = result?.scene ?? result;
        if (!root) {
          fail(new Error('Imported map loader returned no scene root'));
          return;
        }
        if (!current()) {
          dispose(root);
          return;
        }
        onReady?.(root, { asset, generation: requestGeneration });
      }, fail);
    } catch (error) {
      fail(error);
    }
    return requestGeneration;
  }

  function disposeLifecycle() {
    disposed = true;
    generation += 1;
  }

  return Object.freeze({ request, invalidate, dispose: disposeLifecycle, getGeneration: () => generation });
}
