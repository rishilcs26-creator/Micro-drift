import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {segmentReferenceWheelNodes} from '../src/vehicleWheelSegmentation.js';

function appendBox(positions, indices, center, extent) {
  const [x,y,z]=center, [sx,sy,sz]=extent;
  const base=positions.length/3;
  for(const dx of [-sx/2,sx/2])for(const dy of [-sy/2,sy/2])for(const dz of [-sz/2,sz/2]){
    positions.push(x+dx,y+dy,z+dz);
  }
  const faces=[
    [0,2,3],[0,3,1],[4,5,7],[4,7,6],
    [0,1,5],[0,5,4],[2,6,7],[2,7,3],
    [0,4,6],[0,6,2],[1,3,7],[1,7,5]
  ];
  for(const face of faces)indices.push(base+face[0],base+face[1],base+face[2]);
}

function makeCombinedVehicle(rotationY=0) {
  const positions=[],indices=[];
  appendBox(positions,indices,[0,.3,0],[.9,.36,1.45]);
  for(const x of [-.2,.2])for(const z of [-.32,.32]){
    appendBox(positions,indices,[x,-.1,z],[.1,.11,.09]);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  const model=new THREE.Group();
  model.scale.setScalar(2);
  model.rotation.y=rotationY;
  model.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial()));
  const chassis=new THREE.Group();
  for(const name of ['frontLeftWheelPivot','frontRightWheelPivot','rearLeftWheelPivot','rearRightWheelPivot']){
    const pivot=new THREE.Group();pivot.name=name;chassis.add(pivot);
  }
  chassis.add(model);
  chassis.updateMatrixWorld(true);
  return {model,chassis};
}

for(const [label,rotationY] of [['standard-axis',0],['rotated-longitudinal-axis',Math.PI/2]]){
  test('recovers four independently animated wheel nodes from '+label+' combined geometry',()=>{
    const {model,chassis}=makeCombinedVehicle(rotationY);
    const result=segmentReferenceWheelNodes(model,chassis,{THREE,rotationY});
    assert.equal(result.loaded,true,result.reason);
    assert.equal(result.wheelNodeNames.length,4);
    assert.equal(result.wheelTriangleCounts.length,4);
    assert.ok(result.wheelTriangleCounts.every(count=>count===12));
    assert.equal(result.bodyTriangleCount,12);
    for(const name of result.wheelNodeNames){
      const pivot=chassis.getObjectByName(name.replace('WheelNode','WheelPivot'));
      assert.ok(pivot);
      const wheel=pivot.getObjectByName(name);
      assert.ok(wheel?.isMesh);
      assert.equal(wheel.userData.recoveredFromCombinedGLB,true);
      assert.ok(Math.abs(wheel.geometry.boundingBox.getCenter(new THREE.Vector3()).length())<1e-5);
      assert.ok(Number.isFinite(pivot.userData.referenceBaseY));
    }
    const bodyMesh=[];
    model.traverse(node=>{if(node.isMesh)bodyMesh.push(node);});
    assert.equal(bodyMesh.length,1);
    assert.equal(bodyMesh[0].geometry.index.count/3,12);
  });
}
