// Deterministic property fencing and entrance posts for residential and farmstead lots.
const finite=Number.isFinite;
export function createOpenWorldPropertyFencePlan(buildings,{maxLots=180,gateWidth=4.8,postHeight=1.35,railHeight=.12,railLevels=[.42,1.05],residentialSetback=5.5,farmsteadSetback=9}={}){
 if(!Array.isArray(buildings)||![gateWidth,postHeight,railHeight,residentialSetback,farmsteadSetback,...railLevels].every(finite)||gateWidth<3||gateWidth>7||postHeight<1||postHeight>2.2||railHeight<.06||railHeight>.2||residentialSetback<3||residentialSetback>12||farmsteadSetback<5||farmsteadSetback>18||!Array.isArray(railLevels)||railLevels.length!==2||!Number.isInteger(maxLots)||maxLots<0||maxLots>400)throw new RangeError('Property fence settings are invalid');
 const posts=[],rails=[],gates=[];
 const addPost=(b,along,side,kind)=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw);posts.push(Object.freeze({x:b.x+along*s+side*c,z:b.z+along*c-side*s,yaw:b.yaw,height:postHeight,kind,districtId:b.districtId}));};
 const addRail=(b,along,side,length,orientation)=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw);rails.push(Object.freeze({x:b.x+along*s+side*c,z:b.z+along*c-side*s,yaw:b.yaw+(orientation==='side'?Math.PI/2:0),length,height:railHeight,levels:railLevels,kind:b.kind,districtId:b.districtId}));};
 let lotCount=0;
 for(const b of buildings){if(lotCount>=maxLots)break;if(!b||!['residential','farmstead'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth].every(finite)||b.width<=0||b.depth<=0)continue;
  const setback=b.kind==='farmstead'?farmsteadSetback:residentialSetback,w=b.width+setback*2,d=b.depth+setback*2,halfW=w/2,halfD=d/2,gate=Math.min(gateWidth,w*.42),halfGate=gate/2;
  for(const side of [-1,1]){addPost(b,-halfW,side*halfD,'corner');addPost(b,halfW,side*halfD,'corner');addRail(b,0,side*halfD,w,'front-back');}
  for(const along of [-halfW,halfW]){addRail(b,along,0,d,'side');addPost(b,along,0,'side-mid');}
  addRail(b,-(halfW+halfGate)/2,halfD,(w-gate)/2,'front-back');
  addRail(b,(halfW+halfGate)/2,halfD,(w-gate)/2,'front-back');
  addPost(b,-halfGate,halfD,'gate');addPost(b,halfGate,halfD,'gate');
  gates.push(Object.freeze({x:b.x,z:b.z,yaw:b.yaw,width:gate,kind:b.kind,districtId:b.districtId}));
  lotCount++;
 }
 return Object.freeze({posts:Object.freeze(posts),rails:Object.freeze(rails),gates:Object.freeze(gates),lotCount,postCount:posts.length,railCount:rails.length,truncated:lotCount>=maxLots});
}
