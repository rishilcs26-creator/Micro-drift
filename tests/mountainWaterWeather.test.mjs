import test from 'node:test';
import assert from 'node:assert/strict';
import {getRainDrivenWaterfallIntensity,getRainDrivenSprayScale} from '../src/mountainWaterWeather.js';

test('preserves dry-weather cascade intensity',()=>{
 assert.equal(getRainDrivenWaterfallIntensity(.14,0),.14);
});

test('scales waterfall turbulence smoothly with rain intensity',()=>{
 assert.equal(getRainDrivenWaterfallIntensity(.14,1),.259);
 assert.ok(getRainDrivenWaterfallIntensity(.14,.5)>.14);
 assert.ok(getRainDrivenWaterfallIntensity(.14,.5)<.259);
});

test('rejects invalid weather response inputs',()=>{
 for(const args of [[-1,0],[.14,1.1],[.14,0,-.1],[.14,0,2.1],[NaN,0]])assert.throws(()=>getRainDrivenWaterfallIntensity(...args),RangeError);
});

test('increases waterfall spray particle scale with rain without changing dry scale',()=>{
 assert.equal(getRainDrivenSprayScale(0),1);
 assert.equal(getRainDrivenSprayScale(1),1.3);
 assert.ok(getRainDrivenSprayScale(.5)>1&&getRainDrivenSprayScale(.5)<1.3);
});
test('rejects invalid spray weather inputs',()=>{
 for(const args of [[-1],[1.1],[0,-.1],[0,1.1],[NaN]])assert.throws(()=>getRainDrivenSprayScale(...args),RangeError);
});
