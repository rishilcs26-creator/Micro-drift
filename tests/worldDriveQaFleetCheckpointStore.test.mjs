import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldDriveQaFleetCheckpointStore} from '../src/worldDriveQaFleetCheckpointStore.js';
import {createWorldDriveQaFleet} from '../src/worldDriveQaFleet.js';

function fakeStorage(initial={}) {
 const values=new Map(Object.entries(initial));
 return {
  getItem:key=>values.has(key)?values.get(key):null,
  setItem:(key,value)=>values.set(key,String(value)),
  removeItem:key=>values.delete(key),
  values
 };
}
const checkpoint={schemaVersion:1,mapIds:['north','south'],agentsPerMap:2,cursor:0,tick:4,totalSteps:8,totalErrors:0,agents:[{mapId:'north',agentIndex:0,steps:4,errors:0,nonFinite:0,collisions:1,offRoadSteps:2,coverage:['0:0'],state:{x:10}},{mapId:'north',agentIndex:1,steps:4,errors:0,nonFinite:0,collisions:0,offRoadSteps:0,coverage:['1:0'],state:{x:20}},{mapId:'south',agentIndex:0,steps:0,errors:0,nonFinite:0,collisions:0,offRoadSteps:0,coverage:[],state:{x:0}},{mapId:'south',agentIndex:1,steps:0,errors:0,nonFinite:0,collisions:0,offRoadSteps:0,coverage:[],state:{x:0}}]};

test('QA fleet checkpoint store saves and reloads versioned fleet state',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 assert.equal(store.has(),false);
 const saved=store.save(checkpoint);
 assert.equal(saved.saved,true);
 assert.ok(saved.serializedLength>0);
 assert.equal(store.has(),true);
 assert.deepEqual(store.load(),checkpoint);
});

test('QA fleet checkpoint store isolates keys and clears only its own checkpoint',()=>{
 const storage=fakeStorage({'macro-drift.qa-fleet-checkpoint.v1':'keep'});
 const store=createWorldDriveQaFleetCheckpointStore({storage,key:'macro-drift.qa-fleet-checkpoint.test'});
 store.save(checkpoint);
 assert.equal(storage.getItem('macro-drift.qa-fleet-checkpoint.v1'),'keep');
 assert.deepEqual(store.clear(),{cleared:true,key:'macro-drift.qa-fleet-checkpoint.test',backupKey:'macro-drift.qa-fleet-checkpoint.test.previous'});
 assert.equal(store.has(),false);
 assert.equal(store.load(),null);
});

test('QA fleet checkpoint store rejects unsupported checkpoint schemas',()=>{
 const store=createWorldDriveQaFleetCheckpointStore({storage:fakeStorage()});
 assert.throws(()=>store.save({schemaVersion:2,mapIds:[],agentsPerMap:1,agents:[]}),/schema version 1/);
 assert.throws(()=>store.save(null),/schema version 1/);
});

test('QA fleet checkpoint store reports malformed and incompatible persisted data',()=>{
 const storage=fakeStorage({'macro-drift.qa-fleet-checkpoint.v1':'{bad json'});
 const store=createWorldDriveQaFleetCheckpointStore({storage});
 assert.throws(()=>store.load(),/not valid JSON/);
 storage.setItem(store.key,JSON.stringify({schemaVersion:9,mapIds:[],agentsPerMap:1,agents:[]}));
 assert.throws(()=>store.load(),/unsupported or invalid schema/);
});

test('QA fleet checkpoint store validates injected storage and key configuration',()=>{
 assert.throws(()=>createWorldDriveQaFleetCheckpointStore(),/requires getItem/);
 assert.throws(()=>createWorldDriveQaFleetCheckpointStore({storage:fakeStorage(),key:'  '}),/non-empty string/);
});


test('QA fleet checkpoint store resumes scheduler, agent state and telemetry across persisted sessions',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 const options={
  mapIds:['desk','attic'],agentsPerMap:3,maxStepsPerTick:2,
  createAgent:({mapId,agentIndex})=>({mapId,agentIndex,position:0}),
  stepAgent:state=>{state.position++;return {x:state.position*25,z:state.agentIndex*10,finite:true,offRoad:state.position%2===0};},
  serializeAgentState:state=>({position:state.position}),
  restoreAgentState:({mapId,agentIndex,checkpointState})=>({mapId,agentIndex,position:checkpointState.position})
 };
 const original=createWorldDriveQaFleet(options);
 original.step(2);
 original.step(2);
 store.save(original.checkpoint());
 const restored=createWorldDriveQaFleet({...options,checkpointData:store.load()});
 assert.deepEqual(restored.snapshot(),original.snapshot(),'restored fleet must resume with identical scheduler and telemetry state');
 restored.step(2);
 restored.step(2);
 store.save(restored.checkpoint());
 const resumedAgain=createWorldDriveQaFleet({...options,checkpointData:store.load()});
 assert.deepEqual(resumedAgain.snapshot(),restored.snapshot(),'second restore must preserve updated progress');
 assert.equal(resumedAgain.snapshot().totalSteps,8);
 assert.equal(resumedAgain.snapshot().maps.reduce((sum,map)=>sum+map.offRoadSteps,0),2);
});


