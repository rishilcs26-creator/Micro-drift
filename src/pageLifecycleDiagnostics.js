const STORAGE_KEY='macro-drift.page-lifecycle.v1';
const MAX_EVENTS=24;

function safeRead(storage){
 try{
  const parsed=JSON.parse(storage?.getItem(STORAGE_KEY)||'[]');
  return Array.isArray(parsed)?parsed.filter(entry=>entry&&typeof entry.type==='string').slice(-MAX_EVENTS):[];
 }catch{return [];}
}
function safeWrite(storage,events){
 try{storage?.setItem(STORAGE_KEY,JSON.stringify(events.slice(-MAX_EVENTS)));}catch{}
}
function getDefaultStorage(){try{return globalThis.sessionStorage;}catch{return null;}}
function navigationType(performanceRef){
 try{return performanceRef?.getEntriesByType?.('navigation')?.[0]?.type||'unknown';}catch{return 'unknown';}
}

/** Persist a small, tab-scoped trace so a reload does not erase its preceding events. */
export function createPageLifecycleDiagnostics({
 storage=getDefaultStorage(),
 performanceRef=globalThis.performance,
 now=()=>Date.now()
}={}){
 const events=safeRead(storage);
 function record(type,details={}){
  events.push({type:String(type||'unknown'),at:now(),...details});
  if(events.length>MAX_EVENTS)events.splice(0,events.length-MAX_EVENTS);
  safeWrite(storage,events);
  return events[events.length-1];
 }
 function bind({windowRef=globalThis.window,documentRef=globalThis.document}={}){
  if(!windowRef?.addEventListener)return false;
  record('page-start',{navigationType:navigationType(performanceRef)});
  windowRef.addEventListener('pagehide',event=>record('pagehide',{persisted:!!event?.persisted}));
  windowRef.addEventListener('beforeunload',()=>record('beforeunload'));
  windowRef.addEventListener('pageshow',event=>record('pageshow',{persisted:!!event?.persisted}));
  windowRef.addEventListener('error',event=>record('runtime-error',{message:String(event?.message||event?.error?.message||'unknown')}));
  windowRef.addEventListener('unhandledrejection',event=>record('unhandled-rejection',{message:String(event?.reason?.message||event?.reason||'unknown')}));
  documentRef?.addEventListener?.('visibilitychange',()=>record('visibility-change',{hidden:!!documentRef.hidden}));
  return true;
 }
 return {
  record,
  bind,
  snapshot(){return {navigationType:navigationType(performanceRef),events:events.map(event=>({...event}))};}
 };
}
