import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCHeatHazeShaderSources,disposePCHeatHazeState,getPCHeatHazeIntensity,getPCHeatHazeProfile,PC_HEAT_HAZE_VERSION} from '../src/pcHeatHaze.js';
test('PC heat haze quality tiers scale distortion radius and strength',()=>{
 assert.ok(getPCHeatHazeProfile('high').strength>getPCHeatHazeProfile('standard').strength);
 assert.ok(getPCHeatHazeProfile('ultra').radius>getPCHeatHazeProfile('high').radius);
});
test('thermal distortion responds to driving load and is disabled in menus',()=>{
 assert.equal(getPCHeatHazeIntensity({active:false,speed:40,throttle:1}),0);
 assert.equal(getPCHeatHazeIntensity({active:true,studio:true,speed:40,throttle:1}),0);
 assert.ok(getPCHeatHazeIntensity({active:true,speed:40,throttle:.8})>getPCHeatHazeIntensity({active:true,speed:0,throttle:0}));
 assert.equal(getPCHeatHazeIntensity({active:true,speed:1000,throttle:1,boost:true}),1);
});
test('post-process shader refracts the rendered scene only around engine and exhaust heat fields',()=>{
 const source=createPCHeatHazeShaderSources();
 assert.match(source.fragment,/texture2D\(tDiffuse,sampleUv\)/);
 assert.match(source.fragment,/heatField\(vUv,uEngineUv/);
 assert.match(source.fragment,/heatField\(vUv,uExhaustUv/);
 assert.match(source.fragment,/uResolution/);
 assert.match(source.fragment,/#include <colorspace_fragment>/);
});
test('heat haze shader uses bounded sampling and a stable version key',()=>{
 const source=createPCHeatHazeShaderSources();
 assert.match(source.fragment,/clamp\(vUv\+offset,vec2\(0\.001\),vec2\(0\.999\)\)/);
 assert.equal(PC_HEAT_HAZE_VERSION,'pc-thermal-heat-haze-motion-blur-v2');
});
test('post-process disposal is idempotent',()=>{
 const disposed={disposed:false,target:{dispose(){disposed.targetDone=true;}},material:{dispose(){disposed.materialDone=true;}},quad:{geometry:{dispose(){disposed.geometryDone=true;}}},postScene:{clear(){disposed.sceneDone=true;}}};
 assert.equal(disposePCHeatHazeState(disposed),true);
 assert.equal(disposePCHeatHazeState(disposed),false);
 assert.ok(disposed.targetDone&&disposed.materialDone&&disposed.geometryDone&&disposed.sceneDone);
});

test('localized vehicle blur is bounded to the projected car mask and quality profile',()=>{
 const source=createPCHeatHazeShaderSources();
 assert.match(source.fragment,/uniform vec2 uCarUv/);
 assert.match(source.fragment,/uniform vec2 uMotionUv/);
 assert.match(source.fragment,/float carMask=exp/);
 assert.match(source.fragment,/clamp\(carMask\*uMotionAmount\*0\.58,0\.0,0\.58\)/);
 assert.ok(getPCHeatHazeProfile('ultra').blurPixels>getPCHeatHazeProfile('high').blurPixels);
 assert.ok(getPCHeatHazeProfile('high').blurPixels>getPCHeatHazeProfile('standard').blurPixels);
});
