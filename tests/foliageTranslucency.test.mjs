import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoliageTranslucencyShaderPatch,getLeafSunTransmissionIntensity,getLeafTranslucencyProfile} from '../src/foliageTranslucency.js';
test('foliage species receive distinct optical thickness and transmission profiles',()=>{
 const broadleaf=getLeafTranslucencyProfile(0),conifer=getLeafTranslucencyProfile(1),irregular=getLeafTranslucencyProfile(2);
 assert.notEqual(broadleaf.thickness,conifer.thickness);
 assert.ok(irregular.transmission>broadleaf.transmission);
 assert.ok(conifer.wrap<broadleaf.wrap);
});
test('leaf transmission responds to daylight and safely clamps intensity',()=>{
 assert.equal(getLeafSunTransmissionIntensity(0),0);
 assert.equal(getLeafSunTransmissionIntensity(3.4),1);
 assert.equal(getLeafSunTransmissionIntensity(8),1.25);
 assert.equal(getLeafSunTransmissionIntensity(-1),0);
});
test('foliage shader combines backscatter, optical absorption and view fresnel',()=>{
 const patch=createFoliageTranslucencyShaderPatch();
 assert.match(patch.fragmentHeader,/uLeafTransmissionColor/);
 assert.match(patch.fragmentBody,/macroLeafBacklight/);
 assert.match(patch.fragmentBody,/exp\(-uLeafThickness/);
 assert.match(patch.fragmentBody,/macroLeafViewFresnel/);
 assert.match(patch.fragmentBody,/uLeafSunIntensity/);
});

test('wet foliage gains a tighter specular response and restrained absorption',()=>{
 const patch=createFoliageTranslucencyShaderPatch();
 assert.match(patch.fragmentHeader,/uLeafWetness/);
 assert.match(patch.fragmentBody,/roughnessFactor = mix\(roughnessFactor, 0\.28, macroLeafWetness \* 0\.68\)/);
 assert.match(patch.fragmentBody,/outgoingLight \*= 1\.0 - macroLeafWetness \* 0\.075/);
});
