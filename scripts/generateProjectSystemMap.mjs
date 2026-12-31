import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT=path.resolve(HERE,'..');
const GROUPS=[
 ['Open-world worldbuilding',/^(openWorld|collisionSpatialGrid|map(?:s|Terrain|District|Landmark|Structure)|track(?:Ribbon|Surface|Markings)|road|referenceProp)/i],
 ['Vehicle physics and handling',/^(engine|vehicle|tire|tyre|wheel|brake|clutch|transmission|differential|driveTorque|lateral|combinedSlip|antiRoll|aerodynamic|steering|suspension|abs|drift|terrainContact|terrainSlopeForces|v8Powertrain)/i],
 ['PC rendering and visual quality',/^pc|^postProcessing|^foliage|^leafTranslucency|^volumetric|^pbrSurface/i],
 ['Mobile compatibility and asset pipeline',/^mobile|^joystick|^scripts\/(?:createMobile|installReference)/i],
 ['Gameplay, progression and input',/^(input|viewCameras|camera|rivalAI|raceProgression|route|checkpoint|stunt|apex|garage|playerPreferences|gameSfx|analytics)/i],
 ['QA, telemetry and diagnostics',/^(simBot|worldDriveQa|qaExpectations|sessionDiagnostics|startupDiagnostics|frameTaskGuard)/i]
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
   hasTerrainPlanner:sourceSet.has('src/openWorldTerrain.js'),
   hasPCGraphics:sourceFiles.some(f=>f.startsWith('src/pc')),
   hasVehicleAssetPipeline:scriptFiles.some(f=>f.includes('Vehicle'))
  }
 };
}
const escapeMermaid=s=>s.replace(/[()]/g,'').replace(/[^\w .&/-]/g,'').trim();
export function renderProjectSystemMap(data){
 const lines=[];
 lines.push('# MACRO DRIFT — Living Project System Map','','> Generated by `node scripts/generateProjectSystemMap.mjs`. This is the repository-backed architecture index. It inventories code and direct test imports; it does not claim that every feature is complete or runtime-verified.','','## Project direction','','- **Product:** premium open-world driving and drifting game, PC-first quality target.','- **Current implementation:** Three.js browser game; Unreal Engine remains a future migration direction, not the active build target.','- **World design:** full-scale 10 km × 10 km free-drive envelope, 500 m terrain planning tiles, 11 destination identities, regional roads extending 4.32 km from centre, road-aware mountain heightfields and natural off-road exploration.','- **Vehicle direction:** preserve the four supplied original GLB vehicles and their embedded materials; PC wheel articulation is enabled only for four real-asset-verified original GLBs; mobile wheel LOD remains static.','- **Quality bar:** complete, integrated milestones; realistic world density and geography; stable handling, collisions, visual fidelity, scalability and regression protection.','','## Whole-game mind map','','```mermaid','mindmap','  root((MACRO DRIFT))','    Game direction','      PC-first premium open world','      Full-scale landscapes','      Drifting and free drive','      Original four-car garage','      Future Unreal migration','    Runtime and orchestration','      Three.js renderer and scene','      Main game loop','      Map lifecycle and disposal','      Input and camera','      HUD and garage','    World systems','      Eleven destinations','      Eight road-clear outer settlement pockets per destination','      Eight remote scenic access trails and continuous perimeter loop','      Four mixed-use districts and connected local street fabric at each outer settlement','      Terrain and surface physics','      100 regional chunks with four distance LOD levels','      150 m transition hysteresis','      Prioritized budgeted terrain rebuild queue','      Roads and infrastructure','      Road centreline and wheel-path grade audit','      Terrain-conforming roadside cut-bank geometry','      Regional road graph connectivity and junction audit','      Road shoulder terrain cross-section and cut-fill transition audit','      Districts and architecture','      500 m cell-based building detail groups and silhouette proxies','      Building render LOD remains separate from full collision geometry','      Mountains and ecology','      500 m spatial instance batches','      Far-field vegetation density proxies','      Round-robin visibility scheduler: max 128 batches per physics tick','      Distance hysteresis between detail tiers','      Eleven destination-specific vegetation density and detail-distance profiles','      Road-flattened 384 by 64 mountain heightfield','      Grounded downhill gravity from sampled terrain grade','      Weather day-night water',
      '      Coherent gust fronts and directional wind shear',
      '      Rain and mist driven foliage turbulence','      Pooled wind-driven ground-impact splashes',
      '      Wind-coupled stream pool and waterfall surface glints',
      '      Physically scaled PC volumetric cloud advection','      Discoveries and wildlife','    Vehicle simulation','      Powertrain and transmission','      Tyres and combined slip','      Brakes and ABS','      Suspension and aero','      Drift recovery and stunts','      Vehicle GLB loading and wheels','    Visual presentation','      PC shadows reflections HDR','      Atmosphere fog and lighting',
      '      Weather-coupled wind gust fronts and foliage turbulence','      Vegetation and wind','      Water spray smoke heat haze','      Road materials and wetness','    Validation and delivery','      Full Node regression suite','      Syntax and asset pipelines','      GitHub Actions','      GitHub Pages deployment','      Browser and target-PC runtime checks','```','','## Runtime dependency and data flow','','```mermaid','flowchart TD','  HTML[index.html + CSS] --> MAIN[src/main.js entrypoint]','  MAIN --> MAPS[src/maps.js destination definitions]','  MAIN --> WORLD[World build and map lifecycle]','  WORLD --> TERRAIN[Terrain, surface and height sampling]','  WORLD --> MOUNTAINS[Road-flattened 384x64 mountain heightfield]','  MOUNTAINS --> HEIGHT[Shared apron and mountain height sampler]','  HEIGHT --> ENGINE[Grounded terrain-grade gravity]','  TERRAIN --> TERRAINLOD[100 regional chunks with four LOD levels and hysteresis]','  TERRAINLOD --> STREAMBUDGET[Near-player prioritized rebuild queue: max two chunk geometries per physics tick]','  WORLD --> ROADS[Roads, districts, structures and scenery]','  ROADS --> REMOTETRAILS[Eight scenic access trails plus perimeter loop per destination]','  REMOTETRAILS --> QA[Shared road ribbon and route graph]','  ROADS --> SETTLEMENTS[Eight outer towns: 4 mixed-use districts each and 64 local street paths]','  SETTLEMENTS --> ARCHLOD[Streamed residential market workshop and farmstead architecture]','  ROADS --> ROADCOLLISION[Shared render/collision plans for barriers and bridge piers]','  ROADS --> ROADGRADE[Audit centreline and both wheel paths against authoritative terrain]','  ROADS --> ROADGRAPH[Spatial-hash endpoint topology and connected-component audit]','  ROADS --> ROADPROFILE[Sample lateral shoulder profiles against authoritative terrain]','  ROADGRADE --> DIAGNOSTICS[On-demand road and terrain audit reports]','  ROADGRAPH --> DIAGNOSTICS','  ROADPROFILE --> DIAGNOSTICS','  WORLD --> NATURE[Mountains, vegetation, water and ecology]','  NATURE --> VEGETATIONPROFILE[Biome-specific far density and detail-distance budgets]','  VEGETATIONPROFILE --> VEGETATIONLOD[Far-field density proxies: deterministic spatially distributed instance subsets]','  WORLD --> ARCHLOD[500 m building cells: detailed architecture to far silhouette proxies]','  ARCHLOD --> RENDER[Render-only LOD; full building collision geometry retained]','  WORLD --> WEATHER[Weather, day-night and atmosphere]',
  '  WEATHER --> WINDFRONT[Time-varying gust fronts, shear and turbulence]',
  '  WINDFRONT --> FOLIAGE[Wind-responsive trees and grass]',
  '  WINDFRONT --> RAIN[Wind-driven rain, tire spray and mist drift]',
  '  WINDFRONT --> WATER[Wind-coupled stream, pool and waterfall glints]','  MAIN --> ENGINE[src/engine.js production vehicle physics]','  ENGINE --> TIRES[Tyres, grip, slip and wear]','  ENGINE --> POWER[Powertrain, brakes and transmission]','  ENGINE --> SUSP[Wheel loads, suspension and aero]','  MAIN --> INPUT[Input, camera and player state]','  INPUT --> ENGINE','  STREAMBUDGET --> RENDER[Chunk geometry replacement and Three.js scene]','  VEGETATIONLOD --> VISIBILITYBUDGET[Round-robin visibility scheduler: max 128 batches per physics tick]','  VISIBILITYBUDGET --> RENDER[Near and far representation visibility changes]','  MAIN --> RENDER[Three.js rendering and post-processing]','  WORLD --> RENDER','  ENGINE --> RENDER','  MAIN --> DIAGNOSTICS[On-demand browser diagnostics only]','  TESTS[Node regression tests] --> CI[GitHub Actions checks]','  CI --> MERGE[Reviewed merge to main]','  MERGE --> PAGES[GitHub Pages deployment]','```','','## Repository inventory', '',`- Source modules: **${data.sourceFiles.length}**`,`- Regression test files: **${data.testFiles.length}**`,`- Utility/build scripts: **${data.scriptFiles.length}**`,`- GitHub Actions workflows: **${data.workflowFiles.length}**`,`- Existing technical documents: **${data.docFiles.length}**`,`- Modules reachable through local imports from the main/engine/map/QA entrypoints: **${data.reachable.length}** of **${data.sourceFiles.length}**.`,'', '### Destination roster','');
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
  'vehicle-regression.yml':'Focused vehicle runtime regression checks, path-gated to vehicle changes.',
  'mobile-assets.yml':'Builds and verifies reduced-geometry GLB LOD package.',
  'vehicle-geometry-diagnostics.yml':'Inspects original GLBs and uploads wheel-geometry candidate report.',
  'pages.yml':'Legacy manual-only Pages deployment workflow.',
  'jekyll-gh-pages.yml':'Legacy/static site workflow; inspect before changing deployment ownership.'
 };
 for(const w of data.workflowNames)lines.push(`| ${w.name} | \`${w.file}\` | ${w.events.join(', ')||'not parsed'} | ${purposes[path.basename(w.file)]||'See workflow file.'} |`);
 lines.push('','## QA execution policy','','- The production runtime activates 200 isolated logical QA agents per destination across eleven maps (2,200 total) only in open-world mode. Agents lazily own separate vehicle physics engines; no QA agent shares or mutates the player engine. Work is time-sliced with adaptive idle/frame budgets and locally checkpointed; telemetry is not uploaded.','- Agents follow the actual generated map ribbons, including remote access trails, perimeter loops and landmark spurs. Open connectors are driven in both directions and closed loops continuously; route identity and width are retained in checkpoints and telemetry.','- The selected destination receives an independent query cursor over its exact static collision grid and exact rendered height/tyre ground-contact callbacks. Other maps retain route and analytical biome coverage until selected; this is not simultaneous exact collider/height coverage of all eleven maps.','','## Outer settlement discovery sites','','- Every outer settlement receives one deterministic roadside scenic stop, landmark structure and discovery entry on its own local street network.','- The original three destination-specific scenic discoveries and eight settlement-specific entries remain; eight remote-trail lookouts expand the journal to nineteen discoveries per destination.','- Settlement stops are selected only from their tagged local loop/feeder roads, preserve at least 145 m spacing from other discovery sites and avoid district centres.','- The existing discovery landmark, landscape transition, ecology and wildlife planners consume the expanded nineteen-stop plan. Scenic-stop guardrail/sign and landmark-plinth collision proxies cover all nineteen sites and enter the static spatial broadphase.','- All eleven destinations are tested for eight outer stops, eight remote lookouts, nineteen stable discovery identities and nineteen matching landmark sites.','','## Outer settlement local access roads','','- Every outer settlement is connected to its corresponding outer regional-loop junction by a feeder road and a compact four-edge local street loop.','- Each settlement receives one 190 m × 140 m loop with 9.2 m road width plus a direct feeder to the outward loop edge. Across eight settlements this adds 16 road ribbons and 40 road segments per destination.','- These roads join the authoritative destination road list, so road rendering, terrain road-envelope flattening, road-grade/corridor audits, vegetation clearance, markings, roadside systems and ambient traffic all consume the same geometry.','- The loop and feeder plans are deterministic and tested across all eleven maps. This creates connected settlement access; bespoke town landmarks and service interiors remain the next content pass.','','## Spatially indexed world collisions','','- Static terrain, vegetation, buildings, roadside structures, barriers and bridge supports are inserted into a 64 m uniform-grid broadphase once per destination rebuild.','- Each physics step queries only the player\'s nearby grid cells instead of scanning every static obstacle in the entire 10 km world. Colliders spanning unusually many cells use a bounded global fallback so they are never dropped.','- Query epochs deduplicate colliders that overlap multiple queried cells. The grid stores references to the original collision records; it does not duplicate geometry or alter contact resolution.','- Moving ambient traffic remains in a separate small dynamic layer updated with the sampled vehicle poses. Race-track collisions retain their original array path.','- The broadphase is covered by unit and runtime-wiring tests. Actual CPU savings and target-PC frame-time impact still require profiling.','','## Ambient road traffic','','- Each destination derives deterministic traffic paths from its authored regional road ribbons, with at most eight instanced vehicles on PC and four on mobile. Lane offsets, spacing, route direction and curvature-aware speed limits are deterministic.','- Body, cabin, wheels, headlights and taillights use five instanced render batches; traffic is not given independent rigid-body physics.','- Weather and night conditions modulate headlight response; endpoint braking, player-closing courtesy braking and turn indicators animate the rear lamps.','- Current traffic samples generate bounded oriented collision proxies that are included in the player vehicle collision set. This is gameplay traffic, not test-car simulation.','- Traffic logic and collision geometry have Node regression coverage; visible scale, collision feel and CPU/GPU cost still require browser inspection and representative target-PC profiling.','','## Mountain road corridor continuity','','- The 384 × 64 mountain belt keeps its own spatial road-envelope index for road flattening and terrain blending.','- One shared 128 m road-envelope index is built per destination and reused by mountain ecology, meadow and stream planners; all receive the same active `trackData.roads` descriptors.','- Forest and scrub placement stays at least 16 m from road envelopes, meadow grass/flowers at least 6 m, and stream-water mesh segments are omitted within 12 m of a mapped road crossing.','- Stream centreline paths and downhill-flow audits remain unchanged; only intersecting water triangles are removed, leaving a controlled road-crossing gap for drainage/culvert treatment.','- Road descriptors, shared-index wiring, vegetation clearance and stream-gap geometry have deterministic Node tests. Visual fit of every culvert and target-PC build-time savings still require inspection/profiling.','','## Expanded roadside collision coverage','','- Night road marker posts use bounded circle proxies derived from the exact marker plan, capped at 520 per destination.','- Mountain-stream stones use scale-derived circle proxies, capped at 256 per destination, and are generated from the same stream-detail plan as visible rocks.','- Both collider sets reset on map rebuild and enter only the open-world player collision set. Tests cover geometry alignment, malformed records, caps, reset and runtime wiring.','- Building foundations, barriers, bridge supports, retaining walls, road-cut banks, drainage headwalls, delineators, lamps, scenic-stop rails and discovery plinths are also covered by plan-derived collision proxies. Full terrain, water-boundary and all-prop collision continuity remain audit items.','','## Frame-budgeted scenery visibility','','- `updateOpenWorldVisibilityBatchesBudgeted` processes at most 128 visibility batches per physics tick using a persistent round-robin cursor.','- The scheduler preserves existing cell-distance and detail-distance hysteresis, including far-density proxy swaps; mesh visibility is mutated only when a batch state changes.','- Work is bounded per tick. A complete sweep takes `ceil(batchCount / 128)` physics ticks; this is a scheduling bound, not a measured CPU-performance claim.','- The cursor resets when the selected world is rebuilt, so stale map batches cannot inherit scheduling state.','','## Outer-ring settlement generation','','- `src/openWorldOuterSettlements.js` places one deterministic district near each of the eight regional-loop junctions, offset inward/laterally from the arterial and outer loop.','- Candidate sites are checked against all road envelopes, require at least 120 m clearance and maintain at least 450 m separation.','- Four inner points of interest plus eight outer settlement pockets create twelve district centres per destination. Existing architecture, ecology, grass, geology and discovery planners consume the expanded list.','','## Mountain terrain and player physics','','- Each open-world destination builds a road-aware 384 × 64 annular mountain heightfield spanning approximately 1.35–3.65 km from the world centre. Road envelopes are flattened before the mesh and shared sampler are used.','- Player wheel contacts consume the combined terrain-apron and mountain height sampler. The vehicle engine samples front/rear and left/right grade and applies gravity projected onto the local ground plane.','- Mountain ecology and meadow placement use the same triangle interpolation as the rendered mesh so vegetation follows the actual surface.','- Regional tree counts remain destination-specific through the biome profile; vegetation uses spatial batches and distance LOD rather than a fixed fleet of simulation agents.','','## Rain impact splash visuals','','- Rain creates a bounded pool of 128 expanding ground-impact rings around the player/camera. Each impact samples the authoritative rendered ground-height function, so splashes follow slopes.','- Spawn rate follows rain intensity; wind advects impact placement slightly, and each ring expands and fades before its pooled slot is reused.','- These are visual-only particles. They do not add collision bodies or change tyre/vehicle physics.',
     '- PC height fog: PC MeshStandard/Physical shaders receive a bounded analytic height-density integral after distance fog, with weather and sun response, instanced/batched world positions and no added geometry, pass or draw call. Mobile remains unchanged.','','## Cell-based architecture HLOD design','','- `src/openWorldArchitectureLod.js` deterministically partitions the existing building plan into 500 m cells, including negative-coordinate and exact-boundary locations.','- Each cell has a full-detail architecture group and a far proxy group. Far proxies use the existing shared static-box batcher and one simplified silhouette per building; they do not create a separate high-poly asset or duplicate collision geometry.','- The existing visibility scheduler applies independent detail and outer-cell hysteresis. Visual transitions, skyline fidelity, window-light behaviour, and memory/CPU/GPU impact still need browser inspection and target-PC profiling.','- Building collision generation remains based on the complete original architecture plan before any render-only LOD grouping.','','## Verified boundaries and open engineering risks','','| Area | Current evidence | What is not yet proven / next audit |','|---|---|---|','| Map scale | 10 km × 10 km terrain envelope; 500 m terrain tiles; regional roads extend about 4.32 km from the centre. | Validate in-browser terrain continuity, outer-region density, traversability and road-to-terrain transitions on every map. |','| QA | 2,200 isolated logical agents follow generated ribbons; selected-map live collider and exact ground-contact sampling. | Validate exact-head tests, browser traversal and target-PC frame/memory cost; only the selected destination has live rendered samplers. |','','| Vehicle assets | Release-driven original GLB installation and asset verification workflows exist. | Verify four originals, embedded textures, correct wheel pivots and runtime articulation in browser. |','| Visual quality | PC rendering modules exist for cascaded shadows, reflections, HDR/post, fog, atmosphere and effects. | Module presence is not proof of final visuals; inspect screenshots/browser runtime and benchmark representative PC GPUs. |','| CI | Node syntax/regression and asset workflows exist. | Node tests do not compile WebGL shaders, render maps, prove collision behavior in browser or benchmark hardware. |','| Delivery | Static workflow deploys main to GitHub Pages. | Only share a preview after the exact merged commit has a successful Pages deployment. |','','## Development roadmap and completion gates','','1. **World-scale audit:** measure each destination’s playable bounds, road network extent, terrain geometry, population density, off-road traversal and collision continuity.','2. **Complete geography:** expand/shape connected road networks, terrain regions, settlements, landmarks, water and off-road routes so the 10 km envelope is intentionally populated rather than mostly empty.','3. **World interaction:** close gaps in terrain/prop/building/water/road collisions; validate vehicle access, slopes, barriers and recovery routes.','4. **Vehicle quality:** preserve the four originals; finish fit, grounding, wheel articulation, suspension, handling and drift validation.','5. **Visual finish:** build cohesive map-specific art direction, dense materials/vegetation, lighting, weather, water and cinematic effects at PC quality.','6. **Performance:** profile CPU/GPU, memory, draw calls, LOD, culling, batching, shadows and reflections on representative PC hardware. Terrain LOD rebuilds remain near-player prioritized and capped at two chunk geometries per physics tick; scenery visibility uses a separate round-robin budget of 128 batches per physics tick.','7. **Release gate:** full CI, map-switch/restart regression, browser gameplay inspection, exact-commit Pages deployment success.','','## How to refresh this map','','Run from the repository root:','','```sh','node scripts/generateProjectSystemMap.mjs','```','','This regenerates the module inventory, import graph reachability, test-to-module direct-import index, map roster and workflow index. Update the explicit game-direction, data-flow, QA-policy, risk and roadmap sections in this generator whenever architecture or project direction changes.','');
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
 return lines.join('\n');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.argv[2]?path.resolve(process.argv[2]):DEFAULT_ROOT;
 const output=path.join(root,'docs','PROJECT_SYSTEM_MAP.md');
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,renderProjectSystemMap(collectProjectMap(root))+'\n');
 process.stdout.write(`Generated ${path.relative(root,output)}\n`);
}
