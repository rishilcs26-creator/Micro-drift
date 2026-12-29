export function createSessionDiagnostics(now=()=>performance.now(),limit=12){
 const transitions=[];
 return {
  record(started,reason,stack=''){
   transitions.push({started:Boolean(started),reason:String(reason||'unknown'),at:now(),caller:String(stack||'').split('\\n').slice(1,4).join('\\n')});
   if(transitions.length>limit)transitions.splice(0,transitions.length-limit);
  },
  snapshot(){return transitions.map(item=>({...item}));}
 };
}
