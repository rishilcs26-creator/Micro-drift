const KEY='macro-drift.player-preferences.v1';
const DEFAULTS=Object.freeze({map:'bigsur',vehicle:'timeAttack',camera:'chase',gameMode:'openWorld',steeringMode:'touch',steeringSensitivity:.78});
const MAP_IDS=new Set(['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07']);
const VEHICLE_IDS=new Set(['timeAttack','outlaw','kei','jdm']);
const CAMERA_IDS=new Set(['chase','cockpit','cinematic','action']);
function sanitize(value={}){
  return {
    map:MAP_IDS.has(value.map)?value.map:DEFAULTS.map,
    vehicle:VEHICLE_IDS.has(value.vehicle)?value.vehicle:DEFAULTS.vehicle,
    camera:CAMERA_IDS.has(value.camera)?value.camera:DEFAULTS.camera,
    gameMode:value.gameMode==='race'?'race':'openWorld',
    steeringMode:value.steeringMode==='tilt'?'tilt':'touch',
    steeringSensitivity:Number.isFinite(Number(value.steeringSensitivity))?Math.max(.35,Math.min(1,Number(value.steeringSensitivity))):DEFAULTS.steeringSensitivity
  };
}
function getStorage(storage){return storage??globalThis.localStorage;}
export function loadPlayerPreferences(storage){
  try{const target=getStorage(storage);return sanitize(JSON.parse(target?.getItem(KEY)||'{}'));}catch{return {...DEFAULTS};}
}
export function savePlayerPreferences(patch={},storage){
  const current=loadPlayerPreferences(storage),next=sanitize({...current,...patch});
  try{getStorage(storage)?.setItem(KEY,JSON.stringify(next));}catch{}
  return next;
}
export function resetPlayerPreferences(storage){
  try{getStorage(storage)?.removeItem(KEY);}catch{}
  return {...DEFAULTS};
}
