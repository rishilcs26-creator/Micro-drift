// Dark wet-rock waterlines and broken, naturally varied foam crescents around mountain pools.
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainPoolWetRockPlan({pools=[],seed=1,maxPatches=4,segments=24,foam=true}={}){
 if(!Array.isArray(pools)||!Number.isFinite(seed)||!Number.isInteger(maxPatches)||maxPatches<0||maxPatches>6||!Number.isInteger(segments)||segments<12||segments>48||typeof foam!=='boolean')throw new RangeError('Mountain wet-rock settings are invalid');
 const valid=pools.filter(p=>p&&[p.x,p.y,p.z,p.rx,p.rz,p.angle].every(Number.isFinite)&&p.rx>=5&&p.rz>=4);
 const wetPositions=[],wetIndices=[],foamPositions=[],foamIndices=[],foamColors=[];
 const selected=valid.slice(0,maxPatches);
 selected.forEach((pool,i)=>{
  const base=wetPositions.length/3,ca=Math.cos(pool.angle),sa=Math.sin(pool.angle);
  const inner=0.91+unit(seed*19+i*7)*.035,outer=1.08+unit(seed*23+i*11)*.045;
  for(let ring=0;ring<2;ring++)for(let j=0;j<=segments;j++){
   const a=j/segments*Math.PI*2,variation=1+hash(seed*31+i*17+j*3)*.018,r=ring?outer:inner;
   const x=Math.cos(a)*pool.rx*r*variation,z=Math.sin(a)*pool.rz*r*variation;
   wetPositions.push(pool.x+x*ca-z*sa,pool.y-.055+ring*.018,pool.z+x*sa+z*ca);
  }
  for(let j=0;j<segments;j++){const q=base+j;wetIndices.push(q,q+segments+1,q+1,q+1,q+segments+1,q+segments+2);}
  if(foam){
   const fb=foamPositions.length/3,start=pool.angle+Math.PI*.72,span=Math.PI*.48,steps=segments/2;
   for(let j=0;j<=steps;j++){
    const a=start+span*j/steps;
    // Variable width and luminance break the perfect ribbon into irregular,
    // wind- and current-shaped foam deposits without introducing random runtime work.
    const noise=unit(seed*53+i*29+j*7);
    const width=.012+.035*Math.pow(noise,1.8);
    const r=1.015+hash(seed*41+i*13+j)*.012;
    const x=Math.cos(a)*pool.rx*r,z=Math.sin(a)*pool.rz*r;
    const x2=Math.cos(a)*pool.rx*(r+width),z2=Math.sin(a)*pool.rz*(r+width);
    foamPositions.push(pool.x+x*ca-z*sa,pool.y+.025,pool.z+x*sa+z*ca,pool.x+x2*ca-z2*sa,pool.y+.028,pool.z+x2*sa+z2*ca);
    const brightness=.62+noise*.38;
    foamColors.push(brightness,brightness,brightness,brightness,brightness,brightness);
   }
   for(let j=0;j<steps;j++){const q=fb+j*2;foamIndices.push(q,q+1,q+2,q+1,q+3,q+2);}
  }
 });
 return Object.freeze({patchCount:selected.length,wetPositions:Object.freeze(wetPositions),wetIndices:Object.freeze(wetIndices),foamPositions:Object.freeze(foamPositions),foamIndices:Object.freeze(foamIndices),foamColors:Object.freeze(foamColors)});
}
