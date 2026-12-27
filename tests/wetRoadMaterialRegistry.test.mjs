import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeatherSurfaceController} from '../src/weatherSurfaceController.js';
import {registerWetSurfaceMaterial} from '../src/wetRoadMaterialRegistry.js';

function material(){
 return {userData:{},disposed:0,onBeforeCompile(){},customProgramCacheKey(){return 'base';},dispose(){this.disposed++;}};
}

test('registered asphalt materials receive current and subsequent weather wetness',()=>{
 const weather=createWeatherSurfaceController(),road=material();
 const registration=registerWetSurfaceMaterial(weather,road,'road:main');
 weather.setRainIntensity(1);
 const state=weather.step(5);
 assert.equal(registration.effect.getWetness(),state.wetness);
 assert.equal(road.userData.wetSurfaceRegistration.id,'road:main');
});

test('material disposal unregisters it and preserves the original dispose call',()=>{
 const weather=createWeatherSurfaceController(),road=material();
 registerWetSurfaceMaterial(weather,road,'road:temporary');
 assert.equal(weather.getSurfaceCount(),1);
 road.dispose();
 assert.equal(road.disposed,1);
 assert.equal(weather.getSurfaceCount(),0);
 assert.equal(road.userData.wetSurfaceRegistration,undefined);
});

test('repeated disposal is safe and never unregisters twice',()=>{
 const weather=createWeatherSurfaceController(),road=material();
 registerWetSurfaceMaterial(weather,road,'road:repeat');
 road.dispose();road.dispose();
 assert.equal(road.disposed,2);
 assert.equal(weather.getSurfaceCount(),0);
});

test('duplicate material registration is rejected before creating another sink',()=>{
 const weather=createWeatherSurfaceController(),road=material();
 registerWetSurfaceMaterial(weather,road,'road:one');
 assert.throws(()=>registerWetSurfaceMaterial(weather,road,'road:two'),/already registered/);
 assert.equal(weather.getSurfaceCount(),1);
});

test('duplicate IDs from distinct materials fail without leaking a registry entry',()=>{
 const weather=createWeatherSurfaceController(),a=material(),b=material();
 registerWetSurfaceMaterial(weather,a,'road:shared');
 assert.throws(()=>registerWetSurfaceMaterial(weather,b,'road:shared'),/already registered/);
 assert.equal(weather.getSurfaceCount(),1);
});

test('cloned material metadata does not block registration or reuse the source sink',()=>{
 const weather=createWeatherSurfaceController(),source=material();
 registerWetSurfaceMaterial(weather,source,'road:source');
 // Three.js serializes userData while cloning, so functions disappear but
 // plain registration metadata can survive. Model that clone behaviour.
 const clone=material();
 clone.userData=JSON.parse(JSON.stringify(source.userData));
 registerWetSurfaceMaterial(weather,clone,'road:clone');
 assert.equal(weather.getSurfaceCount(),2);
 weather.setRainIntensity(1);
 const state=weather.step(4);
 assert.equal(clone.userData.wetSurfaceUniforms.wetness.value,state.wetness);
 assert.equal(source.userData.wetSurfaceUniforms.wetness.value,state.wetness);
 clone.dispose();
 assert.equal(weather.getSurfaceCount(),1);
 source.dispose();
 assert.equal(weather.getSurfaceCount(),0);
});
