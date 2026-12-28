const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const roadDistance=(x,z,r)=>{const dx=x-r.x,dz=z-r.z,c=Math.cos(r.yaw),s=Math.sin(r.yaw),a=Math.abs(dx*c+dz*s)-r.length*.5,b=Math.abs(-dx*s+dz*c)-r.width*.5;return Math.hypot(Math.max(0,a),Math.max(0,b));};
export function createOpenWorldTerrainReliefPlan({roads=[],extent=520,segments=96,seed=1,roadClearance=32,maxRelief=13}={}){
 if(!Array.isArray(roads)||!Number.isFinite(extent)||extent<=0||!Number.isInteger(segments)||segments<8||segments>256||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(maxRelief)||maxRelief<0)throw new RangeError('Terrain relief settings are invalid');
 const valid=roads.filter(r=>r&&[r.x,r.z,r.width,r.length,r.yaw].every(Number.isFinite)&&r.width>0&&r.length>0),positions=[],indices=[],step=extent*2/segments,cellRadius=step*Math.SQRT1_2;
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const x=-extent+ix*step,z=-extent+iz*step;let nearest=Infinity;
  for(const road of valid)nearest=Math.min(nearest,roadDistance(x,z,road));
  const broad=(Math.sin(x*.0041+seed)*.5+Math.cos(z*.0034-seed*.7)*.5+Math.sin((x+z)*.0021)*.32)/1.32,detail=Math.sin(x*.018+seed*2)*Math.cos(z*.015-seed)*.18;
  const fade=smooth((nearest-roadClearance)/58),edge=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/48);
  positions.push(x,-.13+clamp((broad*.72+detail+.35)*maxRelief*fade*edge,0,maxRelief),z);
 }
 for(let iz=0;iz<segments;iz++)for(let ix=0;ix<segments;ix++){
  const x=-extent+(ix+.5)*step,z=-extent+(iz+.5)*step;
  if(valid.some(road=>roadDistance(x,z,road)<roadClearance+cellRadius))continue;
  const a=iz*(segments+1)+ix,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),segments,extent,vertexCount:(segments+1)**2,triangleCount:indices.length/3});
}