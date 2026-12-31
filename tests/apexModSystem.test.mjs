import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ApexModSystem,GARAGE_CARS,PART_CATALOG,DEFAULT_BUILDS} from '../src/apexModSystem.js';

test('all garage vehicles have complete, independently valid default builds',()=>{
 for(const id of Object.keys(GARAGE_CARS)){
  const system=new ApexModSystem(id),result=system.validateAndOptimise(system.defaultBuild());
  assert.equal(result.warnings.length,0,id+' default build should be clean');
  assert.equal(result.autoFixed.length,0);
  assert.ok(result.stats.massKg>.8&&result.stats.massKg<1.4);
  assert.ok(result.stats.handlingScore>=35&&result.stats.handlingScore<=99);
  assert.ok(system.getEngineConfig(result).peakTorque>0);
 }
});
test('Kei Truck factory setup does not spawn an external half-cage through the cab',()=>{
 const system=new ApexModSystem('kei');
 assert.equal(system.defaultBuild().rollCage,'off');
 assert.equal(system.validateAndOptimise(system.defaultBuild()).state.rollCage,'off');
});
test('every stock garage vehicle is configured for at least 180 km/h with highway gearing',()=>{
 for(const id of Object.keys(GARAGE_CARS)){
  const system=new ApexModSystem(id),result=system.validateAndOptimise(system.defaultBuild());
  const config=system.getEngineConfig(result);
  assert.ok(config.maxSpeed*3.6>=180,id+' minimum top speed must exceed 180 km/h');
  assert.ok(config.peakTorque>=.38,id+' must have enough torque for highway acceleration');
  assert.ok(config.aeroDrag<=.001,id+' drag must not choke the top end');
 }
});
test('unknown vehicle and invalid part identifiers are handled safely',()=>{
 assert.throws(()=>new ApexModSystem('missing'),RangeError);
 const system=new ApexModSystem('timeAttack');
 const result=system.validateAndOptimise({engine:'not-real',tires:'not-real'});
 assert.equal(result.state.engine,'stock');
 assert.equal(result.state.tires,'street');
 assert.ok(result.warnings.length>=2);
 assert.ok(result.autoFixed.length>=2);
});
test('validation does not mutate the player supplied build object',()=>{
 const system=new ApexModSystem('jdm'),raw={...system.defaultBuild(),offset:99};
 const before={...raw};system.validateAndOptimise(raw);
 assert.deepEqual(raw,before);
});
test('non-finite and out-of-range geometry values are clamped to safe limits',()=>{
 const system=new ApexModSystem('kei');
 const result=system.validateAndOptimise({wheelDiam:99,offset:-99,rideHeight:-999,frontCamber:-99,rearCamber:-99});
 assert.equal(result.state.wheelDiam,20);
 assert.equal(result.state.offset,-8);
 assert.ok(result.state.rideHeight>=system.car.minRideHeightMm);
 assert.equal(result.state.frontCamber,-6);
 assert.equal(result.state.rearCamber,-6);
 assert.ok(result.warnings.length>=4);
});
test('turbo, intercooler, engine bay and rear aero dependencies are resolved',()=>{
 const system=new ApexModSystem('timeAttack');
 const result=system.validateAndOptimise({engine:'stock',frontAero:'fmic',rearWing:'none'});
 assert.equal(result.state.frontAero,'splitter');
 assert.equal(result.state.rearWing,'none');
 const highPower=system.validateAndOptimise({engine:'builtTwinTurbo',rearWing:'none'});
 assert.equal(highPower.state.rearWing,'ducktail');
 assert.ok(result.autoFixed.length>=1&&highPower.autoFixed.length>=1);
});
test('every garage vehicle runs a V8 and the Kei uses a compact displacement',()=>{
 for(const id of Object.keys(GARAGE_CARS)){
  const system=new ApexModSystem(id),result=system.validateAndOptimise(system.defaultBuild());
  const config=system.getEngineConfig(result);
  assert.equal(config.engineLayout,'V8');assert.equal(config.engineCylinders,8);
  assert.ok(config.engineDisplacementLitres>=4&&config.engineDisplacementLitres<=5.7);
 }
 const kei=new ApexModSystem('kei'),result=kei.validateAndOptimise({engine:'trackV8'});
 assert.equal(result.state.engine,'trackV8');
});
test('suspension, tire and camber interactions preserve a usable contact patch',()=>{
 const result=new ApexModSystem('jdm').validateAndOptimise({suspension:'low',tires:'slick',rideHeight:0,frontCamber:-8,rearCamber:-8});
 assert.ok(result.state.rideHeight>0);
 assert.ok(result.state.frontCamber>=-6&&result.state.rearCamber>=-6);
 assert.ok(result.stats.grip>=.72&&result.stats.grip<=1.42);
});
test('stats and physics configuration stay finite and within engine safety bounds for catalog combinations',()=>{
 for(const carId of Object.keys(GARAGE_CARS)){
  const system=new ApexModSystem(carId);
  for(const bodyKit of Object.keys(PART_CATALOG.bodyKit))
  for(const engine of Object.keys(PART_CATALOG.engine))
  for(const tires of Object.keys(PART_CATALOG.tires))
  for(const suspension of Object.keys(PART_CATALOG.suspension)){
   const result=system.validateAndOptimise({...system.defaultBuild(),bodyKit,engine,tires,suspension});
   for(const value of Object.values(result.stats))assert.ok(Number.isFinite(value),carId+' produced non-finite stats');
   const config=system.getEngineConfig(result);
   assert.ok(config.mass>=.82&&config.mass<=1.35);
   assert.ok(config.peakTorque>0&&config.maxSpeed>0&&config.maxLateralGrip>0&&config.brakeForce>0&&config.aeroDrag>0);
  }
 }
});
test('safe preview mode reports conflicts without changing selected parts',()=>{
 const system=new ApexModSystem('outlaw');
 const raw={...system.defaultBuild(),frontAero:'fmic',engine:'stock',offset:24};
 const result=system.validateAndOptimise(raw,false);
 assert.equal(result.state.frontAero,'fmic');
 assert.equal(result.state.offset,24);
 assert.ok(result.warnings.length>0);
 assert.equal(result.autoFixed.length,0);
});

