const ALLOWED_EVENTS=new Set(['game_started','game_mode_selected','map_selected','vehicle_selected','camera_mode_selected','garage_opened','garage_modification_changed','race_completed']);
const ALLOWED_PROPERTIES=new Set(['game_mode','map_id','vehicle_id','camera_mode','modification_category','modification_id','race_duration_seconds','race_laps','completion_type']);
export function trackGameEvent(eventName,properties={}){
 if(!ALLOWED_EVENTS.has(eventName))return false;
 const posthog=globalThis.window?.posthog;
 if(typeof posthog?.capture!=='function')return false;
 const safeProperties={};
 for(const [key,value] of Object.entries(properties||{})){
  if(!ALLOWED_PROPERTIES.has(key))continue;
  if(typeof value==='string')safeProperties[key]=value.slice(0,64);
  else if(typeof value==='number'&&Number.isFinite(value))safeProperties[key]=value;
  else if(typeof value==='boolean')safeProperties[key]=value;
 }
 try{posthog.capture(eventName,safeProperties);return true;}catch{return false;}
}
