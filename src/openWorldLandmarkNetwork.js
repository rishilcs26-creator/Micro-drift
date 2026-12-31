// Deterministic, road-connected remote landmarks branching from the highland loop.
// Each destination receives three distinct explorable structures; all route geometry
// is shared by rendering, road safety and the generated-road QA route planner.
const finite = Number.isFinite;
const freezePoint = p => Object.freeze([p[0], p[1]]);
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const sampleQuadratic = (a, c, b, count) => Array.from({length: count + 1}, (_, i) => {
  const t = i / count, u = 1 - t;
  return [u*u*a[0] + 2*u*t*c[0] + t*t*b[0], u*u*a[1] + 2*u*t*c[1] + t*t*b[1]];
});
const LANDMARKS = Object.freeze([
  Object.freeze({id:'summit-lookout', name:'SUMMIT LOOKOUT', type:'lookout'}),
  Object.freeze({id:'heritage-arch', name:'HERITAGE ARCH', type:'heritage-arch'}),
  Object.freeze({id:'ridge-observatory', name:'RIDGE OBSERVATORY', type:'observatory'})
]);
export function createOpenWorldLandmarkNetwork({remoteTrailNetwork, worldScale=8, seed=1, accessWidth=6, branchLength=20, segments=8}={}) {
  const loop = remoteTrailNetwork?.paths?.find(path => path.kind === 'remote-highland-loop');
  if (!loop || !Array.isArray(loop.points) || loop.points.length < 24) throw new TypeError('Landmark network requires a continuous remote highland loop');
  if (!finite(worldScale) || worldScale <= 0 || !Number.isInteger(seed) || !finite(accessWidth) || accessWidth < 5.8 || accessWidth > 9 || !finite(branchLength) || branchLength < 12 || branchLength > 30 || !Number.isInteger(segments) || segments < 4 || segments > 16) throw new RangeError('Landmark network settings are invalid');
  const paths = [], districts = [], sites = [];
  const indices = [Math.floor(loop.points.length/8), Math.floor(loop.points.length*3/8), Math.floor(loop.points.length*5/8)];
  for (let i=0; i<LANDMARKS.length; i++) {
    const anchor = loop.points[indices[i]], radialLength = Math.hypot(anchor[0], anchor[1]);
    if (!(radialLength > 0)) throw new RangeError('Landmark loop anchor must be outside the world origin');
    const radial = [anchor[0]/radialLength, anchor[1]/radialLength], tangent = [-radial[1], radial[0]];
    const end = [anchor[0] + radial[0]*branchLength, anchor[1] + radial[1]*branchLength];
    const bend = (((Math.imul(seed + i*7919, 2654435761) >>> 0) / 4294967296) - .5) * 8;
    const control = [(anchor[0]+end[0])*.5 + tangent[0]*bend, (anchor[1]+end[1])*.5 + tangent[1]*bend];
    const points = sampleQuadratic(anchor, control, end, segments);
    const frozen = Object.freeze(points.map(freezePoint));
    const length = points.slice(1).reduce((sum, point, j) => sum + distance(points[j], point), 0);
    if (!(length >= 12)) throw new Error('Landmark access branch is not traversable');
    const landmark = LANDMARKS[i], x=end[0]*worldScale, z=end[1]*worldScale;
    paths.push(Object.freeze({kind:'remote-landmark-access', width:accessWidth, closed:false, landmarkId:landmark.id, points:frozen, length}));
    sites.push(Object.freeze({id:landmark.id, name:landmark.name, type:landmark.type, x, z, yaw:Math.atan2(end[0]-anchor[0], end[1]-anchor[1]), anchor:Object.freeze([anchor[0]*worldScale,anchor[1]*worldScale])}));
    districts.push(Object.freeze({id:'landmark-'+landmark.id, name:landmark.name, kind:'landmark', landmarkType:landmark.type, x, z, yaw:Math.atan2(end[0]-anchor[0], end[1]-anchor[1]), landmarkId:landmark.id}));
  }
  return Object.freeze({paths:Object.freeze(paths), districts:Object.freeze(districts), sites:Object.freeze(sites), landmarkCount:sites.length, accessLength:paths.reduce((sum,path)=>sum+path.length,0)});
}
