import {getOpenWorldMapCompletion} from './openWorldFleetCoverageLedger.js?v=continuous-map-completion-ledger-1';
const cloneJson=(value,label)=>{try{return JSON.parse(JSON.stringify(value));}catch{throw new TypeError(label+' must contain JSON-serializable data');}};
export function createOpenWorldFleetExportPacket(fleetReport,{generatedAt=new Date().toISOString()}={}){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw new RangeError('generatedAt must be a valid timestamp');
 const snapshot=cloneJson(fleetReport,'Fleet report'),history=snapshot.history&&typeof snapshot.history==='object'&&!Array.isArray(snapshot.history)?snapshot.history:{},mapAudits=snapshot.mapAudits&&typeof snapshot.mapAudits==='object'?snapshot.mapAudits:{};
 const mapIds=[...new Set([...Object.keys(history),...Object.keys(mapAudits)])].sort(),currentMapId=snapshot.current?.mapId??null;
 if(currentMapId&&!mapIds.includes(currentMapId))mapIds.push(currentMapId);
 return {format:'macro-drift-autonomous-qa-fleet',schemaVersion:1,generatedAt,source:'browser-local-storage-and-live-in-memory-fleet',summary:{mapCount:mapIds.length,mapIds:mapIds.sort(),hasCurrent:!!snapshot.current},fleet:snapshot};
}
export function serializeOpenWorldFleetExportPacket(packet){
 if(!packet||packet.format!=='macro-drift-autonomous-qa-fleet'||packet.schemaVersion!==1)throw new TypeError('Unsupported QA fleet export packet');
 return JSON.stringify(packet,null,2);
}
const metric=(v,s='')=>Number.isFinite(v)?v+s:'not recorded';
export function formatOpenWorldFleetSummary(fleetReport){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 const rows=[],current=fleetReport.current||null,history=fleetReport.history&&typeof fleetReport.history==='object'&&!Array.isArray(fleetReport.history)?fleetReport.history:{},summaryMapAudits=fleetReport.mapAudits&&typeof fleetReport.mapAudits==='object'?fleetReport.mapAudits:{};
 const formatMap=(report,label)=>{
  if(!report||typeof report!=='object')return;
  const c=report.coverage||{},p=report.performance||{},slip=Number.isFinite(report.maxSlipAngleDegrees)?report.maxSlipAngleDegrees:Number.isFinite(report.maxSlipAngle)?Number((report.maxSlipAngle*180/Math.PI).toFixed(2)):undefined;
  rows.push(label+' — '+(report.mapId||'unknown map'));
  rows.push('  Agents: '+metric(report.agentCount)+' | Runtime: '+metric(report.elapsedSeconds,' s')+' | Samples: '+metric(report.totalSamples??report.sampleCount));
  const completion=getOpenWorldMapCompletion({...report,mapAudits:summaryMapAudits},fleetReport.coverageLedger);
  rows.push('  Coverage this run: '+metric(completion.run.percent,'%')+' ('+metric(completion.run.visitedCells)+' / '+metric(completion.run.totalCells)+' cells)');
  rows.push('  Cumulative observed coverage: '+metric(completion.cumulative.percent,'%')+' ('+metric(completion.cumulative.visitedCells)+' / '+metric(completion.cumulative.totalCells)+' unique cells; '+metric(completion.cumulative.remainingCells)+' remaining across '+metric(completion.cumulative.sessions)+' sessions)');
  rows.push('  Validation completion: '+completion.validation.passed+' / '+completion.validation.required+' gates ('+completion.validation.percent+'%) — '+completion.validation.status);
  rows.push('  Validation gates: '+completion.validation.gates.map(g=>g.label+': '+g.status+(g.status==='pass'?'':' ('+g.detail+')')).join('; '));
  rows.push('  Incidents: collisions '+metric(report.collisionEvents)+', impacts '+metric(report.impactEvents)+', stuck '+metric(report.stuckEvents)+', off-route '+metric(report.offRouteEvents));
  rows.push('  Recovery: '+metric(report.recoveryEvents)+' actions, '+metric(report.recoverySuccessEvents)+' successful rejoins, '+metric(report.recoveryFailureEvents)+' failures, '+metric(report.unreachableAgents)+' unreachable agents');
  rows.push('  Driving: mean speed '+metric(report.meanSpeed)+' m/s, max slip '+metric(slip)+'°, max deviation '+metric(report.maxDeviation)+' m');
  if(Number.isFinite(report.processedPhysicsSteps))rows.push('  Coverage activity: '+metric(report.processedPhysicsSteps)+' physics steps; peak cell visits '+metric((c.visitCounts||[]).reduce((m,v)=>Number.isFinite(v)?Math.max(m,v):m,0)));
  rows.push('  Fleet cost: mean update '+metric(p.meanFrameUpdateMs,' ms')+', peak update '+metric(p.maxFrameUpdateMs,' ms')+' (budget '+metric(p.budgetMs,' ms')+'), last frame '+metric(p.lastFrameTimeMs,' ms')+' (target '+metric(p.targetFrameMs,' ms')+')');
  const phases=p.phaseTimings||{};
  if(Object.keys(phases).length||Number.isFinite(p.snapshotMs))rows.push('  Cost breakdown: scheduler '+metric(phases.scheduler?.lastMs,' ms')+', car physics '+metric(phases.physics?.lastMs,' ms')+', vehicle snapshot '+metric(phases.vehicleSnapshot?.lastMs,' ms')+', report snapshot '+metric(p.snapshotMs,' ms'));
  const surfaces=Array.isArray(report.surfaceStats)?[...report.surfaceStats].sort((a,b)=>(b.maxSlipAngleDegrees??b.maxSlipAngle??0)-(a.maxSlipAngleDegrees??a.maxSlipAngle??0)).slice(0,3):[];
  if(surfaces.length)rows.push('  Surface extremes: '+surfaces.map(s=>s.surface+' '+metric(s.samples)+' samples, mean/max slip angle '+metric(s.meanSlipAngleDegrees??s.meanSlipAngle)+'°/'+metric(s.maxSlipAngleDegrees??s.maxSlipAngle)+'°, max traction-demand ratio '+metric(s.maxTractionDemandRatio??s.maxWheelSlipRatio)).join('; '));
  if(surfaces.length)rows.push('  Traction-demand ratio = requested drive force / available driven grip; it is not a measured wheel angular slip ratio.');
  const trouble=(report.agents||[]).filter(a=>(a.collisionEvents||0)+(a.impactEvents||0)+(a.stuckEvents||0)+(a.offRouteEvents||0)+(a.recoveryFailures||0)>0).sort((a,b)=>((b.collisionEvents||0)+(b.impactEvents||0)+(b.stuckEvents||0)+(b.offRouteEvents||0)+(b.recoveryFailures||0))-((a.collisionEvents||0)+(a.impactEvents||0)+(a.stuckEvents||0)+(a.offRouteEvents||0)+(a.recoveryFailures||0))).slice(0,3);
  if(trouble.length)rows.push('  Trouble spots: '+trouble.map(a=>{const e=(report.incidents||[]).filter(v=>v.vehicleId===a.id).at(-1),pos=e&&Number.isFinite(e.x)&&Number.isFinite(e.z)?'; last ('+e.x.toFixed(1)+', '+e.z.toFixed(1)+')'+(e.surface?' '+e.surface:''):'';return a.id+' ('+(a.collisionEvents||0)+' collisions, '+(a.stuckEvents||0)+' stuck, '+(a.offRouteEvents||0)+' off-route, '+(a.recoveryFailures||0)+' failed recoveries'+pos+')';}).join('; '));
  if(report.execution){const rtt=report.execution.workerRoundTripMs||{};rows.push('  Execution: '+(report.execution.mode||'unknown')+' | pending '+metric(report.execution.pendingSeconds,' s')+' | dropped '+metric(report.execution.droppedSeconds,' s')+' | worker RTT last/mean/max '+metric(rtt.lastMs,' ms')+'/'+metric(rtt.meanMs,' ms')+'/'+metric(rtt.maxMs,' ms')+' ('+metric(rtt.samples)+' samples)');}
  const flags=[];
  if(completion.cumulative.percent<100)flags.push('cumulative sampled map coverage incomplete');
  if(!completion.validation.complete)flags.push('map validation incomplete; 100% sampled coverage alone does not certify every test gate');
  if((report.engineErrors||0)>0)flags.push('engine errors present');
  if((report.nonFiniteFrames||0)>0)flags.push('non-finite physics frames present');
  if((report.recoveryFailureEvents||0)>0)flags.push('recovery failures need review');
  if((report.unreachableAgents||0)>0)flags.push('unreachable agents need review');
  if(Number.isFinite(p.maxFrameUpdateMs)&&Number.isFinite(p.budgetMs)&&p.maxFrameUpdateMs>p.budgetMs)flags.push('peak fleet update exceeded its time budget');
  if(Number.isFinite(report.execution?.droppedSeconds)&&report.execution.droppedSeconds>0)flags.push('worker frame backlog exceeded its queue limit');
  if(report.execution?.mode==='main-thread-fallback')flags.push('worker unavailable; fleet is running on the main thread');
  if(Number.isFinite(fleetReport.waterNetworkAudit?.violationCount)&&fleetReport.waterNetworkAudit.violationCount>0)flags.push('mountain stream flow needs hydrology review');
  rows.push('  Review flags: '+(flags.length?flags.join('; '):'none detected in recorded metrics'));
 };
 rows.push('MACRO DRIFT — AUTONOMOUS QA FLEET SUMMARY','Snapshot: '+new Date().toISOString(),'This is a summary of recorded browser telemetry, not proof of unvisited areas or a target-PC benchmark.','');
 const runtime=fleetReport.runtime;
 if(runtime){rows.push('FLEET EXECUTION: '+(runtime.status||'unknown').toUpperCase()+' | page visibility '+(runtime.visibility||'unknown')+' | last step '+metric(runtime.lastStepAgeMs,' ms ago')+' | last save '+(runtime.lastPersistAt||'not recorded'));if(runtime.persistError)rows.push('  Persistence warning: '+runtime.persistError);if(runtime.executionBoundary)rows.push('  Execution boundary: '+runtime.executionBoundary);rows.push('');}
 if(current)formatMap(current,'ACTIVE MAP');
 const currentId=current?.mapId;
 for(const [id,report] of Object.entries(history).filter(([id,r])=>id!==currentId&&r&&typeof r==='object').sort(([a],[b])=>a.localeCompare(b)))formatMap(report,'SAVED MAP');
 if(!current&&!Object.keys(history).length)rows.push('No fleet telemetry has been recorded yet. Run an open-world map and allow the invisible QA fleet to collect samples.');
 const audits=[['Road grade audit',fleetReport.roadGradeAudit,r=>'roads '+metric(r.roadCount)+', violations '+metric(r.violationCount)+', max longitudinal grade '+metric(r.maximumLongitudinalGrade)],['Road network audit',fleetReport.roadNetworkAudit,r=>JSON.stringify(r)],['Road corridor audit',fleetReport.roadCorridorAudit,r=>'roads '+metric(r.roadCount)+', steep transitions '+metric(r.steepTransitionCount)+', max lateral grade '+metric(r.maxLateralGrade)],['Water flow audit',fleetReport.waterNetworkAudit,r=>'paths '+metric(r.pathCount)+', uphill segments '+metric(r.uphillSegmentCount)+', max reverse grade '+metric(r.maxUphillGrade)+', violations '+metric(r.violationCount)]].filter(([,r])=>r&&typeof r==='object');
 if(audits.length){rows.push('WORLD ENVIRONMENT AUDITS');for(const [label,r,describe] of audits)rows.push('  '+label+': '+describe(r));}
 const mapAudits=fleetReport.mapAudits&&typeof fleetReport.mapAudits==='object'?fleetReport.mapAudits:{};
 const ids=Object.keys(mapAudits).sort();
 if(ids.length){rows.push('WORLD AUDITS BY MAP');for(const id of ids){const a=mapAudits[id]||{},g=a.roadGradeAudit||{},n=a.roadNetworkAudit||{},c=a.roadCorridorAudit||{},w=a.waterNetworkAudit||{};rows.push('  '+id+': roads '+metric(n.roadCount)+' / '+metric(n.componentCount)+' components, grade violations '+metric(g.violationCount??g.violations?.length??0)+', corridor transitions '+metric(c.steepTransitionCount??c.steepTransitions??0)+'; water '+metric(w.pathCount)+' paths, '+metric(w.violationCount)+' violations, '+metric(w.uphillSegmentCount)+' uphill segments, '+metric(w.waterfallCandidates)+' waterfall candidates, '+metric(w.unroutedCount)+' unrouted');}}
 rows.push('','To investigate, share this summary together with the full JSON fleet report. Telemetry remains on this device until exported.');
 return rows.join('\n');
}
const collectKeys=(v,set=new Set())=>{if(Array.isArray(v)){for(const x of v)collectKeys(x,set);}else if(v&&typeof v==='object'){for(const [k,x] of Object.entries(v)){set.add(k);collectKeys(x,set);}}return set;};
const pack=(v,ids)=>{
 if(Array.isArray(v)){const a=v.map(x=>pack(x,ids));if(a.length>=8){const runs=[];for(const x of a){const p=runs.at(-1);if(p&&JSON.stringify(p[0])===JSON.stringify(x))p[1]++;else runs.push([x,1]);}const r=['$RLE',runs];if(JSON.stringify(r).length<JSON.stringify(a).length)return r;}return a;}
 if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v))o[ids.get(k)]=pack(x,ids);return o;}return v;
};
const unpack=(v,keys)=>{
 if(Array.isArray(v)){if(v[0]==='$RLE'&&Array.isArray(v[1]))return v[1].flatMap(([x,n])=>Array.from({length:n},()=>unpack(x,keys)));return v.map(x=>unpack(x,keys));}
 if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v)){if(!/^\d+$/.test(k)||keys[Number(k)]===undefined)throw new TypeError('Invalid compact QA key index');o[keys[Number(k)]]=unpack(x,keys);}return o;}return v;
};
export function createOpenWorldFleetCompactPacket(fleetReport,{generatedAt=new Date().toISOString()}={}){
 if(!fleetReport||typeof fleetReport!=='object'||Array.isArray(fleetReport))throw new TypeError('Fleet report must be an object');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw new RangeError('generatedAt must be a valid timestamp');
 const keys=[...collectKeys(fleetReport)].sort(),ids=new Map(keys.map((k,i)=>[k,String(i)]));
 return {format:'macro-drift-qa-compact',version:1,generatedAt,keys,data:pack(cloneJson(fleetReport,'Fleet report'),ids)};
}
export function serializeOpenWorldFleetCompactPacket(packet){
 if(!packet||packet.format!=='macro-drift-qa-compact'||packet.version!==1||!Array.isArray(packet.keys)||!packet.data)throw new TypeError('Unsupported compact QA fleet packet');
 return JSON.stringify(packet);
}
export function expandOpenWorldFleetCompactPacket(packet){
 if(!packet||packet.format!=='macro-drift-qa-compact'||packet.version!==1||!Array.isArray(packet.keys)||!packet.data)throw new TypeError('Unsupported compact QA fleet packet');
 return unpack(packet.data,packet.keys);
}
