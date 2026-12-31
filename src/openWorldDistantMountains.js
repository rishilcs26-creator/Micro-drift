// Layered distant mountain silhouettes for the full-scale free-drive horizon.
/** Keep destination relief profiles inside the generator's supported height envelope. */
export function getDistantMountainHeightRange(relief){
 const safeRelief=Number.isFinite(relief)?Math.max(0,Math.min(250,relief)):118;
 if(safeRelief<28)return Object.freeze({minHeight:40,maxHeight:95});
 return Object.freeze({minHeight:Math.max(75,safeRelief*.85),maxHeight:Math.max(180,safeRelief*2.45)});
}
const hash=(n,seed)=>{let x=(Math.imul(n+seed,0x45d9f3b)+0x27d4eb2d)|0;x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
const unit=n=>(n>>>0)/4294967296;
export function createDistantMountainRangePlan({seed=1,layers=3,peaksPerLayer=36,innerRadius=1650,layerSpacing=520,minHeight=145,maxHeight=360,widthScale=1}={}){
 if(!Number.isInteger(seed)||!Number.isInteger(layers)||layers<1||layers>4||!Number.isInteger(peaksPerLayer)||peaksPerLayer<12||peaksPerLayer>64||
 !Number.isFinite(innerRadius)||innerRadius<1200||!Number.isFinite(layerSpacing)||layerSpacing<250||
 !Number.isFinite(minHeight)||!Number.isFinite(maxHeight)||!Number.isFinite(widthScale)||widthScale<.65||widthScale>1.6||minHeight<40||maxHeight<minHeight)throw new RangeError('Mountain range settings are invalid');
 const peaks=[];
 for(let layer=0;layer<layers;layer++)for(let i=0;i<peaksPerLayer;i++){
  const h=hash(layer*1000+i,seed),jitter=(unit(h)-.5)*Math.PI*2/peaksPerLayer*.72;
  const angle=i/peaksPerLayer*Math.PI*2+jitter+layer*.035;
  const radius=innerRadius+layer*layerSpacing+unit(hash(h,seed+31))*180;
  const height=minHeight+unit(hash(h,seed+67))*(maxHeight-minHeight);
  const width=(105+unit(hash(h,seed+103))*145)*widthScale;
  const depth=width*(1.35+unit(hash(h,seed+149))*.55);
  peaks.push(Object.freeze({x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,height,width,depth,rotation:angle+(unit(hash(h,seed+181))-.5)*.5,layer}));
 }
 return Object.freeze({peaks:Object.freeze(peaks),peakCount:peaks.length,layers,widthScale});
}
