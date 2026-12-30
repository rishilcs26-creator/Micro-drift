const cloneJson=(value,label)=>{try{return JSON.parse(JSON.stringify(value));}catch{throw new TypeError(label+' must contain JSON-serializable data');}};
export function createOpenWorldFleetExportPacket(fleetReport,{generatedAt=new Date().toISOString()}={}){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw new RangeError('generatedAt must be a valid timestamp');
 const snapshot=cloneJson(fleetReport,'Fleet report');
 const history=snapshot.history&&typeof snapshot.history==='object'&&!Array.isArray(snapshot.history)?snapshot.history:{};
 const mapAudits=snapshot.mapAudits&&typeof snapshot.mapAudits==='object'?snapshot.mapAudits:{};
 const mapIds=[...new Set([...Object.keys(history),...Object.keys(mapAudits)])].sort();
 const currentMapId=snapshot.current?.mapId??null;
 if(currentMapId&&!mapIds.includes(currentMapId))mapIds.push(currentMapId);
 return {format:'macro-drift-autonomous-qa-fleet',schemaVersion:1,generatedAt,source:'browser-local-storage-and-live-in-memory-fleet',summary:{mapCount:mapIds.length,mapIds:mapIds.sort(),hasCurrent:!!snapshot.current},fleet:snapshot};
}
export function serializeOpenWorldFleetExportPacket(packet){
 if(!packet||packet.format!=='macro-drift-autonomous-qa-fleet'||packet.schemaVersion!==1)throw new TypeError('Unsupported QA fleet export packet');
 return JSON.stringify(packet,null,2);
}

