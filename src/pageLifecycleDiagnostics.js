const STORAGE_KEY='macro-drift.page-lifecycle.v1';
const MAX_EVENTS=32;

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
function navigationEntry(performanceRef){
 try{return performanceRef?.getEntriesByType?.('navigation')?.[0]||null;}catch{return null;}
}
function navigationType(performanceRef){return navigationEntry(performanceRef)?.type||'unknown';}
function pageContext(windowRef,documentRef,performanceRef){
 const nav=navigationEntry(performanceRef);
 let path='unknown';
 try{path=windowRef?.location?.pathname||'unknown';}catch{}
 return {
  path,
  historyLength:Number.isFinite(windowRef?.history?.length)?windowRef.history.length:null,
  visibility:documentRef?.visibilityState|| (documentRef?.hidden?'hidden':'unknown'),
  documentWasDiscarded:typeof documentRef?.wasDiscarded==='boolean'?documentRef.wasDiscarded:null,
  navigationType:nav?.type||'unknown',
  navigationRedirectCount:Number.isFinite(nav?.redirectCount)?nav.redirectCount:null
 };
}
function workerState(worker){
 try{return worker?.state||'unknown';}catch{return 'unknown';}
}

/** Persist bounded lifecycle and service-worker evidence across document reloads. */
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
 function bind({windowRef=globalThis.window,documentRef=globalThis.document,serviceWorkerRef=globalThis.navigator?.serviceWorker}={}){
  if(!windowRef?.addEventListener)return false;
  const context=()=>pageContext(windowRef,documentRef,performanceRef);
  record('page-start',context());
  windowRef.addEventListener('pagehide',event=>record('pagehide',{...context(),persisted:!!event?.persisted}));
  windowRef.addEventListener('beforeunload',()=>record('beforeunload',context()));
  windowRef.addEventListener('pageshow',event=>record('pageshow',{...context(),persisted:!!event?.persisted}));
  windowRef.addEventListener('focus',()=>record('window-focus',context()));
  windowRef.addEventListener('blur',()=>record('window-blur',context()));
  windowRef.addEventListener('freeze',()=>record('page-freeze',context()));
  windowRef.addEventListener('resume',()=>record('page-resume',context()));
  windowRef.addEventListener('hashchange',()=>record('hashchange',context()));
  windowRef.addEventListener('popstate',()=>record('popstate',context()));
  windowRef.addEventListener('error',event=>record('runtime-error',{message:String(event?.message||event?.error?.message||'unknown'),...context()}));
  windowRef.addEventListener('unhandledrejection',event=>record('unhandled-rejection',{message:String(event?.reason?.message||event?.reason||'unknown'),...context()}));
  documentRef?.addEventListener?.('visibilitychange',()=>record('visibility-change',context()));
  if(serviceWorkerRef?.addEventListener){
   serviceWorkerRef.addEventListener('controllerchange',()=>record('sw-controllerchange',{...context(),controllerState:workerState(serviceWorkerRef.controller)}));
   serviceWorkerRef.addEventListener('message',event=>record('sw-message',{...context(),messageType:String(event?.data?.type||'unknown')}));
   try{
    const registration=serviceWorkerRef.getRegistration?.();
    if(registration&&typeof registration.then==='function')registration.then(value=>{
     if(!value)return;
     record('sw-registration',{...context(),activeState:workerState(value.active),waitingState:workerState(value.waiting),installingState:workerState(value.installing)});
     value.addEventListener?.('updatefound',()=>{
      const worker=value.installing;
      record('sw-updatefound',{...context(),workerState:workerState(worker)});
      worker?.addEventListener?.('statechange',()=>record('sw-worker-statechange',{...context(),workerState:workerState(worker)}));
     });
    }).catch(()=>record('sw-registration-error',context()));
   }catch{record('sw-registration-error',context());}
  }
  return true;
 }
 return {
  record,
  bind,
  snapshot(){return {navigationType:navigationType(performanceRef),events:events.map(event=>({...event}))};}
 };
}
