import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceWheelGeometry,assignWheelComponentRootsToAnchors,validateWheelIsolationMetrics,createWheelIsolationAudit} from '../src/vehicleWheelSegmentation.js';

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


test('wheel isolation rejects four tiny fragments that could be brake or trim pieces',()=>{
  const result=validateWheelIsolationMetrics([18,22,16,20]);
  assert.equal(result.valid,false);
  assert.equal(result.reason,'wheel-isolation-triangle-count-too-low');
});

test('wheel isolation rejects severely imbalanced corner geometry',()=>{
  const result=validateWheelIsolationMetrics([1800,1600,1500,120]);
  assert.equal(result.valid,false);
  assert.equal(result.reason,'wheel-isolation-corner-geometry-imbalanced');
});

test('wheel isolation accepts four substantial, reasonably balanced tyre groups',()=>{
  const result=validateWheelIsolationMetrics([1800,1600,1500,1320]);
  assert.equal(result.valid,true);
  assert.equal(result.reason,null);
  assert.ok(result.cornerRatio<2);
});

test('wheel isolation metrics reject missing, malformed, or negative corner counts',()=>{
  assert.equal(validateWheelIsolationMetrics([100,100,100]).valid,false);
  assert.equal(validateWheelIsolationMetrics([100,100,100,NaN]).valid,false);
  assert.equal(validateWheelIsolationMetrics([100,100,100,-1]).valid,false);
});


test('wheel isolation audit reports accepted and envelope-rejected triangles per corner',()=>{
  const audit=createWheelIsolationAudit([1200,1100,1050,980],[42,18,64,27]);
  assert.deepEqual(audit.map(item=>item.wheel),['rearLeft','rearRight','frontLeft','frontRight']);
  assert.deepEqual(audit.map(item=>item.acceptedTriangles),[1200,1100,1050,980]);
  assert.deepEqual(audit.map(item=>item.rejectedEnvelopeTriangles),[42,18,64,27]);
});

test('wheel isolation audit rejects incomplete or malformed corner reports',()=>{
  assert.throws(()=>createWheelIsolationAudit([1,2,3],[1,2,3,4]),TypeError);
  assert.throws(()=>createWheelIsolationAudit([1,2,3,NaN],[1,2,3,4]),TypeError);
  assert.throws(()=>createWheelIsolationAudit([1,2,3,-1],[1,2,3,4]),TypeError);
});


test('wheel candidate confidence audit exposes per-corner ambiguity, bounds and calibration offsets', async () => {
  const {createWheelCandidateConfidenceReport}=await import('../src/vehicleWheelSegmentation.js');
  const quadrants=['rearLeft','rearRight','frontLeft','frontRight'];
  const expected={
    rearLeft:[-1,0,-1],rearRight:[-1,0,1],
    frontLeft:[1,0,-1],frontRight:[1,0,1]
  };
  const candidates=quadrants.flatMap((name,index)=>[
    {root:index*2,center:expected[name].slice(),extent:[.2,.18,.08],faces:240,planeRatio:.9,
      confidenceScore:12.5+index,support:2,quadrant:{name}},
    {root:index*2+1,center:[expected[name][0]+.02,0,expected[name][2]],
      extent:[.16,.15,.07],faces:120,planeRatio:.8,confidenceScore:5+index,support:1,quadrant:{name}}
  ]);
  const best=new Map(quadrants.map((name,index)=>[name,{
    root:index*2,center:expected[name].slice(),score:12.5+index
  }]));
  const report=createWheelCandidateConfidenceReport(candidates,best,expected);
  assert.equal(report.valid,true);
  assert.equal(report.wheels.length,4);
  assert.deepEqual(report.wheels.map(wheel=>wheel.candidateCount),[2,2,2,2]);
  assert.deepEqual(report.wheels.map(wheel=>wheel.selectedTriangles),[240,240,240,240]);
  assert.deepEqual(report.wheels[0].bounds,[.2,.18,.08]);
  assert.deepEqual(report.wheels[0].calibrationOffset,[0,0,0]);
  assert.equal(report.wheels[0].runnerUpRoot,1);
  assert.equal(report.wheels[0].candidateRanking.length,2);
  assert.ok(report.wheels[0].scoreMargin > 0);
});

test('wheel candidate confidence audit fails closed when any corner lacks a selected seed', async () => {
  const {createWheelCandidateConfidenceReport}=await import('../src/vehicleWheelSegmentation.js');
  const best=new Map([['rearLeft',{root:1,score:4}]]);
  const report=createWheelCandidateConfidenceReport([
    {root:1,center:[-1,0,-1],extent:[.1,.1,.1],faces:100,quadrant:{name:'rearLeft'}}
  ],best,null);
  assert.equal(report.valid,false);
  assert.equal(report.reason,'wheel-candidate-audit-incomplete');
  assert.equal(report.wheels.length,4);
  assert.equal(report.wheels[3].selectedRoot,null);
});


test('wheel candidate confidence audit rejects malformed and duplicate component records', async () => {
  const {createWheelCandidateConfidenceReport}=await import('../src/vehicleWheelSegmentation.js');
  const best=new Map();
  const malformed=createWheelCandidateConfidenceReport([
    {root:1,center:[0,NaN,0],faces:20}
  ],best,null);
  assert.equal(malformed.valid,false);
  assert.equal(malformed.reason,'wheel-candidate-audit-input-invalid');
  const duplicate=createWheelCandidateConfidenceReport([
    {root:1,center:[0,0,0],faces:20},
    {root:1,center:[1,0,0],faces:20}
  ],best,null);
  assert.equal(duplicate.valid,false);
  assert.equal(duplicate.reason,'wheel-candidate-audit-input-invalid');
});


test('wheel candidate confidence audit rejects duplicate selected seeds and unknown roots', async () => {
  const {createWheelCandidateConfidenceReport}=await import('../src/vehicleWheelSegmentation.js');
  const candidates=[
    {root:1,center:[-1,0,-1],faces:100},
    {root:2,center:[-1,0,1],faces:100}
  ];
  const duplicateSelection=new Map([
    ['rearLeft',{root:1,score:4}],
    ['rearRight',{root:1,score:5}]
  ]);
  const duplicate=createWheelCandidateConfidenceReport(candidates,duplicateSelection,null);
  assert.equal(duplicate.valid,false);
  assert.equal(duplicate.reason,'wheel-candidate-audit-input-invalid');
  const unknownSelection=new Map([['rearLeft',{root:99,score:4}]]);
  const unknown=createWheelCandidateConfidenceReport(candidates,unknownSelection,null);
  assert.equal(unknown.valid,false);
  assert.equal(unknown.reason,'wheel-candidate-audit-input-invalid');
});
