const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
const SURFACE_LIFT=Object.freeze({grass:.35,dirt:.55,gravel:.7,sand:1,mud:.9,snow:.85,rock:.25});
/** Per-wheel ride-height geometry: configurable axle stance, high-speed road lowering and soft-terrain clearance lift. */
export function sampleSuspensionGeometry({front=false,speed=0,surface='asphalt',frontRideHeight=0,rearRideHeight=0,highSpeedLowering=.012,offRoadLift=.022,airborne=false}={}){
 const configured=clamp(finite(front?frontRideHeight:rearRideHeight),-.04,.05);
 const velocity=clamp(Math.abs(finite(speed))/38,0,1);
 const roadLowering=airborne?0:clamp(finite(highSpeedLowering),0,.025)*velocity*velocity*(SURFACE_LIFT[surface]===undefined?1:0);
 const terrainLift=airborne?0:clamp(finite(offRoadLift),0,.04)*(SURFACE_LIFT[surface]??0);
 const rideHeightOffset=clamp(configured-roadLowering+terrainLift,-.045,.065);
 const travelOffset=-rideHeightOffset;
 const terrainClearanceFactor=clamp(1+rideHeightOffset/.08,.45,1.7);
 return Object.freeze({configuredRideHeight:configured,roadLowering,terrainLift,rideHeightOffset,travelOffset,terrainClearanceFactor});
}
