// Ecological zoning creates clustered forest pockets, alpine scrub and natural clearings.
import { createRoadEnvelopeIndex, minimumRoadEnvelopeDistance } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
const smoothstep=(a,b,value)=>{const t=clamp((value-a)/(b-a),0,1);return t*t*(3-2*t);};
const ALTITUDE_BANDS=Object.freeze({conifer:Object.freeze({lower:[38,54],upper:[176,198]}),broadleaf:Object.freeze({lower:[8,26],upper:[96,120]}),scrub:Object.freeze({lower:[18,42],upper:[226,258]})});
export function getMountainEcologyAltitudeSuitability(kind,elevation){const band=ALTITUDE_BANDS[kind];if(!band||!Number.isFinite(elevation))return 0;return smoothstep(band.lower[0],band.lower[1],elevation)*(1-smoothstep(band.upper[0],band.upper[1],elevation));}
export function getMountainTerrainShelterIndex(centerHeight,neighbourHeights){if(!Number.isFinite(centerHeight)||!Array.isArray(neighbourHeights)||neighbourHeights.length!==4||!neighbourHeights.every(Number.isFinite))return 0;return clamp((neighbourHeights.reduce((sum,height)=>sum+height,0)/4-centerHeight)/18,-1,1);}
export function getMountainShelterSuitability(kind,shelterIndex){if(!['conifer','broadleaf','scrub'].includes(kind)||!Number.isFinite(shelterIndex))return 1;const exposure=clamp(shelterIndex,-1,1);return kind==='scrub'?1-.1*exposure:kind==='conifer'?1+.12*exposure:1+.08*exposure;}
export function getMountainTerrainRoughness(centerHeight,neighbourHeights){if(!Number.isFinite(centerHeight)||!Array.isArray(neighbourHeights)||neighbourHeights.length!==4||!neighbourHeights.every(Number.isFinite))return 0;const relief=Math.sqrt(neighbourHeights.reduce((sum,height)=>sum+(height-centerHeight)**2,0)/4);return clamp(relief/24,0,1);}
export function getMountainRoughnessSuitability(kind,roughness){if(!['conifer','broadleaf','scrub'].includes(kind)||!Number.isFinite(roughness))return 1;const value=clamp(roughness,0,1);return kind==='scrub'?.9+.2*value:kind==='conifer'?1-.12*value:1-.08*value;}
export function createMountainEcologyPlan({terrain=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,seed=1,coniferCount=120,broadleafCount=70,scrubCount=190,minSlope=0,maxSlope=34,roads=[],roadClearance=16,roadEdgeFadeDistance=120,roadEdgeMinimumDensity=.18,roadIndex=null}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Array.isArray(roads)||!Number.isFinite(roadClearance)||roadClearance<0||roadClearance>64||!Number.isFinite(roadEdgeFadeDistance)||roadEdgeFadeDistance<=roadClearance||roadEdgeFadeDistance>512||!Number.isFinite(roadEdgeMinimumDensity)||roadEdgeMinimumDensity<0||roadEdgeMinimumDensity>1||(roadIndex&&typeof roadIndex.isClear!=='function')||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isFinite(seed)||![coniferCount,broadleafCount,scrubCount].every(Number.isInteger)||coniferCount<0||broadleafCount<0||scrubCount<0||coniferCount>180||broadleafCount>120||scrubCount>260||![minSlope,maxSlope].every(Number.isFinite)||minSlope<0||maxSlope<=minSlope||maxSlope>90)throw new RangeError('Mountain ecology settings are invalid');
 const stride=angularSegments+1,expected=(radialSegments+1)*stride*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain ecology terrain grid is invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain ecology road descriptors are invalid');
 const roadSafetyIndex=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 const heightAt=(r,a)=>{const rr=clamp((r-innerRadius)/(outerRadius-innerRadius)*radialSegments,0,radialSegments),aa=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*angularSegments,ri=Math.min(radialSegments-1,Math.floor(rr)),ai=Math.min(angularSegments-1,Math.floor(aa)),u=rr-ri,v=aa-ai,h=(i,j)=>terrain[(i*stride+j)*3+1],h00=h(ri,ai),h01=h(ri,ai+1),h10=h(ri+1,ai),h11=h(ri+1,ai+1);return u+v<=1?h00*(1-u-v)+h01*v+h10*u:h01*(1-u)+h11*(u+v-1)+h10*(1-v);};
 const groves=Array.from({length:11},(_,i)=>{const a=unit(seed*71+i*19)*Math.PI*2,r=innerRadius+300+unit(seed*97+i*23)*(outerRadius-innerRadius-600);return{x:Math.cos(a)*r,z:Math.sin(a)*r,radius:250+unit(seed*131+i*29)*260};});
 const slopeAt=(r,a)=>{const step=14,dr=(heightAt(Math.min(outerRadius,r+step),a)-heightAt(Math.max(innerRadius,r-step),a))/(2*step),da=(heightAt(r,a+.008)-heightAt(r,a-.008))/(2*Math.max(1,r*.008));return Math.atan(Math.hypot(dr,da))*180/Math.PI;};
 const terrainNeighboursAt=(r,a)=>{const step=42,angularStep=step/Math.max(r,1);return[heightAt(r+step,a),heightAt(r-step,a),heightAt(r,a+angularStep),heightAt(r,a-angularStep)];};
 const shelterAt=(r,a,y)=>getMountainTerrainShelterIndex(y,terrainNeighboursAt(r,a));
 const roughnessAt=(r,a,y)=>getMountainTerrainRoughness(y,terrainNeighboursAt(r,a));
 const sample=(count,offset,kind)=>{const out=[];for(let i=0;i<count*45&&out.length<count;i++){const r=innerRadius+210+unit(seed*31+i*17+offset)*(outerRadius-innerRadius-420),a=unit(seed*43+i*13+offset)*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(r,a),slope=slopeAt(r,a);if(slope<minSlope||slope>maxSlope||!roadSafetyIndex.isClear(x,z,roadClearance))continue;
  let grove=0,edge=0;for(const g of groves){const d=Math.hypot(x-g.x,z-g.z)/g.radius;grove=Math.max(grove,Math.exp(-d*d*1.7));edge=Math.max(edge,Math.exp(-Math.pow((d-1.05)*2.2,2)));}
  const clearing=unit(seed*811+i*37+offset)>.88?0.12:1;
  let probability=kind==='scrub'?.18+.42*edge+.12*(1-grove):.12+.78*grove;
  const altitudeSuitability=getMountainEcologyAltitudeSuitability(kind,y);
  const shelterIndex=shelterAt(r,a,y),shelterSuitability=getMountainShelterSuitability(kind,shelterIndex);
  const terrainRoughness=roughnessAt(r,a,y),roughnessSuitability=getMountainRoughnessSuitability(kind,terrainRoughness);
  const roadDistance=typeof roadSafetyIndex.distanceAt==='function'?roadSafetyIndex.distanceAt(x,z):minimumRoadEnvelopeDistance(x,z,roads);
  const roadEdgeSuitability=Number.isFinite(roadDistance)?roadEdgeMinimumDensity+(1-roadEdgeMinimumDensity)*smoothstep(roadClearance,roadEdgeFadeDistance,roadDistance):1;
  if(altitudeSuitability<=0||unit(seed*1009+i*7+offset)>probability*clearing*altitudeSuitability*roadEdgeSuitability*shelterSuitability*roughnessSuitability)continue;
  out.push(Object.freeze({x,y,z,altitudeSuitability,roadEdgeSuitability,roadDistance,shelterIndex,shelterSuitability,terrainRoughness,roughnessSuitability,scale:kind==='conifer'?.72+unit(seed+i*11)*.65:kind==='broadleaf'?.72+unit(seed+i*13)*.58:.55+unit(seed+i*19)*.72,rotation:unit(seed+i*23)*Math.PI*2,kind}));
 }return Object.freeze(out);};
 const conifers=sample(coniferCount,101,'conifer'),broadleaf=sample(broadleafCount,307,'broadleaf'),scrub=sample(scrubCount,509,'scrub');
 return Object.freeze({conifers,broadleaf,scrub,coniferCount:conifers.length,broadleafCount:broadleaf.length,scrubCount:scrub.length,groveCount:groves.length});
}
