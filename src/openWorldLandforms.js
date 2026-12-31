const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
export const OPEN_WORLD_LANDFORMS=Object.freeze(['glaciated-valley','marine-cliffs','incised-canyon','old-growth-ridges','glacial-highlands','sunset-dunes','forested-ridges','river-terrace','reclaimed-harbour','rolling-prairie','alpine-frontier']);
export function sampleOpenWorldLandform(landform,x,z,seed=1,noise={}){
 if(!OPEN_WORLD_LANDFORMS.includes(landform)||![x,z,seed].every(Number.isFinite))throw new RangeError('Open-world landform sample is invalid');
 const broad=noise.broad??(Math.sin(x*.0019+seed*.71)*.42+Math.cos(z*.0023-seed*.43)*.36+Math.sin((x-z)*.00135+seed)*.22);
 const secondary=noise.secondary??Math.sin(x*.0051+seed*1.7)*Math.cos(z*.0044-seed*.9)*.18;
 const basin=noise.basin??(Math.sin(x*.00072+seed)*Math.cos(z*.00081-seed*.4)+1)*.5;
 const base=clamp(.5+broad*.55+secondary*.45+(basin-.5)*.16,0,1);
 const ridge=(v)=>1-Math.abs(Math.sin(v));
 let height=base;
 switch(landform){
  case 'glaciated-valley':{
   const axis=x-Math.sin(z*.0011+seed)*190;
   const shoulders=1-Math.exp(-(axis*axis)/(2*760*760));
   height=.12+.72*shoulders+.1*ridge(z*.0024+seed)+base*.08;break;
  }
  case 'marine-cliffs':{
   const coast=x-(250+Math.sin(z*.0015+seed)*180);
   const inland=smooth((coast+80)/900),cliff=Math.exp(-Math.pow((coast-40)/90,2))*.25;
   height=.08+.72*inland+cliff+base*.12+Math.sin(z*.006+seed)*.025;break;
  }
  case 'incised-canyon':{
   const channel=Math.sin(z*.0018+seed)*240,cut=Math.exp(-Math.pow((x-channel)/160,2)),mesa=ridge((x+z*.2)*.0022+seed);
   height=.26+.48*mesa-.5*cut+base*.18;break;
  }
  case 'old-growth-ridges':{
   const r1=ridge((x+Math.sin(z*.001)*120)*.0023+seed),r2=ridge((z+x*.25)*.0031+seed*.7);
   height=.12+.5*r1+.23*r2+base*.12;break;
  }
  case 'glacial-highlands':{
   const drumlin=(Math.sin((x+Math.sin(z*.0012+seed)*150)*.0031+seed)+1)*.5;
   const bowl=Math.exp(-((x+350)**2+(z-200)**2)/(2*900*900));
   height=.22+.28*drumlin+.25*(1-bowl)+base*.2;break;
  }
  case 'sunset-dunes':{
   const dune=Math.sin((x+Math.sin(z*.0013+seed)*210)*.0048+seed),cross=Math.sin(z*.0028-seed*.6);
   height=.42+.26*dune+.16*cross+base*.16;break;
  }
  case 'forested-ridges':{
   const warp=Math.sin(z*.0014+seed)*160,r1=ridge((x+warp)*.0019+seed),r2=ridge((z-x*.18)*.0026+seed*.8);
   height=.16+.48*r1+.24*r2+base*.12;break;
  }
  case 'river-terrace':{
   const river=Math.sin(z*.0013+seed)*220,distance=Math.abs(x-river);
   const terraces=smooth((distance-90)/260)*.52+smooth((distance-390)/520)*.18;
   height=.1+terraces+base*.16;break;
  }
  case 'reclaimed-harbour':{
   const quay=smooth((x+600)/1300),berm=Math.exp(-Math.pow((x-300)/180,2))*.15,basinCut=Math.exp(-((x+500)**2+(z+300)**2)/(2*620*620));
   height=.08+.22*quay+berm-.1*basinCut+base*.08;break;
  }
  case 'rolling-prairie':
   height=.28+.22*Math.sin(x*.0014+seed)+.18*Math.cos(z*.0011-seed*.5)+base*.2;break;
  case 'alpine-frontier':{
   const peaks=Math.pow(ridge(x*.0026+z*.0013+seed),1.7),gully=Math.abs(Math.sin((x-z)*.004+seed*.7));
   height=.12+.7*peaks-.12*gully+base*.18;break;
  }
 }
 return clamp(height,0,1);
}
