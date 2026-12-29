import test from 'node:test';
import assert from 'node:assert/strict';
import {ApexModSystem,GARAGE_CARS,DEFAULT_BUILDS} from '../src/apexModSystem.js';

const referenceCars=['classicMuscle','trackHatch','retroCoupe','classicGT','openBuggy'];

test('five reference-inspired cars are registered in the garage catalogue',()=>{
 for(const id of referenceCars){
  assert.ok(GARAGE_CARS[id],id+' must be a selectable vehicle');
  assert.ok(DEFAULT_BUILDS[id],id+' must have a dedicated starting build');
 }
});

test('each reference car has a valid independent default build and engine setup',()=>{
 for(const id of referenceCars){
  const system=new ApexModSystem(id);
  const result=system.validateAndOptimise(system.defaultBuild(),true);
  assert.equal(result.warnings.length,0,id+' default build should be valid');
  assert.ok(result.stats.massKg>0);
  assert.ok(result.stats.powerIndex>0);
  assert.ok(result.stats.handlingScore>=35&&result.stats.handlingScore<=99);
  assert.ok(system.getEngineConfig(result).maxSpeed>0);
 }
});

test('reference car presets retain their intended visual and mechanical identities',()=>{
 assert.equal(DEFAULT_BUILDS.classicMuscle.engine,'builtTwinTurbo');
 assert.equal(DEFAULT_BUILDS.trackHatch.rollCage,'full');
 assert.equal(DEFAULT_BUILDS.retroCoupe.tires,'drift');
 assert.equal(DEFAULT_BUILDS.classicGT.finish,'carbon');
 assert.equal(DEFAULT_BUILDS.openBuggy.suspension,'rally');
});
