// Full-scale foothill transition between the drivable landscape and distant mountain belt.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const distanceToRoad=(x,z,r)=>{
 const dx=x-r.x,dz=z-r.z,c=Math.cos(r.yaw),s=Math.sin(r.yaw);
 const along=Math.abs(dx*c+dz*s)-r.length*.5,across=Math.abs(-dx*s+dz*c)-r.width*.5;
 return Math.hypot(Math.max(0,along),Math.max(0,across));
};
export function createFoothillTransitionPlan({roads=[],innerRadius=620,outerRadius=1510,angularSegments=160,radialSegments=18,seed=1,maxHeight=48,roadClearance=42}={}){
 if(!Array.isArray(roads)||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<300||outerRadius<=innerRadius||
 !Number.isInteger(angularSegments)||angularSegments<48||angularSegments>256||!Number.isInteger(radialSegments)||radialSegments<6||radialSegments>40||
 !Number.isInteger(seed)||!Number.isFinite(maxHeight)||maxHeight<0||maxHeight>90||!Number.isFinite(roadClearance)||roadClearance<0)throw new RangeError('Foothill transition settings are invalid');
 const valid=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0);
 const positions=[],indices=[],step=(outerRadius-innerRadius)/radialSegments;
 for(let ri=0;ri<=radialSegments;ri++){
  const radius=innerRadius+ri*step;
  const radialFade=smooth((radius-innerRadius)/180)*smooth((outerRadius-radius)/260);
  for(let ai=0;ai<=angularSegments;ai++){
   const angle=ai/angularSegments*Math.PI*2,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
   let nearest=Infinity;for(const road of valid)nearest=Math.min(nearest,distanceToRoad(x,z,road));
   const roadFade=smooth((nearest-roadClearance)/115);
   const broad=(Math.sin(angle*4+seed*.31)+Math.cos(angle*7-seed*.19))*.5;
   const crossRidge=Math.sin(radius*.0045+angle*2.5+seed)*Math.cos(angle*6-seed*.4);
   const detail=Math.sin(x*.012+seed)*Math.cos(z*.011-seed*.7);
   const height=Math.max(0,Math.min(maxHeight,(.46+broad*.18+crossRidge*.24+detail*.08)*maxHeight))*radialFade*roadFade;
   positions.push(x,-.13+height,z);
   if(ri<radialSegments&&ai<angularSegments){const a=ri*(angularSegments+1)+ai,b=a+1,c=a+angularSegments+1,d=c+1;indices.push(a,b,c,b,d,c);}
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,angularSegments,radialSegments});
}