const displayMetric=(value,suffix='')=>Number.isFinite(value)?value+suffix:'not recorded';
export function formatOpenWorldFleetSummary(fleetReport){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 const rows=[],current=fleetReport.current||null,history=fleetReport.history&&typeof fleetReport.history==='object'&&!Array.isArray(fleetReport.history)?fleetReport.history:{};
 const formatMap=(report,label)=>{
  if(!report||typeof report!=='object')return;
  const coverage=report.coverage||{},performance=report.performance||{};
  rows.push(label+' — '+(report.mapId||'unknown map'));
  rows.push('  Agents: '+displayMetric(report.agentCount)+' | Runtime: '+displayMetric(report.elapsedSeconds,' s')+' | Samples: '+displayMetric(report.totalSamples??report.sampleCount));
  rows.push('  Coverage: '+displayMetric(coverage.percent,'%')+' ('+displayMetric(coverage.visitedCells)+' / '+displayMetric(coverage.totalCells)+' cells visited)');
  rows.push('  Incidents: collisions '+displayMetric(report.collisionEvents)+', impacts '+displayMetric(report.impactEvents)+', stuck '+displayMetric(report.stuckEvents)+', off-route '+displayMetric(report.offRouteEvents));
  rows.push('  Recovery: '+displayMetric(report.recoveryEvents)+' actions, '+displayMetric(report.recoverySuccessEvents)+' successful rejoins, '+displayMetric(report.recoveryFailureEvents)+' failures, '+displayMetric(report.unreachableAgents)+' unreachable agents');
  const slipDegrees=Number.isFinite(report.maxSlipAngleDegrees)?report.maxSlipAngleDegrees:Number.isFinite(report.maxSlipAngle)?Number((report.maxSlipAngle*180/Math.PI).toFixed(2)):undefined;
  rows.push('  Driving: mean speed '+displayMetric(report.meanSpeed)+' m/s, max slip '+displayMetric(slipDegrees)+'°, max deviation '+displayMetric(report.maxDeviation)+' m');
  const visitCounts=Array.isArray(coverage.visitCounts)?coverage.visitCounts:[];
  const peakCellVisits=visitCounts.reduce((peak,value)=>Number.isFinite(value)?Math.max(peak,value):peak,0);
  if(Number.isFinite(report.processedPhysicsSteps))rows.push('  Coverage activity: '+displayMetric(report.processedPhysicsSteps)+' physics steps; peak cell visits '+displayMetric(peakCellVisits));
  rows.push('  Fleet cost: mean update '+displayMetric(performance.meanFrameUpdateMs,' ms')+', peak update '+displayMetric(performance.maxFrameUpdateMs,' ms')+' (budget '+displayMetric(performance.budgetMs,' ms')+'), last frame '+displayMetric(performance.lastFrameTimeMs,' ms')+' (target '+displayMetric(performance.targetFrameMs,' ms')+')');
  const phases=performance.phaseTimings||{};
  if(Object.keys(phases).length||Number.isFinite(performance.snapshotMs))rows.push('  Cost breakdown: scheduler '+displayMetric(phases.scheduler?.lastMs,' ms')+', car physics '+displayMetric(phases.physics?.lastMs,' ms')+', vehicle snapshot '+displayMetric(phases.vehicleSnapshot?.lastMs,' ms')+', report snapshot '+displayMetric(performance.snapshotMs,' ms'));
  const surfaceStats=Array.isArray(report.surfaceStats)?[...report.surfaceStats].sort((a,b)=>(b.maxSlipAngleDegrees??b.maxSlipAngle??0)-(a.maxSlipAngleDegrees??a.maxSlipAngle??0)).slice(0,3):[];
  if(surfaceStats.length)rows.push('  Surface extremes: '+surfaceStats.map(s=>s.surface+' '+displayMetric(s.samples)+' samples, mean/max slip '+displayMetric(s.meanSlipAngleDegrees??s.meanSlipAngle)+'°/'+displayMetric(s.maxSlipAngleDegrees??s.maxSlipAngle)+'°, max wheel slip '+displayMetric(s.maxWheelSlipRatio)).join('; '));
  const mapAudits=fleetReport.mapAudits&&typeof fleetReport.mapAudits==='object'?fleetReport.mapAudits:{};
  const auditedMaps=Object.keys(mapAudits).sort();
  if(auditedMaps.length){rows.push('WORLD AUDITS BY MAP');for(const mapId of auditedMaps){const audit=mapAudits[mapId]||{},grade=audit.roadGradeAudit||{},network=audit.roadNetworkAudit||{},corridor=audit.roadCorridorAudit||{},water=audit.waterNetworkAudit||{};rows.push('  '+mapId+': roads '+displayMetric(network.roadCount)+' / '+displayMetric(network.componentCount)+' components, grade violations '+displayMetric(grade.violationCount??grade.violations?.length??0)+', corridor transitions '+displayMetric(corridor.steepTransitionCount??corridor.steepTransitions??0)+'; water '+displayMetric(water.pathCount)+' paths, '+displayMetric(water.violationCount)+' violations, '+displayMetric(water.uphillSegmentCount)+' uphill segments, '+displayMetric(water.waterfallCandidates)+' waterfall candidates');}}
  const agentRows=Array.isArray(report.agents)?report.agents:[];
  const lastEvents=new Map();
  for(const event of Array.isArray(report.incidents)?report.incidents:[])if(event?.vehicleId&&['collision','impact','stuck','off-route','recovery-failed','unreachable'].includes(event.type))lastEvents.set(event.vehicleId,event);
  const trouble=agentRows.filter(a=>(a.collisionEvents||0)+(a.impactEvents||0)+(a.stuckEvents||0)+(a.offRouteEvents||0)+(a.recoveryFailures||0)>0).sort((a,b)=>((b.collisionEvents||0)+(b.impactEvents||0)+(b.stuckEvents||0)+(b.offRouteEvents||0)+(b.recoveryFailures||0))-((a.collisionEvents||0)+(a.impactEvents||0)+(a.stuckEvents||0)+(a.offRouteEvents||0)+(a.recoveryFailures||0))).slice(0,3);
  if(trouble.length)rows.push('  Trouble spots: '+trouble.map(a=>{const e=lastEvents.get(a.id);const position=e&&Number.isFinite(e.x)&&Number.isFinite(e.z)?'; last ('+e.x.toFixed(1)+', '+e.z.toFixed(1)+')'+(e.surface?' '+e.surface:''):'';return a.id+' ('+(a.collisionEvents||0)+' collisions, '+(a.stuckEvents||0)+' stuck, '+(a.offRouteEvents||0)+' off-route, '+(a.recoveryFailures||0)+' failed recoveries'+position+')';}).join('; '));
  if(report.execution){const rtt=report.execution.workerRoundTripMs||{};rows.push('  Execution: '+(report.execution.mode||'unknown')+' | pending '+displayMetric(report.execution.pendingSeconds,' s')+' | dropped '+displayMetric(report.execution.droppedSeconds,' s')+' | worker RTT last/mean/max '+displayMetric(rtt.lastMs,' ms')+'/'+displayMetric(rtt.meanMs,' ms')+'/'+displayMetric(rtt.maxMs,' ms')+' ('+displayMetric(rtt.samples)+' samples)');}
  const warnings=[];
  if(Number.isFinite(coverage.percent)&&coverage.percent<100)warnings.push('coverage incomplete');
  if((report.engineErrors||0)>0)warnings.push('engine errors present');
  if((report.nonFiniteFrames||0)>0)warnings.push('non-finite physics frames present');
  if((report.recoveryFailureEvents||0)>0)warnings.push('recovery failures need review');
  if((report.unreachableAgents||0)>0)warnings.push('unreachable agents need review');
  if(Number.isFinite(performance.maxFrameUpdateMs)&&Number.isFinite(performance.budgetMs)&&performance.maxFrameUpdateMs>performance.budgetMs)warnings.push('peak fleet update exceeded its time budget');
  if(Number.isFinite(report.execution?.droppedSeconds)&&report.execution.droppedSeconds>0)warnings.push('worker frame backlog exceeded its queue limit');
  if(report.execution?.mode==='main-thread-fallback')warnings.push('worker unavailable; fleet is running on the main thread');
  if(Number.isFinite(fleetReport.waterNetworkAudit?.violationCount)&&fleetReport.waterNetworkAudit.violationCount>0)warnings.push('mountain stream flow needs hydrology review');
  rows.push('  Review flags: '+(warnings.length?warnings.join('; '):'none detected in recorded metrics'));
  rows.push('');
 };
 rows.push('MACRO DRIFT — AUTONOMOUS QA FLEET SUMMARY');
 rows.push('Snapshot: '+new Date().toISOString());
 rows.push('This is a summary of recorded browser telemetry, not proof of unvisited areas or a target-PC benchmark.');
 rows.push('');
 if(current)formatMap(current,'ACTIVE MAP');
 const currentId=current?.mapId;
 const historyEntries=Object.entries(history).filter(([id,report])=>id!==currentId&&report&&typeof report==='object').sort(([a],[b])=>a.localeCompare(b));
 for(const [id,report] of historyEntries)formatMap(report,'SAVED MAP');
 if(!current&&!historyEntries.length)rows.push('No fleet telemetry has been recorded yet. Run an open-world map and allow the invisible QA fleet to collect samples.');
 const audits=[['Road grade audit',fleetReport.roadGradeAudit,report=> 'roads '+displayMetric(report.roadCount)+', violations '+displayMetric(report.violationCount)+', max longitudinal grade '+displayMetric(report.maximumLongitudinalGrade)],['Road network audit',fleetReport.roadNetworkAudit,report=>JSON.stringify(report)],['Road corridor audit',fleetReport.roadCorridorAudit,report=>'roads '+displayMetric(report.roadCount)+', steep transitions '+displayMetric(report.steepTransitionCount)+', max lateral grade '+displayMetric(report.maxLateralGrade)+(report.worstTransition?'; worst hotspot road '+report.worstTransition.roadIndex+', '+report.worstTransition.side+' side at ('+report.worstTransition.to.x.toFixed(1)+', '+report.worstTransition.to.z.toFixed(1)+')':'')],['Water flow audit',fleetReport.waterNetworkAudit,report=>'paths '+displayMetric(report.pathCount)+', uphill segments '+displayMetric(report.uphillSegmentCount)+', max reverse grade '+displayMetric(report.maxUphillGrade)+', violations '+displayMetric(report.violationCount)]];
 const available=audits.filter(([,report])=>report&&typeof report==='object');
 if(available.length){rows.push('WORLD ENVIRONMENT AUDITS');for(const [label,report,describe] of available)rows.push('  '+label+': '+describe(report));}
 const mapAudits=fleetReport.mapAudits&&typeof fleetReport.mapAudits==='object'?fleetReport.mapAudits:{};
 const auditedMapIds=Object.keys(mapAudits).sort();
 if(auditedMapIds.length){rows.push('WORLD AUDITS BY MAP');for(const mapId of auditedMapIds){const a=mapAudits[mapId]||{},grade=a.roadGradeAudit||{},network=a.roadNetworkAudit||{},corridor=a.roadCorridorAudit||{},water=a.waterNetworkAudit||{};rows.push('  '+mapId+': roads '+displayMetric(network.roadCount)+' / '+displayMetric(network.componentCount)+' components, grade violations '+displayMetric(grade.violationCount??grade.violations?.length??0)+', corridor transitions '+displayMetric(corridor.steepTransitionCount??corridor.steepTransitions??0)+'; water '+displayMetric(water.pathCount)+' paths, '+displayMetric(water.violationCount)+' violations, '+displayMetric(water.uphillSegmentCount)+' uphill segments, '+displayMetric(water.waterfallCandidates)+' waterfall candidates, '+displayMetric(water.unroutedCount)+' unrouted');}}
 rows.push('');
 rows.push('To investigate, share this summary together with the full JSON fleet report. Telemetry remains on this device until exported.');
 return rows.join('\n');
}

