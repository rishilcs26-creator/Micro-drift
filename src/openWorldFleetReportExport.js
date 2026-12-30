const cloneJson=(value,label)=>{try{return JSON.parse(JSON.stringify(value));}catch{throw new TypeError(label+' must contain JSON-serializable data');}};
export function createOpenWorldFleetExportPacket(fleetReport,{generatedAt=new Date().toISOString()}={}){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw new RangeError('generatedAt must be a valid timestamp');
 const snapshot=cloneJson(fleetReport,'Fleet report');
 const history=snapshot.history&&typeof snapshot.history==='object'&&!Array.isArray(snapshot.history)?snapshot.history:{};
 const mapIds=Object.keys(history).sort();
 const currentMapId=snapshot.current?.mapId??null;
 if(currentMapId&&!mapIds.includes(currentMapId))mapIds.push(currentMapId);
 return {format:'macro-drift-autonomous-qa-fleet',schemaVersion:1,generatedAt,source:'browser-local-storage-and-live-in-memory-fleet',summary:{mapCount:mapIds.length,mapIds:mapIds.sort(),hasCurrent:!!snapshot.current},fleet:snapshot};
}
export function serializeOpenWorldFleetExportPacket(packet){
 if(!packet||packet.format!=='macro-drift-autonomous-qa-fleet'||packet.schemaVersion!==1)throw new TypeError('Unsupported QA fleet export packet');
 return JSON.stringify(packet,null,2);
}
