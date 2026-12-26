import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const engine=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
test('mobile driving uses independent left speed/gear and right steering/drift gesture zones',()=>{
 assert.match(main,/gesturePointers=new Map/);assert.match(main,/leftGesture/);assert.match(main,/rightGesture/);
 assert.match(main,/e\.clientX<innerWidth\*\.5\?'left':'right'/);
 assert.match(main,/shiftGear\(swipeVel>0\?1:-1\)/);
 assert.ok(main.includes('gestureSteerInput(p.startX,e.clientX)'));
 assert.match(main,/THREE\.MathUtils\.clamp\(\(dy-18\)\/48,0,1\)/);
 assert.match(main,/now-lastLeftTap<280/);assert.match(main,/state\.launchControl=true/);
 assert.match(css,/#hud\.gesture-driving \.drive-controls/);
});
test('desktop keys and touch gestures share the same player-controlled input merger',async()=>{
 const controls=await readFile(new URL('../src/inputControls.js',import.meta.url),'utf8');
 for(const key of ["keys.has('w')","keys.has('s')","keys.has('r')"])assert.ok(controls.includes(key),key);
 for(const key of ["keys.has('arrowleft')","keys.has('arrowright')"])assert.ok(main.includes(key),key);
 for(const mode of ['chase','cockpit','cinema','action'])assert.ok(html.includes('data-race-camera="'+mode+'"'));
 assert.match(main,/shiftGear\(1\)/);assert.match(main,/shiftGear\(-1\)/);
 assert.match(main,/k==='f'/);assert.match(main,/k==='c'/);assert.match(main,/k==='1'\|\|k==='2'\|\|k==='3'\|\|k==='4'/);
});
test('gearbox supports auto and manual five-speed, neutral, reverse and launch clutch',()=>{
 assert.match(engine,/gearOverride=null,autoSequential=true,neutral=false,launchControl=false,clutchKick=false/);
 assert.match(engine,/this\.neutral\?0/);assert.match(engine,/this\.gearOverride!==null/);
 assert.match(engine,/this\.autoSequential/);assert.match(engine,/this\.launchControl\?0/);
 assert.match(main,/gearPositions=\[-1,0,1,2,3,4,5\]/);assert.match(main,/gearModeBtn/);
});
test('original worlds, four garage cars and original simulation are preserved',()=>{
 for(const map of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.ok(html.includes('data-map="'+map+'"'));
 for(const car of ['timeAttack','outlaw','kei','jdm'])assert.ok(html.includes('data-vehicle="'+car+'"'));
 assert.match(main,/engine\.step\(dt,/);assert.match(main,/state\.steer,/);assert.match(main,/function buildWorld/);
});

test('Open World uses a free-roam street grid rather than the race circuit',async()=>{
 const maps=await readFile(new URL('../src/maps.js',import.meta.url),'utf8');
 assert.match(maps,/export function buildOpenWorldGeometry\(map\)/);
 assert.match(maps,/const OPEN_WORLD_PLANS=/);assert.match(maps,/for\(let x=-240;x<=240;x\+=20\)/);assert.match(maps,/for\(let z=-240;z<=240;z\+=20\)/);
 assert.match(maps,/rails:\[\],ribbons,colliders:\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/activeGameMode==='openWorld'\?buildOpenWorldGeometry\(map\)/);
 assert.match(main,/else routeCheckpoints=\[\]/);
 assert.match(main,/if\(activeGameMode==='openWorld'\)\{resetCar\(\);return;\}/);
});


test('all eleven destinations load their own detailed structural landmark kits at car-relative scale',async()=>{
 const [main,landmarks]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/mapLandmarkSystem.js',import.meta.url),'utf8')]);
 assert.match(main,/buildDestinationLandmarks\(\{id:activeMapId,scene,addBox:addSceneryBox,mat\}\)/);
 assert.match(main,/map\.route\.map\(\(\[x,z\]\)=>\[x\*MAP_WORLD_SCALE,z\*MAP_WORLD_SCALE\]\)/);
 for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.match(landmarks,new RegExp(id+':\\{name:'));
 assert.match(landmarks,/corrugated cardboard tunnels/);assert.match(landmarks,/cereal carton towers/);assert.match(landmarks,/book stacks/);
});
