// Exact triangle-surface sampling for the continuous annular mountain belt.
// Heights are returned relative to the road datum; normals use rendered mesh coordinates.
export function sampleContinuousMountainBeltSurface(plan,x,z){
 if(!plan||!Array.isArray(plan.positions)||!Number.isFinite(x)||!Number.isFinite(z)||
  !Number.isInteger(plan.angularSegments)||!Number.isInteger(plan.radialSegments)||
  !Number.isFinite(plan.innerRadius)||!Number.isFinite(plan.outerRadius)||plan.outerRadius<=plan.innerRadius||
  plan.angularSegments<1||plan.radialSegments<1||
  plan.positions.length<(plan.radialSegments+1)*(plan.angularSegments+1)*3)return null;
 const radius=Math.hypot(x,z);
 if(radius<plan.innerRadius||radius>plan.outerRadius)return null;
 let angle=Math.atan2(z,x);if(angle<0)angle+=Math.PI*2;
 const radial=(radius-plan.innerRadius)/(plan.outerRadius-plan.innerRadius)*plan.radialSegments;
 const angular=angle/(Math.PI*2)*plan.angularSegments;
 const ri=Math.min(plan.radialSegments-1,Math.floor(radial)),ai=Math.min(plan.angularSegments-1,Math.floor(angular));
 const u=radial-ri,v=angular-ai,row=plan.angularSegments+1;
 const a=ri*row+ai,b=a+1,c=a+row,d=c+1;
 const read=i=>[plan.positions[i*3],plan.positions[i*3+1],plan.positions[i*3+2]];
 const A=read(a),B=read(b),C=read(c),D=read(d);
 let height,first,second;
 if(u+v<=1){height=A[1]*(1-u-v)+B[1]*v+C[1]*u;first=A;second=B;const third=C;return makeSurface(height,first,second,third);}
 height=B[1]*(1-u)+D[1]*(u+v-1)+C[1]*(1-v);
 first=B;second=D;return makeSurface(height,first,second,C);
}
function makeSurface(height,a,b,c){
 const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
 let nx=ab[1]*ac[2]-ab[2]*ac[1],ny=ab[2]*ac[0]-ab[0]*ac[2],nz=ab[0]*ac[1]-ab[1]*ac[0];
 const length=Math.hypot(nx,ny,nz)||1;
 nx/=length;ny/=length;nz/=length;
 if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
 return Object.freeze({height:height+.13,normalX:nx,normalY:ny,normalZ:nz,slope:Math.acos(Math.max(-1,Math.min(1,ny)))*180/Math.PI});
}
