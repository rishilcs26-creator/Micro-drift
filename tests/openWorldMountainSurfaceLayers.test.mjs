import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainSurfaceLayerColors} from '../src/openWorldMountainSurfaceLayers.js';
const plane={positions:[0,0,0,10,0,0,0,0,10,10,0,10],indices:[0,2,1,1,2,3]};
test('flat mountain facets retain base geology while steep facets expose rock',()=>{
 const flat=createMountainSurfaceLayerColors(plane),steep=createMountainSurfaceLayerColors({positions:[0,0,0,10,0,0,0,10,2,10,10,2],indices:[0,1,2,1,3,2]});
 assert.ok(flat.rockBlendMean<.12);assert.ok(steep.rockBlendMean>.35);assert.equal(flat.vertexCount,4);
});
test('surface layer colours are deterministic and bounded in linear colour space',()=>{
 const a=createMountainSurfaceLayerColors({...plane,seed:71}),b=createMountainSurfaceLayerColors({...plane,seed:71});
 assert.deepEqual(a.colors,b.colors);assert.ok(a.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.ok(a.minRockBlend>=0&&a.maxRockBlend<=.94);
});
test('altitude contributes exposed geology on high but gently sloped terrain',()=>{
 const high={positions:[0,240,0,10,240,0,0,240,10,10,240,10],indices:plane.indices};
 const highBlend=createMountainSurfaceLayerColors(high).rockBlendMean;\n assert.ok(highBlend>.35);assert.ok(highBlend>createMountainSurfaceLayerColors(plane).rockBlendMean);
});
test('rejects malformed terrain topology and colour controls',()=>{
 assert.throws(()=>createMountainSurfaceLayerColors({...plane,indices:[0,1,99]}),RangeError);
 assert.throws(()=>createMountainSurfaceLayerColors({...plane,positions:[0,0,0,NaN,0,0,0,0,10]}),RangeError);
 assert.throws(()=>createMountainSurfaceLayerColors({...plane,rockSlopeFull:.2}),RangeError);
});
