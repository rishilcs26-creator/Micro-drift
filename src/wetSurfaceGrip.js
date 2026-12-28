// Surface-specific wet-grip response. Renderer-independent and expressed as
// a multiplier on the calibrated dry surface friction coefficient.
// This is a first-order rain-film model, not a hydroplaning model.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export const DEFAULT_WET_GRIP_RETENTION=Object.freeze({
 asphalt:.68,concrete:.76,gravel:.9,dirt:.84,sand:.88,grass:.82,
 rubber:.72,paper:.78,wood:.8,metal:.62,varnished:.72,notebook:.78,
 eraser:.8,sandpaper:.86,blueprint:.68,file:.78,oak:.8,cloth:.82,
 honey:.7,floorboard:.8,cardboard:.78,plastic:.72,trainwood:.82
});

export function calculateWetSurfaceGrip({
 dryGrip=1,wetness=0,surface='asphalt',wetGripRetention,
 wetnessExponent=1.35
}={}){
 const dry=Math.max(0,finite(dryGrip,0));
 const wet=clamp(finite(wetness,0),0,1);
 const retention=clamp(
  finite(wetGripRetention,DEFAULT_WET_GRIP_RETENTION[surface]??.72),0,1
 );
 const exponent=clamp(finite(wetnessExponent,1.35),.5,3);
 const film=wet===0?0:Math.pow(wet,exponent);
 const gripMultiplier=1-(1-retention)*film;
 return Object.freeze({
  dryGrip:dry,wetness:wet,wetGripRetention:retention,
  gripMultiplier,effectiveGrip:dry*gripMultiplier
 });
}
