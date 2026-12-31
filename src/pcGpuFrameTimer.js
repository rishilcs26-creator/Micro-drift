export function createGpuFrameTimer(gl){
 let ext=null;
 try{ext=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2')??null;}catch{}
 if(!ext||!gl?.createQuery||!gl?.beginQuery||!gl?.endQuery)return {supported:false,lastFrameMs:null,begin(){},end(){},poll(){return null;},dispose(){}};
 const pending=[];let active=null,lastFrameMs=null,disposed=false,supported=true;const MAX_PENDING=6;
 function release(query){if(!query)return;try{gl.deleteQuery?.(query);}catch{}}
 function disable(){
  supported=false;
  if(active){release(active);active=null;}
  for(const query of pending)release(query);
  pending.length=0;lastFrameMs=null;
 }
 function poll(){
  if(disposed||!supported)return null;
  try{
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
    for(const query of pending)release(query);
    pending.length=0;
    if(active){release(active);active=null;}
    lastFrameMs=null;return null;
   }
   let newestCompletedFrameMs=null;
   for(let i=pending.length-1;i>=0;i--){
    const query=pending[i];
    if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))continue;
    const ns=gl.getQueryParameter(query,gl.QUERY_RESULT);
    if(newestCompletedFrameMs===null&&Number.isFinite(ns)&&ns>=0)newestCompletedFrameMs=ns/1e6;
    release(query);pending.splice(i,1);
   }
   if(newestCompletedFrameMs!==null){lastFrameMs=newestCompletedFrameMs;return lastFrameMs;}
   return null;
  }catch{disable();return null;}
 }
 function begin(){
  if(disposed||!supported||active||pending.length>=MAX_PENDING)return;
  let query=null;
  try{
   query=gl.createQuery();
   if(!query)return;
   gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
   active=query;
  }catch{release(query);disable();}
 }
 function end(){
  if(!active||disposed||!supported)return;
  const query=active;active=null;
  try{gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(query);}
  catch{release(query);disable();}
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  if(active){release(active);active=null;}
  for(const query of pending)release(query);
  pending.length=0;
 }
 return {get supported(){return supported&&!disposed;},get lastFrameMs(){return lastFrameMs;},begin,end,poll,dispose};
}