const collectCompactKeys=(value,keys=new Set())=>{
 if(Array.isArray(value)){for(const item of value)collectCompactKeys(item,keys);return keys;}
 if(value&&typeof value==='object'){for(const [key,item] of Object.entries(value)){keys.add(key);collectCompactKeys(item,keys);}}
 return keys;
};
const packCompactValue=(value,keyIds)=>{
 if(Array.isArray(value)){
  const packed=value.map(item=>packCompactValue(item,keyIds));
  if(packed.length>=8){
   const runs=[];
   for(const item of packed){const previous=runs[runs.length-1];if(previous&&JSON.stringify(previous[0])===JSON.stringify(item))previous[1]++;else runs.push([item,1]);}
   const encoded=['$RLE',runs];
   if(JSON.stringify(encoded).length<JSON.stringify(packed).length)return encoded;
  }
  return packed;
 }
 if(value&&typeof value==='object'){
  const result={};
  for(const [key,item] of Object.entries(value))result[keyIds.get(key)]=packCompactValue(item,keyIds);
  return result;
 }
 return value;
};
const unpackCompactValue=(value,keys)=>{
 if(Array.isArray(value)){if(value[0]==='$RLE'&&Array.isArray(value[1]))return value[1].flatMap(([item,count])=>Array.from({length:count},()=>unpackCompactValue(item,keys)));return value.map(item=>unpackCompactValue(item,keys));}
 if(value&&typeof value==='object'){
  const result={};
  for(const [key,item] of Object.entries(value)){if(!/^\d+$/.test(key))throw new TypeError('Invalid compact QA key index');const name=keys[Number(key)];if(name===undefined)throw new TypeError('Unknown compact QA key index');result[name]=unpackCompactValue(item,keys);}
  return result;
 }
 return value;
};
/** Lossless key-dictionary and run-length encoding; every telemetry value and array element is retained. */
export function createOpenWorldFleetCompactPacket(fleetReport,{generatedAt=new Date().toISOString()}={}){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw new RangeError('generatedAt must be a valid timestamp');
 const keys=[...collectCompactKeys(fleetReport)].sort(),keyIds=new Map(keys.map((key,index)=>[key,String(index)]));
 return {format:'macro-drift-qa-compact',version:1,generatedAt,keys,data:packCompactValue(cloneJson(fleetReport,'Fleet report'),keyIds)};
}
export function serializeOpenWorldFleetCompactPacket(packet){
 if(!packet||packet.format!=='macro-drift-qa-compact'||packet.version!==1||!Array.isArray(packet.keys)||!packet.data)throw new TypeError('Unsupported compact QA fleet packet');
 return JSON.stringify(packet);
}
export function expandOpenWorldFleetCompactPacket(packet){
 if(!packet||packet.format!=='macro-drift-qa-compact'||packet.version!==1||!Array.isArray(packet.keys)||!packet.data)throw new TypeError('Unsupported compact QA fleet packet');
 return unpackCompactValue(packet.data,packet.keys);
}
