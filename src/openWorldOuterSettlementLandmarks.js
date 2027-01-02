// Eight outer settlements receive a distinct, road-facing civic landmark.
// Geometry is emitted as bounded static box components and terrain-aligned by the renderer.
const finite=Number.isFinite;
const PROFILES=Object.freeze({
 garage:Object.freeze({name:'SERVICE DEPOT',base:0x575d60,accent:0xe0a84c,metal:0x28343a}),
 tower:Object.freeze({name:'CLOCKTOWER',base:0x827a6b,accent:0xd5b36b,metal:0x394047}),
 garden:Object.freeze({name:'GARDEN PERGOLA',base:0x536b4b,accent:0xb5a56a,metal:0x3e4b3d}),
 stunt:Object.freeze({name:'STUNT GATE',base:0x555b62,accent:0xd85d3e,metal:0x252d35})
});
const part=(x,y,z,width,height,length,role='base',yawOffset=0)=>({x,y,z,width,height,length,role,yawOffset});
const COMPONENTS=Object.freeze({
 garage:Object.freeze([
  part(0,.16,0,8.2,.32,5.8),part(0,4.05,-2.25,8.5,.3,5.9,'accent'),
  part(-3.55,2.1,-2.25,.24,4.1,.24,'metal'),part(3.55,2.1,-2.25,.24,4.1,.24,'metal'),
  part(-3.55,2.1,2.25,.24,4.1,.24,'metal'),part(3.55,2.1,2.25,.24,4.1,.24,'metal'),
  part(0,2.7,-3.75,1.25,5.4,.42,'accent'),part(0,5.65,-3.78,2.1,.72,.48,'metal'),part(0,2.85,-4.05,2.65,1.05,.16,'sign')
 ]),
 tower:Object.freeze([
  part(0,4.5,0,4.2,9,4.2),part(0,7.5,0,4.8,.72,4.8,'accent'),
  part(0,9.15,0,5.4,.42,5.4,'metal'),part(0,10.55,0,.48,2.4,.48,'accent'),
  part(0,6.55,-2.16,1.25,1.25,.16,'metal'),part(0,6.55,2.16,1.25,1.25,.16,'metal'),
  part(-2.16,6.55,0,.16,1.25,1.25,'metal'),part(2.16,6.55,0,.16,1.25,1.25,'metal'),part(0,4.65,-2.22,2.6,1.05,.14,'sign')
 ]),
 garden:Object.freeze([
  part(-4,.28,0,1.65,.56,5.4,'accent'),part(4,.28,0,1.65,.56,5.4,'accent'),
  part(-2.8,1.7,-2.1,.2,3.4,.2,'metal'),part(2.8,1.7,-2.1,.2,3.4,.2,'metal'),
  part(-2.8,1.7,2.1,.2,3.4,.2,'metal'),part(2.8,1.7,2.1,.2,3.4,.2,'metal'),
  part(0,3.45,-2.1,5.9,.22,.24,'accent'),part(0,3.45,2.1,5.9,.22,.24,'accent'),
  part(-2.1,3.45,0,.22,.22,4.2,'accent'),part(0,3.45,0,.22,.22,4.2,'accent'),part(2.1,3.45,0,.22,.22,4.2,'accent'),part(0,2.15,-2.28,2.5,.92,.14,'sign')
 ]),
 stunt:Object.freeze([
  part(-4,3.25,0,.9,6.5,1.1,'metal'),part(4,3.25,0,.9,6.5,1.1,'metal'),
  part(0,6.45,0,9,.72,1.25,'accent'),part(-4,.22,0,1.8,.44,2,'base'),
  part(4,.22,0,1.8,.44,2,'base'),part(-5.7,1.25,0,.62,2.5,.62,'accent'),
  part(5.7,1.25,0,.62,2.5,.62,'accent'),part(0,4.75,-.72,3.1,1.05,.16,'sign')
 ])
});
export function createOpenWorldOuterSettlementLandmarkPlan(settlements=[],{maxLandmarks=8}={}){
 if(!Array.isArray(settlements))throw new TypeError('Outer settlements must be an array');
 if(!Number.isInteger(maxLandmarks)||maxLandmarks<1||maxLandmarks>8)throw new RangeError('Outer settlement landmark cap must be between one and eight');
 if(settlements.length>maxLandmarks)throw new RangeError('Outer settlement landmark plan exceeds its hard cap');
 const ids=new Set(),landmarks=[],components=[];
 for(const settlement of settlements){
  if(!settlement||typeof settlement.id!=='string'||!settlement.id||![settlement.x,settlement.z].every(finite))throw new TypeError('Outer settlement identity and finite position are required');
  if(ids.has(settlement.id))throw new Error('Outer settlement landmark IDs must be unique');
  ids.add(settlement.id);
  const profile=PROFILES[settlement.kind];
  if(!profile)throw new RangeError('Unsupported outer settlement landmark kind: '+String(settlement.kind));
  const yaw=Math.atan2(-settlement.x,-settlement.z),sin=Math.sin(yaw),cos=Math.cos(yaw);
  const landmarkComponents=COMPONENTS[settlement.kind].map((item,index)=>{
   const x=settlement.x+cos*item.x+sin*item.z,z=settlement.z-sin*item.x+cos*item.z;
   const component=Object.freeze({settlementId:settlement.id,landmarkName:profile.name,index,x,z,yaw:yaw+item.yawOffset,width:item.width,height:item.height,length:item.length,yOffset:item.y,role:item.role,color:item.role==='accent'?profile.accent:item.role==='metal'?profile.metal:profile.base});
   components.push(component);return component;
  });
  landmarks.push(Object.freeze({id:'landmark-'+settlement.id,settlementId:settlement.id,name:profile.name,kind:settlement.kind,x:settlement.x,z:settlement.z,yaw,componentCount:landmarkComponents.length,components:Object.freeze(landmarkComponents)}));
 }
 return Object.freeze({landmarks:Object.freeze(landmarks),components:Object.freeze(components),landmarkCount:landmarks.length,componentCount:components.length,truncated:false});
}