test('garage studio applies validated tuning and renders selected modular parts',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.match(main,/const modSystem=new ApexModSystem\(selectedVehicleId\)/);
 assert.match(main,/new MacroDriftEngine\(\{\.\.\.modSystem\.getEngineConfig\(modResult\),tirePressures:/);
 assert.match(main,/bodywork\.scale\.x=archScale/);
 assert.match(main,/const wheelStyle=fit\.wheels/);
 assert.match(main,/fit\.frontAero==='splitter'\|\|fit\.frontAero==='fmic'/);
 assert.match(main,/fit\.rollCage!=='off'/);
 assert.match(main,/cageRoot\.rotation\.y=vehicleId==='kei'\?-Math\.PI\/2/);
 assert.match(html,/id="modStudio"/);
 for(const id of ['mod-engine','mod-frontAero','mod-rearWing','mod-tires','mod-wheels','mod-suspension','mod-wheelDiam','mod-offset','mod-rideHeight','mod-frontCamber','mod-rearCamber'])assert.ok(html.includes('id="'+id+'"'),id+' control must exist');
});

test('live HUD car switcher exposes every garage car and preserves per-car builds',async()=>{
 const [main,html,css]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 for(const id of Object.keys(GARAGE_CARS))assert.ok(html.includes('data-live-car="'+id+'"'),'missing HUD switch '+id);
 assert.match(html,/class="live-car-switcher"/);
 assert.match(css,/\.live-car-switcher\{position:absolute/);
 assert.match(main,/const savedVehicleBuilds=Object\.fromEntries/);
 assert.match(main,/savedVehicleBuilds\[selectedVehicleId\]=\{\.\.\.activeBuild\}/);
 assert.match(main,/engine\.config=\{\.\.\.engine\.config,\.\.\.config\}/);
 assert.match(main,/function replaceLiveVehicle\(\)/);
 assert.match(main,/document\.querySelectorAll\('\[data-live-car\]'\)/);
});

test('race countdown is a top-level visible overlay and starts after map selection',async()=>{
 const [main,html,css]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(html,/<div id="raceCountdown" class="race-countdown hidden"[^>]*>3<\/div>\s*<section id="pausePanel"/);
 assert.ok(html.indexOf('id="raceCountdown"')>html.indexOf('</section>\\n<section id="pausePanel"'));
 assert.match(main,/raceCountdown=activeGameMode==='race'\?3:0;raceGoTimer=0/);
 assert.match(main,/countdown\.classList\.remove\('hidden'\)/);
 assert.match(main,/setAttribute\('aria-label','Go'\)/);
 assert.match(main,/if\(raceCountdown>0\)/);
 assert.match(css,/#raceCountdown\{position:fixed!important/);
 assert.match(css,/#raceCountdown:not\(\.hidden\)\{display:grid!important/);
 assert.match(main,/throttle:raceInputLocked\?0:\(state\.brake\?0:state\.throttle\)/);
});

test('pre-race menu separates maps, garage, modifications and settings into exclusive tabs',async()=>{
 const [html,main,css]=await Promise.all([
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 for(const tab of ['maps','garage','mods','settings']){assert.ok(html.includes('data-menu-tab="'+tab+'"'));assert.ok(html.includes('data-menu-view="'+tab+'"'));}
 assert.match(main,/function showMenuTab\(tab\)/);
 assert.match(main,/view\.classList\.toggle\('active',view\.dataset\.menuView===tab\)/);
 assert.match(css,/\.menu-view\{display:none/);
 assert.match(css,/\.menu-view\.active\{display:block/);
 assert.match(html,/id="startRaceBtn"/);assert.match(html,/id="modStudio" open/);
});
test('map selection no longer launches immediately; explicit start race launches the selected map',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const select=main.slice(main.indexOf('function selectMap'),main.indexOf('function showMenuTab'));
 assert.doesNotMatch(select,/startGame\(\)/);
 assert.ok(main.includes('function bindLaunchControls(){'));
  assert.ok(main.includes("button.addEventListener('click',launchSelectedGame)"));
});
test('settings retain steering preferences without exposing removed audio controls',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.doesNotMatch(html,/id="settingsSoundBtn"/);assert.match(html,/id="settingsSteeringBtn"/);
 assert.ok(!main.includes("$('settingsSoundBtn').addEventListener"));
 assert.ok(main.includes("$('steeringModeBtn').addEventListener"));
 assert.ok(main.includes('steeringSensitivity'));assert.ok(main.includes('persistPreferences({steeringSensitivity}'));
});

test('Apex Garage has a dedicated full-screen workshop with grouped tuning and independent menu entry',async()=>{
 const [html,main,css]=await Promise.all([
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="garageStudio" class="garage-studio hidden"/);
 for(const tab of ['paint','body','stance','engine'])assert.ok(html.includes('data-tune-tab="'+tab+'"'));
 for(const id of ['garageTuningPanel','garage-spec-card','garageBackBtn','garageStartBtn','garageCollapseBtn','garageExpandBtn'])assert.ok(html.includes('id="'+id+'"')||html.includes('class="'+id+'"'));
 for(const id of ['mod-engine','mod-frontAero','mod-rearWing','mod-finish','mod-wheelDiam'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(main,/function openGarageStudio\(\)/);assert.match(main,/function closeGarageStudio\(\)/);
 assert.match(css,/\.garage-studio\{position:fixed;inset:0/);
 assert.match(css,/\.garage-tuning\.collapsed/);
});

test('mechanic workshop uses instanced set dressing for lighting, cabinets, lift and tyre stacks',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 for(const feature of ['cabinetRows','luminous','liftPosts','liftPads','tyres','benchLegs','toolBoard'])assert.ok(source.includes(feature),'missing workshop feature '+feature);
 assert.match(source,/new THREE\.InstancedMesh\(geometry,material,items\.length\)/);
 assert.match(source,/if\(activeMapId==='mechanic'\)/);
});

test('body kit is exposed as a populated garage tuning control in both shipped entry pages',async()=>{
 const [main,index,classic]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.match(main,/const categories=\['bodyKit','engine'/);
 assert.match(main,/for\(const category of \['bodyKit','engine'/);
 for(const html of [index,classic])assert.match(html,/<select id="mod-bodyKit"><\/select>/);
});

test('both shipped pages request the garage visibility fix with a fresh main module URL',async()=>{
 const [index,classic]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 for(const html of [index,classic])assert.match(html,/build-250-garage-glb-mod-visibility-1/);
});
