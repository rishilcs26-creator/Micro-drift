// Broad kilometre-scale terrain apron beyond the immediate road landscape.
// The heightfield stays level around every drivable road and fades at its outer edge.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const roadDistance=(x,z,road)=>{
 const dx=x-road.x,dz=z-road.z,c=Math.cos(road.yaw),s=Math.sin(road.yaw);
 const along=Math.abs(dx*c+dz*s)-road.length*.5;
 const across=Math.abs(-dx*s+dz*c)-road.width*.5;
 return Math.hypot(Math.max(0,along),Math.max(0,across));
};
export function createLandscapeApronPlan({roads=[],extent=1600,segments=96,seed=1,roadClearance=34,maxRelief=72,edgeFade=190}={}){
 if(!Array.isArray(roads)||!Number.isFinite(extent)||extent<600||!Number.isInteger(segments)||segments<24||segments>160||
  !Number.isInteger(seed)||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(maxRelief)||maxRelief<0||
  !Number.isFinite(edgeFade)||edgeFade<=0||edgeFade>=extent)throw new RangeError('Landscape apron settings are invalid');
 const validRoads=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0);
 const positions=[],indices=[],step=extent*2/segments;
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const x=-extent+ix*step,z=-extent+iz*step;
  let nearest=Infinity;
  for(const road of validRoads)nearest=Math.min(nearest,roadDistance(x,z,road));
  const broad=(Math.sin(x*.0019+seed*.71)*.42+Math.cos(z*.0023-seed*.43)*.36+Math.sin((x-z)*.00135+seed)*.22);
  const secondary=Math.sin(x*.0051+seed*1.7)*Math.cos(z*.0044-seed*.9)*.18;
  const basin=(Math.sin(x*.00072+seed)*Math.cos(z*.00081-seed*.4)+1)*.5;
  const roadFade=smooth((nearest-roadClearance)/76);
  const outerFade=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/edgeFade);
  const height=clamp((.48+broad+secondary+basin*.18)*maxRelief*roadFade*outerFade,0,maxRelief);
  positions.push(x,-.13+height,z);
  if(ix<segments&&iz<segments){const a=iz*(segments+1)+ix,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);}
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),segments,extent,vertexCount:(segments+1)**2,triangleCount:segments*segments*2});
}
