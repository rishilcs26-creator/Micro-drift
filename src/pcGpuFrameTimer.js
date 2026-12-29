export function createGpuFrameTimer(gl){
 const ext=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2');
 if(!ext||!gl?.createQuery||!gl?.beginQuery||!gl?.endQuery)return {supported:false,lastFrameMs:null,begin(){},end(){},poll(){return null;},dispose(){}};
 const pending=[];let active=null,lastFrameMs=null,disposed=false;
 const MAX_PENDING=6;
 function poll(){
  if(disposed)return null;
  if(gl.getParameter(gl.getParameter(ext.GPU_DISJOINT_EXT)===undefined?0:ext.GPU_DISJOINT_EXT)){}
  const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT);
  if(disjoint){for(const q of pending)gl.deleteQuery(q);pending.length=0;if(active){gl.deleteQuery(active);active=null;}lastFrameMs=null;return null;}
  for(let i=pending.length-1;i>=0;i--){
   const q=pending[i];
   if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
    const ns=gl.getQueryParameter(q,gl.QUERY_RESULT);
    if(Number.isFinite(ns)&&ns>=0)lastFrameMs=ns/1e6;
    gl.deleteQuery(q);pending.splice(i,1);
   }
  }
  return lastFrameMs;
 }
 function begin(){
  if(disposed||active||pending.length>=MAX_PENDING)return;
  active=gl.createQuery();
  if(active)gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
 }
 function end(){
  if(!active||disposed)return;
  gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;
 }
 function dispose(){
  if(disposed)return;disposed=true;
  if(active){gl.deleteQuery(active);active=null;}
  for(const q of pending)gl.deleteQuery(q);pending.length=0;
 }
 return {supported:true,get lastFrameMs(){return lastFrameMs;},begin,end,poll,dispose};
}
