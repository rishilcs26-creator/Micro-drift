// Deterministic exposed rock strata for full-scale mountain slopes.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
export function createMountainRockStrataPlan({peaks=[],seed=1,strataPerSlope=3,segmentsPerSlope=18,minHeight=12,maxHeight=260,baseOffset=0,radialSpread=310,angularSpread=1.15,bandWidth=34,relief=5.5}={}){
 if(!Array.isArray(peaks)||!peaks.length||!Number.isFinite(seed)||!Number.isInteger(strataPerSlope)||strataPerSlope<1||strataPerSlope>5||
 !Number.isInteger(segmentsPerSlope)||segmentsPerSlope<4||segmentsPerSlope>32||![minHeight,maxHeight,baseOffset,radialSpread,angularSpread,bandWidth,relief].every(Number.isFinite)||
 minHeight<0||maxHeight<=minHeight||baseOffset<0||radialSpread<=0||angularSpread<=0||bandWidth<4||bandWidth>100||relief<0||relief>14)throw new RangeError('Mountain rock strata settings are invalid');
 const valid=peaks.filter(p=>p&&[p.x,p.z,p.height,p.width].every(Number.isFinite)&&p.height>0&&p.width>0);
 if(!valid.length)throw new RangeError('Mountain rock strata require valid peaks');
 const positions=[],indices=[],materials=[],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(let k=0;k<strataPerSlope;k++){
  const t=(k+1)/(strataPerSlope+1),offset=baseOffset+bandWidth*(k+.5);
  for(let j=0;j<valid.length;j++){
   const p=valid[j],radius=Math.hypot(p.x,p.z),angle=Math.atan2(p.z,p.x);
   const sigma=Math.max(.018,p.width/radius*angularSpread),half=Math.max(12,bandWidth*.42);
   const count=segmentsPerSlope+1,start=positions.length/3;
   for(let s=0;s<count;s++){
    const q=s/segmentsPerSlope*2-1,da=q*sigma*2.2;
    const a=angle+da,rr=radius+Math.sin(q*Math.PI*.5)*radialSpread*.24+offset;
    const variation=hash(seed*100000+j*100+k*10+s);
    const top=clamp(p.height*(.38+.5*t)+variation*relief,minHeight,maxHeight);
    const bottom=Math.max(0,top-(7+12*t));
    const lateral=half*(1+.12*variation);
    const x=Math.cos(a)*rr,z=Math.sin(a)*rr;
    positions.push(x,top,z,x+Math.cos(a)*lateral,bottom,z+Math.sin(a)*lateral);
    materials.push(k);
    if(s>0){const prev=start+(s-1)*2,cur=start+s*2;indices.push(prev,cur,prev+1,cur,cur+1,prev+1);}
   }
  }
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),materials:Object.freeze(materials),vertexCount:positions.length/3,triangleCount:indices.length/3,strataCount:valid.length*strataPerSlope});
}
