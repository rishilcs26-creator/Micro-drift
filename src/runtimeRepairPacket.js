/** Select runtime evidence needed to diagnose garage rendering and document navigation. */
export function selectRuntimeRepairDiagnostics(snapshot={}){
  return {
    vehicleAsset:snapshot.vehicleAsset??null,
    worldReadiness:snapshot.worldReadiness??null,
    garage:snapshot.garage??null,
    pageLifecycle:snapshot.pageLifecycle??null
  };
}
