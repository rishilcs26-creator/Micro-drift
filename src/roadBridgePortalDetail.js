// Build 551: engineered bridge portal truss details.
// Adds overhead-only bracing and destination identity without narrowing the vehicle envelope.
const finite=Number.isFinite;
export function createBridgePortalDetailPlan(bridges,{clearance=5.2,accent=0xe4c58a}={}){
 if(!Array.isArray(bridges))throw new TypeError('Bridge plans are required');
 if(!finite(clearance)||clearance<4||!Number.isFinite(accent))throw new RangeError('Bridge portal detail settings are invalid');
 const members=[];
 for(const bridge of bridges){
  if(!bridge||![bridge.x,bridge.z,bridge.yaw,bridge.width,bridge.span,bridge.supportOffset].every(finite)||bridge.width<=0||bridge.span<=bridge.width||bridge.supportOffset<=bridge.width*.5)continue;
  const lowerY=clearance+.34,upperY=clearance+1.02,midY=(lowerY+upperY)*.5;
  const braceLength=Math.hypot(bridge.supportOffset,upperY-lowerY),braceAngle=Math.atan2(upperY-lowerY,bridge.supportOffset);
  const add=(width,height,depth,x,y,z,rz=0,kind='steel')=>{const verticalHalf=(Math.abs(width*Math.sin(rz))+Math.abs(height*Math.cos(rz)))*.5;members.push(Object.freeze({width,height,depth,x,y,z,yaw:bridge.yaw,rz,kind,minY:y-verticalHalf}));};
  add(bridge.span,.18,.2,bridge.x,upperY,bridge.z,0,'steel');
  add(.16,upperY-lowerY,.16,bridge.x-bridge.supportOffset*.5,midY,bridge.z,0,'steel');
  add(.16,upperY-lowerY,.16,bridge.x+bridge.supportOffset*.5,midY,bridge.z,0,'steel');
  add(braceLength,.14,.16,bridge.x-bridge.supportOffset*.5,midY,bridge.z,braceAngle,'steel');
  add(braceLength,.14,.16,bridge.x+bridge.supportOffset*.5,midY,bridge.z,-braceAngle,'steel');
  add(Math.min(2.4,bridge.span*.34),.34,.12,bridge.x,upperY+.12,bridge.z,0,'accent');
 }
 return Object.freeze(members);
}
export function buildBridgePortalDetails({bridges,clearance=5.2,accent=0xe4c58a,addBox,mat}){
 if(typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Bridge portal details require box and material factories');
 const plan=createBridgePortalDetailPlan(bridges,{clearance,accent});
 if(!plan.length)return 0;
 const steel=mat(0x46545b,.46,.68),marker=mat(accent,.38,.28);
 for(const member of plan)addBox(member.width,member.height,member.depth,member.kind==='accent'?marker:steel,member.x,member.y,member.z,0,member.yaw,member.rz);
 return plan.length;
}
