// Quiet, optional discoveries at existing roadside scenic pull-offs.
// They reward curiosity without adding objectives, timers, or route pressure.
const TITLES=Object.freeze({
 desk:['Eagle’s Rest','Valley Light','The High Meadow'],
 pencil:['Saltwind Lookout','Bluewater Point','The Long Horizon'],
 domino:['Redstone Overlook','Canyon Echo','Switchback Vista'],
 watch:['Fernlight Clearing','Moonlit Bend','Whispering Pines'],
 painter:['Stillwater Point','Cloudline Terrace','Mirror Lake View'],
 vinyl:['Golden Hour Point','Seabreeze Terrace','Last Light Cove'],
 carpenter:['Redwood Outlook','Ranger’s Turn','High Pass Clearing'],
 scholar:['Old Quarter Square','Clocktower View','Foundry Lane'],
 mechanic:['Harbour Crane View','Freightline Overlook','The Breakwater'],
 breakfast:['Sunrise Field','Windmill Rise','Open Country Rest'],
 attic:['Frontier Vista','Eagle Ridge','Cloudbreak Shelf']
});
const OUTER_TITLES=Object.freeze(['North Quarry','Windmill Rise','Timber Yard','Water Tower','Ridge Farm','Signal Hill','Old Sawmill','Lookout Gate']);
const REMOTE_TITLES=Object.freeze(['Cloudbreak Overlook','Stonewind Rise','North Rim Vista','Highland Beacon','Far Ridge Point','Wildflower Crest','Outer Horizon','Skyline Pass']);
const CAPTIONS=Object.freeze([
 'A quiet place to take in the landscape.',
 'A little detail worth finding along the way.',
 'No rush. The road will still be here.'
]);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createOpenWorldDiscoveryPlan({stops=[],destinationId='desk'}={}){
 if(!Array.isArray(stops))throw new TypeError('Discovery stops must be an array');
 const titles=TITLES[destinationId]||TITLES.desk;
 const discoveries=stops.slice(0,19).filter(s=>s&&Number.isFinite(s.x)&&Number.isFinite(s.z)).map((stop,index)=>Object.freeze({
  id:destinationId+'-'+(index+1),destinationId,index,x:stop.x,z:stop.z,
  radius:52,title:stop.settlementName||stop.remoteTrailName||(index<titles.length?titles[index]:index<11?OUTER_TITLES[(index-titles.length)%OUTER_TITLES.length]:REMOTE_TITLES[(index-11)%REMOTE_TITLES.length]),caption:CAPTIONS[index%CAPTIONS.length]
 }));
 return Object.freeze({destinationId,discoveries:Object.freeze(discoveries)});
}
export function findNearbyOpenWorldDiscovery({discoveries=[],position,discoveredIds=[],radius=52}={}){
 if(!Array.isArray(discoveries)||!position||![position.x,position.z].every(Number.isFinite)||!Number.isFinite(radius)||radius<=0)return null;
 const found=new Set(Array.isArray(discoveredIds)?discoveredIds:[]);
 let nearest=null,nearestDistance=Infinity;
 for(const point of discoveries){
  if(!point||typeof point.id!=='string'||found.has(point.id)||![point.x,point.z].every(Number.isFinite))continue;
  const d=distance(position,point),limit=Math.min(radius,Number.isFinite(point.radius)?point.radius:radius);
  if(d<=limit&&d<nearestDistance){nearest=point;nearestDistance=d;}
 }
 return nearest?Object.freeze({discovery:nearest,distance:nearestDistance}):null;
}
export function countOpenWorldDiscoveries(discoveries=[],discoveredIds=[]){
 const found=new Set(Array.isArray(discoveredIds)?discoveredIds:[]);
 return (Array.isArray(discoveries)?discoveries:[]).filter(point=>point&&found.has(point.id)).length;
}
