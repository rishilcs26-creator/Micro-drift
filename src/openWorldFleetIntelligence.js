const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const round=n=>Number.isFinite(n)?Number(n.toFixed(2)):0;
const SEVERITY={critical:4,high:3,medium:2,low:1,info:0};
const cellAt=(x,z,coverage)=>{
 if(!Number.isFinite(x)||!Number.isFinite(z)||!coverage||!Number.isInteger(coverage.gridColumns)||!Number.isInteger(coverage.gridRows)||!Number.isFinite(coverage.halfExtent))return -1;
 const {gridColumns:cols,gridRows:rows,halfExtent:extent}=coverage;
 if(Math.abs(x)>extent||Math.abs(z)>extent)return -1;
 const cx=clamp(Math.floor((x+extent)/(2*extent)*cols),0,cols-1);
 const cz=clamp(Math.floor((z+extent)/(2*extent)*rows),0,rows-1);
 return cz*cols+cx;
};
function finding(id,severity,title,evidence,recommendation,confidence='medium'){
 return {id,severity,title,evidence,recommendation,confidence};
}

/**
 * Converts a fleet telemetry snapshot into conservative, evidence-backed QA
 * findings. It never treats unvisited cells as proven defects and avoids
 * declaring a surface problematic until enough samples exist.
 */
export function analyzeOpenWorldFleet(report={}){
 const coverage=report.coverage||{},cols=coverage.gridColumns||0,rows=coverage.gridRows||0;
 const visits=Array.isArray(coverage.visitCounts)?coverage.visitCounts:[];
 const incidents=Array.isArray(report.incidents)?report.incidents:[];
 const surfaces=Array.isArray(report.surfaceStats)?report.surfaceStats:[];
 const findings=[];
 const validGrid=Number.isInteger(cols)&&cols>0&&Number.isInteger(rows)&&rows>0&&visits.length===cols*rows&&Number.isFinite(coverage.halfExtent)&&coverage.halfExtent>0;
 if(validGrid){
  const zero=visits.filter(v=>Number.isFinite(v)&&v===0).length;
  const pct=coverage.percent??(visits.length?100*(visits.length-zero)/visits.length:0);
  if(zero>0)findings.push(finding('coverage-gaps',pct<35?'high':pct<70?'medium':'low',
   'Unvisited terrain cells',`${zero} of ${visits.length} grid cells have no recorded visits (${round(pct)}% visited).`,
   'Rebalance route assignments toward unvisited regions; add road-edge, off-road and boundary sweeps.','high'));
  const ranked=visits.map((count,index)=>({count,index})).filter(x=>Number.isFinite(x.count)&&x.count>0).sort((a,b)=>a.count-b.count).slice(0,Math.min(8,visits.length));
  if(ranked.length&&zero===0){
   const min=ranked[0].count,max=visits.reduce((a,b)=>Math.max(a,Number(b)||0),0);
   if(max>=Math.max(20,min*8))findings.push(finding('coverage-imbalance','medium','Uneven exploration density',
    `Visited-cell counts range from ${min} to ${max}; some regions receive far more QA passes than others.`,
    'Rotate agent route sectors and prioritize low-visit cells before repeating high-density sweeps.','medium'));
  }
 }
 const eventCells=new Map();
 for(const event of incidents){
  const cell=cellAt(event.x,event.z,coverage);
  if(cell<0)continue;
  let entry=eventCells.get(cell);if(!entry)eventCells.set(cell,entry={cell,count:0,types:new Map(),lastTime:0});
  entry.count++;entry.types.set(event.type,(entry.types.get(event.type)||0)+1);
  entry.lastTime=Math.max(entry.lastTime,Number(event.time)||0);
 }
 const hot=[...eventCells.values()].filter(v=>v.count>=3).sort((a,b)=>b.count-a.count).slice(0,5);
 for(const h of hot){
  const types=[...h.types.entries()].sort((a,b)=>b[1]-a[1]).map(([type,count])=>type+' '+count).join(', ');
  findings.push(finding('incident-hotspot-'+h.cell,'high','Repeated incident hotspot',
   `Grid cell ${h.cell} recorded ${h.count} recent incidents: ${types}.`,
   'Inspect local road geometry, roadside colliders, terrain grade and recovery clearance at this coordinate.','medium'));
 }
 for(const [surfaceIndex,surface] of surfaces.entries()){
  if(!surface||!Number.isFinite(surface.samples)||surface.samples<30)continue;
  const label=String(surface.surface||'unknown').slice(0,32);
  if(Number(surface.collisionEvents)>=3&&Number(surface.collisionEvents)/surface.samples>.035)
   findings.push(finding('surface-collisions-'+surfaceIndex,'high',`Collision-prone surface: ${label}`,
    `${surface.collisionEvents} collisions across ${surface.samples} samples (${round(surface.collisionEvents/surface.samples*100)}%).`,
    'Audit collision proxy placement and transition geometry where this surface is generated.','medium'));
  if(Number(surface.meanSlipAngle)>28&&Number(surface.meanWheelSlipRatio)>.32)
   findings.push(finding('surface-grip-'+surfaceIndex,'medium',`High slip on ${label}`,
    `Mean slip angle ${round(surface.meanSlipAngle)}° and mean wheel-slip ratio ${round(surface.meanWheelSlipRatio)} across ${surface.samples} samples.`,
    'Review surface friction, tyre response and suspension load transfer; compare against adjacent surfaces.','medium'));
 }
 if((report.recoveryFailureEvents||0)>0|| (report.unreachableAgents||0)>0)
  findings.push(finding('recovery-failures','high','QA recovery failures',
   `${report.recoveryFailureEvents||0} failed recoveries and ${report.unreachableAgents||0} currently unreachable agents.`,
   'Inspect terrain-aware connector grades, reverse clearance and nearby obstacle collider coverage.','high'));
 if((report.nonFiniteFrames||0)>0||(report.engineErrors||0)>0)
  findings.push(finding('physics-integrity','critical','Physics integrity errors',
   `${report.nonFiniteFrames||0} non-finite simulation frames and ${report.engineErrors||0} engine errors.`,
   'Capture the affected agent trace, reproduce the physics state and fix the numerical or engine exception before tuning handling.','high'));
 if((report.boundaryEvents||0)>0)
  findings.push(finding('world-boundaries','medium','Agents reaching world boundary',
   `${report.boundaryEvents} boundary-exit events recorded.`,
   'Check route planner bounds, terrain extent and map-edge recovery behavior.','medium'));
 findings.sort((a,b)=>SEVERITY[b.severity]-SEVERITY[a.severity]||a.id.localeCompare(b.id));
 return {
  version:1,mapId:report.mapId||'unknown',generatedFrom:{samples:report.totalSamples||0,elapsedSeconds:report.elapsedSeconds||0,incidentWindow:incidents.length},
  status:findings.some(f=>f.severity==='critical')?'critical':findings.some(f=>f.severity==='high')?'needs-attention':findings.length?'monitor':'clear',
  findingCount:findings.length,findings:findings.slice(0,20),
  limitations:['Findings are heuristic triage, not proof of a defect.','Coverage cells represent visited positions, not complete terrain inspection.','Only the bounded recent incident window is analyzed.']
 };
}
