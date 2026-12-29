import test from 'node:test';import assert from 'node:assert/strict';
import {createGpuFrameTimer} from '../src/pcGpuFrameTimer.js';
function fakeGL({available=true,disjoint=false,result=12_500_000}={}){const calls=[],ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};return {QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,createQuery:()=>({id:calls.length}),beginQuery:(...a)=>calls.push(['begin',...a]),endQuery:(...a)=>calls.push(['end',...a]),getParameter:()=>disjoint,getQueryParameter:(_q,p)=>p===3?available:result,deleteQuery:q=>calls.push(['delete',q]),getExtension:()=>ext,calls};}
test('GPU timer reports asynchronous elapsed time in milliseconds',()=>{const gl=fakeGL(),t=createGpuFrameTimer(gl);t.begin();t.end();assert.equal(t.poll(),12.5);assert.equal(t.supported,true);});
test('timer safely disables itself when the extension is unavailable',()=>{const t=createGpuFrameTimer({getExtension:()=>null});assert.equal(t.supported,false);t.begin();t.end();assert.equal(t.poll(),null);});
test('disjoint GPU samples are discarded',()=>{const gl=fakeGL({disjoint:true}),t=createGpuFrameTimer(gl);t.begin();t.end();assert.equal(t.poll(),null);});
test('dispose releases active and queued query resources',()=>{const gl=fakeGL({available:false}),t=createGpuFrameTimer(gl);t.begin();t.end();t.dispose();assert.ok(gl.calls.some(c=>c[0]==='delete'));});
