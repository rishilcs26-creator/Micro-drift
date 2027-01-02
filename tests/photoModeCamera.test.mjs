import test from 'node:test';
import assert from 'node:assert/strict';
import {photoFocalLengthToFov,photoHourToElapsedSeconds,photoElapsedSecondsToHour,clampPhotoRollDegrees} from '../src/photoModeCamera.js';
test('photo lens presets map focal length to the expected field of view',()=>{
 const wide=photoFocalLengthToFov(24),normal=photoFocalLengthToFov(35),tele=photoFocalLengthToFov(85);
 assert.ok(wide>normal&&normal>tele);assert.ok(wide>70&&wide<80);assert.ok(Math.abs(normal-54.4)<.5);assert.ok(tele>20&&tele<30);
});
test('photo lens and sun-hour helpers clamp invalid inputs safely',()=>{
 assert.ok(Number.isFinite(photoFocalLengthToFov(NaN)));
 assert.ok(photoFocalLengthToFov(2)>photoFocalLengthToFov(35));
 assert.ok(photoHourToElapsedSeconds(28)>=0);
 assert.ok(photoHourToElapsedSeconds(-2)>=0);
});
test('photo sun-hour conversion round-trips across map phase offsets',()=>{
 for(const phaseOffset of [0,.018,.044,.12])for(const hour of [0,5.5,12,18,23.5]){
  const elapsed=photoHourToElapsedSeconds(hour,{phaseOffset,cycleSeconds:720});
  const recovered=photoElapsedSecondsToHour(elapsed,{phaseOffset,cycleSeconds:720});
  assert.ok(Math.abs(recovered-hour)<1e-8);
 }
});

test('photo horizon roll is finite and bounded',()=>{
 assert.equal(clampPhotoRollDegrees(8.5),8.5);
 assert.equal(clampPhotoRollDegrees(90),15);
 assert.equal(clampPhotoRollDegrees(-90),-15);
 assert.equal(clampPhotoRollDegrees(NaN),0);
});
