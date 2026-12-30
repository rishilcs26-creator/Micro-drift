// Deterministic, bounded waterfall mist particles with per-particle motion attributes.
const hash=n=>{const x=Math.sin(n*91.73+173.19)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainWaterfallSprayPlan({fallPositions=[],seed=1,maxDroplets=144,spread=3.4,minHeight=.7,maxHeight=5.2}={}){
 if(!Array.isArray(fallPositions)||!Number.isFinite(seed)||!Number.isInteger(maxDroplets)||maxDroplets<0||maxDroplets>240||![spread,minHeight,maxHeight].every(Number.isFinite)||spread<.5||spread>8||minHeight<.1||maxHeight<minHeight||maxHeight>12)throw new RangeError('Waterfall spray settings are invalid');
 if(fallPositions.length%12!==0||!fallPositions.every(Number.isFinite))throw new RangeError('Waterfall geometry must contain finite quads');
 const count=fallPositions.length/12,positions=[],sizes=[],phases=[],velocities=[];
 if(!count||!maxDroplets)return Object.freeze({positions:Object.freeze([]),sizes:Object.freeze([]),phases:Object.freeze([]),velocities:Object.freeze([]),dropletCount:0,fallCount:count});
 const perFall=Math.min(48,Math.ceil(maxDroplets/count));
 for(let f=0;f<count&&positions.length/3<maxDroplets;f++){
  const q=f*12,cx=(fallPositions[q]+fallPositions[q+3]+fallPositions[q+6]+fallPositions[q+9])*.25,cz=(fallPositions[q+2]+fallPositions[q+5]+fallPositions[q+8]+fallPositions[q+11])*.25;
  const low=Math.min(fallPositions[q+6],fallPositions[q+9]);
  for(let j=0;j<perFall&&positions.length/3<maxDroplets;j++){
   const k=seed*31+f*701+j*17,a=unit(k)*Math.PI*2,r=Math.sqrt(unit(k+3))*spread;
   positions.push(cx+Math.cos(a)*r,low+minHeight+unit(k+7)*(maxHeight-minHeight),cz+Math.sin(a)*r);
   sizes.push(.35+unit(k+11)*.85);
   phases.push(unit(k+13)*2.6);
   velocities.push(hash(k+19)*.34,.28+unit(k+23)*.72,hash(k+29)*.34);
  }
 }
 return Object.freeze({positions:Object.freeze(positions),sizes:Object.freeze(sizes),phases:Object.freeze(phases),velocities:Object.freeze(velocities),dropletCount:sizes.length,fallCount:count});
}


/** Scale spray density to the selected rendering class without changing the authored waterfall geometry. */
export function getMountainWaterfallSprayBudget({mobile=false,pcTier='standard'}={}){
 if(typeof mobile!=='boolean'||!['standard','high','ultra'].includes(pcTier))throw new RangeError('Waterfall spray quality tier is invalid');
 if(mobile)return 96;
 return pcTier==='ultra'?240:pcTier==='high'?192:144;
}
