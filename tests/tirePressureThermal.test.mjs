import test from 'node:test';
import assert from 'node:assert/strict';
import {tirePressureAtTemperature} from '../src/tirePressureThermal.js';
test('cold pressure is preserved at reference temperature',()=>{assert.ok(Math.abs(tirePressureAtTemperature(26,22)-26)<1e-9);});
test('tyre pressure rises when hot and falls when cold',()=>{assert.ok(tirePressureAtTemperature(26,110)>26);assert.ok(tirePressureAtTemperature(26,0)<26);});
test('thermal pressure remains finite and bounded for invalid inputs',()=>{for(const value of [NaN,Infinity,-Infinity])assert.ok(Number.isFinite(tirePressureAtTemperature(value,value)));assert.equal(tirePressureAtTemperature(45,220),45);assert.equal(tirePressureAtTemperature(12,-40),12);});
test('higher cold pressure remains higher at equal temperature',()=>{assert.ok(tirePressureAtTemperature(32,90)>tirePressureAtTemperature(24,90));});
