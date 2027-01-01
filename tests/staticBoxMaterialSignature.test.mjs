import test from 'node:test';
import assert from 'node:assert/strict';
import {getStaticBoxMaterialSignature} from '../src/staticBoxMaterialSignature.js';
const color=hex=>({getHex:()=>hex});
const physical={type:'MeshPhysicalMaterial',color:color(0x91b9bd),roughness:.16,metalness:.03,opacity:1,transmission:.18,thickness:.12,ior:1.45,emissive:color(0),emissiveIntensity:1,depthWrite:true,depthTest:true,side:0};
test('equivalent material configurations produce stable batch signatures',()=>{
 assert.equal(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical}));
});
test('transmission and physical thickness separate otherwise matching glass materials',()=>{
 assert.notEqual(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical,transmission:.4}));
 assert.notEqual(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical,thickness:.3}));
});
test('emissive, alpha and render-state differences never share a static batch material',()=>{
 for(const patch of [{emissiveIntensity:.2},{opacity:.5},{alphaTest:.3},{depthWrite:false},{side:2},{ior:1.6}]){
  assert.notEqual(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical,...patch}));
 }
});
test('texture and normal-scale differences are included',()=>{
 assert.notEqual(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical,map:{uuid:'a'}}));
 assert.notEqual(getStaticBoxMaterialSignature(physical),getStaticBoxMaterialSignature({...physical,normalScale:{x:.5,y:.5}}));
});
test('rejects invalid material inputs',()=>assert.throws(()=>getStaticBoxMaterialSignature(null),TypeError));
test('runtime uses the complete material signature for box batching',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('getStaticBoxMaterialSignature(material)'));
});
