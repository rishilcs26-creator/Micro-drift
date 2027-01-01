import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTalusPlan} from '../src/openWorldTalus.js';
const rocks=[{x:80,y:3,z:20,scaleX:3,scaleY:1.4,scaleZ:2.5,tiltX:.1,tiltZ:-.2,color:0x77736a},{x:180,y:2,z:60,scaleX:4,scaleY:1.2,scaleZ:3,tiltX:0,tiltZ:.1,color:0x8a857a}];
const roads=[{x:0,z:0,length:280,width:9.2,yaw:0},{x:140,z:150,length:240,width:8.5,yaw:Math.PI/2}];
const districts=[{x:220,z:220,radius:34}];
test('talus placement is deterministic, bounded and derived from outcrops',()=>{
 const a=createOpenWorldTalusPlan({rocks,roads,districts,seed:12,maxCount:40}),b=createOpenWorldTalusPlan({rocks,roads,districts,seed:12,maxCount:40});
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=8);assert.ok(a.candidateCount>=a.count);
 for(const s of a.stones){assert.ok(Math.abs(s.x)<4300&&Math.abs(s.z)<4300);assert.ok(s.scaleX>=.22&&s.scaleX<.8);assert.ok(Number.isFinite(s.rotation));assert.ok(s.radialFalloff>=0&&s.radialFalloff<1);assert.ok(Math.abs(s.sizeMultiplier-(1-s.radialFalloff*.38))<1e-12);assert.ok(s.sizeMultiplier>=.62&&s.sizeMultiplier<=1);assert.ok(Number.isInteger(s.sourceRockIndex)&&s.sourceRockIndex>=0&&s.sourceRockIndex<rocks.length);}
});
test('talus samples authoritative terrain and rejects steep or invalid sites',()=>{
 const heightAt=(x,z)=>.04*x-.02*z;
 const plan=createOpenWorldTalusPlan({rocks,roads,districts,heightAt,maxSlope:.9});
 assert.equal(plan.terrainConforming,true);for(const s of plan.stones)assert.ok(Math.abs(s.y-heightAt(s.x,s.z))<1e-8);
 const steep=createOpenWorldTalusPlan({rocks,roads,districts,heightAt:x=>x*2,maxSlope:.2});
 assert.equal(steep.count,0);assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldTalusPlan({rocks,roads,districts,heightAt:()=>NaN});
 assert.equal(invalid.count,0);assert.ok(invalid.invalidHeightSampleCount>0);
});
test('talus respects road and district safety buffers and validates limits',()=>{
 const plan=createOpenWorldTalusPlan({rocks,roads,districts,maxCount:80});
 for(const s of plan.stones){for(const road of roads){const c=Math.cos(road.yaw),sn=Math.sin(road.yaw),dx=s.x-road.x,dz=s.z-road.z;const along=Math.abs(dx*sn+dz*c),across=Math.abs(dx*c-dz*sn);assert.ok(Math.hypot(Math.max(0,along-road.length/2),Math.max(0,across-road.width/2))>=Math.hypot(s.scaleX,s.scaleZ)+5-1e-7);}assert.ok(Math.hypot(s.x-220,s.z-220)>=46-1e-7);}
 assert.throws(()=>createOpenWorldTalusPlan({rocks:null}),TypeError);
 assert.throws(()=>createOpenWorldTalusPlan({maxCount:3001}),RangeError);
 assert.throws(()=>createOpenWorldTalusPlan({minSpacing:0}),RangeError);
});
test('main scene renders talus fragments through shared streamed instancing',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldTalusPlan/);assert.match(main,/new THREE\.InstancedMesh\(facetedGeometry,geologyMaterial/);
 assert.match(main,/open-world-roadside-talus-/);assert.match(main,/treeTransform\.scale\.set\(stone\.scaleX,stone\.scaleY,stone\.scaleZ\)/);assert.match(main,/addOpenWorldVegetationBatch\(talusMesh,cell/);
});


test('talus fragments store normalized terrain contact normals',()=>{const heightAt=(x,z)=>.12*x-.07*z,plan=createOpenWorldTalusPlan({rocks,roads,districts,heightAt,maxSlope:.9});assert.ok(plan.count>0);for(const stone of plan.stones){assert.ok([stone.normalX,stone.normalY,stone.normalZ].every(Number.isFinite));assert.ok(Math.abs(Math.hypot(stone.normalX,stone.normalY,stone.normalZ)-1)<1e-12);assert.ok(stone.normalX<0&&stone.normalY>0&&stone.normalZ>0);}});
test('flat or unavailable terrain callbacks retain upright talus frames',()=>{for(const heightAt of [()=>4,null]){const plan=createOpenWorldTalusPlan({rocks,roads,districts,heightAt});assert.ok(plan.count>0);for(const stone of plan.stones)assert.ok(Math.abs(stone.normalX)<1e-12&&Math.abs(stone.normalY-1)<1e-12&&Math.abs(stone.normalZ)<1e-12);}});
test('main scene aligns streamed talus instances to stored terrain normals',async()=>{const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/talusNormal\.set\(stone\.normalX,stone\.normalY,stone\.normalZ\)/);assert.match(main,/treeTransform\.quaternion\.setFromUnitVectors\(grassUp,talusNormal\)/);assert.match(main,/treeTransform\.rotateY\(stone\.rotation\)/);});


test('scree fragment size tapers continuously away from its source outcrop',()=>{const plan=createOpenWorldTalusPlan({rocks,roads:[],districts:[],seed:12,maxCount:40});assert.ok(plan.count>0);for(const stone of plan.stones){assert.equal(stone.sizeMultiplier,1-stone.radialFalloff*.38);assert.ok(stone.scaleX>0&&stone.scaleY>0&&stone.scaleZ>0);}});
