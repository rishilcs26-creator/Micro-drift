export function buildVehicleFenderFlareData({side=1,wheelZ=0,innerRadius=.34,outerRadius=.455,innerX=.625,outerX=.715,centerY=.30,segments=28}={}) {
 if(![-1,1].includes(side)||!Number.isFinite(wheelZ)||!(outerRadius>innerRadius)||!(outerX>innerX)||!Number.isInteger(segments)||segments<8) {
  throw new TypeError('Invalid vehicle fender flare parameters');
 }
 const positions=[];
 const indices=[];
 for(let i=0;i<=segments;i++){
  const angle=Math.PI*i/segments;
  const sine=Math.sin(angle),cosine=Math.cos(angle);
  for(let across=0;across<=1;across++){
   const radius=innerRadius+(outerRadius-innerRadius)*across;
   const x=side*(innerX+(outerX-innerX)*across);
   positions.push(x,centerY+radius*sine,wheelZ+radius*cosine);
  }
 }
 for(let i=0;i<segments;i++){
  const a=i*2,b=a+1,c=a+2,d=a+3;
  if(side>0)indices.push(a,c,b,b,c,d);
  else indices.push(a,b,c,b,d,c);
 }
 return {positions:new Float32Array(positions),indices:new Uint16Array(indices),segments,vertexCount:(segments+1)*2};
}
