import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotGarageRenderState} from '../src/garageRenderDiagnostics.js';
function node({visible=true,isMesh=false,parent=null,material={visible:true,opacity:1},geometry={attributes:{position:{count:300}}}}={}){return {visible,isMesh,parent,material,geometry,traverse(fn){fn(this);for(const child of this.children||[])child.traverse(fn);}};}
test('garage render snapshot distinguishes hidden ancestors from visible meshes',()=>{
 const root=node(),car=node({parent:root,isMesh:true});root.children=[car];car.parent=root;
 const rig=node({visible:false});
 const snapshot=snapshotGarageRenderState({car,rig,studio:{classList:{contains:()=>true}},menu:{classList:{contains:()=>true}}});
 assert.equal(snapshot.meshCount,1);assert.equal(snapshot.visibleMeshCount,1);assert.equal(snapshot.rigVisible,false);assert.equal(snapshot.studioOrGarageMenuVisible,false);
});
test('garage render snapshot reports hidden mesh ancestry and material opacity',()=>{
 const parent=node({visible:false}),mesh=node({isMesh:true,parent,material:{visible:true,opacity:1}});parent.children=[mesh];
 const hiddenMaterial=node({isMesh:true,material:{visible:false,opacity:0}});
 const car={traverse(fn){parent.traverse(fn);fn(hiddenMaterial);}};
 const snapshot=snapshotGarageRenderState({car});
 assert.equal(snapshot.meshCount,2);assert.equal(snapshot.visibleMeshCount,0);assert.equal(snapshot.hiddenMeshCount,2);assert.equal(snapshot.materialHiddenMeshCount,1);assert.equal(snapshot.triangleCount,200);
});
test('garage render snapshot detects the active garage menu and excludes inactive menu tabs',()=>{
 const menu={classList:{contains:()=>false},querySelector:()=>({classList:{contains:()=>true}})};
 const snapshot=snapshotGarageRenderState({menu});
 assert.equal(snapshot.menuVisible,true);assert.equal(snapshot.garageMenuVisible,true);assert.equal(snapshot.studioOrGarageMenuVisible,true);
});
