// Deterministic passenger information panels paired with settlement bus shelters.
// Route labels are visual wayfinding only; no timetable or live transit service is simulated.
const finite=Number.isFinite;
export function createSettlementTransitInformationPlan(shelters,{maxSigns=32,width=.62,height=.78,frontOffset=.075}={}){
 if(!Array.isArray(shelters)||!Number.isInteger(maxSigns)||maxSigns<0||maxSigns>96||![width,height,frontOffset].every(finite)||width<.45||width>1||height<.6||height>1.2||frontOffset<.02||frontOffset>.2)throw new RangeError('Transit information sign settings are invalid');
 const signs=[];
 for(let i=0;i<shelters.length&&signs.length<maxSigns;i++){
  const shelter=shelters[i];
  if(!shelter||![shelter.x,shelter.z,shelter.yaw,shelter.roofWidth,shelter.roofDepth,shelter.poleHeight].every(finite)||shelter.roofWidth<3||shelter.roofDepth<1.4||shelter.poleHeight<2.3)continue;
  const ordinal=signs.length+1,routeNumber=String(ordinal).padStart(2,'0');
  signs.push(Object.freeze({shelterIndex:i,atlasIndex:signs.length,x:shelter.x+Math.sin(shelter.yaw)*frontOffset,z:shelter.z+Math.cos(shelter.yaw)*frontOffset,yaw:shelter.yaw,width,height,centerHeight:shelter.poleHeight-.55,stopCode:'ST'+routeNumber,routeCode:'R'+routeNumber,destination:'LOCAL LOOP',kindTag:'settlement-transit-information'}));
 }
 return Object.freeze({signs:Object.freeze(signs),signCount:signs.length,truncated:signs.length===maxSigns&&shelters.length>signs.length});
}
