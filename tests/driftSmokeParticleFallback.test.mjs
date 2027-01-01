import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('drift smoke has a radial-alpha texture fallback if custom shader compilation is unavailable',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=main.indexOf('function createDriftSmoke()');
 const end=main.indexOf('function emitDriftSmoke(',start);
 assert.ok(start>=0&&end>start,'drift smoke creation function is present');
 const create=main.slice(start,end);
 assert.match(create,/createRadialGradient\(32,32,3,32,32,31\)/);
 assert.match(create,/new THREE\.CanvasTexture\(smokeCanvas\)/);
 assert.match(create,/new THREE\.PointsMaterial\(\{map:smokeTexture/);
 assert.match(create,/alphaTest:\.012/);
 assert.match(create,/configurePCVolumetricSmoke\(material,pcGraphicsProfile\)/);
 assert.match(create,/configureMobileVolumetricSmoke\(material,mobilePerformanceState\.qualityTier\)/);
 assert.match(create,/smokeTexture,positions,colors,ages,seeds,scales/);
});
