// Audits road-to-terrain continuity against the same authoritative height sampler
// used by wheel contacts and terrain LOD. This is diagnostic only: it never moves
// roads, changes collision geometry, or alters the physics height field.
export function auditOpenWorldRoadGrades(roads,heightAt,{
  sampleSpacing=20,roadElevation=0,maxLongitudinalGrade=.12,maxCrossfall=.16,
  edgeInset=.35
}={}){
  if(!Array.isArray(roads)||typeof heightAt!=='function')throw new TypeError('Roads and an authoritative terrain height sampler are required');
  if(![sampleSpacing,roadElevation,maxLongitudinalGrade,maxCrossfall,edgeInset].every(Number.isFinite)||
    sampleSpacing<2||maxLongitudinalGrade<0||maxCrossfall<0||edgeInset<0)throw new RangeError('Road grade audit settings are invalid');
  const results=[];let sampleCount=0,maximumLongitudinalGrade=0,maximumCrossfall=0,maximumTerrainOffset=0;
  for(let roadIndex=0;roadIndex<roads.length;roadIndex++){
    const road=roads[roadIndex];
    if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=edgeInset*2)continue;
    const count=Math.max(1,Math.ceil(road.length/sampleSpacing)),sin=Math.sin(road.yaw),cos=Math.cos(road.yaw);
    const stations=[];
    for(let i=0;i<=count;i++){
      const along=(i/count-.5)*road.length,x=road.x+sin*along,z=road.z+cos*along;
      const half=road.width*.5-edgeInset;
      const left=heightAt(x+cos*half,z-sin*half)-roadElevation;
      const centre=heightAt(x,z)-roadElevation;
      const right=heightAt(x-cos*half,z+sin*half)-roadElevation;
      if(![left,centre,right].every(Number.isFinite))throw new TypeError('Terrain sampler returned a non-finite road height');
      stations.push({left,centre,right});
      sampleCount+=3;
      maximumTerrainOffset=Math.max(maximumTerrainOffset,Math.abs(left),Math.abs(centre),Math.abs(right));
      if(i>0){
        const previous=stations[i-1],run=road.length/count;
        const grade=Math.max(Math.abs(centre-previous.centre),Math.abs(left-previous.left),Math.abs(right-previous.right))/run;
        maximumLongitudinalGrade=Math.max(maximumLongitudinalGrade,grade);
      }
      maximumCrossfall=Math.max(maximumCrossfall,Math.abs(left-right)/(road.width-2*edgeInset));
    }
    const longitudinalExceeded=stations.some((station,i)=>i>0&&Math.max(
      Math.abs(station.centre-stations[i-1].centre),
      Math.abs(station.left-stations[i-1].left),
      Math.abs(station.right-stations[i-1].right)
    )/(road.length/count)>maxLongitudinalGrade);
    const crossfallExceeded=stations.some(station=>Math.abs(station.left-station.right)/(road.width-2*edgeInset)>maxCrossfall);
    if(longitudinalExceeded||crossfallExceeded)results.push(Object.freeze({
      roadIndex,kind:road.kind||'road',longitudinalExceeded,crossfallExceeded,
      maxLongitudinalGrade:stations.slice(1).reduce((max,station,i)=>Math.max(max,
        Math.abs(station.centre-stations[i].centre)/(road.length/count),
        Math.abs(station.left-stations[i].left)/(road.length/count),
        Math.abs(station.right-stations[i].right)/(road.length/count)),0),
      maxCrossfall:Math.max(...stations.map(station=>Math.abs(station.left-station.right)/(road.width-2*edgeInset)))
    }));
  }
  return Object.freeze({
    roadCount:roads.filter(road=>road&&[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)&&road.length>0&&road.width>edgeInset*2).length,
    sampleCount,maximumLongitudinalGrade,maximumCrossfall,maximumTerrainOffset,
    violationCount:results.length,violations:Object.freeze(results)
  });
}
