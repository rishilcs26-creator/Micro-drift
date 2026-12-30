// Add natural banks, rounded stream stones and small cascade sheets around mountain streams.
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainStreamDetailPlan({paths=[],seed=1,bankWidth=1.8,rockCount=64,fallThreshold=4.5,maxFalls=12}={}){
 if(!Array.isArray(paths)||!Number.isFinite(seed)||!Number.isFinite(bankWidth)||bankWidth<.5||bankWidth>5||!Number.isInteger(rockCount)||rockCount<0||rockCount>100||!Number.isFinite(fallThreshold)||fallThreshold<1||fallThreshold>20||!Number.isInteger(maxFalls)||maxFalls<0||maxFalls>20)throw new RangeError('Mountain stream detail settings are invalid');
 const valid=paths.filter(p=>p&&Number.isFinite(p.width)&&p.width>0&&Array.isArray(p.points)&&p.points.length>=3&&p.points.every(v=>v&&[v.x,v.y,v.z].every(Number.isFinite)));
 const banks=[],bankIndices=[],falls=[],fallIndices=[],plungeFoam=[],plungeFoamIndices=[],stones=[];
 for(const path of valid){
  const pts=path.points,base=banks.length/3;
  for(let i=0;i<pts.length;i++){
   const p=pts[i],before=pts[Math.max(0,i-1)],after=pts[Math.min(pts.length-1,i+1)],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,fade=Math.min(1,.35+i*.16,.35+(pts.length-1-i)*.16),outer=path.width*.5+bankWidth*fade;
   banks.push(p.x+nx*path.width*.5,p.y-.16,p.z+nz*path.width*.5,p.x+nx*outer,p.y-.24,p.z+nz*outer,p.x-nx*path.width*.5,p.y-.16,p.z-nz*path.width*.5,p.x-nx*outer,p.y-.24,p.z-nz*outer);
   if(i>0){const q=base+i*4;bankIndices.push(q-4,q-3,q,q-3,q+1,q,q-2,q-1,q+2,q-1,q+3,q+2);}
   if(i>0&&Math.abs(pts[i].y-pts[i-1].y)>fallThreshold&&falls.length/12<maxFalls){
    const high=pts[i-1].y>pts[i].y?pts[i-1]:pts[i],low=pts[i-1].y>pts[i].y?pts[i]:pts[i-1],mid={x:(high.x+low.x)*.5,y:(high.y+low.y)*.5,z:(high.z+low.z)*.5};
    const tx=pts[i].x-pts[i-1].x,tz=pts[i].z-pts[i-1].z,tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl,half=path.width*.38;
    const fb=falls.length/3;falls.push(mid.x+nx*half,high.y,mid.z+nz*half,mid.x-nx*half,high.y,mid.z-nz*half,mid.x+nx*half,low.y,mid.z+nz*half,mid.x-nx*half,low.y,mid.z-nz*half);fallIndices.push(fb,fb+2,fb+1,fb+1,fb+2,fb+3);
    // A shallow annular foam shelf marks the plunge pool where the cascade lands.
    const foamBase=plungeFoam.length/3,segments=16,innerRadius=path.width*.16,outerRadius=path.width*.62;
    for(let j=0;j<segments;j++){
     const angle=j/segments*Math.PI*2,jitter=1+unit(seed*31+i*17+j*7)*.16;
     const radius=outerRadius*jitter,inner=innerRadius*(.9+unit(seed*37+i*19+j*11)*.18);
     const x=low.x+Math.cos(angle),z=low.z+Math.sin(angle);
     plungeFoam.push(low.x+Math.cos(angle)*inner,low.y+.055,low.z+Math.sin(angle)*inner,
      low.x+Math.cos(angle)*radius,low.y+.045+unit(seed*41+i*23+j*13)*.025,low.z+Math.sin(angle)*radius);
     const a=foamBase+j*2,b=foamBase+((j+1)%segments)*2;
     plungeFoamIndices.push(a,b,a+1,b,b+1,a+1);
    }
   }
  }
 }
 for(let i=0;i<rockCount;i++){
  if(!valid.length)break;const path=valid[i%valid.length],index=1+Math.floor(unit(seed*19+i*13)*(path.points.length-2)),p=path.points[index],before=path.points[index-1],after=path.points[index+1],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,side=unit(seed*23+i*17)>.5?1:-1,offset=path.width*.5+1.2+unit(seed*29+i*31)*bankWidth*1.7;
  stones.push(Object.freeze({x:p.x+nx*offset*side,y:p.y-.08,z:p.z+nz*offset*side,scale:.45+unit(seed*37+i*41)*1.65,rotation:unit(seed*43+i*47)*Math.PI*2}));
 }
 return Object.freeze({bankPositions:Object.freeze(banks),bankIndices:Object.freeze(bankIndices),fallPositions:Object.freeze(falls),fallIndices:Object.freeze(fallIndices),plungeFoamPositions:Object.freeze(plungeFoam),plungeFoamIndices:Object.freeze(plungeFoamIndices),plungeFoamVertexCount:plungeFoam.length/3,stones:Object.freeze(stones),bankVertexCount:banks.length/3,fallCount:falls.length/12,rockCount:stones.length});
}
