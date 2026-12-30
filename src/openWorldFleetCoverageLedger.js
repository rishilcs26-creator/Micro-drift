const clone=value=>JSON.parse(JSON.stringify(value));
const validIso=value=>typeof value==='string'&&Number.isFinite(Date.parse(value));

export function createOpenWorldCoverageLedger(){
 return {format:'macro-drift-coverage-ledger',version:1,maps:{}};
}

export function recordOpenWorldCoverageLedger(ledger,report,{sessionId='session-unknown',recordedAt=new Date().toISOString()}={}){
 if(!ledger||ledger.format!=='macro-drift-coverage-ledger'||ledger.version!==1||!ledger.maps||typeof ledger.maps!=='object')throw new TypeError('Unsupported coverage ledger');
 if(!report||typeof report!=='object'||typeof report.mapId!=='string'||!report.mapId)throw new TypeError('A map-specific fleet report is required');
 if(typeof sessionId!=='string'||!sessionId)throw new TypeError('A non-empty QA session ID is required');
 if(!validIso(recordedAt))throw new RangeError('recordedAt must be a valid timestamp');
 const c=report.coverage||{},columns=c.gridColumns,rows=c.gridRows,total=c.totalCells,ids=Array.isArray(c.visitedCellIds)?c.visitedCellIds:[];
 if(!Number.isInteger(columns)||columns<1||!Number.isInteger(rows)||rows<1||total!==columns*rows)throw new TypeError('Coverage report must include valid grid dimensions');
 const mapId=report.mapId,previous=ledger.maps[mapId];
 const sameGrid=previous&&previous.gridColumns===columns&&previous.gridRows===rows&&previous.totalCells===total;
 const map=sameGrid?clone(previous):{mapId,gridColumns:columns,gridRows:rows,totalCells:total,halfExtent:Number.isFinite(c.halfExtent)?c.halfExtent:null,visitedCellIds:[],firstVisitAt:Array(total).fill(null),lastVisitAt:Array(total).fill(null),sessions:0,firstObservedAt:recordedAt,lastObservedAt:recordedAt,gridGeneration:sameGrid?previous.gridGeneration:((previous?.gridGeneration||0)+1)};
 const seen=new Set(map.visitedCellIds);
 for(const rawId of ids){
  if(!Number.isInteger(rawId)||rawId<0||rawId>=total)continue;
  seen.add(rawId);
  if(!map.firstVisitAt[rawId])map.firstVisitAt[rawId]=recordedAt;
  map.lastVisitAt[rawId]=recordedAt;
 }
 map.visitedCellIds=[...seen].sort((a,b)=>a-b);
 if(map.lastSessionId!==sessionId){map.sessions++;map.lastSessionId=sessionId;}
 map.firstObservedAt=map.firstObservedAt||recordedAt;
 map.lastObservedAt=recordedAt;
 map.lastRunElapsedSeconds=Number.isFinite(report.elapsedSeconds)?report.elapsedSeconds:0;
 map.lastRunVisitedCells=ids.length;
 map.lastRunId=sessionId;
 return {...clone(ledger),maps:{...ledger.maps,[mapId]:map}};
}

export function getOpenWorldMapCompletion(report,ledger){
 if(!report||typeof report!=='object')throw new TypeError('A fleet report is required');
 const current=report.coverage||{},saved=ledger?.maps?.[report.mapId]||null;
 const total=Number.isInteger(current.totalCells)?current.totalCells:0;
 const runVisited=Number.isInteger(current.visitedCells)?current.visitedCells:0;
 const cumulativeVisited=saved&&saved.totalCells===total?saved.visitedCellIds.length:runVisited;
 const cumulativePercent=total?Number((cumulativeVisited/total*100).toFixed(2)):0;
 const runPercent=total?Number((runVisited/total*100).toFixed(2)):0;
 const gates=[];
 const agents=Number(report.agentCount)||0;
 gates.push({id:'fleet-provisioning',label:'200-agent fleet provisioned',status:agents===200?'pass':'fail',detail:agents+' / 200 agents provisioned'});
 gates.push({id:'map-coverage',label:'Measured map grid',status:cumulativePercent>=100?'pass':'incomplete',detail:cumulativeVisited+' / '+total+' unique cells observed across saved sessions'});
 const steps=Number(report.processedPhysicsSteps)||0,errors=Number(report.engineErrors)||0,nonFinite=Number(report.nonFiniteFrames)||0;
 gates.push({id:'physics-stability',label:'Physics stability',status:steps>0&&errors===0&&nonFinite===0?'pass':steps===0?'not-run':'fail',detail:steps+' physics steps, '+errors+' engine errors, '+nonFinite+' non-finite frames'});
 const recoveryFailures=Number(report.recoveryFailureEvents)||0,unreachable=Number(report.unreachableAgents)||0;
 gates.push({id:'recovery',label:'Stuck recovery and reachability',status:steps===0?'not-run':recoveryFailures===0&&unreachable===0?'pass':'fail',detail:recoveryFailures+' failed recoveries, '+unreachable+' unreachable agents'});
 const audits=report.mapAudits?.[report.mapId]||{};
 const network=audits.roadNetworkAudit;
 const networkKnown=Number.isFinite(network?.roadCount)&&Number.isFinite(network?.componentCount)&&network.roadCount>0;
 gates.push({id:'road-network',label:'Road network connectivity',status:!networkKnown?'not-run':network.componentCount===1?'pass':'fail',detail:!networkKnown?'No complete network audit evidence':network.roadCount+' roads across '+network.componentCount+' connected components'});
 const auditGate=(id,label,audit,read)=>{const value=audit?read(audit):null,known=Number.isFinite(value);gates.push({id,label,status:!known?'not-run':value===0?'pass':'fail',detail:!known?'No complete audit evidence':value+' outstanding findings'});};
 auditGate('road-grade','Road grade audit',audits.roadGradeAudit,a=>Number.isFinite(a.violationCount)?a.violationCount:Array.isArray(a.violations)?a.violations.length:null);
 auditGate('road-corridor','Road corridor audit',audits.roadCorridorAudit,a=>Number.isFinite(a.steepTransitionCount)?a.steepTransitionCount:Number.isFinite(a.steepTransitions)?a.steepTransitions:null);
 auditGate('water-flow','Water flow audit',audits.waterNetworkAudit,a=>Number.isFinite(a.violationCount)&&Number.isFinite(a.uphillSegmentCount)&&Number.isFinite(a.unroutedCount)?a.violationCount+a.uphillSegmentCount+a.unroutedCount:null);
 const passed=gates.filter(g=>g.status==='pass').length,required=gates.length,complete=passed===required;
 return {mapId:report.mapId,run:{visitedCells:runVisited,totalCells:total,percent:runPercent},cumulative:{visitedCells:cumulativeVisited,totalCells:total,percent:cumulativePercent,remainingCells:Math.max(0,total-cumulativeVisited),sessions:saved?.sessions??1,firstObservedAt:saved?.firstObservedAt??null,lastObservedAt:saved?.lastObservedAt??null},validation:{passed,required,percent:Number((passed/required*100).toFixed(2)),complete,status:complete?'fully-validated':gates.some(g=>g.status==='fail')?'issues-found':'incomplete',gates}};
}
