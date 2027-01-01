// Bounded decorative irrigation channels along cultivated farm-field edges.
const finite=Number.isFinite;
export function createOpenWorldFarmIrrigationPlan(fields,{maxChannels=8,edgeOffset=.72,width=.46,waterWidth=.22,minimumLength=18}={}){
 if(!Array.isArray(fields)||!Number.isInteger(maxChannels)||maxChannels<0||maxChannels>32||
  ![edgeOffset,width,waterWidth,minimumLength].every(finite)||edgeOffset<.3||edgeOffset>1.5||
  width<.25||width>.8||waterWidth<.1||waterWidth>.4||waterWidth>=width||minimumLength<12||minimumLength>48)
  throw new RangeError('Farm irrigation settings are invalid');
 const channels=[];
 for(let fieldIndex=0;fieldIndex<fields.length&&channels.length<maxChannels;fieldIndex++){
  const field=fields[fieldIndex];
  if(!field||![field.x,field.z,field.yaw,field.width,field.depth].every(finite)||
   field.width<18||field.depth<minimumLength)continue;
  for(const side of [-1,1]){
   if(channels.length>=maxChannels)break;
   channels.push(Object.freeze({fieldIndex,side,x:field.x,z:field.z,yaw:field.yaw,
    across:side*(field.width*.5-edgeOffset),length:field.depth*.86,width,waterWidth,
    kindTag:'farm-field-irrigation-channel'}));
  }
 }
 return Object.freeze({channels:Object.freeze(channels),channelCount:channels.length,
  truncated:channels.length===maxChannels&&fields.length*2>channels.length});
}
