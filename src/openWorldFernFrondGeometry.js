// Compact pinnate fern-frond geometry shared by all instanced understory plants.
// The rachis and paired leaflets are authored once; individual plants only carry
// instance transforms and per-instance tint.
export function createOpenWorldFernFrondGeometryData({
 length=.72,maxWidth=.16,leafletPairs=8,stemWidth=.012,leafletAngle=.42
}={}){
 if(!Number.isFinite(length)||length<.25||length>1.5||
  !Number.isFinite(maxWidth)||maxWidth<.05||maxWidth>.5||
  !Number.isInteger(leafletPairs)||leafletPairs<3||leafletPairs>16||
  !Number.isFinite(stemWidth)||stemWidth<.003||stemWidth>.04||
  !Number.isFinite(leafletAngle)||leafletAngle<0||leafletAngle>.9)
  throw new RangeError('Fern-frond geometry settings are invalid');
 const positions=[];
 const triangle=(a,b,c)=>positions.push(...a,...b,...c,...c,...b,...a);
 // Slightly raised central rachis: a narrow ribbon with a subtle taper.
 const stemSegments=leafletPairs+2;
 for(let i=0;i<stemSegments;i++){
  const t=i/stemSegments,next=(i+1)/stemSegments;
  const y0=t*length,y1=next*length;
  const w0=stemWidth*(1-.35*t),w1=stemWidth*(1-.35*next);
  const a=[-w0,y0,0],b=[w0,y0,0],c=[w1,y1,0],d=[-w1,y1,0];
  triangle(a,b,c);triangle(a,c,d);
 }
 for(let i=0;i<leafletPairs;i++){
  const t=.12+.78*(i/(leafletPairs-1));
  const y=t*length;
  const taper=Math.pow(Math.sin(Math.PI*(.12+.78*i/(leafletPairs-1))),.72);
  const width=maxWidth*taper;
  const rise=length*.105*(1-t*.38);
  const sweep=leafletAngle*(.45+t*.55);
  for(const side of [-1,1]){
   const root=[side*stemWidth*.55,y,0];
   const shoulder=[side*width*.67,y+rise*.24,0];
   const tip=[side*width,y+rise,side*.012];
   const trailing=[side*width*.52,y+rise*.76,side*.018];
   triangle(root,shoulder,tip);triangle(root,tip,trailing);
   // A second, narrower leaflet surface adds a visible midrib/crease.
   const mid=[side*width*.48,y+rise*.52,side*.024];
   triangle(root,mid,tip);
  }
 }
 const vertexCount=positions.length/3;
 return Object.freeze({
  positions:new Float32Array(positions),
  vertexCount,triangleCount:vertexCount/3,
  leafletCount:leafletPairs*2,
  length,maxWidth,leafletPairs
 });
}
