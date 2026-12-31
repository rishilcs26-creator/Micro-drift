import test from 'node:test';
import assert from 'node:assert/strict';
import {selectRuntimeRepairDiagnostics} from '../src/runtimeRepairPacket.js';

test('repair packet selector exposes garage and page lifecycle evidence',()=>{
  const garage={originalModelLoaded:true,catalogOptions:{engine:5}};
  const pageLifecycle={navigationType:'reload',events:[{type:'beforeunload'}]};
  const selected=selectRuntimeRepairDiagnostics({garage,pageLifecycle});
  assert.deepEqual(selected.garage,garage);
  assert.deepEqual(selected.pageLifecycle,pageLifecycle);
});

test('repair packet selector preserves vehicle and world readiness context',()=>{
  const vehicleAsset={loaded:false,status:'fallback'};
  const worldReadiness={ready:false,missing:['vehicle']};
  const selected=selectRuntimeRepairDiagnostics({vehicleAsset,worldReadiness});
  assert.deepEqual(selected.vehicleAsset,vehicleAsset);
  assert.deepEqual(selected.worldReadiness,worldReadiness);
});

test('missing diagnostic sections are explicit nulls rather than silently omitted',()=>{
  assert.deepEqual(selectRuntimeRepairDiagnostics({}),{
    vehicleAsset:null,worldReadiness:null,garage:null,pageLifecycle:null
  });
});
