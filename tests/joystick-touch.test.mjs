import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('iOS joystick touch identifier is declared before touch handlers run',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/driveStickPointer=null,driveTouchId=null/);
 assert.match(main,/driveStick\.addEventListener\('touchstart'/);
 assert.match(main,/driveTouchId=touch\.identifier/);
 assert.match(main,/find\(item=>item\.identifier===driveTouchId\)/);
 assert.match(main,/const releaseDriveTouch=e=>/);
});

test('joystick touch samples update both the visible knob and player drive state',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/driveKnob\.style\.transform=\x60translate\(calc\(-50% \+ \$\{input\.x\}px\), calc\(-50% \+ \$\{input\.y\}px\)\)\x60/);
 assert.match(main,/state\.driveStickInput=\{active:true,source:typeof driveStickPointer==='string'\?'TOUCH':'POINTER'/);
 assert.match(main,/const liveStick=state\.driveStickInput/);
});
