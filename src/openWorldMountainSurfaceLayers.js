// Deterministic vertex-colour geology layers for the continuous mountain belt.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const channel=v=>{v=clamp(v,0,1);return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
const rgb=hex=>[(hex>>16&255)/255,(hex>>8&255)/255, (hex&255)/255].map(channel);
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
/**
 * Builds a stable slope/altitude rock mask from the exact indexed terrain mesh.
 * Returns a per-vertex linear-sRGB colour buffer; no extra geometry or draw call.
 */
export function createMountainSurfaceLayerColors({positions=[],indices=[],mountainColor=0x68796e,rockColor=0x77766d,rockSlopeStart=.38,rockSlopeFull=.78,rockAltitudeStart=145,rockAltitudeFull=315,seed=1}={}){
 if(!Array.isArray(positions)||!Array.isArray(indices)||positions.length<9||positions.length%3||indices.length<3||indices.length%3||!Number.isFinite(seed)||!Number.isInteger(mountainColor)||mountainColor<0||mountainColor>0xffffff||!Number.isInteger(rockColor)||rockColor<0||rockColor>0xffffff||![rockSlopeStart,rockSlopeFull,rockAltitudeStart,rockAltitudeFull].every(Number.isFinite)||rockSlopeStart<0||rockSlopeFull>1||rockSlopeFull<=rockSlopeStart||rockAltitudeStart<0||rockAltitudeFull<=rockAltitudeStart)throw new RangeError('Mountain surface layer inputs are invalid');
 const count=positions.length/3,normals=new Float64Array(positions.length);
 for(let i=0;i<positions.length;i++)if(!Number.isFinite(positions[i]))throw new RangeError('Mountain terrain positions must be finite');
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];if(!Number.isInteger(a)||!Number.isInteger(b)||!Number.isInteger(c)||a<0||b<0||c<0||a>=count||b>=count||c>=count||a===b||b===c||a===c)throw new RangeError('Mountain terrain indices are invalid');
  const ax=positions[a*3],ay=positions[a*3+1],az=positions[a*3+2],abx=positions[b*3]-ax,aby=positions[b*3+1]-ay,abz=positions[b*3+2]-az,acx=positions[c*3]-ax,acy=positions[c*3+1]-ay,acz=positions[c*3+2]-az;
  const nx=aby*acz-abz*acy,ny=abz*acx-abx*acz,nz=abx*acy-aby*acx;
  for(const v of [a,b,c]){normals[v*3]+=nx;normals[v*3+1]+=ny;normals[v*3+2]+=nz;}
 }
 const base=rgb(mountainColor),rock=rgb(rockColor),colors=new Array(positions.length);let blendSum=0,rockVertices=0,minRockBlend=1,maxRockBlend=0;
 for(let i=0;i<count;i++){
  const n=i*3,len=Math.hypot(normals[n],normals[n+1],normals[n+2]);if(!(len>1e-12))throw new RangeError('Mountain terrain contains an isolated or degenerate vertex');
  const up=clamp(Math.abs(normals[n+1]/len),0,1),slope=smooth(rockSlopeStart,rockSlopeFull,1-up),altitude=smooth(rockAltitudeStart,rockAltitudeFull,positions[n+1]);
  const variation=hash(seed*65537+i)*.055,blend=clamp(Math.max(slope,altitude*.72)+variation,0,.94),shade=.94+.06*up;
  blendSum+=blend;if(blend>.5)rockVertices++;minRockBlend=Math.min(minRockBlend,blend);maxRockBlend=Math.max(maxRockBlend,blend);
  for(let k=0;k<3;k++)colors[n+k]=(base[k]*(1-blend)+rock[k]*blend)*shade;
 }
 return Object.freeze({colors:Object.freeze(colors),vertexCount:count,rockBlendMean:blendSum/count,rockVertexCount:rockVertices,minRockBlend,maxRockBlend});
}
