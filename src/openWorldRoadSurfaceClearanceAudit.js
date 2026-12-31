// Runtime audit for every rendered road layer against the authoritative terrain sampler.
// It samples centreline and both road edges; it is diagnostic and never mutates geometry.
const LAYERS=Object.freeze(['earthwork','emergencyShoulder','shoulder','asphalt']);
export function auditOpenWorldRoadSurfaceClearance(roads,heightAt,surfaceLevels,{
 sampleSpacing=20,edgeInset=.35,minClearance=.001
}={}){
 if(!Array.isArray(roads)||typeof heightAt!=='function'||!surfaceLevels||typeof surfaceLevels!=='object')throw new TypeError('Roads, terrain sampler and surface elevations are required');
 if(![sampleSpacing,edgeInset,minClearance].every(Number.isFinite)||sampleSpacing<2||edgeInset<0||minClearance<0||
  LAYERS.some(key=>!Number.isFinite(surfaceLevels[key])))throw new RangeError('Road surface audit settings are invalid');
 const valid=roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>0&&road.width>edgeInset*2);
 const minimumClearanceByLayer=Object.fromEntries(LAYERS.map(key=>[key,Infinity]));
 const violations=[];let sampleCount=0,maximumTerrainHeight=-Infinity,minimumClearance=Infinity;
 for(let roadIndex=0;roadIndex<valid.length;roadIndex++){
  const road=valid[roadIndex],count=Math.max(1,Math.ceil(road.length/sampleSpacing)),sin=Math.sin(road.yaw),cos=Math.cos(road.yaw);
  let roadMinimum=Infinity;
  for(let i=0;i<=count;i++){
   const along=(i/count-.5)*road.length,x=road.x+sin*along,z=road.z+cos*along,half=road.width*.5-edgeInset;
   const heights=[heightAt(x,z),heightAt(x+cos*half,z-sin*half),heightAt(x-cos*half,z+sin*half)];
   if(!heights.every(Number.isFinite))throw new TypeError('Terrain sampler returned a non-finite road surface height');
   sampleCount+=heights.length;
   for(const terrainHeight of heights){
    maximumTerrainHeight=Math.max(maximumTerrainHeight,terrainHeight);
    for(const key of LAYERS){
     const clearance=surfaceLevels[key]-terrainHeight;
     minimumClearance=Math.min(minimumClearance,clearance);
     minimumClearanceByLayer[key]=Math.min(minimumClearanceByLayer[key],clearance);
     roadMinimum=Math.min(roadMinimum,clearance);
    }
   }
  }
  if(roadMinimum<minClearance)violations.push(Object.freeze({roadIndex,kind:road.kind||'road',minimumClearance:roadMinimum}));
 }
 for(const key of LAYERS)if(!Number.isFinite(minimumClearanceByLayer[key]))minimumClearanceByLayer[key]=null;
 return Object.freeze({
  roadCount:valid.length,sampleCount,maximumTerrainHeight:Number.isFinite(maximumTerrainHeight)?maximumTerrainHeight:null,
  minimumClearance:Number.isFinite(minimumClearance)?minimumClearance:null,
  minimumClearanceByLayer:Object.freeze(minimumClearanceByLayer),
  minimumRequiredClearance:minClearance,violationCount:violations.length,violations:Object.freeze(violations)
 });
}
