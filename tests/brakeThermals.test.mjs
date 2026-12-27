import test from 'node:test';
import assert from 'node:assert/strict';
import {stepBrakeTemperature,brakeFadeFactor,BRAKE_AMBIENT_TEMPERATURE} from '../src/brakeThermals.js';

test('hard braking heats each brake while low-load cruising cools it toward ambient',()=>{
 let temp=BRAKE_AMBIENT_TEMPERATURE;
 for(let i=0;i<240;i++)temp=stepBrakeTemperature(temp,1/60,{brake:1,speed:32,load:.3});
 assert.ok(temp>120,'repeated high-speed braking should build substantial brake heat');
 const hot=temp;
 for(let i=0;i<600;i++)temp=stepBrakeTemperature(temp,1/60,{brake:0,speed:24,load:.25});
 assert.ok(temp<hot&&temp>BRAKE_AMBIENT_TEMPERATURE);
});
test('brake fade is neutral when cool and progressively limits overheated braking',()=>{
 assert.equal(brakeFadeFactor(22),1);
 assert.equal(brakeFadeFactor(360),1);
 assert.ok(brakeFadeFactor(650)<1);
 assert.ok(brakeFadeFactor(850)<brakeFadeFactor(650));
 assert.ok(brakeFadeFactor(1200)>=.58);
});
test('brake thermal model sanitizes invalid inputs and remains bounded',()=>{
 assert.equal(stepBrakeTemperature(NaN,1,{brake:Infinity,speed:NaN,load:NaN}),BRAKE_AMBIENT_TEMPERATURE);
 assert.equal(stepBrakeTemperature(800,NaN,{brake:1,speed:100}),800);
 let temp=22;
 for(let i=0;i<10000;i++)temp=stepBrakeTemperature(temp,1/120,{brake:i%2?1:0,speed:80,load:.65});
 assert.ok(Number.isFinite(temp)&&temp<=900&&temp>=22);
});

test('brake cooling ducts accelerate heat rejection without changing braking heat input',()=>{
 let standard=620,ducted=620;
 for(let i=0;i<600;i++){
  standard=stepBrakeTemperature(standard,1/60,{brake:0,speed:30,load:.25,cooling:1});
  ducted=stepBrakeTemperature(ducted,1/60,{brake:0,speed:30,load:.25,cooling:2});
 }
 assert.ok(ducted<standard,'stronger brake ventilation should cool the discs faster');
 let standardHeat=22,ductedHeat=22;
 for(let i=0;i<120;i++){
  standardHeat=stepBrakeTemperature(standardHeat,1/60,{brake:1,speed:25,load:.25,cooling:1});
  ductedHeat=stepBrakeTemperature(ductedHeat,1/60,{brake:1,speed:25,load:.25,cooling:2});
 }
 assert.ok(standardHeat>22&&ductedHeat>22);
});
