// Deterministic, compact hay-bale stacks for rural farmsteads.
const finite=Number.isFinite;
export function createOpenWorldHayStoragePlan(buildings,{maxFarmsteads=8,stackCount=2,balesPerStack=4,stackSpacing=3.2,offset=7.5,baleWidth=1.55,baleHeight=.92,baleDepth=.92}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  !Number.isInteger(stackCount)||stackCount<1||stackCount>3||!Number.isInteger(balesPerStack)||balesPerStack<2||balesPerStack>6||
  ![stackSpacing,offset,baleWidth,baleHeight,baleDepth].every(finite)||stackSpacing<2.5||stackSpacing>5||
  offset<4||offset>12||baleWidth<1.1||baleWidth>2.1||baleHeight<.6||baleHeight>1.3||baleDepth<.6||baleDepth>1.3)
  throw new RangeError('Hay storage settings are invalid');
 const bales=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&new Set(bales.map(b=>b.buildingIndex)).size<maxFarmsteads;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const along=-b.width*.42,side=-b.depth*.5-offset,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  const cx=b.x+along*s+side*c,cz=b.z+along*c-side*s;
  for(let stack=0;stack<stackCount;stack++){
   const stackAlong=(stack-(stackCount-1)*.5)*stackSpacing;
   const rows=Math.ceil(balesPerStack/2);
   for(let i=0;i<balesPerStack;i++){
    const row=Math.floor(i/2),col=i%2;
    const a=stackAlong+(col-.5)*1.08;
    const sd=(row-(rows-1)*.5)*1.12;
    bales.push(Object.freeze({
     buildingIndex,stackIndex:stack,x:cx+a*s+sd*c,z:cz+a*c-sd*s,yaw:b.yaw,
     y:row*baleHeight,padX:cx+stackAlong*s,padZ:cz+stackAlong*c,
     padWidth:2.8,padDepth:rows*1.12+.35
    }));
   }
  }
 }
 return Object.freeze({bales:Object.freeze(bales),baleCount:bales.length,
  farmsteadCount:new Set(bales.map(b=>b.buildingIndex)).size});
}
