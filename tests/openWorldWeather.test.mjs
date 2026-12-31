import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldWeatherProfile,sampleOpenWorldWeather} from '../src/openWorldWeather.js';

test('all nine imported destinations receive distinct authored climates while legacy profiles remain supported',()=>{
 const ids=['bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07','desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
 const importedTypes=['coastal-mist','tropical-showers','trade-wind-sun','humid-island-clouds','tropical-squalls','dry-golden-coast','humid-trade-cloud','western-ghats-monsoon','windward-highland-mist'];
 const imported=ids.slice(0,9).map(id=>createOpenWorldWeatherProfile(id));
 for(let i=0;i<imported.length;i++){assert.equal(imported[i].mapId,ids[i]);assert.ok(importedTypes.includes(imported[i].type));}
 assert.equal(new Set(imported.map(profile=>profile.type)).size,9);
 for(const id of ids.slice(9)){const profile=createOpenWorldWeatherProfile(id);assert.equal(profile.mapId,id);assert.ok(['clear','mist','rain'].includes(profile.type));}
 assert.equal(createOpenWorldWeatherProfile('pencil').type,'rain');
 assert.equal(createOpenWorldWeatherProfile('watch').type,'mist');
 assert.equal(createOpenWorldWeatherProfile('agumbe').rainPattern,'monsoon');
 assert.equal(createOpenWorldWeatherProfile('bigsur').type,'coastal-mist');
});
test('weather sampling stays bounded, deterministic and gently varies over time',()=>{
 const profile=createOpenWorldWeatherProfile('pencil'),a=sampleOpenWorldWeather(profile,35),b=sampleOpenWorldWeather(profile,35),later=sampleOpenWorldWeather(profile,150);
 assert.deepEqual(a,b);
 for(const sample of [a,later])for(const key of ['rainIntensity','mistIntensity','wetness'])assert.ok(sample[key]>=0&&sample[key]<=1);
 assert.notEqual(a.rainIntensity,later.rainIntensity);
});
test('clear destinations remain dry and mist destinations do not spawn rain',()=>{
 const clear=sampleOpenWorldWeather(createOpenWorldWeatherProfile('vinyl'),60);
 const mist=sampleOpenWorldWeather(createOpenWorldWeatherProfile('watch'),60);
 assert.equal(clear.rainIntensity,0);assert.equal(clear.wetness,0.02);
 assert.equal(mist.rainIntensity,0);assert.ok(mist.mistIntensity>0);
});
test('invalid elapsed time and unknown destinations safely fall back to clear weather',()=>{
 const profile=createOpenWorldWeatherProfile('not-a-destination'),sample=sampleOpenWorldWeather(profile,NaN);
 assert.equal(profile.type,'clear');assert.equal(sample.rainIntensity,0);assert.equal(sample.mistIntensity,0);
});

test('wind fronts add bounded gust, shear and turbulence without changing destination identity',()=>{const p=createOpenWorldWeatherProfile('pencil'),a=sampleOpenWorldWeather(p,31),b=sampleOpenWorldWeather(p,31),later=sampleOpenWorldWeather(p,96);assert.deepEqual(a,b);for(const s of [a,later]){for(const k of ['windX','windZ','windSpeed','windGustFactor','windTurbulence','windShear'])assert.ok(Number.isFinite(s[k]));assert.ok(s.windGustFactor>=.72&&s.windGustFactor<=1.12);assert.ok(s.windTurbulence>=0&&s.windTurbulence<=1);assert.ok(s.windSpeed>=0&&s.windSpeed<=4);}assert.notEqual(a.windGustFactor,later.windGustFactor);});
test('calm weather does not invent wind or turbulence',()=>{const s=sampleOpenWorldWeather(createOpenWorldWeatherProfile('unknown'),55);assert.equal(s.windSpeed,0);assert.equal(s.windX,0);assert.equal(s.windZ,0);assert.equal(s.windTurbulence,0);});

test('nine imported destinations have distinct authored climate identities',()=>{
 const ids=['bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07'];
 const profiles=ids.map(createOpenWorldWeatherProfile);
 assert.equal(new Set(profiles.map(p=>p.type)).size,ids.length);
 assert.equal(new Set(profiles.map(p=>p.skyColor)).size,ids.length);
 assert.ok(profiles.every(p=>p.mapId&&p.humidity>=0&&p.humidity<=1&&p.cloudCover>=0&&p.cloudCover<=1));
 assert.ok(createOpenWorldWeatherProfile('agumbe').rain>.8);
 assert.equal(createOpenWorldWeatherProfile('waikiki05').rain,0);
 assert.ok(createOpenWorldWeatherProfile('bigsur').windX>3);
});
test('climate sampling exposes bounded cloud, humidity and temperature variation',()=>{
 const p=createOpenWorldWeatherProfile('agumbe'),a=sampleOpenWorldWeather(p,20),b=sampleOpenWorldWeather(p,20),later=sampleOpenWorldWeather(p,160);
 assert.deepEqual(a,b);
 for(const s of [a,later]){assert.ok(s.cloudCover>=0&&s.cloudCover<=1);assert.ok(s.humidity>=0&&s.humidity<=1);assert.ok(Number.isFinite(s.temperatureC));assert.ok(s.rainIntensity>=0&&s.rainIntensity<=1);}
 assert.notEqual(a.cloudCover,later.cloudCover);
 assert.notEqual(a.temperatureC,later.temperatureC);
 assert.ok(a.rainIntensity>.5);
});
