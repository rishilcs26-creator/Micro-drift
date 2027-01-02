const DEFAULT_WHEEL_NODES=['frontLeftWheelNode','frontRightWheelNode','rearLeftWheelNode','rearRightWheelNode'];
const finite=value=>Number.isFinite(value);
function matrixElements(node){return Array.from(node?.matrixWorld?.elements||[]);}
function matrixDrift(before,after){if(before.length!==16||after.length!==16)return Infinity;let max=0;for(let i=0;i<16;i++)max=Math.max(max,Math.abs(before[i]-after[i]));return max;}
export function validateReferenceVehicleWheelRig(model,chassis,{THREE,wheelNodeNames=DEFAULT_WHEEL_NODES,expectedWheelCount=4,spinRadians=.37,centerTolerance=.01,minSpinDistance=.005,pivotTolerance=1e-6,bodyMatrixTolerance=1e-7,maxAxisRatio=.9}={}){
 const failures=[],wheels=[];
 const seenWheelNames=new Set(),seenWheelNodes=new Set(),seenPivots=new Set();
 if(!THREE?.Vector3||!model?.traverse||!chassis?.updateMatrixWorld||!Array.isArray(wheelNodeNames)||!wheelNodeNames.length||!Number.isInteger(expectedWheelCount)||expectedWheelCount<1||!finite(spinRadians)||spinRadians<=0)return {valid:false,failures:['invalid-runtime-validation-input'],wheels:[],bodyMeshCount:0};
 // Production articulation is a four-corner system. Reject partial or duplicate-sized
 // recovery results before mutating any pivot; a three-wheel rig must stay static.
 if(wheelNodeNames.length!==expectedWheelCount)return Object.freeze({valid:false,failures:Object.freeze([`expected-${expectedWheelCount}-wheel-nodes`]),wheels:Object.freeze([]),bodyMeshCount:0});
 try{model.updateMatrixWorld?.(true);chassis.updateMatrixWorld(true);}catch{return {valid:false,failures:['scene-matrix-update-failed'],wheels:[],bodyMeshCount:0};}
 const bodyMeshes=[];model.traverse(node=>{if(node?.isMesh&&node.geometry)bodyMeshes.push(node);});
 if(!bodyMeshes.length)failures.push('body-mesh-missing');
 for(const name of wheelNodeNames){
  if(seenWheelNames.has(name)){failures.push(name+':duplicate-wheel-node-name');continue;}
  seenWheelNames.add(name);
  const wheel=chassis.getObjectByName?.(name),pivot=wheel?.parent;
  if(wheel&&seenWheelNodes.has(wheel)){failures.push(name+':duplicate-wheel-node-reference');continue;}
  if(wheel)seenWheelNodes.add(wheel);
  if(!wheel?.geometry||!pivot?.rotation||typeof wheel.localToWorld!=='function'||typeof pivot.getWorldPosition!=='function'){failures.push(name+':wheel-or-pivot-missing');continue;}
  if(seenPivots.has(pivot)){failures.push(name+':shared-wheel-pivot');continue;}
  seenPivots.add(pivot);
  // A wheel pivot must not carry any other visible mesh that can be swept
  // around with the tyre. The brake heat ring is the sole intentional extra.
  const unexpectedVisiblePivotMeshes=[];
  const inspectPivotChild=(child,ancestorsVisible=true)=>{
   if(!child)return;
   const visible=ancestorsVisible&&child.visible!==false;
   if(child!==wheel&&child.isMesh&&visible&&child.name!=='heat-responsive-brake-ring'){
    unexpectedVisiblePivotMeshes.push(child.name||'(unnamed mesh)');
   }
   for(const nested of child.children||[])inspectPivotChild(nested,visible);
  };
  for(const child of pivot.children||[])inspectPivotChild(child,true);
  if(unexpectedVisiblePivotMeshes.length){
   failures.push(name+':unexpected-visible-pivot-meshes:'+unexpectedVisiblePivotMeshes.join(','));
  }
  const geometry=wheel.geometry;if(!geometry.boundingBox)geometry.computeBoundingBox?.();
  const box=geometry.boundingBox,position=geometry.getAttribute?.('position');
  if(!box||typeof box.getCenter!=='function'||typeof box.getSize!=='function'||!position||!position.count){failures.push(name+':wheel-geometry-incomplete');continue;}
  const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),centerOffset=center.length(),axisRatio=size.x/Math.max(1e-9,Math.max(size.y,size.z));
  let probeIndex=-1,probeRadius=0;for(let i=0;i<position.count;i++){const radial=Math.hypot(position.getY(i),position.getZ(i));if(radial>probeRadius){probeRadius=radial;probeIndex=i;}}
  if(probeIndex<0||probeRadius<=1e-6){failures.push(name+':wheel-spin-axis-has-no-radial-geometry');continue;}
  const probeLocal=new THREE.Vector3(position.getX(probeIndex),position.getY(probeIndex),position.getZ(probeIndex));
  const baseRotation=pivot.rotation.x,pivotBefore=pivot.getWorldPosition(new THREE.Vector3()),bodyBefore=bodyMeshes.map(matrixElements),probeBefore=wheel.localToWorld(probeLocal.clone());
  let pivotAfter=null,bodyAfter=[],probeAfter=null;
  try{pivot.rotation.x=baseRotation+spinRadians;chassis.updateMatrixWorld(true);probeAfter=wheel.localToWorld(probeLocal.clone());pivotAfter=pivot.getWorldPosition(new THREE.Vector3());bodyAfter=bodyMeshes.map(matrixElements);}
  catch{failures.push(name+':pivot-spin-evaluation-failed');}
  finally{pivot.rotation.x=baseRotation;chassis.updateMatrixWorld(true);}
  const spinDistance=probeAfter?probeBefore.distanceTo(probeAfter):0,pivotDrift=pivotAfter?pivotBefore.distanceTo(pivotAfter):Infinity;
  let bodyMatrixDrift=0;for(let i=0;i<bodyBefore.length;i++)bodyMatrixDrift=Math.max(bodyMatrixDrift,matrixDrift(bodyBefore[i],bodyAfter[i]||[]));
  wheels.push({name,centerOffset:Number(centerOffset.toFixed(7)),spinDistance:Number(spinDistance.toFixed(7)),pivotDrift:Number(pivotDrift.toFixed(9)),bodyMatrixDrift:Number(bodyMatrixDrift.toFixed(9)),axisRatio:Number(axisRatio.toFixed(5)),bounds:size.toArray().map(value=>Number(value.toFixed(6)))});
  if(![centerOffset,spinDistance,pivotDrift,bodyMatrixDrift,axisRatio].every(finite))failures.push(name+':non-finite-pivot-measurement');
  if(centerOffset>centerTolerance)failures.push(name+':wheel-geometry-not-centred');
  if(axisRatio>maxAxisRatio)failures.push(name+':wheel-spin-axis-not-local-x');
  if(spinDistance<Math.max(minSpinDistance,probeRadius*.05))failures.push(name+':wheel-geometry-did-not-spin');
  if(pivotDrift>pivotTolerance)failures.push(name+':pivot-centre-moved-during-spin');
  if(bodyMatrixDrift>bodyMatrixTolerance)failures.push(name+':chassis-mesh-moved-during-wheel-spin');
 }
 return Object.freeze({valid:failures.length===0&&wheels.length===wheelNodeNames.length,failures:Object.freeze(failures),wheels:Object.freeze(wheels),bodyMeshCount:bodyMeshes.length,spinAxis:'local-X'});
}
