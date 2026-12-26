// Kilometre-scale route survey used by the pre-race world selector.
// Racing routes in maps.js are already expanded into metres; never scale twice.
export function surveyRoute(route,laps=3){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('A closed route needs at least three points');
 if(!Number.isInteger(laps)||laps<1)throw new RangeError('laps must be a positive integer');
 const lengths=route.map((point,i)=>{const next=route[(i+1)%route.length];return Math.hypot(next[0]-point[0],next[1]-point[1]);});
 const lapMetres=lengths.reduce((sum,value)=>sum+value,0);
 if(!Number.isFinite(lapMetres)||lapMetres<=0)throw new RangeError('Route length must be finite and positive');
 const sectors=[0,0,0];let progress=0;
 for(const length of lengths){let remaining=length;while(remaining>1e-9){const sector=Math.min(2,Math.floor((progress/lapMetres)*3));const boundary=lapMetres*(sector+1)/3;const chunk=Math.min(remaining,boundary-progress);sectors[sector]+=chunk;progress+=chunk;remaining-=chunk;}}
 return Object.freeze({lapMetres,totalMetres:lapMetres*laps,laps,sectors:Object.freeze(sectors),segments:lengths.length});
}
export function formatRouteKm(metres){return (metres/1000).toFixed(2)+' km';}
