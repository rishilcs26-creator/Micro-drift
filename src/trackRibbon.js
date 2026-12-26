// Continuous, miter-joined road ribbon for closed circuits and open-world streets.
export function buildTrackRibbon(route,width,closed=true){
 if(!Array.isArray(route)||route.length<(closed?3:2)||!Number.isFinite(width)||width<=0)throw new RangeError('A valid route and positive road width are required');
 const count=route.length,half=width*.5,positions=[],uvs=[],indices=[],cumulative=[0],segmentCount=closed?count:count-1;
 for(let i=1;i<count;i++)cumulative[i]=cumulative[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);
 const totalLength=cumulative[count-1]+(closed?Math.hypot(route[0][0]-route[count-1][0],route[0][1]-route[count-1][1]):0);
 let maxMiterOffset=0;
 for(let i=0;i<count;i++){
  const p=route[i],next=i===count-1?(closed?route[0]:[2*p[0]-route[count-2][0],2*p[1]-route[count-2][1]]):route[i+1],prev=i===0?(closed?route[count-1]:[2*p[0]-route[1][0],2*p[1]-route[1][1]]):route[i-1];
  const pdx=p[0]-prev[0],pdz=p[1]-prev[1],ndx=next[0]-p[0],ndz=next[1]-p[1];
  const pl=Math.hypot(pdx,pdz),nl=Math.hypot(ndx,ndz);
  if(pl<1e-5||nl<1e-5)throw new RangeError('Route contains a zero-length segment');
  const pn=[pdz/pl,-pdx/pl],nn=[ndz/nl,-ndx/nl];
  let mx=pn[0]+nn[0],mz=pn[1]+nn[1],ml=Math.hypot(mx,mz);
  if(ml<1e-5){mx=nn[0];mz=nn[1];ml=1;}
  mx/=ml;mz/=ml;
  const denominator=mx*nn[0]+mz*nn[1],offset=Math.min(half*2.2,half/Math.max(.35,Math.abs(denominator)));
  maxMiterOffset=Math.max(maxMiterOffset,offset);
  positions.push(p[0]+mx*offset,0,p[1]+mz*offset,p[0]-mx*offset,0,p[1]-mz*offset);
  const u=cumulative[i]/8;uvs.push(u,0,u,1);
 }
 for(let i=0;i<segmentCount;i++){
  const next=(i+1)%count,a=i*2,b=a+1,c=next*2,d=c+1;indices.push(a,b,c,b,d,c);
 }
 return {positions,uvs,indices,totalLength,maxMiterOffset};
}
