import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('main entry point and reference loader version the multi-island wheel recovery dependency',async()=>{
 const [main,loader]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8')
 ]);
 assert.match(main,/referenceVehicleModels\\.js\\?=[^'"]*build-260-wheel-cache-integration-1/);
 assert.match(loader,/vehicleWheelSegmentation\\.js\\?=build-259-multi-island-wheel-recovery-1/);
 assert.doesNotMatch(loader,/vehicleWheelSegmentation\\.js\\?=build-240-geometry-centered-wheel-pivots/);
});
