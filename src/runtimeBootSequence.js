/**
 * Deterministic startup coordinator. Core stages fail fast; optional stages
 * are isolated so a garage, menu or QA UI failure cannot tear down the world.
 */
export async function runRuntimeBootSequence(stages, { onStage = () => {}, onFailure = () => {} } = {}) {
  if (!Array.isArray(stages)) throw new TypeError('Boot stages must be an array');
  const results = [];
  let failedStage = null;
  for (let index = 0; index < stages.length; index += 1) {
    const stage = stages[index];
    if (!stage || typeof stage.name !== 'string' || !stage.name || typeof stage.run !== 'function') {
      throw new TypeError(`Invalid boot stage at index ${index}`);
    }
    const record = { name: stage.name, critical: stage.critical === true, status: 'running' };
    results.push(record);
    onStage({ ...record });
    try {
      record.value = await stage.run();
      record.status = 'ready';
      onStage({ ...record, value: undefined });
    } catch (error) {
      record.status = 'failed';
      record.error = error;
      failedStage = stage.name;
      try { onFailure({ ...record }, error); } catch { /* preserve the original boot error */ }
      onStage({ name: record.name, critical: record.critical, status: record.status, error });
      if (record.critical) {
        for (const pending of stages.slice(index + 1)) {
          const skipped = { name: pending.name, critical: pending.critical === true, status: 'skipped' };
          results.push(skipped);
          onStage({ ...skipped });
        }
        break;
      }
    }
  }
  return Object.freeze({
    ok: failedStage === null || !results.some(result => result.name === failedStage && result.critical),
    failedStage,
    results: Object.freeze(results.map(({ error, value, ...result }) => Object.freeze(result)))
  });
}
