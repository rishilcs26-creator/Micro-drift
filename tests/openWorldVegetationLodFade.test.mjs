import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldVegetationLodFade,installOpenWorldVegetationLodFade,bindOpenWorldVegetationLodFade} from '../src/openWorldVegetationLodFade.js';

test('vegetation LOD fade uses a smooth bounded transition',()=>{
 assert.equal(getOpenWorldVegetationLodFade(0,{startDistance:100,endDistance:200}),0);
 assert.equal(getOpenWorldVegetationLodFade(100,{startDistance:100,endDistance:200}),0);
 assert.equal(getOpenWorldVegetationLodFade(150,{startDistance:100,endDistance:200}),.5);
 assert.equal(getOpenWorldVegetationLodFade(200,{startDistance:100,endDistance:200}),1);
 assert.equal(getOpenWorldVegetationLodFade(300,{startDistance:100,endDistance:200}),1);
});

test('vegetation LOD fade rejects malformed distances',()=>{
 assert.throws(()=>getOpenWorldVegetationLodFade(-1,{startDistance:0,endDistance:1}),RangeError);
 assert.throws(()=>getOpenWorldVegetationLodFade(1,{startDistance:1,endDistance:1}),RangeError);
 assert.throws(()=>getOpenWorldVegetationLodFade(1,{startDistance:NaN,endDistance:2}),RangeError);
});

test('shared material receives one complementary dither shader patch and stable cache key',()=>{
 let previousCompileCalls=0;
 const material={userData:{},needsUpdate:false,onBeforeCompile(shader){previousCompileCalls++;shader.uniforms.previous={value:1};},customProgramCacheKey(){return 'foliage-wind-v2';}};
 assert.equal(installOpenWorldVegetationLodFade(material),true);
 assert.equal(installOpenWorldVegetationLodFade(material),false);
 const shader={uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <dithering_fragment>\n}'};
 material.onBeforeCompile(shader,{});
 assert.equal(previousCompileCalls,1);
 assert.ok(shader.uniforms.previous);
 assert.ok(shader.fragmentShader.includes('uniform float macroDriftVegetationLodFade;'));
 assert.ok(shader.fragmentShader.indexOf('uniform float macroDriftVegetationLodFade;')<shader.fragmentShader.indexOf('void main()'));
 assert.ok(shader.fragmentShader.includes('macroDriftVegetationLodFade'));
 assert.ok(shader.fragmentShader.includes('macroDriftLodNoise'));
 assert.ok(shader.fragmentShader.includes('if (macroDriftLodNoise < macroDriftVegetationLodFade) discard'));
 assert.ok(shader.fragmentShader.includes('if (macroDriftLodNoise >= macroDriftVegetationLodFade) discard'));
 assert.equal(material.userData.macroDriftVegetationLodShader,shader);
 assert.match(material.customProgramCacheKey(),/foliage-wind-v2.*complementary-vegetation-lod-dither-v1/);
 assert.equal(material.needsUpdate,true);
});

test('per-object render bindings apply detail and proxy uniforms without cloning shared material',()=>{
 const shader={uniforms:{macroDriftVegetationLodFade:{value:0},macroDriftVegetationLodRole:{value:0}}};
 const material={userData:{macroDriftVegetationLodShader:shader}};
 let previousCalls=0;
 const detail={userData:{},onBeforeRender(){previousCalls++;}};
 const proxy={userData:{}};
 assert.equal(bindOpenWorldVegetationLodFade(detail,{role:'detail',fade:.25}),true);
 assert.equal(bindOpenWorldVegetationLodFade(detail,{role:'detail',fade:.5}),false);
 assert.equal(bindOpenWorldVegetationLodFade(proxy,{role:'proxy',fade:.75}),true);
 detail.onBeforeRender(null,null,null,null,material,null);
 assert.equal(shader.uniforms.macroDriftVegetationLodFade.value,.5);
 assert.equal(shader.uniforms.macroDriftVegetationLodRole.value,0);
 proxy.onBeforeRender(null,null,null,null,material,null);
 assert.equal(shader.uniforms.macroDriftVegetationLodFade.value,.75);
 assert.equal(shader.uniforms.macroDriftVegetationLodRole.value,1);
 assert.equal(previousCalls,1);
});

test('vegetation LOD shader and mesh bindings validate inputs',()=>{
 assert.throws(()=>installOpenWorldVegetationLodFade(null),TypeError);
 assert.throws(()=>bindOpenWorldVegetationLodFade(null),TypeError);
 assert.throws(()=>bindOpenWorldVegetationLodFade({},{role:'other'}),RangeError);
 assert.throws(()=>bindOpenWorldVegetationLodFade({},{fade:1.1}),RangeError);
 const material={userData:{}};
 installOpenWorldVegetationLodFade(material);
 assert.throws(()=>material.onBeforeCompile({uniforms:{},fragmentShader:'void main(){}'}),/missing a required fragment insertion point/);
});
