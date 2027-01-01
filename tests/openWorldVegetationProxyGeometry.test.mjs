import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldCanopyProxyGeometryProfile,getOpenWorldTrunkProxyGeometryProfile} from '../src/openWorldVegetationProxyGeometry.js';

const dimensions={radius:4.5,height:10};

test('far canopy proxies preserve species silhouette families with bounded geometry',()=>{
 const conifer=getOpenWorldCanopyProxyGeometryProfile('conifer',dimensions);
 const broadleaf=getOpenWorldCanopyProxyGeometryProfile('broadleaf',dimensions);
 const umbrella=getOpenWorldCanopyProxyGeometryProfile('umbrella',dimensions);
 const scrub=getOpenWorldCanopyProxyGeometryProfile('scrub',dimensions);
 const irregular=getOpenWorldCanopyProxyGeometryProfile('irregular',dimensions);
 assert.deepEqual([conifer.type,conifer.radialSegments,conifer.heightSegments],['cone',5,1]);
 assert.deepEqual([broadleaf.type,broadleaf.widthSegments,broadleaf.heightSegments],['sphere',6,4]);
 assert.deepEqual([umbrella.type,umbrella.widthSegments,umbrella.heightSegments,umbrella.scaleY],['sphere',6,3,.52]);
 assert.deepEqual([scrub.type,scrub.detail,scrub.scaleY],['icosahedron',0,.62]);
 assert.deepEqual([irregular.type,irregular.detail,irregular.scaleY],['icosahedron',0,1]);
 assert.ok([conifer,broadleaf,umbrella,scrub,irregular].every(Object.isFrozen));
});

test('trunk proxy uses a lower radial and vertical tessellation budget',()=>{
 const profile=getOpenWorldTrunkProxyGeometryProfile({radiusTop:.3,radiusBottom:.5,height:8});
 assert.deepEqual(profile,{radiusTop:.3,radiusBottom:.5,height:8,radialSegments:4,heightSegments:1});
 assert.ok(Object.isFrozen(profile));
});

test('proxy geometry profiles reject malformed dimensions and unknown silhouettes',()=>{
 for(const radius of [0,-1,NaN,Infinity])assert.throws(()=>getOpenWorldCanopyProxyGeometryProfile('conifer',{radius,height:10}),RangeError);
 assert.throws(()=>getOpenWorldCanopyProxyGeometryProfile('unknown',dimensions),RangeError);
 assert.throws(()=>getOpenWorldTrunkProxyGeometryProfile({radiusTop:0,radiusBottom:.5,height:8}),RangeError);
});

test('runtime creates separate low-poly canopy and trunk geometry for far-density proxies',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/proxyGeometry\|\|mesh\.geometry/);
 assert.match(source,/getOpenWorldTrunkProxyGeometryProfile/);
 assert.match(source,/proxyGeometry:trunkProxyGeometry/);
 assert.match(source,/getOpenWorldCanopyProxyGeometryProfile/);
 assert.match(source,/proxyGeometry:canopyProxyGeometries\[variant\]/);
 assert.match(source,/installOpenWorldVegetationLodFade\(mesh\.material\)/);
 assert.match(source,/bindOpenWorldVegetationLodFade\(mesh,\{role:'detail'\}\)/);
 assert.match(source,/bindOpenWorldVegetationLodFade\(proxyMesh,\{role:'proxy'\}\)/);
 assert.match(source,/new THREE\.SphereGeometry\(profile\.radius,profile\.widthSegments,profile\.heightSegments\)/);
 assert.match(source,/new THREE\.IcosahedronGeometry\(profile\.radius,profile\.detail\)/);
});
