import test from 'node:test';
import assert from 'node:assert/strict';
import {REFERENCE_GLB_ASSETS} from '../scripts/verifyReferenceVehicleAssets.mjs';
import {verifyReferenceVehicleAssetDelivery} from '../scripts/verifyReferenceVehicleAssetDelivery.mjs';

function response(bytes,status=200){
 return {ok:status>=200&&status<300,status,arrayBuffer:async()=>bytes};
}

test('HTTP delivery verification requests all four exact original vehicle paths',async()=>{
 const requested=[];
 const report=await verifyReferenceVehicleAssetDelivery('https://game.example/',{
  assets:REFERENCE_GLB_ASSETS.slice(0,2),
  fetchImpl:async url=>{requested.push(url);return response(Buffer.alloc(0),404);}
 });
 assert.equal(report.valid,false);
 assert.deepEqual(requested,REFERENCE_GLB_ASSETS.slice(0,2).map(asset=>`https://game.example/models/${asset.file}`));
 assert.ok(report.results.every(item=>item.reason==='http-404'));
});

test('HTTP delivery verification rejects corrupt or truncated GLB responses',async()=>{
 const report=await verifyReferenceVehicleAssetDelivery('https://game.example',{
  assets:[REFERENCE_GLB_ASSETS[0]],
  fetchImpl:async()=>response(Buffer.from('not-a-glb'))
 });
 assert.equal(report.valid,false);
 assert.equal(report.results[0].reason,'truncated-header');
});

test('HTTP delivery verification reports transport failures without aborting other cars',async()=>{
 const report=await verifyReferenceVehicleAssetDelivery('https://game.example',{
  assets:REFERENCE_GLB_ASSETS.slice(0,2),
  fetchImpl:async url=>{if(url.includes(REFERENCE_GLB_ASSETS[0].file))throw new Error('offline');return response(Buffer.alloc(0),404);}
 });
 assert.equal(report.valid,false);
 assert.equal(report.results[0].reason,'request-failed');
 assert.equal(report.results[1].reason,'http-404');
});

test('HTTP delivery verification requires an absolute HTTP(S) origin',async()=>{
 await assert.rejects(()=>verifyReferenceVehicleAssetDelivery('/preview'),/absolute HTTP\(S\) URL/);
});
