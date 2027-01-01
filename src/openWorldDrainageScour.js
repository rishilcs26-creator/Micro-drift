// Terrain-conforming scour-channel surface dressing downstream of road culvert outlets.
// This is a bounded visual mesh, not a hydraulic solver or a terrain-elevation edit.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const finiteHeight=(sample,fallback)=>Number.isFinite(sample)?sample:fallback;
export function createRoadDrainageScourChannelPlan(culverts,{
 terrainHeightAt=null,maxChannels=16,length=24,width=5.4,apronLength=5.5,probeDistance=3.5,rows=12,columns=8,seed=1
}={}){
 if(!Array.isArray(culverts)||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')||
  !Number.isInteger(maxChannels)||maxChannels<0||maxChannels>64||
  ![length,width,apronLength,probeDistance].every(Number.isFinite)||length<=0||width<=0||apronLength<0||probeDistance<=0||
  !Number.isInteger(rows)||rows<2||rows>32||!Number.isInteger(columns)||columns<4||columns>16||!Number.isInteger(seed))
  throw new RangeError('Drainage scour channel settings are invalid');
 const positions=[],colors=[],indices=[],channels=[];
 const base=[.34,.32,.27],gravel=[.43,.41,.35],trough=[.19,.20,.18];
 const sample=(x,z,fallback)=>terrainHeightAt?finiteHeight(terrainHeightAt(x,z),fallback):fallback;
 const random=(n)=>{let v=Math.imul((n+1)^seed,0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;};
 for(let ci=0;ci<culverts.length&&channels.length<maxChannels;ci++){
  const c=culverts[ci];if(!c||![c.x,c.z,c.yaw,c.pipeLength].every(Number.isFinite)||c.pipeLength<=0)continue;
  const axisX=Math.cos(c.yaw),axisZ=-Math.sin(c.yaw);
  for(const end of [-1,1]){
   if(channels.length>=maxChannels)break;
   const outwardX=axisX*end,outwardZ=axisZ*end;
   const mouthX=c.x+outwardX*c.pipeLength*.5,mouthZ=c.z+outwardZ*c.pipeLength*.5;
   const startX=mouthX+outwardX*(apronLength*.5+1.2),startZ=mouthZ+outwardZ*(apronLength*.5+1.2);
   const fallback=Number.isFinite(c.groundElevation)?c.groundElevation:0;
   const left=sample(startX-probeDistance,startZ,fallback),right=sample(startX+probeDistance,startZ,fallback);
   const near=sample(startX,startZ-probeDistance,fallback),far=sample(startX,startZ+probeDistance,fallback);
   let downX=-(right-left)/(2*probeDistance),downZ=-(far-near)/(2*probeDistance);
   const slope=Math.hypot(downX,downZ);
   if(slope<1e-5){downX=outwardX;downZ=outwardZ;}
   else{downX/=slope;downZ/=slope;downX+=outwardX*.55;downZ+=outwardZ*.55;
    const dot=downX*outwardX+downZ*outwardZ;if(dot<.18){downX+=outwardX*(.18-dot);downZ+=outwardZ*(.18-dot);}
    const mag=Math.hypot(downX,downZ)||1;downX/=mag;downZ/=mag;
   }
   const sideX=-downZ,sideZ=downX,channelIndex=channels.length,baseVertex=positions.length/3;
   for(let r=0;r<=rows;r++){
    const t=r/rows,fade=.48+.52*smooth(t),centreX=startX+downX*length*t,centreZ=startZ+downZ*length*t;
    for(let col=0;col<=columns;col++){
     const u=col/columns*2-1,edge=Math.abs(u),halfWidth=width*.5*fade;
     const x=centreX+sideX*u*halfWidth,z=centreZ+sideZ*u*halfWidth;
     const ground=sample(x,z,fallback);
     const profile=smooth((edge-.48)/.52),variation=(random(channelIndex*997+r*31+col)-.5)*.018;
     positions.push(x,ground+.014+profile*.018+variation,z);
     const wet=smooth((.55-edge)/.42),grain=(random(channelIndex*1877+r*47+col)-.5)*.035;
     const color=base.map((v,k)=>v*(1-wet*.52)+trough[k]*wet*.52+profile*(gravel[k]-v)*.28+grain);
     colors.push(clamp(color[0],0,1),clamp(color[1],0,1),clamp(color[2],0,1));
    }
   }
   for(let r=0;r<rows;r++)for(let col=0;col<columns;col++){
    const a=baseVertex+r*(columns+1)+col,b=a+1,d=a+columns+1,e=d+1;
    indices.push(a,b,d,b,e,d);
   }
   channels.push(Object.freeze({culvertIndex:ci,end,startX,startZ,directionX:downX,directionZ:downZ,length,width,baseVertex,vertexCount:(rows+1)*(columns+1)}));
  }
 }
 return Object.freeze({positions:Object.freeze(positions),colors:Object.freeze(colors),indices:Object.freeze(indices),channels:Object.freeze(channels),channelCount:channels.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
