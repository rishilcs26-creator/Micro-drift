import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ApexModSystem,GARAGE_CARS,PART_CATALOG,DEFAULT_BUILDS} from '../src/apexModSystem.js';

test('all four garage vehicles have complete, independently valid default builds',()=>{
 for(const id of Object.keys(GARAGE_CARS)){
  const system=new ApexModSystem(id),result=system.validateAndOptimise(system.defaultBuild());
  assert.equal(result.warnings.length,0,id+' default build should be clean');
  assert.equal(result.autoFixed.length,0);
  assert.ok(result.stats.massKg>.8&&result.stats.massKg<1.4);
  assert.ok(result.stats.handlingScore>=35&&result.stats.handlingScore<=99);
  assert.ok(system.getEngineConfig(result).peakTorque>0);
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
test('Kei chassis rejects an incompatible V8 and selects a compact alternative',()=>{
 const result=new ApexModSystem('kei').validateAndOptimise({engine:'trackV8'});
 assert.equal(result.state.engine,'streetTurbo');
 assert.ok(result.warnings.some(w=>w.includes('Kei chassis')));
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
 assert.match(main,/const modSystem=new ApexModSystem\('timeAttack'\)/);
 assert.match(main,/new MacroDriftEngine\(modSystem\.getEngineConfig\(modResult\)\)/);
 assert.match(main,/bodywork\.scale\.x=archScale/);
 assert.match(main,/const wheelStyle=fit\.wheels/);
 assert.match(main,/fit\.frontAero==='splitter'\|\|fit\.frontAero==='fmic'/);
 assert.match(main,/fit\.rollCage!=='off'/);
 assert.match(html,/id="modStudio"/);
 for(const id of ['mod-engine','mod-frontAero','mod-rearWing','mod-tires','mod-wheels','mod-suspension','mod-wheelDiam','mod-offset','mod-rideHeight','mod-frontCamber','mod-rearCamber'])assert.ok(html.includes('id="'+id+'"'),id+' control must exist');
 assert.match(main,/new DynamicChaseCamera\(camera\)/);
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

test('primary pedals have explicit non-collapsible touch hit areas',async()=>{
 const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
 const html=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(html,/id="accelerator"/);assert.match(html,/id="brakePedal"/);
 assert.match(css,/#hud:not\(\.hidden\) \.pedal-stack>\.pedal\{[^}]*min-width:58px!important;[^}]*min-height:86px!important/s);
 assert.match(css,/#hud:not\(\.hidden\) \.drive-controls\{[^}]*display:flex!important/s);
 assert.match(css,/#hud:not\(\.hidden\) \.pedal-stack\{[^}]*min-width:124px!important/s);
});
test('race countdown is a top-level visible overlay and starts after map selection',async()=>{
 const [main,html,css]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(html,/<div id="raceCountdown" class="race-countdown hidden"[^>]*>3<\/div>\s*<section id="pausePanel"/);
 assert.ok(html.indexOf('id="raceCountdown"')>html.indexOf('</section>\\n<section id="pausePanel"'));
 assert.match(main,/raceCountdown=3;raceGoTimer=0/);
 assert.match(main,/countdown\.classList\.remove\('hidden'\)/);
 assert.match(main,/setAttribute\('aria-label','Go'\)/);
 assert.match(main,/if\(raceCountdown>0\)/);
 assert.match(css,/#raceCountdown\{position:fixed!important/);
 assert.match(css,/#raceCountdown:not\(\.hidden\)\{display:grid!important/);
 assert.match(main,/throttle:state\.brake\?0:state\.throttle/);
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
 assert.ok(main.includes("$('startRaceBtn').addEventListener('click'"));
});
test('settings controls update the existing sound and steering preferences',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="settingsSoundBtn"/);assert.match(html,/id="settingsSteeringBtn"/);
 assert.ok(main.includes("$('settingsSoundBtn').addEventListener"));
 assert.ok(main.includes("$('settingsSteeringBtn').addEventListener"));
 assert.match(main,/function syncSettingsControls\(\)/);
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

test('pedal hitboxes remain non-zero when HUD is activated and cannot flex-collapse',async()=>{
 const [html,css,main]=await Promise.all([
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8')
 ]);
 for(const id of ['accelerator','brakePedal']){
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,'unique '+id);
  assert.match(css,new RegExp('#hud #'+id+'\\{height:(104|86)px!important;min-height:(104|86)px!important\\}'));
 }
 assert.ok(css.includes('#hud .pedal-stack>.pedal{display:flex!important;position:relative!important;box-sizing:border-box!important;flex:0 0 58px!important;width:58px!important;min-width:58px!important;height:86px!important;min-height:86px!important;'));
 assert.ok(css.includes('#hud .drive-controls{display:flex!important;position:absolute!important;')&&css.includes('min-width:180px!important;height:auto!important;min-height:88px!important;')&&css.includes('pointer-events:auto!important;touch-action:none!important}'));
 assert.ok(css.includes('#hud .drive-controls>button{flex:0 0 auto!important;min-width:44px!important;min-height:42px!important;'));
 assert.ok(css.includes('@media(orientation:landscape) and (max-height:500px)'));
 assert.match(main,/accelerator/);assert.match(main,/brakePedal/);
});
test('pedal controls remain player-input elements; no automatic throttle is introduced by hitbox fix',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="accelerator" class="pedal accelerator"/);
 assert.match(html,/id="brakePedal" class="pedal brake-pedal"/);
 assert.match(main,/addEventListener\('pointerdown'/);
 assert.match(main,/pedalThrottle/);
 assert.doesNotMatch(main,/setInterval\([^)]*accelerator/);
});

test('mechanic workshop uses instanced set dressing for lighting, cabinets, lift and tyre stacks',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 for(const feature of ['cabinetRows','luminous','liftPosts','liftPads','tyres','benchLegs','toolBoard'])assert.ok(source.includes(feature),'missing workshop feature '+feature);
 assert.match(source,/new THREE\.InstancedMesh\(geometry,material,items\.length\)/);
 assert.match(source,/if\(activeMapId==='mechanic'\)/);
});
