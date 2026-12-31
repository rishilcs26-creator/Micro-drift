const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
const fade=t=>t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
const hashUnit=(x,z,seed)=>{
 let h=Math.imul((x|0)^(seed|0),0x45d9f3b);
 h^=Math.imul((z|0)+(seed|0),0x27d4eb2d);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 h=Math.imul(h^(h>>>15),0x846ca68b);
 h^=h>>>16;
 return (h>>>0)/4294967295;
};
const valueNoise2D=(x,z,seed)=>{
 const ix=Math.floor(x),iz=Math.floor(z),tx=fade(x-ix),tz=fade(z-iz);
 const a=hashUnit(ix,iz,seed),b=hashUnit(ix+1,iz,seed),c=hashUnit(ix,iz+1,seed),d=hashUnit(ix+1,iz+1,seed);
 return lerp(lerp(a,b,tx),lerp(c,d,tx),tz);
};
export const OPEN_WORLD_LANDFORMS=Object.freeze(['glaciated-valley','marine-cliffs','incised-canyon','old-growth-ridges','glacial-highlands','sunset-dunes','forested-ridges','river-terrace','reclaimed-harbour','rolling-prairie','alpine-frontier']);
export function sampleOpenWorldFbm(x,z,seed=1,frequency=.001,octaves=3){
 if(![x,z,seed,frequency].every(Number.isFinite)||frequency<=0||!Number.isInteger(octaves)||octaves<1||octaves>6)throw new RangeError('Open-world fBm sample is invalid');
 let amplitude=.5,total=0,normalizer=0,scale=frequency;
 for(let octave=0;octave<octaves;octave++){
  total+=valueNoise2D(x*scale,z*scale,(seed|0)+octave*1013)*amplitude;
  normalizer+=amplitude;amplitude*=.5;scale*=2;
 }
 return total/normalizer;
}
export function sampleOpenWorldLandform(landform,x,z,seed=1,noise={}){
 if(!OPEN_WORLD_LANDFORMS.includes(landform)||![x,z,seed].every(Number.isFinite))throw new RangeError('Open-world landform sample is invalid');
 // Low-frequency domain warp bends the large landform boundaries; a three-octave
 // world-space fBm residual adds non-repeating detail without LOD-dependent state.
 const warpScale=.00072,warpAmplitude=170;
 const warpedX=x+(valueNoise2D(x*warpScale,z*warpScale,(seed|0)+37)-.5)*warpAmplitude;
 const warpedZ=z+(valueNoise2D(x*warpScale,z*warpScale,(seed|0)+71)-.5)*warpAmplitude;
 const terrainTexture=(sampleOpenWorldFbm(warpedX,warpedZ,seed+113,.0028,3)-.5)*.07;
 const broad=noise.broad??(Math.sin(x*.0019+seed*.71)*.42+Math.cos(z*.0023-seed*.43)*.36+Math.sin((x-z)*.00135+seed)*.22);
 const secondary=noise.secondary??Math.sin(x*.0051+seed*1.7)*Math.cos(z*.0044-seed*.9)*.18;
 const basin=noise.basin??(Math.sin(x*.00072+seed)*Math.cos(z*.00081-seed*.4)+1)*.5;
 const base=clamp(.5+broad*.55+secondary*.45+(basin-.5)*.16,0,1);
 const ridge=v=>1-Math.abs(Math.sin(v));
 let height=base;
 switch(landform){
  case 'glaciated-valley':{
   const axis=warpedX-Math.sin(warpedZ*.0011+seed)*190;
   const shoulders=1-Math.exp(-(axis*axis)/(2*760*760));
   height=.12+.72*shoulders+.1*ridge(warpedZ*.0024+seed)+base*.08;break;
  }
  case 'marine-cliffs':{
   const coast=warpedX-(250+Math.sin(warpedZ*.0015+seed)*180);
   const inland=smooth((coast+80)/900),cliff=Math.exp(-Math.pow((coast-40)/90,2))*.25;
   height=.08+.72*inland+cliff+base*.12+Math.sin(warpedZ*.006+seed)*.025;break;
  }
  case 'incised-canyon':{
   const channel=Math.sin(warpedZ*.0018+seed)*240,cut=Math.exp(-Math.pow((warpedX-channel)/160,2)),mesa=ridge((warpedX+warpedZ*.2)*.0022+seed);
   height=.26+.48*mesa-.5*cut+base*.18;break;
  }
  case 'old-growth-ridges':{
   const r1=ridge((warpedX+Math.sin(warpedZ*.001)*120)*.0023+seed),r2=ridge((warpedZ+warpedX*.25)*.0031+seed*.7);
   height=.12+.5*r1+.23*r2+base*.12;break;
  }
  case 'glacial-highlands':{
   const drumlin=(Math.sin((warpedX+Math.sin(warpedZ*.0012+seed)*150)*.0031+seed)+1)*.5;
   const bowl=Math.exp(-((warpedX+350)**2+(warpedZ-200)**2)/(2*900*900));
   height=.22+.28*drumlin+.25*(1-bowl)+base*.2;break;
  }
  case 'sunset-dunes':{
   const dune=Math.sin((warpedX+Math.sin(warpedZ*.0013+seed)*210)*.0048+seed),cross=Math.sin(warpedZ*.0028-seed*.6);
   height=.42+.26*dune+.16*cross+base*.16;break;
  }
  case 'forested-ridges':{
   const warp=Math.sin(warpedZ*.0014+seed)*160,r1=ridge((warpedX+warp)*.0019+seed),r2=ridge((warpedZ-warpedX*.18)*.0026+seed*.8);
   height=.16+.48*r1+.24*r2+base*.12;break;
  }
  case 'river-terrace':{
   const river=Math.sin(warpedZ*.0013+seed)*220,distance=Math.abs(warpedX-river);
   const terraces=smooth((distance-90)/260)*.52+smooth((distance-390)/520)*.18;
   height=.1+terraces+base*.16;break;
  }
  case 'reclaimed-harbour':{
   const quay=smooth((warpedX+600)/1300),berm=Math.exp(-Math.pow((warpedX-300)/180,2))*.15,basinCut=Math.exp(-((warpedX+500)**2+(warpedZ+300)**2)/(2*620*620));
   height=.08+.22*quay+berm-.1*basinCut+base*.08;break;
  }
  case 'rolling-prairie':
   height=.28+.22*Math.sin(warpedX*.0014+seed)+.18*Math.cos(warpedZ*.0011-seed*.5)+base*.2;break;
  case 'alpine-frontier':{
   const peaks=Math.pow(ridge(warpedX*.0026+warpedZ*.0013+seed),1.7),gully=Math.abs(Math.sin((warpedX-warpedZ)*.004+seed*.7));
   height=.12+.7*peaks-.12*gully+base*.18;break;
  }
 }
 // Landform-specific geomorphic detail adds sub-ridge, terrace, dune and drainage
 // structure at scales finer than the regional shape. It is evaluated in world
 // coordinates, so terrain chunks and LODs sample identical heights at shared edges.
 const fineFbm=sampleOpenWorldFbm(warpedX,warpedZ,seed+211,.0062,4)-.5;
 const ridgeFbm=1-Math.abs(sampleOpenWorldFbm(warpedX,warpedZ,seed+307,.0038,3)*2-1);
 let geomorphicDetail=0;
 switch(landform){
  case 'glaciated-valley':
   geomorphicDetail=Math.sin(warpedZ*.008+seed)*.009+fineFbm*.026;break;
  case 'marine-cliffs':
   geomorphicDetail=Math.sin((warpedX+Math.sin(warpedZ*.003+seed)*34)*.017)*.012+fineFbm*.018;break;
  case 'incised-canyon':{
   const tributary=warpedX-Math.sin(warpedZ*.0031+seed*.8)*92;
   geomorphicDetail=Math.sin(tributary*.014)*.009+fineFbm*.022;break;
  }
  case 'old-growth-ridges':
   geomorphicDetail=(ridgeFbm-.5)*.038+fineFbm*.018;break;
  case 'glacial-highlands':
   geomorphicDetail=Math.sin(warpedX*.006+seed)*Math.cos(warpedZ*.005-seed)*.014+fineFbm*.022;break;
  case 'sunset-dunes':
   geomorphicDetail=Math.sin((warpedX+Math.sin(warpedZ*.002+seed)*42)*.009)*.022+fineFbm*.012;break;
  case 'forested-ridges':
   geomorphicDetail=(ridgeFbm-.5)*.034+fineFbm*.02;break;
  case 'river-terrace':{
   const riverDistance=Math.abs(warpedX-Math.sin(warpedZ*.0013+seed)*220);
   geomorphicDetail=Math.sin(riverDistance*.012)*.012+fineFbm*.018;break;
  }
  case 'reclaimed-harbour':
   geomorphicDetail=Math.sin(warpedZ*.009+seed)*.006+fineFbm*.012;break;
  case 'rolling-prairie':
   geomorphicDetail=Math.sin(warpedX*.004+seed)*Math.cos(warpedZ*.0047-seed)*.012+fineFbm*.02;break;
  case 'alpine-frontier':
   geomorphicDetail=(ridgeFbm-.5)*.042+fineFbm*.02;break;
 }
 return clamp(height+terrainTexture+geomorphicDetail,0,1);
}
