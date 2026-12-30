import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceWheelGeometry,assignWheelComponentRootsToAnchors,measureWheelRadialNormalEvidence} from '../src/vehicleWheelSegmentation.js';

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

function combinedGeometry(rotationY=0) {
  const positions=[],indices=[];
  appendBox(positions,indices,[0,.3,0],[.9,.36,1.45]);
  const longAxisIsX=Math.abs(rotationY)>.1;
  for(const longitudinal of [-.32,.32])for(const lateral of [-.2,.2]){
    const center=longAxisIsX?[longitudinal,-.1,lateral]:[lateral,-.1,longitudinal];
    appendBox(positions,indices,center,[.1,.11,.09]);
  }
  const values=new Float32Array(positions);
  const attribute={
    count:values.length/3,
    getX:i=>values[i*3],
    getY:i=>values[i*3+1],
    getZ:i=>values[i*3+2]
  };
  return {getAttribute:name=>name==='position'?attribute:null,index:{array:new Uint32Array(indices),count:indices.length}};
}

for(const [label,rotationY] of [['standard-axis',0],['rotated-longitudinal-axis',Math.PI/2]]){
  test('detects four spatial wheel assemblies in '+label+' combined geometry',()=>{
    const result=analyzeReferenceWheelGeometry(combinedGeometry(rotationY),{rotationY});
    assert.equal(result.loaded,true,result.reason);
    assert.equal(result.componentCount,5);
    assert.deepEqual(result.wheelAnchors.map(anchor=>anchor.name),[
      'rearLeft','rearRight','frontLeft','frontRight'
    ]);
    assert.ok(result.wheelAnchors.every(anchor=>anchor.seedTriangles>0));
    const centers=result.wheelAnchors.map(anchor=>anchor.center);
    assert.ok(centers.every(center=>center[1]<0));
    assert.equal(new Set(centers.map(center=>center.map(value=>value.toFixed(3)).join(','))).size,4);
  });
}


test('asset-specific calibration preserves front/rear identity when the GLB longitudinal axis is rotated',()=>{
  const wheelCenters={
    frontLeft:[-.32,-.1,-.2],frontRight:[-.32,-.1,.2],
    rearLeft:[.32,-.1,-.2],rearRight:[.32,-.1,.2]
  };
  const positions=[],indices=[];
  appendBox(positions,indices,[0,.3,0],[.9,.36,1.45]);
  for(const center of Object.values(wheelCenters))appendBox(positions,indices,center,[.1,.11,.09]);
  const values=new Float32Array(positions);
  const attribute={count:values.length/3,getX:i=>values[i*3],getY:i=>values[i*3+1],getZ:i=>values[i*3+2]};
  const geometry={getAttribute:name=>name==='position'?attribute:null,index:{array:new Uint32Array(indices),count:indices.length}};
  const result=analyzeReferenceWheelGeometry(geometry,{rotationY:Math.PI/2,wheelCenters});
  assert.equal(result.loaded,true,result.reason);
  assert.deepEqual(result.wheelAnchors.map(anchor=>anchor.name),['rearLeft','rearRight','frontLeft','frontRight']);
  assert.ok(Math.abs(result.wheelAnchors.find(anchor=>anchor.name==='frontLeft').center[0]+.32)<.01);
  assert.ok(Math.abs(result.wheelAnchors.find(anchor=>anchor.name==='rearLeft').center[0]-.32)<.01);
});

test('calibrated wheel centres require four distinct anchors and reject incomplete layouts',()=>{
  const wheelCenters={frontLeft:[-.32,-.1,-.2],frontRight:[-.32,-.1,.2],rearLeft:[.32,-.1,-.2],rearRight:[.32,-.1,.2]};
  const incomplete={frontLeft:wheelCenters.frontLeft,frontRight:wheelCenters.frontRight,rearLeft:wheelCenters.rearLeft};
  const result=analyzeReferenceWheelGeometry(combinedGeometry(Math.PI/2),{rotationY:Math.PI/2,wheelCenters:incomplete});
  assert.equal(result.loaded,false);
});

test('wheel rig assignment rejects nearby body islands outside the wheel assembly envelope',()=>{
  const best=new Map([
    ['rearLeft',{root:1,center:[-.32,-.1,-.2]}],
    ['rearRight',{root:2,center:[-.32,-.1,.2]}],
    ['frontLeft',{root:3,center:[.32,-.1,-.2]}],
    ['frontRight',{root:4,center:[.32,-.1,.2]}]
  ]);
  const candidates=[
    {root:1,center:[-.32,-.1,-.2]},
    {root:2,center:[-.32,-.1,.2]},
    {root:3,center:[.32,-.1,-.2]},
    {root:4,center:[.32,-.1,.2]},
    // A nearby body/fender island that the old 0.17 m proximity sweep captured.
    {root:9,center:[.47,-.08,-.2]}
  ];
  const assignments=assignWheelComponentRootsToAnchors(candidates,best);
  assert.equal(assignments.size,4);
  assert.equal(assignments.has(9),false);
});

