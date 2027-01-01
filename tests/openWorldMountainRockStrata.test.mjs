import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainRockStrataPlan} from '../src/openWorldMountainRockStrata.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
import {readFile} from 'node:fs/promises';
const peaks=Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,r=1800+(i%3)*350;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:140+(i%4)*28,width:130};});
test('creates bounded layered rock ribbons with valid indexed geometry',()=>{const p=createMountainRockStrataPlan({peaks});assert.equal(p.strataCount,54);assert.equal(p.vertexCount,54*38);assert.equal(p.triangleCount,54*18*2);assert.equal(p.colors.length,p.vertexCount*3);assert.ok(p.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1.15));assert.ok(p.indices.every(i=>i>=0&&i<p.vertexCount));});
test('strata placement is deterministic for a fixed seed',()=>{assert.deepEqual(createMountainRockStrataPlan({peaks,seed:17}),createMountainRockStrataPlan({peaks,seed:17}));});
test('different seeds vary surface relief without changing topology',()=>{const a=createMountainRockStrataPlan({peaks,seed:1}),b=createMountainRockStrataPlan({peaks,seed:2});assert.equal(a.indices.length,b.indices.length);assert.notDeepEqual(a.positions,b.positions);assert.notDeepEqual(a.colors,b.colors);});
test('rejects malformed peaks and excessive geometry settings',()=>{assert.throws(()=>createMountainRockStrataPlan({peaks:[]}),RangeError);assert.throws(()=>createMountainRockStrataPlan({peaks,strataPerSlope:9}),RangeError);assert.throws(()=>createMountainRockStrataPlan({peaks,relief:20}),RangeError);});

test('rock strata lower edges follow exact rendered mountain facet elevations',()=>{
 const angularSegments=64,radialSegments=8,innerRadius=1000,outerRadius=3000;
 const positions=Array.from({length:(radialSegments+1)*(angularSegments+1)},(_,i)=>{const r=Math.floor(i/(angularSegments+1)),a=i%(angularSegments+1),radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments,angle=a/angularSegments*Math.PI*2;return [Math.cos(angle)*radius,18+0.012*(Math.cos(angle)*radius)+0.006*(Math.sin(angle)*radius),Math.sin(angle)*radius];}).flat();
 const terrainSurfacePlan={positions,angularSegments,radialSegments,innerRadius,outerRadius};
 const plan=createMountainRockStrataPlan({peaks:peaks.slice(0,2),terrainSurfacePlan,seed:37,strataPerSlope:2});
 assert.ok(plan.sampledBaseVertices>0);assert.equal(plan.invalidBaseSamples,0);
 for(let i=1;i<plan.vertexCount;i+=2){const x=plan.positions[i*3],y=plan.positions[i*3+1],z=plan.positions[i*3+2];let qx=x,qz=z,surface;for(let iteration=0;iteration<4;iteration++){surface=sampleContinuousMountainBeltSurface(terrainSurfacePlan,qx,qz);assert.ok(surface);qx=x-surface.normalX*.35;qz=z-surface.normalZ*.35;}surface=sampleContinuousMountainBeltSurface(terrainSurfacePlan,qx,qz);assert.ok(surface);assert.ok(Math.hypot(x-qx-surface.normalX*.35,y-surface.height-surface.normalY*.35,z-qz-surface.normalZ*.35)<1e-8);}
});

test('rock-strata runtime passes the active mountain belt surface plan',async()=>{const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/openWorldMountainRockStrata\.js\?v=build-349-layered-rock-colour-1/);assert.match(main,/rockGeometry\.setAttribute\('color',new THREE\.Float32BufferAttribute\(rockStrata\.colors,3\)\)/);assert.match(main,/vertexColors:true,roughness:\.98,metalness:0/);assert.match(main,/createMountainRockStrataPlan\(\{peaks:mountainPlan\.peaks,terrainSurfacePlan:mountainBelt/);});
