// Seeded alpine vegetation follows the generated mountain-belt height field.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainVegetationPlan({terrain=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,seed=1,treeCount=150,shrubCount=210,minTreeHeight=22,maxTreeHeight=132,maxSlope=34}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isFinite(seed)||!Number.isInteger(treeCount)||treeCount<0||treeCount>260||!Number.isInteger(shrubCount)||shrubCount<0||shrubCount>420||![minTreeHeight,maxTreeHeight,maxSlope].every(Number.isFinite)||minTreeHeight<0||maxTreeHeight<=minTreeHeight||maxSlope<=0||maxSlope>90)throw new RangeError('Mountain vegetation settings are invalid');
 const stride=angularSegments+1,expected=(radialSegments+1)*stride*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain vegetation terrain grid is invalid');
 const heightAt=(r,a)=>{const rr=clamp((r-innerRadius)/(outerRadius-innerRadius)*radialSegments,0,radialSegments),aa=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/ (Math.PI*2)*angularSegments;const ri=Math.min(radialSegments-1,Math.floor(rr)),ai=Math.min(angularSegments-1,Math.floor(aa)),u=rr-ri,v=aa-ai;const h=(i,j)=>terrain[(i*stride+j)*3+1];return (h(ri,ai)*(1-u)*(1-v)+h(ri+1,ai)*u*(1-v)+h(ri,ai+1)*(1-u)*v+h(ri+1,ai+1)*u*v);};
 const sample=(count,offset,kind)=>{const out=[];for(let i=0;i<count*9;i++){if(out.length>=count)break;const r=mixRadius(i,offset),a=unit(seed*31+i*7+offset)*Math.PI*2,y=heightAt(r,a),step=12,dr=Math.abs(heightAt(Math.min(outerRadius,r+step),a)-heightAt(Math.max(innerRadius,r-step),a))/(2*step),da=Math.abs(heightAt(r,a+.008)-heightAt(r,a-.008))/(2*Math.max(1,r*.008)),slope=Math.atan(Math.hypot(dr,da))*180/Math.PI;if(y<minTreeHeight||y>maxTreeHeight||slope>maxSlope)continue;const probability=unit(seed*1009+i*17+offset);if(probability<(kind==='tree'?.48:.35))continue;out.push(Object.freeze({x:Math.cos(a)*r,y,z:Math.sin(a)*r,scale:kind==='tree'?.72+unit(seed+i*13)*.72:.55+unit(seed+i*19)*.65,rotation:unit(seed+i*23)*Math.PI*2}));}return Object.freeze(out);};
 const mixRadius=(i,offset)=>innerRadius+180+unit(seed*73+i*11+offset)*(outerRadius-innerRadius-360);
 const trees=sample(treeCount,101,'tree'),shrubs=sample(shrubCount,307,'shrub');
 return Object.freeze({trees,shrubs,treeCount:trees.length,shrubCount:shrubs.length});
}