test('overlapping wheel envelopes assign a component only to its nearest wheel anchor',()=>{
  const best=new Map([
    ['rearLeft',{root:1,center:[.42,-.1,-.2]}],
    ['rearRight',{root:2,center:[.42,-.1,.2]}],
    ['frontLeft',{root:3,center:[.32,-.1,-.2]}],
    ['frontRight',{root:4,center:[.32,-.1,.2]}]
  ]);
  const candidates=[
    {root:1,center:[.42,-.1,-.2]},
    {root:2,center:[.42,-.1,.2]},
    {root:3,center:[.32,-.1,-.2]},
    {root:4,center:[.32,-.1,.2]},
    {root:10,center:[.34,-.1,-.2]},
    {root:11,center:[.37,-.1,-.2]}
  ];
  const assignments=assignWheelComponentRootsToAnchors(candidates,best);
  assert.equal(assignments.get(10),2);
  assert.equal(assignments.has(11),false);
  assert.equal(new Set(assignments.values()).size,4);
});


test('live wheel recovery can attach only the four validated wheel seeds',()=>{
  const best=new Map([
    ['rearLeft',{root:1,center:[-.32,-.1,-.2]}],
    ['rearRight',{root:2,center:[-.32,-.1,.2]}],
    ['frontLeft',{root:3,center:[.32,-.1,-.2]}],
    ['frontRight',{root:4,center:[.32,-.1,.2]}]
  ]);
  const candidates=[
    {root:1,center:[-.32,-.1,-.2]},
    {root:2,center:[-.32,-.1,.2]},
    {root:3,center:[.32,-.1,-.2]},
    {root:4,center:[.32,-.1,.2]},
    {root:12,center:[.34,-.1,-.2]},
    {root:13,center:[.37,-.1,-.2]}
  ];
  const assignments=assignWheelComponentRootsToAnchors(candidates,best,{includeNearbyComponents:false});
  assert.equal(assignments.size,4);
  assert.deepEqual([...assignments.keys()].sort((a,b)=>a-b),[1,2,3,4]);
});


test('triangle-level wheel envelope keeps welded fender triangles on the chassis', async()=>{
  const {isTriangleInsideWheelEnvelope}=await import('../src/vehicleWheelSegmentation.js');
  const values=new Float32Array([
    0.00,0.00,0.00, 0.04,0.00,0.00, 0.00,0.04,0.00,
    0.18,0.00,0.00, 0.22,0.00,0.00, 0.18,0.04,0.00
  ]);
  const position={getX:i=>values[i*3],getY:i=>values[i*3+1],getZ:i=>values[i*3+2]};
  const indices=new Uint32Array([0,1,2,3,4,5]);
  const center=[0,0,0];
  assert.equal(isTriangleInsideWheelEnvelope(position,indices,0,center,0,2,0.14,0.08),true);
  assert.equal(isTriangleInsideWheelEnvelope(position,indices,3,center,0,2,0.14,0.08),false);
});


test('fixed calibrated wheel cylinder rejects welded arch geometry outside the tyre radius', async()=>{
 const {isTriangleInsideWheelEnvelope}=await import('../src/vehicleWheelSegmentation.js');
 const values=new Float32Array([
  .02,0,0, .04,.02,0, .00,.02,.02,
  .16,0,0, .18,.02,0, .14,.02,.02
 ]);
 const position={getX:i=>values[i*3],getY:i=>values[i*3+1],getZ:i=>values[i*3+2]};
 const indices=new Uint32Array([0,1,2,3,4,5]);
 const calibratedTyreCenter=[0,0,0];
 assert.equal(isTriangleInsideWheelEnvelope(position,indices,0,calibratedTyreCenter,0,2,.14,.08),true);
 assert.equal(isTriangleInsideWheelEnvelope(position,indices,3,calibratedTyreCenter,0,2,.14,.08),false);
});


test('radial normal evidence distinguishes wheel-facing normals from axle-facing geometry',()=>{
  const positions=new Float32Array([
    .10,0,0,
    0,.10,0,
    .07,.07,0,
    0,0,.04
  ]);
  const normals=new Float32Array([
    1,0,0,
    0,1,0,
    Math.SQRT1_2,Math.SQRT1_2,0,
    0,0,1
  ]);
  const position={getX:i=>positions[i*3],getY:i=>positions[i*3+1],getZ:i=>positions[i*3+2]};
  const normal={getX:i=>normals[i*3],getY:i=>normals[i*3+1],getZ:i=>normals[i*3+2]};
  const result=measureWheelRadialNormalEvidence(
    position,normal,new Uint32Array([0,1,2]),[0,0,0],0,2,.14,.08
  );
  assert.equal(result.available,true);
  assert.equal(result.sampleCount,3);
  assert.ok(result.median>.99);
  assert.ok(result.p10>.99);
});

test('radial normal evidence fails transparently when normals are unavailable or unusable',()=>{
  const position={getX:()=>.05,getY:()=>0,getZ:()=>0};
  const indices=new Uint32Array([0,0,0]);
  const missing=measureWheelRadialNormalEvidence(position,null,indices,[0,0,0],0,2,.14,.08);
  assert.deepEqual(missing,{available:false,sampleCount:0,median:null,p10:null});
  const axleNormal={getX:()=>0,getY:()=>0,getZ:()=>1};
  const empty=measureWheelRadialNormalEvidence(position,axleNormal,indices,[0,0,0],0,2,.14,.08);
  assert.equal(empty.available,true);
  assert.equal(empty.sampleCount,0);
  assert.equal(empty.median,null);
});
