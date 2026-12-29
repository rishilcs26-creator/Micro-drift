import test from 'node:test';
import assert from 'node:assert/strict';
import {createGpuFrameTimer} from '../src/pcGpuFrameTimer.js';
function fakeGL({available=true,disjoint=false,result=12_500_000}={}){
 const calls=[];const ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
 const gl={QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,createQuery:()=>({id:calls.length}),beginQuery:(...a)=>calls.push(['begin',...a]),endQuery:(...a)=>calls.push(['end',...a]),getParameter:()=>disjoint,getQueryParameter:(_q,p)=>p===3?available:result,deleteQuery:q=>calls.push(['delete',q]),getExtension:()=>ext,calls};
 return gl;
}
test('GPU timer measures asynchronously available elapsed GPU time',()=>{
 const gl=fakeGL(),timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();assert.equal(timer.poll(),12.5);assert.equal(timer.supported,true);
});
test('timer safely reports unsupported contexts',()=>{
 const timer=createGpuFrameTimer({getExtension:()=>null});
 assert.equal(timer.supported,false);timer.begin();timer.end();assert.equal(timer.poll(),null);
});
test('disjoint GPU timing samples are discarded',()=>{
 const gl=fakeGL({disjoint:true}),timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();assert.equal(timer.poll(),null);
});
test('dispose releases active and queued query resources',()=>{
 const gl=fakeGL({available:false}),timer=createGpuFrameTimer(gl);
 timer.begin();timer.end();timer.dispose();assert.ok(gl.calls.some(c=>c[0]==='delete'));
});
