import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {REFERENCE_GLB_ASSETS,inspectGLBBuffer} from './verifyReferenceVehicleAssets.mjs';
import {analyzeReferenceWheelGeometry} from '../src/vehicleWheelSegmentation.js';

export const WHEEL_DIAGNOSTIC_PROFILES=Object.freeze({
 timeAttack:{axis:2,rotationY:-Math.PI/2,centres:{frontLeft:[.2997,-.0525,.1534],frontRight:[.3172,-.0433,-.1421],rearLeft:[-.2733,-.0585,.1773],rearRight:[-.323,-.0597,-.1669]},radius:.135,halfWidth:.075},
 outlaw:{axis:0,rotationY:0,centres:{frontLeft:[-.174,-.0587,.3152],frontRight:[.1589,-.0599,.32],rearLeft:[-.1558,-.0443,-.2161],rearRight:[.1534,-.0425,-.2212]},radius:.145,halfWidth:.085},
 kei:{axis:2,rotationY:-Math.PI/2,centres:{frontLeft:[.2669,-.0763,.1791],frontRight:[.2627,-.0656,-.183],rearLeft:[-.2347,-.0614,.1864],rearRight:[-.2352,-.0667,-.1851]},radius:.135,halfWidth:.075},
 jdm:{axis:0,rotationY:0,centres:{frontLeft:[-.1736,-.0749,.3013],frontRight:[.1691,-.0699,.3009],rearLeft:[-.1744,-.0629,-.3204],rearRight:[.1792,-.0574,-.3046]},radius:.14,halfWidth:.08}
});

