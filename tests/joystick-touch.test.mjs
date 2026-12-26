import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('iOS joystick touch identifier is declared before touch handlers run',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/driveStickPointer=null,driveTouchId=null/);
 assert.match(main,/addEventListener\('touchstart'/);
 assert.match(main,/driveTouchId=touch\.identifier/);
 assert.match(main,/find\(item=>item\.identifier===driveTouchId\)/);
 assert.match(main,/const releaseDriveTouch=e=>/);
});

test('joystick touch samples update both the visible knob and player drive state',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/driveKnob\.style\.transform=\x60translate3d\(calc\(-50% \+ \$\{input\.x\}px\), calc\(-50% \+ \$\{input\.y\}px\), 0\)\x60/);
 assert.match(main,/state\.driveStickInput=\{active:true,source:typeof driveStickPointer==='string'\?'TOUCH':'POINTER'/);
 assert.match(main,/const liveStick=state\.driveStickInput/);
});

test('iOS joystick follows the active touch list even when changedTouches is empty',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/\[\.\.\.e\.touches,\.\.\.e\.changedTouches\]\.find\(item=>item\.identifier===driveTouchId\)/);
 assert.match(main,/\},\{capture:true,passive:false\}\)/);
});

test('joystick knob uses a compositor-friendly transform for every touch sample',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/driveKnob\.style\.transform=\x60translate3d\(calc\(-50% \+ \$\{input\.x\}px\), calc\(-50% \+ \$\{input\.y\}px\), 0\)\x60/);
});

test('global touch and pointer capture route joystick input through the actual hit area and expose live telemetry',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const rect=driveStick\.getBoundingClientRect\(\),path=e\.composedPath\?\.\(\)\|\|\[\]/);
 assert.match(main,/driveStick\.contains\(e\.target\)/);
 assert.match(main,/addEventListener\('pointerdown',[\s\S]*?e\.pointerType!=='touch'/);
 assert.match(main,/touch\.clientX>=rect\.left&&touch\.clientX<=rect\.right/);
 assert.match(main,/window\.__macroDriftRuntime=\{snapshot:/);
 assert.match(main,/runtimePhysicsStepCount\+\+/);
});