test('QA fleet checkpoint store enforces a serialized size budget before writing',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage,maxSerializedLength:1024});
 assert.throws(()=>store.save({...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,state:{payload:'x'.repeat(2048)}}:agent)}),/exceeds the configured serialized storage budget/);
 assert.equal(store.has(),false,'oversized checkpoints must not reach storage');
 const saved=store.save(checkpoint);
 assert.ok(saved.serializedLength<=1024);
 assert.equal(saved.serializedLength,JSON.stringify(checkpoint).length);
});

test('QA fleet checkpoint store rejects invalid serialized size budgets',()=>{
 const storage=fakeStorage();
 for(const maxSerializedLength of [0,-1,1.5,NaN,Infinity]){
  assert.throws(()=>createWorldDriveQaFleetCheckpointStore({storage,maxSerializedLength}),RangeError);
 }
});


test('QA fleet checkpoint store rejects misordered agents and inconsistent scheduler counters',()=>{
 const store=createWorldDriveQaFleetCheckpointStore({storage:fakeStorage()});
 const misordered={...checkpoint,agents:[...checkpoint.agents].reverse()};
 assert.throws(()=>store.save(misordered),/valid schema version 1/);
 const wrongCursor={...checkpoint,cursor:1};
 assert.throws(()=>store.save(wrongCursor),/valid schema version 1/);
 const wrongTotal={...checkpoint,totalSteps:9};
 assert.throws(()=>store.save(wrongTotal),/valid schema version 1/);
 const wrongAgentCount={...checkpoint,agents:checkpoint.agents.slice(1)};
 assert.throws(()=>store.save(wrongAgentCount),/valid schema version 1/);
});

test('QA fleet checkpoint store rejects structurally corrupt persisted agent records',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 storage.setItem(store.key,JSON.stringify({...checkpoint,agents:[{...checkpoint.agents[0],coverage:null},...checkpoint.agents.slice(1)]}));
 assert.throws(()=>store.load(),/unsupported or invalid schema/);
});


test('QA fleet checkpoint store rejects oversized persisted data before JSON parsing',()=>{
 const storage=fakeStorage();
 const store=createWorldDriveQaFleetCheckpointStore({storage,maxSerializedLength:128});
 storage.setItem(store.key,'x'.repeat(129));
 assert.throws(()=>store.load(),/Stored QA fleet checkpoint exceeds the configured serialized storage budget/);
});

test('QA fleet checkpoint store has() reads the injected storage key exactly once',()=>{
 let reads=0;
 const storage={getItem(){reads++;return 'checkpoint';},setItem(){},removeItem(){}};
 const store=createWorldDriveQaFleetCheckpointStore({storage});
 assert.equal(store.has(),true);
 assert.equal(reads,2,'has checks the primary and recovery keys exactly once each');
});


test('QA fleet checkpoint store rejects impossible per-agent telemetry bounds and duplicate coverage',()=>{
 const store=createWorldDriveQaFleetCheckpointStore({storage:fakeStorage()});
 const invalidCases=[
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,errors:5}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,nonFinite:5}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,offRoadSteps:5}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,coverage:['0:0','0:0']}:agent)}
 ];
 for(const invalid of invalidCases)assert.throws(()=>store.save(invalid),/valid schema version 1/);
});

test('QA fleet checkpoint load rejects impossible per-agent telemetry before returning data',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 storage.setItem(store.key,JSON.stringify({...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,offRoadSteps:5}:agent)}));
 assert.throws(()=>store.load(),/unsupported or invalid schema/);
});


test('QA fleet checkpoint store recovers the last known-good backup when primary storage is corrupted',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 const older={...checkpoint,tick:3};
 store.save(older);
 store.save(checkpoint);
 assert.deepEqual(JSON.parse(storage.getItem(store.backupKey)),older,'previous valid primary becomes the backup before replacement');
 storage.setItem(store.key,'{broken primary');
 const recovered=store.loadResult();
 assert.equal(recovered.recovered,true);
 assert.equal(recovered.source,'backup');
 assert.deepEqual(recovered.checkpoint,older);
 assert.deepEqual(store.load(),older);
});

