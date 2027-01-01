// Deterministic fungal fruiting bodies on shaded forest floor and fallen logs.
import {createRoadEnvelopeIndex} from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const GROUND_PALETTES=Object.freeze({
 desk:[0xc7a77b,0x9b6b49,0xd2c49a],pencil:[0xd0b18a,0x8c634b,0xb5a27b],domino:[0xc2aa83,0x8b7858,0xd5c18f],
 watch:[0xb58c62,0x75513f,0xc3b58a],painter:[0xc68e65,0x98543f,0xd2b18a],vinyl:[0xd1b06f,0x8d6740,0xc9c49a],
 carpenter:[0xb98a5e,0x80543a,0xc9b07d],scholar:[0xc8b28b,0x8b7560,0xd4c9a9],mechanic:[0xb4a18a,0x766c60,0xc2bca8],
 breakfast:[0xd1b36f,0x986b3f,0xd8c58c],attic:[0xb99a7c,0x805e4d,0xc8b69b]
});
const LOG_PALETTES=Object.freeze({desk:[0x806348,0xa17b54],pencil:[0x80644f,0xa18162],domino:[0x88724f,0xa18a62],watch:[0x705d43,0x8d7651],painter:[0x8b5f45,0xa87854],vinyl:[0x92754b,0xb18c58],carpenter:[0x76583b,0x99734b],scholar:[0x85745b,0xa18d6b],mechanic:[0x777064,0x948777],breakfast:[0x987447,0xb28e54],attic:[0x805f4e,0xa17b62]});
export function createOpenWorldForestFungiPlan({
 patches=[],logs=[],roads=[],districts=[],seed=1,destinationId='desk',maxMushrooms=900,maxBrackets=500,
 extent=4300,heightAt=null,maxSlope=.8,slopeSampleSpacing=3.5,roadClearance=3.2,districtClearance=10,
 mushroomChance=.22,bracketChance=.38
}={}){
 if(!Array.isArray(patches)||!Array.isArray(logs)||!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Forest fungi inputs must be arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(maxMushrooms)||maxMushrooms<0||maxMushrooms>2400||!Number.isInteger(maxBrackets)||maxBrackets<0||maxBrackets>1600||
 !Number.isFinite(extent)||extent<100||extent>4800||!Number.isFinite(maxSlope)||maxSlope<0||maxSlope>2||
 !Number.isFinite(slopeSampleSpacing)||slopeSampleSpacing<.5||slopeSampleSpacing>20||
 !Number.isFinite(roadClearance)||roadClearance<0||roadClearance>30||!Number.isFinite(districtClearance)||districtClearance<0||districtClearance>100||
 !Number.isFinite(mushroomChance)||mushroomChance<0||mushroomChance>1||!Number.isFinite(bracketChance)||bracketChance<0||bracketChance>1||
 (heightAt!==null&&typeof heightAt!=='function'))throw new RangeError('Forest fungi settings are invalid');
 const groundPalette=GROUND_PALETTES[destinationId]||GROUND_PALETTES.desk,logPalette=LOG_PALETTES[destinationId]||LOG_PALETTES.desk;
 const roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),mushrooms=[],brackets=[];let roadRejectedCount=0,districtRejectedCount=0,slopeRejectedCount=0,invalidHeightSampleCount=0;
 const validArea=(x,z,clearance)=>{if(Math.abs(x)>extent||Math.abs(z)>extent)return false;if(!roadIndex.isClear(x,z,clearance)){roadRejectedCount++;return false;}if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+districtClearance)){districtRejectedCount++;return false;}return true;};
 const occupied=new Map(),cellSize=1.15;
 for(let i=0;i<patches.length;i++){
  const patch=patches[i];if(!patch||![patch.x,patch.y,patch.z,patch.canopyCover].every(Number.isFinite)||patch.canopyCover<.12)continue;
  const h=hash(Math.round(patch.x*3)+i,Math.round(patch.z*3)-i,seed);
  if(unit(h^0x9e3779b9)>mushroomChance*clamp(.35+.9*patch.canopyCover,.35,1.2))continue;
  const clusterSize=1+(h%3),angle=unit(h^0x85ebca6b)*Math.PI*2;
  for(let j=0;j<clusterSize&&mushrooms.length<maxMushrooms;j++){
   const a=angle+j*2.399963229728653,r=j===0?0:.18+unit(h^((j+1)*0x27d4eb2d))*.62,x=patch.x+Math.cos(a)*r,z=patch.z+Math.sin(a)*r;
   if(!validArea(x,z,roadClearance))continue;
   let y=patch.y,slope=0,normalX=0,normalY=1,normalZ=0;
   if(heightAt){const d=slopeSampleSpacing,l=heightAt(x-d,z),rr=heightAt(x+d,z),b=heightAt(x,z-d),f=heightAt(x,z+d),c=heightAt(x,z);if(![l,rr,b,f,c].every(Number.isFinite)){invalidHeightSampleCount++;continue;}const gradientX=(rr-l)/(2*d),gradientZ=(f-b)/(2*d);slope=Math.hypot(gradientX,gradientZ);if(!Number.isFinite(slope)){invalidHeightSampleCount++;continue;}if(slope>maxSlope){slopeRejectedCount++;continue;}y=c;const normalLength=Math.hypot(gradientX,1,gradientZ)||1;normalX=gradientX===0?0:-gradientX/normalLength;normalY=1/normalLength;normalZ=gradientZ===0?0:-gradientZ/normalLength;}
   const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize),key=cx+','+cz;
   if((occupied.get(key)||[]).some(p=>Math.hypot(x-p.x,z-p.z)<.72))continue;
   const variant=hash(i,j,seed)%groundPalette.length,scale=.72+unit(h^((j+7)*0x165667b1))*.72;
   const mushroom=Object.freeze({x,y:y+.012,z,slope,normalX,normalY,normalZ,canopyCover:patch.canopyCover,stemHeight:.12+scale*.13,stemRadius:.018+scale*.012,capRadius:.075+scale*.09,capHeight:.045+scale*.045,scale,yaw:unit(h^0xc2b2ae35)*Math.PI*2,variant,color:groundPalette[variant]});
   mushrooms.push(mushroom);let bucket=occupied.get(key);if(!bucket){bucket=[];occupied.set(key,bucket);}bucket.push(mushroom);
  }
  if(mushrooms.length>=maxMushrooms)break;
 }
 for(let i=0;i<logs.length&&brackets.length<maxBrackets;i++){
  const log=logs[i];if(!log||![log.x1,log.y1,log.z1,log.x2,log.y2,log.z2,log.radius].every(Number.isFinite)||log.radius<=0)continue;
  const h=hash(i*19,Math.round(log.x*2+log.z*5),seed^0x51ed270b);
  if(unit(h^0x68bc21eb)>bracketChance)continue;
  const dx=log.x2-log.x1,dy=log.y2-log.y1,dz=log.z2-log.z1,length=Math.hypot(dx,dy,dz);if(length<1.2)continue;
  const yaw=Math.atan2(dz,dx),normalX=-Math.sin(yaw),normalZ=Math.cos(yaw),count=1+(h%2);
  for(let j=0;j<count&&brackets.length<maxBrackets;j++){
   const t=count===1?.5:(j===0?.3:.7),x=log.x1+dx*t+normalX*(log.radius+.025),y=log.y1+dy*t+log.radius*.8,z=log.z1+dz*t+normalZ*(log.radius+.025);
   if(!validArea(x,z,0))continue;
   const variant=hash(i,j,seed^0x27d4eb2d)%logPalette.length;
   brackets.push(Object.freeze({x,y,z,yaw:yaw+(j?Math.PI:0),width:.16+unit(h^((j+2)*0x85ebca6b))*.2,depth:.11+unit(h^((j+3)*0xc2b2ae35))*.09,thickness:.045+log.radius*.08,color:logPalette[variant],variant,logIndex:i,positionAlongLog:t}));
  }
 }
 return Object.freeze({mushrooms:Object.freeze(mushrooms),brackets:Object.freeze(brackets),mushroomCount:mushrooms.length,bracketCount:brackets.length,roadRejectedCount,districtRejectedCount,slopeRejectedCount,invalidHeightSampleCount,terrainConforming:typeof heightAt==='function'});
}
