// Deterministic mixed-use street fabric for the eight outer settlement pockets.
const finite=Number.isFinite,freezePoint=p=>Object.freeze([p[0],p[1]]);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export function createOpenWorldSettlementFabric({settlements=[],seed=1,roadWidth=8.4,blockInset=34}={}){
 if(!Array.isArray(settlements)||settlements.length!==8||settlements.some(s=>!s||![s.x,s.z,s.ringIndex].every(finite))||!Number.isInteger(seed)||!finite(roadWidth)||roadWidth<6||roadWidth>12||!finite(blockInset)||blockInset<20||blockInset>46)throw new RangeError('Settlement fabric requires eight valid outer settlements and supported street dimensions');
 const paths=[],districts=[],roads=[];
 const add=(s,points,kind)=>{const frozen=Object.freeze(points.map(freezePoint));paths.push(Object.freeze({points:frozen,width:roadWidth,kind,closed:false,settlementId:s.id}));for(let i=1;i<frozen.length;i++){const a=frozen[i-1],b=frozen[i],length=span(a,b);if(length<8)throw new RangeError('Settlement fabric road segment is too short');roads.push(Object.freeze({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,length,width:roadWidth,yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),kind,settlementId:s.id}));}};
 for(let i=0;i<settlements.length;i++){
  const s=settlements[i],angle=Math.atan2(s.z,s.x),rx=Math.cos(angle),rz=Math.sin(angle),tx=-rz,tz=rx,point=(u,v)=>[s.x+rx*u+tx*v,s.z+rz*u+tz*v],jitter=((Math.imul(seed+i*977,2654435761)>>>0)/4294967296-.5)*8;
  add(s,[point(-92,0),point(92,0)],'settlement-main-street');
  for(const u of [-1,1])for(const v of [-1,1])add(s,[point(u*92,0),point(u*95,v*70)],'settlement-gateway');
  add(s,[point(-92,-blockInset),point(92,-blockInset)],'settlement-cross-street');
  add(s,[point(-92,blockInset),point(92,blockInset)],'settlement-cross-street');
  add(s,[point(jitter,-blockInset),point(jitter,blockInset)],'settlement-market-lane');
  for(const [u,v,id,kind,name] of [[-48,-48,'residential','residential','RESIDENTIAL QUARTER'],[48,-48,'market','market','MARKET STREET'],[-48,48,'workshop','workshop','WORKSHOP ROW'],[48,48,'farmstead','farmstead','OUTER FARMSTEAD']]){
   const [x,z]=point(u,v);districts.push(Object.freeze({id:s.id+'-'+id,name:s.name+' · '+name,kind,x,z,settlementId:s.id,ringIndex:i}));
  }
 }
 return Object.freeze({paths:Object.freeze(paths),roads:Object.freeze(roads),districts:Object.freeze(districts),settlementCount:settlements.length,streetCount:paths.length,roadSegmentCount:roads.length,districtCount:districts.length});
}
