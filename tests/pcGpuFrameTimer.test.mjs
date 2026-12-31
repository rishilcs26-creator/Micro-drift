import test from 'node:test';import assert from 'node:assert/strict';
import {createGpuFrameTimer} from '../src/pcGpuFrameTimer.js';
function fakeGL({available=true,disjoint=false,result=12_500_000,fail={}}={}){
 const calls=[],ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
 const maybeFail=name=>{if(fail[name])throw new Error(name+' failed');};
 return {QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,createQuery:()=>{maybeFail('createQuery');return {id:calls.length};},beginQuery:(...a)=>{maybeFail('beginQuery');calls.push(['begin',...a]);},endQuery:(...a)=>{maybeFail('endQuery');calls.push(['end',...a]);},getParameter:()=>{maybeFail('getParameter');return disjoint;},getQueryParameter:(_q,p)=>{maybeFail('getQueryParameter');return p===3?available:result;},deleteQuery:q=>{maybeFail('deleteQuery');calls.push(['delete',q]);},getExtension:()=>{maybeFail('getExtension');return ext;},calls};
}
test('GPU timer reports asynchronous elapsed time in milliseconds',()=>{const gl=fakeGL(),t=createGpuFrameTimer(gl);t.begin();t.end();assert.equal(t.poll(),12.5);assert.equal(t.supported,true);});
test('timer safely disables itself when the extension is unavailable',()=>{const t=createGpuFrameTimer({getExtension:()=>null});assert.equal(t.supported,false);t.begin();t.end();assert.equal(t.poll(),null);});
test('disjoint GPU samples are discarded',()=>{const gl=fakeGL({disjoint:true}),t=createGpuFrameTimer(gl);t.begin();t.end();assert.equal(t.poll(),null);});
test('dispose releases active and queued query resources',()=>{const gl=fakeGL({available:false}),t=createGpuFrameTimer(gl);t.begin();t.end();t.dispose();assert.ok(gl.calls.some(c=>c[0]==='delete'));assert.equal(t.supported,false);});
test('query creation and begin failures disable the optional timer without throwing',()=>{for(const fail of [{createQuery:true},{beginQuery:true}]){const t=createGpuFrameTimer(fakeGL({fail}));assert.doesNotThrow(()=>t.begin());assert.equal(t.supported,false);assert.equal(t.poll(),null);}});
test('end-query failures release the active query and disable timing',()=>{const gl=fakeGL({fail:{endQuery:true}}),t=createGpuFrameTimer(gl);t.begin();assert.doesNotThrow(()=>t.end());assert.equal(t.supported,false);assert.ok(gl.calls.some(c=>c[0]==='delete'));});
test('poll failures fail closed and release queued queries',()=>{const gl=fakeGL({fail:{getQueryParameter:true}}),t=createGpuFrameTimer(gl);t.begin();t.end();assert.doesNotThrow(()=>t.poll());assert.equal(t.supported,false);assert.ok(gl.calls.some(c=>c[0]==='delete'));});
test('extension discovery failures disable timing without affecting startup',()=>{assert.doesNotThrow(()=>{const t=createGpuFrameTimer({getExtension(){throw new Error('blocked');}});assert.equal(t.supported,false);});});
test('dispose is idempotent and methods remain inert afterwards',()=>{const t=createGpuFrameTimer(fakeGL());t.begin();t.end();t.dispose();t.dispose();assert.doesNotThrow(()=>{t.begin();t.end();t.poll();});assert.equal(t.supported,false);});


test('GPU timer prefers the newest completed sample when several queries become available together',()=>{
 const gl=fakeGL({available:true,result:12_500_000}),original=gl.getQueryParameter;
 gl.getQueryParameter=(query,param)=>{
  if(param===gl.QUERY_RESULT_AVAILABLE)return true;
  if(param===gl.QUERY_RESULT)return query.id===0?8_000_000:29_000_000;
  return original(query,param);
 };
 const timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();
 timer.begin();timer.end();
 assert.equal(timer.poll(),29);
 assert.equal(timer.poll(),null,'no fresh completed query must not replay a stale sample');
 assert.equal(timer.lastFrameMs,29,'the latest sample remains available for diagnostics');
});


test('GPU timer returns no sample while the newest query is still pending',()=>{
 const gl=fakeGL({available:false}),timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();
 assert.equal(timer.poll(),null);
 assert.equal(timer.lastFrameMs,null);
 assert.equal(timer.supported,true);
});


test('GPU timer diagnostics report pending, completed, skipped and disposed states',()=>{
 const gl=fakeGL({available:false}),timer=createGpuFrameTimer(gl);
 for(let i=0;i<6;i++){timer.begin();timer.end();}
 timer.begin();
 let stats=timer.getStats();
 assert.equal(stats.pendingQueries,6);
 assert.equal(stats.maxPendingQueries,6);
 assert.equal(stats.skippedSamples,1);
 assert.equal(stats.completedSamples,0);
 assert.equal(stats.supported,true);
 timer.dispose();
 stats=timer.getStats();
 assert.equal(stats.pendingQueries,0);
 assert.equal(stats.disposed,true);
 assert.equal(stats.supported,false);
});

test('GPU timer diagnostics count completed and disjoint samples',()=>{
 const gl=fakeGL(),timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();assert.equal(timer.poll(),12.5);
 assert.equal(timer.getStats().completedSamples,1);
 gl.getParameter=()=>true;
 timer.begin();timer.end();assert.equal(timer.poll(),null);
 const stats=timer.getStats();
 assert.equal(stats.disjointEvents,1);
 assert.equal(stats.pendingQueries,0);
 assert.equal(stats.lastFrameMs,null);
});

test('unsupported GPU timer still exposes a stable diagnostic snapshot',()=>{
 const timer=createGpuFrameTimer({getExtension:()=>null});
 assert.deepEqual(timer.getStats(),{supported:false,disposed:false,pendingQueries:0,maxPendingQueries:6,completedSamples:0,skippedSamples:0,invalidSamples:0,disjointEvents:0,lastFrameMs:null});
});
