// Deterministic property fencing and entrance posts for residential and farmstead lots.
const finite=Number.isFinite;
export function createOpenWorldPropertyFencePlan(buildings,{maxLots=180,gateWidth=4.8,postHeight=1.35,railHeight=.12,railLevels=[.42,1.05],residentialSetback=5.5,farmsteadSetback=9,maxRailSpan=4}={}){
 if(!Array.isArray(buildings)||![gateWidth,postHeight,railHeight,residentialSetback,farmsteadSetback,maxRailSpan,...railLevels].every(finite)||gateWidth<3||gateWidth>7||postHeight<1||postHeight>2.2||railHeight<.06||railHeight>.2||residentialSetback<3||residentialSetback>12||farmsteadSetback<5||farmsteadSetback>18||maxRailSpan<2||maxRailSpan>6||!Array.isArray(railLevels)||railLevels.length!==2||!Number.isInteger(maxLots)||maxLots<0||maxLots>400)throw new RangeError('Property fence settings are invalid');
 const posts=[],rails=[],gates=[];
 const point=(b,along,side)=>({x:b.x+along*Math.sin(b.yaw)+side*Math.cos(b.yaw),z:b.z+along*Math.cos(b.yaw)-side*Math.sin(b.yaw)});
 const addPost=(b,along,side,kind)=>posts.push(Object.freeze({...point(b,along,side),yaw:b.yaw,height:postHeight,kind,districtId:b.districtId}));
 const addRun=(b,start,end,fixed,orientation)=>{
  const span=end-start,count=Math.max(1,Math.ceil(span/maxRailSpan)),step=span/count;
  for(let i=0;i<=count;i++){const p=start+i*step;addPost(b,orientation==='front-back'?p:fixed,orientation==='front-back'?fixed:p,i===0||i===count?'corner':'intermediate');}
  for(let i=0;i<count;i++){const p=start+(i+.5)*step,at=point(b,orientation==='front-back'?p:fixed,orientation==='front-back'?fixed:p);rails.push(Object.freeze({...at,yaw:b.yaw+(orientation==='side'?Math.PI/2:0),length:step,height:railHeight,levels:railLevels,kind:b.kind,districtId:b.districtId}));}
 };
 let lotCount=0;
 for(const b of buildings){if(lotCount>=maxLots)break;if(!b||!['residential','farmstead'].includes(b.kind)||![b.x,b.z,b.yaw,b.width,b.depth].every(finite)||b.width<=0||b.depth<=0)continue;
  const setback=b.kind==='farmstead'?farmsteadSetback:residentialSetback,w=b.width+setback*2,d=b.depth+setback*2,halfW=w/2,halfD=d/2,gate=Math.min(gateWidth,w*.42),halfGate=gate/2;
  addRun(b,-halfW,halfW,-halfD,'front-back');
  addRun(b,-halfW,-halfGate,halfD,'front-back');addRun(b,halfGate,halfW,halfD,'front-back');
  addRun(b,-halfD,halfD,-halfW,'side');addRun(b,-halfD,halfD,halfW,'side');
  addPost(b,-halfGate,halfD,'gate');addPost(b,halfGate,halfD,'gate');
  const hinge=point(b,-halfGate,halfD-gate*.5);gates.push(Object.freeze({...point(b,0,halfD),yaw:b.yaw,width:gate,leafX:hinge.x,leafZ:hinge.z,leafYaw:b.yaw+Math.PI/2,kind:b.kind,districtId:b.districtId}));
  lotCount++;
 }
 return Object.freeze({posts:Object.freeze(posts),rails:Object.freeze(rails),gates:Object.freeze(gates),lotCount,postCount:posts.length,railCount:rails.length,truncated:lotCount>=maxLots});
}
