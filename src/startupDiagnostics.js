export function createStartupDiagnostics(now=()=>Date.now()) {
 let attempts=0,lastAttemptAt=null,lastResult='not-attempted',lastError=null,lastErrorStack=null,stage='boot',events=[];
 return {
  record(nextStage,details={}){stage=String(nextStage||'unknown');events.push({stage,at:now(),...details});if(events.length>8)events.shift();},
  attempt(){attempts+=1;lastAttemptAt=now();lastResult='starting';lastError=null;lastErrorStack=null;},
  success(){lastResult='started';lastError=null;lastErrorStack=null;},
  failure(error){lastResult='failed';lastError=String(error?.message||error||'Unknown startup error');lastErrorStack=String(error?.stack||'');},
  snapshot(){return {attempts,lastAttemptAt,lastResult,lastError,lastErrorStack,stage,events:events.map(event=>({...event}))};}
 };
}
