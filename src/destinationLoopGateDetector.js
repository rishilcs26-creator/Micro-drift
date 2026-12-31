/** Direction-aware outbound gate crossing detector for destination loop transitions. */
export function createDestinationLoopGateDetector({triggerDistance=42,minOutwardStep=.15,cooldownMs=1800}={}) {
 if (![triggerDistance,minOutwardStep,cooldownMs].every(Number.isFinite)||triggerDistance<=0||minOutwardStep<0||cooldownMs<0) throw new RangeError('Invalid loop gate detector settings');
 let previous=null,lastAt=-Infinity,latched=null;
 function reset(){previous=null;latched=null;}
 function update({mapId,position,outboundGate,nextMapId,now=0,enabled=true}={}) {
  if(!enabled){reset();return null;}
  if(typeof mapId!=='string'||typeof nextMapId!=='string'||![position?.x,position?.z,outboundGate?.x,outboundGate?.z,now].every(Number.isFinite))return null;
  const dx=position.x-outboundGate.x,dz=position.z-outboundGate.z,distance=Math.hypot(dx,dz),gateLength=Math.hypot(outboundGate.x,outboundGate.z),key=mapId+'>'+nextMapId;
  if(gateLength<1)return null;
  if(distance>triggerDistance*2){if(latched===key)latched=null;previous={x:position.x,z:position.z};return null;}
  const prior=previous;previous={x:position.x,z:position.z};
  if(!prior||distance>triggerDistance||latched===key||now-lastAt<cooldownMs)return null;
  const sx=position.x-prior.x,sz=position.z-prior.z,step=Math.hypot(sx,sz);
  if(step<minOutwardStep||distance<.01)return null;
  const alignment=(sx*outboundGate.x+sz*outboundGate.z)/(step*gateLength);if(alignment<.35)return null;
  latched=key;lastAt=now;
  return Object.freeze({fromMapId:mapId,toMapId:nextMapId,gate:'outbound',position:Object.freeze({x:position.x,z:position.z}),outwardAlignment:alignment,at:now});
 }
 return Object.freeze({update,reset});
}