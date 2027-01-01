// Deterministic livestock paddocks and water troughs for farmsteads.
const finite=Number.isFinite;
export function createOpenWorldLivestockPenPlan(buildings,{maxFarmsteads=8,width=16,depth=12,railHeight=1.25,postSpacing=3.5,gateWidth=3.2,offset=11}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFarmsteads)||maxFarmsteads<0||maxFarmsteads>32||
  ![width,depth,railHeight,postSpacing,gateWidth,offset].every(finite)||
  width<12||width>22||depth<10||depth>18||railHeight<1||railHeight>1.8||
  postSpacing<2||postSpacing>5||gateWidth<2||gateWidth>5||gateWidth>width-4||offset<6||offset>16)
  throw new RangeError('Livestock pen settings are invalid');
 const pens=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&pens.length<maxFarmsteads;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const along=-b.width*.42,side=b.depth*.5+offset,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  const x=b.x+along*s+side*c,z=b.z+along*c-side*s,posts=[],rails=[];
  const halfW=width*.5,halfD=depth*.5,gateHalf=gateWidth*.5;
  const addPost=(a,sd)=>{const key=a.toFixed(3)+','+sd.toFixed(3);if(!posts.some(p=>p.key===key))posts.push({key,along:a,side:sd});};
  const alongSteps=Math.ceil(width/postSpacing),sideSteps=Math.ceil(depth/postSpacing);
  for(let i=0;i<=alongSteps;i++){
   const a=-halfW+width*i/alongSteps;
   for(const sd of [-halfD,halfD]){
    addPost(a,sd);
    const nextA=Math.min(halfW,a+width/alongSteps);\n    if(sd<0||a>=gateHalf-.001||nextA<=-gateHalf+.001)rails.push(Object.freeze({aAlong:a,aSide:sd,bAlong:nextA,bSide:sd}));
   }
  }
  for(let i=0;i<=sideSteps;i++){
   const sd=-halfD+depth*i/sideSteps;
   for(const a of [-halfW,halfW]){
    addPost(a,sd);
    if(i<sideSteps)rails.push(Object.freeze({aAlong:a,aSide:sd,bAlong:a,bSide:sd+depth/sideSteps}));
   }
  }
  // Explicit gateposts keep the vehicle-width entrance clear.
  addPost(-gateHalf,halfD);addPost(gateHalf,halfD);
  pens.push(Object.freeze({
   buildingIndex,x,z,yaw:b.yaw,width,depth,railHeight,railLevels:Object.freeze([.46,1.02]),
   posts:Object.freeze(posts.map(({along,side})=>Object.freeze({along,side}))),
   rails:Object.freeze(rails),gateWidth,
   trough:Object.freeze({along:width*.22,side:0,width:2.4,depth:.82,height:.72})
  }));
 }
 return Object.freeze({pens:Object.freeze(pens),penCount:pens.length,
  truncated:pens.length===maxFarmsteads&&buildings.filter(b=>b&&b.kind==='farmstead').length>pens.length});
}
