// Deterministic kilometre-scale terrain relief, flattened around drivable roads.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function createOpenWorldTerrainReliefPlan({roads=[],extent=520,segments=64,seed=1,roadClearance=22,maxRelief=13}={}){
 if(!Array.isArray(roads)||!Number.isFinite(extent)||extent<=0||!Number.isInteger(segments)||segments<8||segments>256||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(maxRelief)||maxRelief<0)throw new RangeError('Terrain relief settings are invalid');
 const validRoads=roads.filter(r=>r&&[r.x,r.z,r.width,r.length,r.yaw].every(Number.isFinite)&&r.width>0&&r.length>0);
 const positions=[],indices=[],step=extent*2/segments;
 const hash=(x,z)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const x=-extent+ix*step,z=-extent+iz*step;
  let roadDistance=Infinity;
  for(const road of validRoads){const dx=x-road.x,dz=z-road.z,c=Math.cos(road.yaw),s=Math.sin(road.yaw),along=Math.abs(dx*c+dz*s)-road.length*.5,across=Math.abs(-dx*s+dz*c)-road.width*.5;const ox=Math.max(0,along),oz=Math.max(0,across);roadDistance=Math.min(roadDistance,Math.hypot(ox,oz));}
  const broad=(Math.sin(x*.0041+seed)*.5+Math.cos(z*.0034-seed*.7)*.5+Math.sin((x+z)*.0021)*.32)/1.32;
  const detail=(Math.sin(x*.018+seed*2)*Math.cos(z*.015-seed)*.18);
  const fade=smooth((roadDistance-roadClearance)/58);
  const edgeFade=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/48);
  const height=Math.max(0,(broad*.72+detail+.35)*maxRelief*fade*edgeFade);
  positions.push(x,-.13+height,z);
  if(ix<segments&&iz<segments){const a=iz*(segments+1)+ix,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);}
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),segments,extent,vertexCount:(segments+1)*(segments+1),triangleCount:segments*segments*2});
}