function readAccessor(gltf,binary,index){
 const a=gltf.accessors?.[index];if(!a)throw new Error('Missing accessor '+index);
 const view=gltf.bufferViews?.[a.bufferView];if(!view)throw new Error('Accessor has no bufferView '+index);
 const typeInfo={SCALAR:[1,1],VEC2:[2,2],VEC3:[3,3],VEC4:[4,4]};
 const [components]=typeInfo[a.type]||[];
 const types={5120:[1,'getInt8'],5121:[1,'getUint8'],5122:[2,'getInt16'],5123:[2,'getUint16'],5125:[4,'getUint32'],5126:[4,'getFloat32']};
 const info=types[a.componentType];if(!components||!info)throw new Error('Unsupported accessor layout '+index);
 const [bytes,method]=info,stride=view.byteStride||components*bytes;
 const data=new DataView(binary.buffer,binary.byteOffset,binary.byteLength);
 const start=(view.byteOffset||0)+(a.byteOffset||0),out=new Array(a.count);
 for(let i=0;i<a.count;i++){const row=[];for(let c=0;c<components;c++){const at=start+i*stride+c*bytes;if(at+bytes>binary.length)throw new Error('Accessor exceeds BIN chunk: '+index);row.push(data[method](at,true));}out[i]=row;}
 return out;
}
function parseGLB(buffer){
 const valid=inspectGLBBuffer(buffer);if(!valid.valid)throw new Error(valid.reason);
 let offset=12,json=null,binary=null;
 while(offset<buffer.length){const length=buffer.readUInt32LE(offset),kind=buffer.toString('ascii',offset+4,offset+8),start=offset+8,end=start+length;if(end>buffer.length)throw new Error('GLB chunk exceeds file length');if(kind==='JSON')json=JSON.parse(buffer.toString('utf8',start,end).replace(/\0+$/g,''));else if(kind==='BIN\0')binary=buffer.subarray(start,end);offset=end;}
 if(!json||!binary)throw new Error('GLB requires JSON and BIN chunks');
 return {json,binary};
}
function mean(values){return values.length?values.reduce((a,b)=>a+b,0)/values.length:0;}
function analyseVehicle(file,id){
 const buffer=readFileSync(file),{json,binary}=parseGLB(buffer),profile=WHEEL_DIAGNOSTIC_PROFILES[id];
 const meshes=(json.meshes||[]).length,primitives=(json.meshes||[]).flatMap(m=>m.primitives||[]);
 const result={id,file:basename(file),sha256:createHash('sha256').update(buffer).digest('hex'),bytes:buffer.length,sceneNodes:(json.nodes||[]).length,meshes,primitiveCount:primitives.length,materials:(json.materials||[]).length,textures:(json.textures||[]).length,images:(json.images||[]).map(x=>({mimeType:x.mimeType,bufferView:x.bufferView,uri:x.uri||null})),primitives:[],wheelCandidates:{}};
 for(let p=0;p<primitives.length;p++){
  const primitive=primitives[p];if(primitive.mode!==undefined&&primitive.mode!==4)throw new Error(id+' contains non-triangle primitive mode '+primitive.mode);
  const posIndex=primitive.attributes?.POSITION;if(posIndex===undefined)throw new Error(id+' primitive missing POSITION');
  const positions=readAccessor(json,binary,posIndex),indices=primitive.indices===undefined?positions.map((_,i)=>i):readAccessor(json,binary,primitive.indices).flat();
  if(indices.length%3)throw new Error(id+' index count is not divisible by 3');
  const triangles=indices.length/3,axis=profile.axis,radial=[0,1,2].filter(v=>v!==axis);
  const summaries={};
  for(const [corner,centre] of Object.entries(profile.centres)){
   const candidate=[],radialErrors=[],axialOffsets=[],areas=[];
   for(let t=0;t<triangles;t++){
    const a=positions[indices[t*3]],b=positions[indices[t*3+1]],c=positions[indices[t*3+2]];
    if(!a||!b||!c)continue;
    const centroid=[0,1,2].map(k=>(a[k]+b[k]+c[k])/3);
    const axial=Math.abs(centroid[axis]-centre[axis]);
    const r=Math.hypot(centroid[radial[0]]-centre[radial[0]],centroid[radial[1]]-centre[radial[1]]);
    const ab=b.map((v,k)=>v-a[k]),ac=c.map((v,k)=>v-a[k]);
    const cross=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
    const area=Math.hypot(...cross)*.5;
    if(axial<=profile.halfWidth*1.8&&r>=profile.radius*.55&&r<=profile.radius*1.45){
     candidate.push(t);radialErrors.push(Math.abs(r-profile.radius));axialOffsets.push(axial);areas.push(area);
    }
   }
   summaries[corner]={candidateTriangleCount:candidate.length,meanRadialError:mean(radialErrors),meanAxialOffset:mean(axialOffsets),candidateArea:areas.reduce((a,b)=>a+b,0),sampleTriangleIds:candidate.slice(0,64)};
  }
  if(primitives.length===1){
   const packedPositions=new Float32Array(positions.length*3);
   for(let i=0;i<positions.length;i++){packedPositions[i*3]=positions[i][0];packedPositions[i*3+1]=positions[i][1];packedPositions[i*3+2]=positions[i][2];}
   const packedIndices=Uint32Array.from(indices);
   const positionAttribute={count:positions.length,getX:i=>packedPositions[i*3],getY:i=>packedPositions[i*3+1],getZ:i=>packedPositions[i*3+2]};
   const geometry={getAttribute:name=>name==='position'?positionAttribute:null,index:{array:packedIndices,count:packedIndices.length}};
   result.wheelIsolation=analyzeReferenceWheelGeometry(geometry,{
    rotationY:profile.rotationY,wheelCenters:profile.centres,
    wheelEnvelope:{radius:profile.radius,halfWidth:profile.halfWidth}
   });
  }
  result.primitives.push({primitiveIndex:p,mode:primitive.mode??4,material:primitive.material??null,vertexCount:positions.length,indexCount:indices.length,triangleCount:triangles,attributes:Object.keys(primitive.attributes||{}),indexComponentType:primitive.indices===undefined?'implicit':json.accessors[primitive.indices]?.componentType});
  result.wheelCandidates=Object.fromEntries(Object.entries(summaries).map(([corner,summary])=>[corner,{...(result.wheelCandidates[corner]||{}),...summary,primitiveIndex:p}]));
 }
 result.totalTriangles=result.primitives.reduce((n,p)=>n+p.triangleCount,0);
 result.coordinateConvention={axleAxis:['X','Y','Z'][profile.axis],radialAxes:[0,1,2].filter(v=>v!==profile.axis).map(v=>['X','Y','Z'][v]),candidateBand:'centroid radial distance 0.55–1.45 × calibrated radius; axial offset <= 1.8 × half-width'};
 return result;
}
export function createWheelGeometryDiagnostic(sourceDirectory,outputFile){
 const reports=REFERENCE_GLB_ASSETS.map(asset=>analyseVehicle(join(resolve(sourceDirectory),asset.file),asset.id));
 const report={schemaVersion:2,generatedAt:new Date().toISOString(),purpose:'geometry-isolation verification only; runtime wheel articulation remains disabled until browser validation',classification:'UNVERIFIED',geometryIsolationClassification:reports.every(vehicle=>vehicle.wheelIsolation?.geometryIsolation?.valid===true)?'PASS':'FAIL',vehicles:reports};
 mkdirSync(resolve(outputFile,'..'),{recursive:true});writeFileSync(outputFile,JSON.stringify(report,null,2)+'\n');
 return report;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [source,output]=process.argv.slice(2);if(!source||!output){console.error('Usage: node scripts/diagnoseReferenceVehicleWheels.mjs <source-model-dir> <output-json>');process.exitCode=2;}
 else try{const report=createWheelGeometryDiagnostic(source,output);for(const v of report.vehicles){const isolation=v.wheelIsolation?.geometryIsolation;console.log(v.id+': '+v.totalTriangles+' triangles; geometry isolation '+(isolation?.valid?'PASS':'FAIL')+'; wheel triangles '+(v.wheelIsolation?.wheelTriangleCounts||[]).map(x=>x.name+'='+x.triangles).join(', '));
 console.log('  assigned wheel components='+v.wheelIsolation?.assignedWheelComponentCount);
 for(const seed of v.wheelIsolation?.selectedWheelComponents||[]){
  const assigned=(v.wheelIsolation?.assignedWheelComponents||[]).filter(item=>item.wheel===seed.wheel).map(item=>item.componentRoot);
  console.log('  '+seed.wheel+' assigned roots='+assigned.join(','));
 } for(const seed of v.wheelIsolation?.selectedWheelComponents||[]){
  console.log('  '+seed.wheel+' seed component='+seed.componentRoot+' triangles='+seed.triangles+' extent='+seed.extent.map(value=>value.toFixed(4)).join('x')+' nearbyCandidates='+seed.nearbyCandidateCount+' within60mm='+seed.nearbyCandidateCount060);
  const alternatives=(v.wheelIsolation?.wheelComponentCandidates||[]).filter(candidate=>candidate.nearestWheel===seed.wheel).sort((a,b)=>(a.nearestAnchorDistance??Infinity)-(b.nearestAnchorDistance??Infinity));
  for(const candidate of alternatives.filter(item=>(item.nearestAnchorDistance??Infinity)<=.06))console.log('    near60 component='+candidate.componentRoot+' triangles='+candidate.triangles+' extent='+candidate.extent.map(value=>value.toFixed(4)).join('x')+' anchorDistance='+(candidate.nearestAnchorDistance??0).toFixed(4));
  for(const candidate of alternatives.sort((a,b)=>b.triangles-a.triangles).slice(0,4))console.log('    large component='+candidate.componentRoot+' triangles='+candidate.triangles+' extent='+candidate.extent.map(value=>value.toFixed(4)).join('x')+' anchorDistance='+(candidate.nearestAnchorDistance??0).toFixed(4));
 }}console.log('Geometry isolation classification: '+report.geometryIsolationClassification+'. Runtime articulation remains UNVERIFIED and disabled until browser validation.');}catch(error){console.error(error.stack||error);process.exitCode=1;}
}
