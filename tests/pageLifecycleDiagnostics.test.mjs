import test from 'node:test';
import assert from 'node:assert/strict';
import {createPageLifecycleDiagnostics} from '../src/pageLifecycleDiagnostics.js';

function createStorage(){
 const values=new Map();
 return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function createEventTarget(){
 const listeners=new Map();
 return {
  addEventListener(type,handler){const list=listeners.get(type)||[];list.push(handler);listeners.set(type,list);},
  emit(type,event={}){for(const handler of listeners.get(type)||[])handler(event);},
  listeners
 };
}

test('records map selection and retains pagehide evidence across a new instance',()=>{
 const storage=createStorage(),windowRef=createEventTarget(),documentRef=createEventTarget();
 let time=100;
 const first=createPageLifecycleDiagnostics({storage,performanceRef:{getEntriesByType:()=>[{type:'navigate'}]},now:()=>time++});
 assert.equal(first.bind({windowRef,documentRef,serviceWorkerRef:null}),true);
 first.record('map-card-click',{mapId:'waikiki04'});
 first.record('map-card-handler-complete',{mapId:'waikiki04'});
 windowRef.emit('pagehide',{persisted:false});
 const second=createPageLifecycleDiagnostics({storage,performanceRef:{getEntriesByType:()=>[{type:'reload'}]},now:()=>time++});
 const snapshot=second.snapshot();
 assert.equal(snapshot.navigationType,'reload');
 assert.deepEqual(snapshot.events.map(event=>event.type),['page-start','map-card-click','map-card-handler-complete','pagehide']);
 assert.equal(snapshot.events[1].mapId,'waikiki04');
 assert.equal(snapshot.events[3].persisted,false);
});

test('captures visibility, focus, freeze/resume, navigation and runtime failures',()=>{
 const storage=createStorage(),windowRef=createEventTarget(),documentRef=createEventTarget();
 documentRef.visibilityState='visible';documentRef.wasDiscarded=true;
 const diagnostics=createPageLifecycleDiagnostics({storage,performanceRef:{getEntriesByType:()=>[{type:'reload',redirectCount:1}]},now:()=>42});
 diagnostics.bind({windowRef,documentRef,serviceWorkerRef:null});
 windowRef.emit('beforeunload');
 windowRef.emit('pageshow',{persisted:true});
 windowRef.emit('focus');windowRef.emit('blur');windowRef.emit('freeze');windowRef.emit('resume');
 windowRef.emit('hashchange');windowRef.emit('popstate');
 windowRef.emit('error',{message:'test error'});
 windowRef.emit('unhandledrejection',{reason:new Error('test rejection')});
 documentRef.hidden=true;documentRef.visibilityState='hidden';documentRef.emit('visibilitychange');
 const snapshot=diagnostics.snapshot(),types=snapshot.events.map(event=>event.type);
 for(const type of ['beforeunload','pageshow','window-focus','window-blur','page-freeze','page-resume','hashchange','popstate','runtime-error','unhandled-rejection','visibility-change'])assert.ok(types.includes(type));
 assert.equal(snapshot.events[0].documentWasDiscarded,true);
 assert.equal(snapshot.events[0].navigationRedirectCount,1);
});

test('records service-worker controller and update lifecycle without blocking startup',async()=>{
 const storage=createStorage(),windowRef=createEventTarget(),documentRef=createEventTarget(),serviceWorkerRef=createEventTarget();
 serviceWorkerRef.controller={state:'activated'};
 const registration=createEventTarget();
 registration.active={state:'activated'};registration.waiting=null;registration.installing=createEventTarget();registration.installing.state='installing';
 serviceWorkerRef.getRegistration=async()=>registration;
 const diagnostics=createPageLifecycleDiagnostics({storage,performanceRef:{},now:()=>1});
 diagnostics.bind({windowRef,documentRef,serviceWorkerRef});
 serviceWorkerRef.emit('controllerchange');
 serviceWorkerRef.emit('message',{data:{type:'update-ready'}});
 await Promise.resolve();await Promise.resolve();
 registration.emit('updatefound');
 registration.installing.state='installed';
 registration.installing.emit('statechange');
 const types=diagnostics.snapshot().events.map(event=>event.type);
 for(const type of ['sw-controllerchange','sw-message','sw-registration','sw-updatefound','sw-worker-statechange'])assert.ok(types.includes(type));
});

test('bounds persisted trace to the most recent 32 entries',()=>{
 const storage=createStorage();
 const diagnostics=createPageLifecycleDiagnostics({storage,performanceRef:{},now:()=>1});
 for(let index=0;index<50;index++)diagnostics.record('event',{index});
 const snapshot=diagnostics.snapshot();
 assert.equal(snapshot.events.length,32);
 assert.equal(snapshot.events[0].index,18);
 assert.equal(snapshot.events.at(-1).index,49);
});

test('storage failures do not break diagnostics or map interaction',()=>{
 const diagnostics=createPageLifecycleDiagnostics({storage:{getItem(){throw new Error('blocked');},setItem(){throw new Error('blocked');}},performanceRef:{},now:()=>1});
 assert.doesNotThrow(()=>diagnostics.record('map-card-click',{mapId:'agumbe'}));
 assert.equal(diagnostics.snapshot().events[0].type,'map-card-click');
});
