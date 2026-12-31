// Build 582: dense, deterministic settlement fabric for the eight outer town sites.
// All coordinates are world metres and are aligned to the already generated settlement loop.
const finite=Number.isFinite;
const freezePoint=p=>Object.freeze([p[0],p[1]]);
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export function createOpenWorldSettlementFabric({settlements=[],seed=1,roadWidth=8.4,blockInset=34}={}){
 if(!Array.isArray(settlements)||settlements.length!==8||settlements.some(s=>!s||![s.x,s.z,s.ringIndex].every(finite))||
  !Number.isInteger(seed)||!finite(roadWidth)||roadWidth<6||roadWidth>12||!finite(blockInset)||blockInset<20||blockInset>46)
  throw new RangeError('Settlement fabric requires eight valid outer settlements and supported street dimensions');
 const paths=[],districts=[],roads=[];
 const add=(settlement,points,kind)=>{
  const frozen=Object.freeze(points.map(freezePoint));
  paths.push(Object.freeze({points:frozen,width:roadWidth,kind,closed:false,settlementId:settlement.id}));
  for(let i=1;i<frozen.length;i++){
   const a=frozen[i-1],b=frozen[i],span=length(a,b);
   if(span<8)throw new RangeError('Settlement fabric road segment is too short');
   roads.push(Object.freeze({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,length:span,width:roadWidth,yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),kind,settlementId:settlement.id}));
  }
 };
 for(let i=0;i<settlements.length;i++){
  const s=settlements[i],angle=Math.atan2(s.z,s.x),rx=Math.cos(angle),rz=Math.sin(angle),tx=-rz,tz=rx;
  const point=(u,v)=>[s.x+rx*u+tx*v,s.z+rz*u+tz*v];
  const jitter=((Math.imul(seed+i*977,2654435761)>>>0)/4294967296-.5)*8;
  // Cross streets divide the settlement into walkable blocks and connect the existing loop.
  add(s,[point(-92,0),point(92,0)],'settlement-main-street');
  add(s,[point(-72,-blockInset),point(72,-blockInset)],'settlement-cross-street');
  add(s,[point(-72,blockInset),point(72,blockInset)],'settlement-cross-street');
  add(s,[point(jitter,-blockInset),point(jitter,blockInset)],'settlement-market-lane');
  const clusters=[
   {id:'residential',kind:'residential',name:'RESIDENTIAL QUARTER',u:-48,v:-48},
   {id:'market',kind:'market',name:'MARKET STREET',u:48,v:-48},
   {id:'workshop',kind:'workshop',name:'WORKSHOP ROW',u:-48,v:48},
   {id:'farmstead',kind:'farmstead',name:'OUTER FARMSTEAD',u:48,v:48}
  ];
  for(const c of clusters){
   const [x,z]=point(c.u,c.v);
   districts.push(Object.freeze({id:s.id+'-'+c.id,name:s.name+' · '+c.name,kind:c.kind,x,z,settlementId:s.id,ringIndex:i}));
  }
 }
 return Object.freeze({paths:Object.freeze(paths),roads:Object.freeze(roads),districts:Object.freeze(districts),settlementCount:settlements.length,streetCount:paths.length,roadSegmentCount:roads.length,districtCount:districts.length});
}
