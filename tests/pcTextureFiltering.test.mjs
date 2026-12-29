import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCTextureFiltering,getPCTextureAnisotropy} from '../src/pcTextureFiltering.js';
import {getPCGraphicsProfile} from '../src/pcGraphicsControl.js';
function sceneFixture(){
 const shared={anisotropy:1,needsUpdate:false},normal={anisotropy:2,needsUpdate:false};
 const paint={map:shared,normalMap:normal,roughnessMap:shared};
 const glass={map:shared,metalnessMap:{anisotropy:1,needsUpdate:false}};
 const root={children:[{material:paint},{material:[glass,paint]}],traverse(fn){fn(this);for(const child of this.children)fn(child);}};
 return {root,shared,normal,glass};
}
test('PC anisotropy tiers scale with graphics quality',()=>{
 assert.equal(getPCGraphicsProfile('standard').maxAnisotropy,4);
 assert.equal(getPCGraphicsProfile('high').maxAnisotropy,8);
 assert.equal(getPCGraphicsProfile('ultra').maxAnisotropy,16);
});
test('requested anisotropy is capped by actual GPU capability',()=>{
 assert.equal(getPCTextureAnisotropy({capabilities:{getMaxAnisotropy:()=>8}},{maxAnisotropy:16}),8);
 assert.equal(getPCTextureAnisotropy({capabilities:{getMaxAnisotropy:()=>2}},{maxAnisotropy:4}),2);
});
test('scene texture filtering visits material maps once and skips shared duplicates',()=>{
 const f=sceneFixture(),result=applyPCTextureFiltering({capabilities:{getMaxAnisotropy:()=>16}},f.root,{maxAnisotropy:8});
 assert.equal(result.anisotropy,8);assert.equal(result.textures,3);
 assert.equal(f.shared.anisotropy,8);assert.equal(f.normal.anisotropy,8);
 assert.equal(f.shared.needsUpdate,true);assert.equal(f.normal.needsUpdate,true);
});
test('already higher anisotropy is preserved and non-texture slots ignored',()=>{
 const texture={anisotropy:16,needsUpdate:false},root={traverse(fn){fn({material:{map:texture,normalMap:null}});}};
 const result=applyPCTextureFiltering({capabilities:{getMaxAnisotropy:()=>16}},root,{maxAnisotropy:4});
 assert.equal(texture.anisotropy,16);assert.equal(texture.needsUpdate,false);assert.equal(result.textures,1);
});
test('missing roots and low-capability renderers degrade safely',()=>{
 assert.deepEqual(applyPCTextureFiltering({},null,{maxAnisotropy:16}),{textures:0,anisotropy:1});
 assert.equal(getPCTextureAnisotropy({capabilities:{getMaxAnisotropy:()=>1}},{maxAnisotropy:16}),1);
});
