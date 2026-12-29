export function runNonCriticalFrameTask(task,onError=()=>{}) {
 if(typeof task!=='function')return false;
 try{task();return true;}
 catch(error){try{onError(error);}catch{}return false;}
}
