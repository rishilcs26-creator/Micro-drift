export const DYNAMIC_REFLECTION_PROFILES=Object.freeze({
 standard:Object.freeze({size:128,interval:30}),
 high:Object.freeze({size:256,interval:20}),
 ultra:Object.freeze({size:512,interval:15})
});
export function createDynamicReflectionSchedule(profile='standard'){
 const selected=DYNAMIC_REFLECTION_PROFILES[profile]||DYNAMIC_REFLECTION_PROFILES.standard;
 return {size:selected.size,interval:selected.interval,frame:0,updates:0};
}
export function shouldUpdateDynamicReflection(schedule){
 if(!schedule||!Number.isFinite(schedule.interval)||schedule.interval<1)return false;
 schedule.frame++;
 if(schedule.frame%schedule.interval!==0)return false;
 schedule.updates++;
 return true;
}