test('QA fleet checkpoint store can recover backup if primary write was interrupted',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 store.save(checkpoint);
 store.save({...checkpoint,tick:5});
 storage.removeItem(store.key);
 assert.equal(store.has(),true);
 const recovered=store.loadResult();
 assert.equal(recovered.source,'backup');
 assert.deepEqual(recovered.checkpoint,checkpoint);
});

test('QA fleet checkpoint store does not overwrite a valid backup with corrupt primary data',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 store.save(checkpoint);
 const older={...checkpoint,tick:3};
 storage.setItem(store.backupKey,JSON.stringify(older));
 storage.setItem(store.key,'not json');
 store.save({...checkpoint,tick:5});
 assert.deepEqual(JSON.parse(storage.getItem(store.backupKey)),older);
 assert.deepEqual(JSON.parse(storage.getItem(store.key)),{...checkpoint,tick:5});
});

test('QA fleet checkpoint store clear removes primary and recovery backup',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 store.save(checkpoint);
 store.save({...checkpoint,tick:5});
 assert.equal(store.has(),true);
 assert.deepEqual(store.clear(),{cleared:true,key:store.key,backupKey:store.backupKey});
 assert.equal(store.has(),false);
 assert.equal(store.loadResult(),null);
});


test('QA fleet checkpoint store preserves primary and backup when the replacement write fails',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 store.save(checkpoint);
 const originalSetItem=storage.setItem;
 storage.setItem=(key,value)=>{
  if(key===store.key)throw new Error('simulated primary quota failure');
  originalSetItem(key,value);
 };
 assert.throws(()=>store.save({...checkpoint,tick:5}),/simulated primary quota failure/);
 assert.deepEqual(store.load(),checkpoint,'failed primary write must leave the prior primary intact');
 assert.deepEqual(JSON.parse(storage.getItem(store.backupKey)),checkpoint,'backup is retained before attempting primary replacement');
});

test('QA fleet checkpoint store does not replace primary when backup creation fails',()=>{
 const storage=fakeStorage(),store=createWorldDriveQaFleetCheckpointStore({storage});
 store.save(checkpoint);
 const originalSetItem=storage.setItem;
 storage.setItem=(key,value)=>{
  if(key===store.backupKey)throw new Error('simulated backup quota failure');
  originalSetItem(key,value);
 };
 assert.throws(()=>store.save({...checkpoint,tick:5}),/simulated backup quota failure/);
 assert.deepEqual(store.load(),checkpoint,'backup failure must prevent primary replacement');
});


test('QA fleet checkpoint store rejects unsafe integer counters across the complete schema',()=>{
 const store=createWorldDriveQaFleetCheckpointStore({storage:fakeStorage()});
 const invalidCases=[
  {...checkpoint,tick:Number.MAX_SAFE_INTEGER+1},
  {...checkpoint,totalSteps:Number.MAX_SAFE_INTEGER+1},
  {...checkpoint,totalErrors:Number.MAX_SAFE_INTEGER+1},
  {...checkpoint,agentsPerMap:Number.MAX_SAFE_INTEGER+1},
  {...checkpoint,cursor:Number.MAX_SAFE_INTEGER+1},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,steps:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,errors:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,nonFinite:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,collisions:1.5}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,collisions:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,offRoadSteps:Number.MAX_SAFE_INTEGER+1}:agent)}
 ];
 for(const invalid of invalidCases)assert.throws(()=>store.save(invalid),/valid schema version 1/);
});

test('QA fleet checkpoint store rejects aggregate counters that overflow safe integer precision',()=>{
 const store=createWorldDriveQaFleetCheckpointStore({storage:fakeStorage()});
 const agents=checkpoint.agents.map(agent=>({...agent,steps:Number.MAX_SAFE_INTEGER/2|0,errors:0}));
 const invalid={...checkpoint,agents,totalSteps:agents.reduce((sum,agent)=>sum+agent.steps,0),cursor:0};
 invalid.agents[0].steps=Number.MAX_SAFE_INTEGER;
 invalid.totalSteps=invalid.agents.reduce((sum,agent)=>sum+agent.steps,0);
 assert.equal(Number.isSafeInteger(invalid.totalSteps),false);
 assert.throws(()=>store.save(invalid),/valid schema version 1/);
});
