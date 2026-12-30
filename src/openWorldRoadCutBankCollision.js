// Horizontal collision boundaries for the generated road-cut bank toe and crest.
const finite=Number.isFinite;
export function createOpenWorldRoadCutBankColliders(plan,{radius=.42,maxBanks=16,maxSegments=512}={}){
 if(!plan||!Array.isArray(plan.positions)||!Array.isArray(plan.banks))throw new TypeError('Road-cut geometry plan is required');
 if(!finite(radius)||radius<=0||!Number.isInteger(maxBanks)||maxBanks<0||maxBanks>32||!Number.isInteger(maxSegments)||maxSegments<0||maxSegments>1024)throw new RangeError('Road-cut collision settings are invalid');
 const segments=[];
 const point=(index)=>{const offset=index*3;return {x:plan.positions[offset],z:plan.positions[offset+2]};};
 for(const bank of plan.banks.slice(0,maxBanks)){
  if(!bank||!Number.isInteger(bank.vertexStart)||!Number.isInteger(bank.vertexCount)||bank.vertexStart<0||bank.vertexCount<6||bank.vertexCount%3!==0)continue;
  const stations=bank.vertexCount/3;
  const first=bank.vertexStart,last=first+(stations-1)*3;
  for(let station=0;station<stations-1;station++){
   const a=bank.vertexStart+station*3,b=a+3;
   for(const edge of [0,2]){
    if(segments.length>=maxSegments)break;
    const p1=point(a+edge),p2=point(b+edge);
    if(![p1.x,p1.z,p2.x,p2.z].every(finite))continue;
    segments.push(Object.freeze({x1:p1.x,z1:p1.z,x2:p2.x,z2:p2.z,radius,kind:edge===0?'road-cut-bank-toe':'road-cut-bank-crest'}));
   }
  }
  if(segments.length+2<=maxSegments){
   const innerStart=point(first),outerStart=point(first+2),innerEnd=point(last),outerEnd=point(last+2);
   for(const [a,b] of [[innerStart,outerStart],[innerEnd,outerEnd]]){
    if([a.x,a.z,b.x,b.z].every(finite))segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius,kind:'road-cut-bank-end'}));
   }
  }
  if(segments.length>=maxSegments)break;
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
