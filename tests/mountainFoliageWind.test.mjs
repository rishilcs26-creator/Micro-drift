import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

test('mountain conifer, broadleaf and scrub materials share the live foliage wind system',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('configureMountainFoliageWind(mountainConiferMaterial,mountainConiferData.bounds)'));
 assert.ok(main.includes('configureMountainFoliageWind(mountainBroadleafMaterial,mountainBroadleafData.bounds)'));
 assert.ok(main.includes('configureMountainFoliageWind(mountainShrubMaterial,mountainShrubData.bounds)'));
 assert.ok(main.includes('foliageWindMaterials.push(material)'));
 assert.ok(main.includes('updateFoliageWindShader(shader,{'));
 assert.ok(main.includes('uFoliageBaseY'));
 assert.ok(main.includes('uFoliageHeight'));
});

test('mountain foliage shader uses normalized local height for root-stable bending',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('clamp((position.y-uFoliageBaseY)/max(uFoliageHeight,.001),0.0,1.0)'));
 assert.ok(main.includes('mountainFoliageHeight*mountainFoliageHeight'));
 assert.ok(main.includes('transformed.x+=uFoliageWind.x*mountainFoliageBend'));
 assert.ok(main.includes('transformed.z+=uFoliageWind.y*mountainFoliageBend'));
});

test('mountain foliage shader source uses a real newline escape after the Three.js common chunk',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("'#include <common>',\n          '#include <common>\\nuniform float uFoliageTime;"));
 assert.doesNotMatch(main,/\\\\nuniform float uFoliageTime/);
});
