export const GAME_EXPECTATIONS=Object.freeze({
 specVersion:'2.1',
 physics:Object.freeze({wheelRadius:.28,minTopSpeed:13.5,minGearsReached:3,stopSpeedAfterBrake:.15,maxDriftSpeedGain:.12,fps30vs60SpeedTol:.2,fps30vs60YawTol:.1}),
 controls:Object.freeze({requiredIds:Object.freeze(['world','speed','boostFill','accelerator','brakePedal','handbrakeBtn','boostBtn','steeringWheel','pauseBtn']),forbidJoystickUi:false,minPedalHitbox:20}),
 race:Object.freeze({totalLaps:3}),
 visuals:Object.freeze({hudSpeedMaxErrorKmh:2,hudBoostMaxErrorPct:3,minShadowSpan:24,cameraLooksAheadOfCar:true}),
 performance:Object.freeze({maxDrawCalls:220,maxGeometryLeakPerRun:6,maxTextureLeakPerRun:3,maxDrawCallRegressionPct:25})
});