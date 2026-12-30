import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT=path.resolve(HERE,'..');
const GROUPS=[
 ['Open-world worldbuilding',/^(openWorld|map(?:s|Terrain|District|Landmark|Structure)|track(?:Ribbon|Surface|Markings)|road|referenceProp)/i],
 ['Vehicle physics and handling',/^(engine|vehicle|tire|tyre|wheel|brake|clutch|transmission|differential|driveTorque|lateral|combinedSlip|antiRoll|aerodynamic|steering|suspension|abs|drift|terrainContact|v8Powertrain)/i],
 ['PC rendering and visual quality',/^pc|^postProcessing|^foliage|^leafTranslucency|^volumetric|^pbrSurface/i],
 ['Mobile compatibility and asset pipeline',/^mobile|^joystick|^scripts\/(?:createMobile|installReference)/i],
 ['Gameplay, progression and input',/^(input|viewCameras|camera|rivalAI|raceProgression|route|checkpoint|stunt|apex|garage|playerPreferences|gameSfx|analytics)/i],
 ['QA, telemetry and diagnostics',/^(simBot|worldDriveQa|qaExpectations|sessionDiagnostics|startupDiagnostics|frameTaskGuard|openWorldTestFleet|openWorldCoveragePlan|openWorldFleet)/i]
];
function walk(dir){
 if(!fs.existsSync(dir))return [];
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const full=path.join(dir,entry.name);
  return entry.isDirectory()?walk(full):[full];
 });
}
function relative(root,file){return path.relative(root,file).split(path.sep).join('/');}
function importsFrom(source){
 const found=[];const re=/\bimport\s+(?:[^'";]*?\s+from\s*)?['"]([^'"]+)['"]/g;let match;
 while((match=re.exec(source)))found.push(match[1]);
 return found;
}
function resolveLocal(fromFile,specifier){
 if(!specifier.startsWith('.'))return null;
 const clean=specifier.split(/[?#]/,1)[0];
 const resolved=path.posix.normalize(path.posix.join(path.posix.dirname(fromFile),clean));
 return resolved.endsWith('.js')?resolved:resolved+'.js';
}
function groupFor(file){
 const base=path.posix.basename(file,'.js');
 for(const [name,pattern] of GROUPS)if(pattern.test(base)||pattern.test(file))return name;
 return 'Core runtime and supporting systems';
}
function mapNames(mapsSource){
 const names=[];const re=/\b([A-Za-z_$][\w$]*):\{id:'([^']+)',name:'([^']+)'/g;let m;
 while((m=re.exec(mapsSource)))names.push({key:m[1],id:m[2],name:m[3]});
 return names;
}
export function collectProjectMap(root=DEFAULT_ROOT){
 const sourceFiles=walk(path.join(root,'src')).filter(f=>f.endsWith('.js')).map(f=>relative(root,f)).sort();
 const testFiles=walk(path.join(root,'tests')).filter(f=>f.endsWith('.test.mjs')).map(f=>relative(root,f)).sort();
 const scriptFiles=walk(path.join(root,'scripts')).filter(f=>f.endsWith('.mjs')).map(f=>relative(root,f)).sort();
 const workflowFiles=walk(path.join(root,'.github','workflows')).filter(f=>/\.ya?ml$/.test(f)).map(f=>relative(root,f)).sort();
 const docFiles=walk(path.join(root,'docs')).filter(f=>/\.md$/.test(f)).map(f=>relative(root,f)).sort();
 const sourceSet=new Set(sourceFiles);
 const dependencies={};
 for(const file of sourceFiles){
  const content=fs.readFileSync(path.join(root,file),'utf8');
  dependencies[file]=importsFrom(content).map(s=>resolveLocal(file,s)).filter(s=>s&&sourceSet.has(s));
 }
 const testLinks={};
 const moduleTests=Object.fromEntries(sourceFiles.map(f=>[f,[]]));
 for(const test of testFiles){
  const content=fs.readFileSync(path.join(root,test),'utf8');
  const linked=[...new Set(importsFrom(content).map(s=>resolveLocal(test,s)).filter(s=>s&&sourceSet.has(s)))].sort();
  testLinks[test]=linked;
  for(const module of linked)moduleTests[module].push(test);
 }
 const reachable=new Set(),visit=file=>{if(reachable.has(file))return;reachable.add(file);for(const dep of dependencies[file]||[])visit(dep);};
 for(const entry of ['src/main.js','src/engine.js','src/maps.js','src/simBot.js'])if(sourceSet.has(entry))visit(entry);
 const groups={};
 for(const file of sourceFiles)(groups[groupFor(file)]??=[]).push(file);
 const mapSource=fs.existsSync(path.join(root,'src/maps.js'))?fs.readFileSync(path.join(root,'src/maps.js'),'utf8'):'';
 const mainSource=fs.existsSync(path.join(root,'src/main.js'))?fs.readFileSync(path.join(root,'src/main.js'),'utf8'):'';
 const workflowNames=workflowFiles.map(file=>{
  const text=fs.readFileSync(path.join(root,file),'utf8');
  return {file,name:(text.match(/^name:\s*(.+)$/m)||[])[1]?.trim()||path.basename(file),events:[...new Set([...text.matchAll(/^\s{2}(push|pull_request|workflow_dispatch|schedule):/gm)].map(m=>m[1]))]};
 });
 return {
  generatedFrom:'scripts/generateProjectSystemMap.mjs',
  sourceFiles,testFiles,scriptFiles,workflowFiles,docFiles,dependencies,testLinks,moduleTests,reachable:[...reachable].sort(),groups,
  maps:mapNames(mapSource),workflowNames,
  facts:{
   mainOrchestrator:mainSource.includes("from './engine.js")?'src/main.js':'src/main.js (verify entrypoint)',
   hasFleet:sourceSet.has('src/openWorldTestFleet.js'),
   hasTerrainPlanner:sourceSet.has('src/openWorldTerrain.js'),
   hasCoveragePlanner:sourceSet.has('src/openWorldCoveragePlan.js'),
   hasRecoveryPlanner:sourceSet.has('src/openWorldFleetRecovery.js'),
   hasPCGraphics:sourceFiles.some(f=>f.startsWith('src/pc')),
   hasVehicleAssetPipeline:scriptFiles.some(f=>f.includes('Vehicle'))
  }
 };
}
const escapeMermaid=s=>s.replace(/[()]/g,'').replace(/[^\w .&/-]/g,'').trim();
export function renderProjectSystemMap(data){
 const lines=[];
 lines.push('# MACRO DRIFT — Living Project System Map','','> Generated by `node scripts/generateProjectSystemMap.mjs`. This is the repository-backed architecture index. It inventories code and direct test imports; it does not claim that every feature is complete or runtime-verified.','','## Project direction','','- **Product:** premium open-world driving and drifting game, PC-first quality target.','- **Current implementation:** Three.js browser game; Unreal Engine remains a future migration direction, not the active build target.','- **World design:** full-scale 10 km × 10 km free-drive envelope, 500 m terrain planning tiles, 11 destination identities, connected authored road spines, natural off-road exploration.','- **Vehicle direction:** preserve the four supplied original GLB vehicles and their embedded materials; PC wheel articulation is enabled only for four real-asset-verified original GLBs; mobile wheel LOD remains static.','- **Quality bar:** complete, integrated milestones; realistic world density and geography; stable handling, collisions, visual fidelity, scalability and regression protection.','','## Whole-game mind map','','```mermaid','mindmap','  root((MACRO DRIFT))','    Game direction','      PC-first premium open world','      Full-scale landscapes','      Drifting and free drive','      Original four-car garage','      Future Unreal migration','    Runtime and orchestration','      Three.js renderer and scene','      Main game loop','      Map lifecycle and disposal','      Input and camera','      HUD and garage','    World systems','      Eleven destinations','      Terrain and surface physics','      100 regional chunks with four distance LOD levels','      150 m transition hysteresis','      Prioritized budgeted terrain rebuild queue','      Roads and infrastructure','      Road centreline and wheel-path grade audit','      Terrain-conforming roadside cut-bank geometry','      Regional road graph connectivity and junction audit','      Road shoulder terrain cross-section and cut-fill transition audit','      Districts and architecture','      500 m cell-based building detail groups and silhouette proxies','      Building render LOD remains separate from full collision geometry','      Mountains and ecology','      500 m spatial instance batches','      Far-field vegetation density proxies','      Distance hysteresis between detail tiers','      Eleven destination-specific vegetation density and detail-distance profiles','      Weather day-night water',
      '      Pooled wind-driven rain impact splashes',
      '      Coherent gust fronts and directional wind shear',
      '      Rain and mist driven foliage turbulence',
      '      Wind-coupled stream pool and waterfall surface glints',
      '      Physically scaled PC volumetric cloud advection','      Discoveries and wildlife','    Vehicle simulation','      Powertrain and transmission','      Tyres and combined slip','      Brakes and ABS','      Suspension and aero','      Drift recovery and stunts','      Vehicle GLB loading and wheels','    Visual presentation','      PC shadows reflections HDR','      Atmosphere fog and lighting',
      '      Weather-coupled wind gust fronts and foliage turbulence','      Vegetation and wind','      Water spray smoke heat haze','      Road materials and wetness','    Autonomous QA','      200 probes per map','      15 by 14 unique-sector sweep allocation','      50 by 50 measured coverage','      Collision avoidance and reverse-to-route recovery with verified rejoin outcomes','      Persistent local telemetry with explicit slip-angle units and recovery-success counts','      Cumulative observed-coverage ledger across browser sessions','      Separate sampled-coverage and multi-gate validation completion','      Exportable intel reports','    Validation and delivery','      Full Node regression suite','      Syntax and asset pipelines','      GitHub Actions','      GitHub Pages deployment','      Browser and target-PC runtime checks','```','','## Runtime dependency and data flow','','```mermaid','flowchart TD','  HTML[index.html + CSS] --> MAIN[src/main.js entrypoint]','  MAIN --> MAPS[src/maps.js destination definitions]','  MAIN --> WORLD[World build and map lifecycle]','  WORLD --> TERRAIN[Terrain, surface and height sampling]','  TERRAIN --> TERRAINLOD[100 regional chunks with four LOD levels and hysteresis]','  TERRAINLOD --> STREAMBUDGET[Near-player prioritized rebuild queue: max two chunk geometries per physics tick]','  WORLD --> ROADS[Roads, districts, structures and scenery]','  ROADS --> ROADGRADE[Audit centreline and both wheel paths against authoritative terrain]','  ROADS --> ROADGRAPH[Spatial-hash endpoint topology and connected-component audit]','  ROADS --> ROADPROFILE[Sample lateral shoulder profiles against authoritative terrain]','  ROADGRADE --> FLEET[Exportable QA road-grade and crossfall report]','  ROADGRAPH --> FLEET[Exportable topology, junction and disconnected-island report]','  ROADPROFILE --> FLEET[Exportable lateral slope and shoulder-relief report]','  WORLD --> NATURE[Mountains, vegetation, water and ecology]','  NATURE --> VEGETATIONPROFILE[Biome-specific far density and detail-distance budgets]','  VEGETATIONPROFILE --> VEGETATIONLOD[Far-field density proxies: deterministic spatially distributed instance subsets]','  WORLD --> ARCHLOD[500 m building cells: detailed architecture to far silhouette proxies]','  ARCHLOD --> RENDER[Render-only LOD; full building collision geometry retained]','  WORLD --> WEATHER[Weather, day-night and atmosphere]',
  '  WEATHER --> RAINSPLASH[Ground-height-aligned pooled rain impact rings]',
  '  WEATHER --> WINDFRONT[Time-varying gust fronts, shear and turbulence]',
  '  WINDFRONT --> FOLIAGE[Wind-responsive trees and grass]',
  '  WINDFRONT --> RAIN[Wind-driven rain, tire spray and mist drift]',
  '  WINDFRONT --> WATER[Wind-coupled stream, pool and waterfall glints]','  MAIN --> ENGINE[src/engine.js production vehicle physics]','  ENGINE --> TIRES[Tyres, grip, slip and wear]','  ENGINE --> POWER[Powertrain, brakes and transmission]','  ENGINE --> SUSP[Wheel loads, suspension and aero]','  MAIN --> INPUT[Input, camera and player state]','  INPUT --> ENGINE','  STREAMBUDGET --> RENDER[Chunk geometry replacement and Three.js scene]','  VEGETATIONLOD --> RENDER[Near and far vegetation representation switching]','  MAIN --> RENDER[Three.js rendering and post-processing]','  WORLD --> RENDER','  ENGINE --> RENDER','  MAIN --> FLEET[200-car autonomous QA fleet]','  FLEET --> COVERAGE[15x14 route planner and 50x50 observed-cell telemetry]','  COVERAGE --> LEDGER[Per-map cumulative observed coverage across saved sessions]','  LEDGER --> COMPLETION[Separate sampled coverage and validation gate status]','  FLEET --> RECOVERY[Collision checks, avoidance and terrain-aware recovery]','  FLEET --> INTEL[QA report, browser-local history and export]','  TESTS[Node regression tests] --> CI[GitHub Actions checks]','  CI --> MERGE[Reviewed merge to main]','  MERGE --> PAGES[GitHub Pages deployment]','```','','## Repository inventory', '',`- Source modules: **${data.sourceFiles.length}**`,`- Regression test files: **${data.testFiles.length}**`,`- Utility/build scripts: **${data.scriptFiles.length}**`,`- GitHub Actions workflows: **${data.workflowFiles.length}**`,`- Existing technical documents: **${data.docFiles.length}**`,`- Modules reachable through local imports from the main/engine/map/QA entrypoints: **${data.reachable.length}** of **${data.sourceFiles.length}**.`,'', '### Destination roster','');
 if(data.maps.length)for(const map of data.maps)lines.push(`- ${map.name} (${map.id})`);else lines.push('- Map roster could not be parsed; inspect src/maps.js.');
 lines.push('','### Source modules by responsibility','');
 for(const [group,files] of Object.entries(data.groups).sort((a,b)=>a[0].localeCompare(b[0]))){
  lines.push(`#### ${group} — ${files.length} modules`,'');
  lines.push(files.map(f=>'`'+f+'`').join(', '),'');
 }
 lines.push('## Test map','','Each test link below is inferred from its direct relative imports. A linked test proves that a test file imports the module; it does **not** prove complete behavior coverage or successful browser execution.','');
 for(const [group,files] of Object.entries(data.groups).sort((a,b)=>a[0].localeCompare(b[0]))){
  const tested=files.filter(f=>(data.moduleTests[f]||[]).length);
  const without=files.filter(f=>!(data.moduleTests[f]||[]).length);
  lines.push(`### ${group}`,'');
  lines.push(`- Directly imported by test files: ${tested.length}/${files.length} modules.`);
  if(without.length)lines.push(`- No direct test import detected (review required): ${without.map(f=>'`'+f+'`').join(', ')}`);
  lines.push('');
 }
 lines.push('### Test files without a detected local source import','');
 const unlinked=Object.entries(data.testLinks).filter(([,mods])=>!mods.length).map(([file])=>file);
 lines.push(unlinked.length?unlinked.map(f=>'- `'+f+'`').join('\n'):'- None detected.','');
 lines.push('## Build, CI and release paths','','| Workflow | File | Trigger(s) | Purpose |','|---|---|---|---|');
 const purposes={
  'validate.yml':'JavaScript syntax and full Node regression suite; PR validation.',
  'static.yml':'Main-branch production GitHub Pages deployment; validates code and original vehicle asset package.',
  'vehicle-regression.yml':'Vehicle module checks and complete Node regression suite.',
  'mobile-assets.yml':'Builds and verifies reduced-geometry GLB LOD package.',
  'vehicle-geometry-diagnostics.yml':'Inspects original GLBs and uploads wheel-geometry candidate report.',
  'pages.yml':'Legacy manual-only Pages deployment workflow.',
  'jekyll-gh-pages.yml':'Legacy/static site workflow; inspect before changing deployment ownership.'
 };
 for(const w of data.workflowNames)lines.push(`| ${w.name} | \`${w.file}\` | ${w.events.join(', ')||'not parsed'} | ${purposes[path.basename(w.file)]||'See workflow file.'} |`);
 lines.push('','## Autonomous map QA data contract','','- 200 independent production-physics probes are provisioned for each selected open-world map.','- Continuous execution: the fleet is stepped by the active open-world game loop and autosaved every 30 seconds plus page exit. Browser background throttling and page closure stop or slow execution; the browser-local ledger resumes cumulative coverage on the next visit, but it is not a remote always-on service.','- Cumulative coverage: unique observed 50 × 50 cell IDs are unioned per destination across saved sessions, with first/last observation timestamps and session counts. Planned route assignments never enter the ledger.','- Completion semantics: 100% means every cell in the measured coverage grid has been observed at least once. Full validation is a separate gate set requiring a provisioned 200-agent fleet, sampled coverage, stable physics, successful recovery, and recorded passing road-network, road-grade, road-corridor and water-flow audits. Missing audits remain not-run, never pass.','- Route allocation: deterministic 15 × 14 grid for 200 distinct agent sectors, with rounded serpentine off-road sweep paths. The default planner remains configurable and does not repeat a sector until the grid is exhausted.','- Measurement: independent 50 × 50 visited-cell grid; route assignment is not counted as visited coverage.','- Scheduling: 200-agent production-physics QA fleet runs in a dedicated module Web Worker with a bounded message queue; adaptive per-probe time slicing remains inside the worker, and unsupported browsers use an explicit main-thread fallback. The player retains a separate physics engine and controls.','- Snapshot cost: the worker does not serialize the full report or allocate a vehicle snapshot on every physics message; it publishes snapshots at one-second intervals and on explicit report requests. The main-thread fallback follows the same cadence.',
    '- Browser runtime gate: PC wheel articulation requires a live pivot-spin check of centred geometry, local-X motion, stable pivot centres and unchanged chassis transforms; failures restore the complete static GLB. Mobile LOD wheels remain static.',
  '- PC height fog: PC MeshStandard/Physical shaders receive a bounded analytic height-density integral after distance fog, with weather and sun response, instanced/batched world positions and no added geometry, pass or draw call. Mobile remains unchanged.',
  '- Worker startup watchdog: a module worker that does not become ready within five seconds is terminated and replaced by the explicit main-thread fallback; fallback initialization is bounded and reports a failed state rather than remaining in starting.',
  '- Worker throughput: the worker runtime receives a separate bounded compute budget (6 ms on mobile-class worker execution, 8 ms on PC) while the main-thread fallback retains its conservative render-thread budget. Worker round-trip latency is measured and exported alongside pending/dropped time.',
  '- Water routing: downhill route failures do not create guessed boundary outlets; unrouted paths are omitted from render geometry and counted as audit violations.',
  '- Per-map QA audits: road-grade, road-network, road-corridor and water-flow results are persisted by destination ID and included in fleet exports and the ChatGPT summary.',
  '- QA detector fidelity: stuck detection uses commanded throttle before avoidance scaling; avoidance telemetry separates requested obstacle risk from residual risk; surface slip values include explicit degree and radian fields.',
  '- Surface traction metric: the legacy wheelSlipRatio field is a drive-force-demand / available-driven-grip deficit proxy, not kinematic tire slip. Reports expose explicitly named traction-demand aliases and preserve legacy fields for compatibility.',
  '- Phase telemetry: QA reports split scheduler preparation, production car-physics steps, returned vehicle-array snapshots and worker/fallback report snapshots into last/mean/peak timings. Profiling uses an independent clock so injected physics clocks and deterministic tests are unaffected.',
  '- Water network: mountain streams start at high interior source vertices and follow strictly descending terrain-grid routes to an inner or outer radial outlet; the audit records outlet coordinates and uphill reversals.',
  '- Per-map QA audits: road-grade, road-network, road-corridor and water-network audits are persisted under each destination ID, so reports retain independent evidence for every visited map rather than overwriting a single global audit.','- Recovery: physical reverse must transition to a collision-checked local route waypoint; only reaching that waypoint counts as a successful rejoin. Reverse distance alone is not recovery success.','- Intel: bounded samples/incidents and per-agent metrics are persisted in browser localStorage and can be exported from the QA panel.','- **Report handoff:** the Settings diagnostics panel can preview, copy and download a versioned JSON packet containing the active 200-agent report, persisted per-map history, and road grade/network/corridor audits.','- **ChatGPT summary:** a separate copy action creates a readable per-map summary with measured coverage, incidents, recovery, fleet timing and available road-audit findings; missing values are labelled rather than fabricated.','- **Telemetry units:** fleet-wide maximum slip angle is stored in radians for compatibility and also exported explicitly in degrees; per-surface slip statistics are degrees. Human summaries convert and label the values consistently.','- **Road hotspot intel:** road-corridor audits retain the worst shoulder transition per road and globally, including side, station, lateral interval and sampled world coordinates so exported reports point to the location needing review.','- **Terrain-aligned drainage:** culvert pipes and paired concrete headwalls share the authoritative regional terrain elevation sampled at each installation coordinate; invalid samples safely retain the legacy zero datum.','- **Downhill mountain streams:** each stream path carries a downstream flow vector from its higher endpoint toward its lower outlet; animated shader highlights move along that per-vertex vector, and the QA export audits uphill reversals and missing outlets.','- **Copy fallback:** when clipboard access is unavailable, the report remains selectable in the diagnostics panel for manual copying.','- **Transport limitation:** telemetry is not automatically uploaded to ChatGPT or a remote backend; review requires exporting and sharing the report.','','## Cell-based architecture HLOD design','','- `src/openWorldArchitectureLod.js` deterministically partitions the existing building plan into 500 m cells, including negative-coordinate and exact-boundary locations.','- Each cell has a full-detail architecture group and a far proxy group. Far proxies use the existing shared static-box batcher and one simplified silhouette per building; they do not create a separate high-poly asset or duplicate collision geometry.','- The existing visibility scheduler applies independent detail and outer-cell hysteresis. Visual transitions, skyline fidelity, window-light behaviour, and memory/CPU/GPU impact still need browser inspection and target-PC profiling.','- Building collision generation remains based on the complete original architecture plan before any render-only LOD grouping.','','## Verified boundaries and open engineering risks','','| Area | Current evidence | What is not yet proven / next audit |','|---|---|---|','| Map scale | 10 km × 10 km terrain envelope; 500 m terrain tiles; road routes use an 8× coordinate scale. | Validate actual in-browser terrain mesh continuity, world population density, traversable regions and road-to-terrain transitions on every map. |','| QA fleet | 200-agent route plan, 14 × 14 sweep allocation and 50 × 50 measured heatmap exist in source. | Verify real runtime coverage, terrain reachability, fleet frame cost and reports on all 11 maps; never equate planned route with visited coverage. |','| Player isolation | Fleet update explicitly clears QA traffic colliders from player collision physics. | Recheck map-switch/restart lifecycle and confirm no shared mutable engine state or visual crowding. |','| Vehicle assets | Release-driven original GLB installation and asset verification workflows exist. | Verify four originals, embedded textures, correct wheel pivots and runtime articulation in browser. |','| Visual quality | PC rendering modules exist for cascaded shadows, reflections, HDR/post, fog, atmosphere and effects. | Module presence is not proof of final visuals; inspect screenshots/browser runtime and benchmark representative PC GPUs. |','| CI | Node syntax/regression and asset workflows exist. | Node tests do not compile WebGL shaders, render maps, prove collision behavior in browser or benchmark hardware. |','| Delivery | Static workflow deploys main to GitHub Pages. | Only share a preview after the exact merged commit has a successful Pages deployment. |','','## Development roadmap and completion gates','','1. **World-scale audit:** measure each destination’s playable bounds, road network extent, terrain geometry, population density, off-road traversal and collision continuity.','2. **Complete geography:** expand/shape connected road networks, terrain regions, settlements, landmarks, water and off-road routes so the 10 km envelope is intentionally populated rather than mostly empty.','3. **World interaction:** close gaps in terrain/prop/building/water/road collisions; validate vehicle access, slopes, barriers and recovery routes.','4. **Vehicle quality:** preserve the four originals; finish fit, grounding, wheel articulation, suspension, handling and drift validation.','5. **Visual finish:** build cohesive map-specific art direction, dense materials/vegetation, lighting, weather, water and cinematic effects at PC quality.','6. **Performance:** profile CPU/GPU, memory, draw calls, LOD, culling, batching, shadows, reflections and QA fleet budgets on representative PC hardware. Stream terrain LOD rebuilds through a near-player prioritized per-tick geometry budget before expanding the same scheduler to additional world systems.','7. **Release gate:** full CI, map-switch/restart regression, browser gameplay inspection, exact-commit Pages deployment success.','','## How to refresh this map','','Run from the repository root:','','```sh','node scripts/generateProjectSystemMap.mjs','```','','This regenerates the module inventory, import graph reachability, test-to-module direct-import index, map roster and workflow index. Update the explicit game-direction, data-flow, QA-contract, risk and roadmap sections in this generator whenever architecture or project direction changes.','');
 lines.push('## Complete source dependency index','','Every row lists local static imports and tests that directly import that module. This is an import inventory, not proof of complete semantic or runtime coverage.','','| Source module | Direct local imports | Directly importing tests |','|---|---|---|');
 for(const file of data.sourceFiles){
  const deps=data.dependencies[file]||[],tests=data.moduleTests[file]||[];
  lines.push(`| ${file} | ${deps.length?deps.join(', '):'—'} | ${tests.length?tests.join(', '):'—'} |`);
 }
 lines.push('','## Complete test-file inventory','','Every discovered regression test file is listed below; filenames do not guarantee complete scenario coverage.','');
 for(const file of data.testFiles)lines.push('- '+file);
 lines.push('','## Build scripts, technical documents and workflows','','### Scripts');
 for(const file of data.scriptFiles)lines.push('- '+file);
 lines.push('','### Technical documents');
 for(const file of data.docFiles)lines.push('- '+file);
 lines.push('','### Workflows');
 for(const file of data.workflowFiles)lines.push('- '+file);
 lines.push("","## PC height-integrated aerial perspective","","- `src/pcHeightFog.js` adds an analytic exponential height-density integral to PC `MeshStandardMaterial` and `MeshPhysicalMaterial` shaders after the existing distance-fog stage. It handles instanced and batched world positions and uses a bounded fog-height profile, weather-responsive density and sun-aligned scattering.","- The effect reuses the existing HDR render path and adds no geometry, render pass or draw call. Existing linear distance fog remains the far-distance layer; height fog supplies a restrained near-ground veil.","- The state is created only on PC, registers existing and subsequently added scene materials, composes with the cascaded-shadow shader callback, and restores prior material callbacks on world disposal. Mobile rendering remains on its existing lightweight path.","- Node tests cover profile bounds, shader injection, uniforms and material lifecycle. Headless Chromium/WebGL smoke renders both Ultra clouds and the height-fog ground shader, verifies changed pixels and checks that fog adds no render call.","- Fog balance, banding, depth interaction and GPU cost still require visual inspection and representative target-PC profiling.");
 return lines.join('\n');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.argv[2]?path.resolve(process.argv[2]):DEFAULT_ROOT;
 const output=path.join(root,'docs','PROJECT_SYSTEM_MAP.md');
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,renderProjectSystemMap(collectProjectMap(root))+'\n');
 process.stdout.write(`Generated ${path.relative(root,output)}\n`);
}
