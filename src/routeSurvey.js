// Kilometre-scale route survey used by the pre-race world selector.
// Racing routes in maps.js are already expanded into metres; never scale twice.
export function surveyRoute(route,laps=3){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('A closed route needs at least three points');
 if(!Number.isInteger(laps)||laps<1)throw new RangeError('laps must be a positive integer');
 const lengths=route.map((point,i)=>{const next=route[(i+1)%route.length];return Math.hypot(next[0]-point[0],next[1]-point[1]);});
 const lapMetres=lengths.reduce((sum,value)=>sum+value,0);
 if(!Number.isFinite(lapMetres)||lapMetres<=0)throw new RangeError('Route length must be finite and positive');
 const sectorLength=lapMetres/3,sectors=[sectorLength,sectorLength,sectorLength];
 return Object.freeze({lapMetres,totalMetres:lapMetres*laps,laps,sectors:Object.freeze(sectors),segments:lengths.length});
}
export function formatRouteKm(metres){return (metres/1000).toFixed(2)+' km';}
