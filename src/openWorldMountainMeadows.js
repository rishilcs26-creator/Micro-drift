// Terrain-following meadow groundcover and wildflowers, kept clear of exposed peak rock.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*157.31+91.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function createMountainMeadowPlan({terrain=[],peaks=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,seed=1,grassCount=520,flowerCount=150,minSlope=0,maxSlope=27,rockClearance=78,roads=[],roadClearance=6,roadIndex=null}={}){
 if(!Array.isArray(terrain)||!Array.isArray(peaks)||!Array.isArray(roads)||!Number.isFinite(roadClearance)||roadClearance<0||roadClearance>64||(roadIndex&&typeof roadIndex.isClear!=='function')||!terrain.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<0||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isFinite(seed)||![grassCount,flowerCount].every(Number.isInteger)||grassCount<0||grassCount>700||flowerCount<0||flowerCount>240||![minSlope,maxSlope,rockClearance].every(Number.isFinite)||minSlope<0||maxSlope<=minSlope||maxSlope>90||rockClearance<0)throw new RangeError('Mountain meadow settings are invalid');
 const stride=angularSegments+1,expected=(radialSegments+1)*stride*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain meadow terrain grid is invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain meadow road descriptors are invalid');
 const roadSafetyIndex=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 const validPeaks=peaks.filter(p=>p&&[p.x,p.z,p.width,p.height].every(Number.isFinite)&&p.width>0&&p.height>0);
 const heightAt=(r,a)=>{const rr=clamp((r-innerRadius)/(outerRadius-innerRadius)*radialSegments,0,radialSegments),aa=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*angularSegments,ri=Math.min(radialSegments-1,Math.floor(rr)),ai=Math.min(angularSegments-1,Math.floor(aa)),u=rr-ri,v=aa-ai,h=(i,j)=>terrain[(i*stride+j)*3+1],h00=h(ri,ai),h01=h(ri,ai+1),h10=h(ri+1,ai),h11=h(ri+1,ai+1);return u+v<=1?h00*(1-u-v)+h01*v+h10*u:h01*(1-u)+h11*(u+v-1)+h10*(1-v);};
 const heightAtWorld=(x,z)=>heightAt(Math.hypot(x,z),Math.atan2(z,x));
 const surfaceAt=(r,a)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r,d=3,dx=(heightAtWorld(x+d,z)-heightAtWorld(x-d,z))/(2*d),dz=(heightAtWorld(x,z+d)-heightAtWorld(x,z-d))/(2*d),length=Math.hypot(dx,1,dz)||1;return{normalX:-dx/length,normalY:1/length,normalZ:-dz/length,slope:Math.atan(Math.hypot(dx,dz))*180/Math.PI};};
 const patches=Array.from({length:16},(_,i)=>{const a=unit(seed*71+i*13)*Math.PI*2,r=innerRadius+180+unit(seed*89+i*17)*(outerRadius-innerRadius-360);return{x:Math.cos(a)*r,z:Math.sin(a)*r,radius:170+unit(seed*113+i*23)*230};});
 const sample=(count,offset,kind)=>{const out=[];for(let i=0;i<count*65&&out.length<count;i++){const r=innerRadius+100+unit(seed*31+i*19+offset)*(outerRadius-innerRadius-200),a=unit(seed*43+i*29+offset)*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(r,a),surface=surfaceAt(r,a),slope=surface.slope;if(slope<minSlope||slope>maxSlope||!roadSafetyIndex.isClear(x,z,roadClearance))continue;
  const lower=smooth((y-8)/36)*(1-smooth((y-105)/55)),upper=smooth((y-65)/55)*(1-smooth((y-165)/48)),altitude=kind==='grass'?.72*lower+.48*upper:.52*lower+.9*upper;if(altitude<.08)continue;
  let patch=0,edge=0;for(const p of patches){const d=Math.hypot(x-p.x,z-p.z)/p.radius;patch=Math.max(patch,Math.exp(-d*d*1.5));edge=Math.max(edge,Math.exp(-Math.pow((d-.88)*2.5,2)));}
  if(validPeaks.some(p=>Math.hypot(x-p.x,z-p.z)<p.width*.72+rockClearance))continue;
  const density=kind==='grass'?.12+.86*patch:.08+.48*patch+.42*edge;
  if(unit(seed*997+i*11+offset)>density*altitude)continue;
  out.push(Object.freeze({x,y,z,normalX:surface.normalX,normalY:surface.normalY,normalZ:surface.normalZ,scale:(kind==='grass'?.65+unit(seed+i*7)*.8:.55+unit(seed+i*9)*.7),rotation:unit(seed+i*13)*Math.PI*2,variant:Math.floor(unit(seed*17+i*5+offset)*4)}));
 }return Object.freeze(out);};
 const grass=sample(grassCount,211,'grass'),flowers=sample(flowerCount,419,'flower');
 return Object.freeze({grass,flowers,grassCount:grass.length,flowerCount:flowers.length,patchCount:patches.length});
}
