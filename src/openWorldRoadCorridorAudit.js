// Samples terrain cross-sections beside regional roads to expose abrupt
// flat-apron edges, excessive cut/fill faces and shoulder tie-in problems.
export function auditOpenWorldRoadCorridors(roads,heightAt,{
 sampleSpacing=40,roadElevation=0,lateralOffsets=[0,4,8,16,24,32,48,64,80],
 maxLateralGrade=.35
}={}){
 if(!Array.isArray(roads))throw new TypeError('Road corridors must be an array');
 if(typeof heightAt!=='function')throw new TypeError('A terrain height sampler is required');
 if(!Number.isFinite(sampleSpacing)||sampleSpacing<5||sampleSpacing>250)throw new RangeError('Sample spacing must be between 5 and 250 metres');
 if(!Number.isFinite(roadElevation))throw new RangeError('Road elevation must be finite');
 if(!Number.isFinite(maxLateralGrade)||maxLateralGrade<=0||maxLateralGrade>2)throw new RangeError('Maximum lateral grade must be between 0 and 2');
 if(!Array.isArray(lateralOffsets)||lateralOffsets.length<2||lateralOffsets.length>24||lateralOffsets.some((v,i)=>!Number.isFinite(v)||v<0||(i&&v<=lateralOffsets[i-1])))throw new RangeError('Lateral offsets must be strictly increasing non-negative metres');
 const reports=[];let totalSamples=0,steepTransitions=0,maxObservedGrade=0,maxObservedRelief=0,worstTransition=null;
 for(let index=0;index<roads.length;index++){
  const road=roads[index];
  if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)continue;
  const halfWidth=road.width*.5,stations=Math.max(1,Math.ceil(road.length/sampleSpacing));
  let roadMaxGrade=0,roadMaxRelief=0,roadSteep=0,validSamples=0,roadWorstTransition=null;
  for(let station=0;station<=stations;station++){
   const along=-road.length*.5+road.length*station/stations;
   const cx=road.x+Math.sin(road.yaw)*along,cz=road.z+Math.cos(road.yaw)*along;
   for(const side of [-1,1]){
    let previousHeight=roadElevation,previousOffset=halfWidth;
    let previousX=cx+Math.cos(road.yaw)*halfWidth*side,previousZ=cz-Math.sin(road.yaw)*halfWidth*side;
    for(const offset of lateralOffsets){
     const lateral=halfWidth+offset;
     const x=cx+Math.cos(road.yaw)*lateral*side,z=cz-Math.sin(road.yaw)*lateral*side;
     let height;
     try{height=heightAt(x,z);}catch{continue;}
     if(!Number.isFinite(height))continue;
     if(offset===lateralOffsets[0]){
      previousHeight=height;previousOffset=lateral;previousX=x;previousZ=z;
      validSamples++;totalSamples++;continue;
     }
     const distance=lateral-previousOffset;
     const grade=Math.abs(height-previousHeight)/Math.max(.001,distance);
     roadMaxGrade=Math.max(roadMaxGrade,grade);
     roadMaxRelief=Math.max(roadMaxRelief,Math.abs(height-roadElevation));
     if(grade>maxLateralGrade)roadSteep++;
     if(grade>0&&(!roadWorstTransition||grade>roadWorstTransition.grade)){
      roadWorstTransition={grade,side:side<0?'left':'right',station,along,
       offsetStart:Math.max(0,previousOffset-halfWidth),offsetEnd:offset,
       from:{x:previousX,z:previousZ,height:previousHeight},to:{x,z,height}};
     }
     previousHeight=height;previousOffset=lateral;previousX=x;previousZ=z;
     validSamples++;totalSamples++;
    }
   }
  }
  steepTransitions+=roadSteep;
  maxObservedGrade=Math.max(maxObservedGrade,roadMaxGrade);
  maxObservedRelief=Math.max(maxObservedRelief,roadMaxRelief);
  if(roadWorstTransition&&(!worstTransition||roadWorstTransition.grade>worstTransition.grade))worstTransition={roadIndex:index,...roadWorstTransition};
  reports.push(Object.freeze({roadIndex:index,sampleCount:validSamples,maxLateralGrade:roadMaxGrade,
   maxTerrainRelief:roadMaxRelief,steepTransitionCount:roadSteep,withinGradeLimit:roadMaxGrade<=maxLateralGrade,
   worstTransition:roadWorstTransition?Object.freeze(roadWorstTransition):null}));
 }
 return Object.freeze({roadCount:reports.length,invalidRoadCount:roads.length-reports.length,totalSamples,
  maxLateralGrade:maxObservedGrade,maxTerrainRelief:maxObservedRelief,steepTransitionCount:steepTransitions,
  worstTransition:worstTransition?Object.freeze(worstTransition):null,roads:Object.freeze(reports)});
}
