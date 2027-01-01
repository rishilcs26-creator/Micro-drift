// Compact, silhouette-preserving geometry budgets for far-field tree instances.
// Detailed meshes remain untouched for the near field; these profiles are used
// only by the existing hysteretic far-density proxy transition.
export function getOpenWorldCanopyProxyGeometryProfile(shape,{radius,height}={}){
 if(!Number.isFinite(radius)||radius<=0||!Number.isFinite(height)||height<=0)throw new RangeError('Canopy proxy dimensions must be positive and finite');
 if(shape==='conifer')return Object.freeze({type:'cone',radius,height,radialSegments:5,heightSegments:1,scaleY:1});
 if(shape==='broadleaf')return Object.freeze({type:'sphere',radius,widthSegments:6,heightSegments:4,scaleY:1});
 if(shape==='umbrella')return Object.freeze({type:'sphere',radius,widthSegments:6,heightSegments:3,scaleY:.52});
 if(shape==='scrub')return Object.freeze({type:'icosahedron',radius,detail:0,scaleY:.62});
 if(shape==='irregular')return Object.freeze({type:'icosahedron',radius,detail:0,scaleY:1});
 throw new RangeError('Unknown canopy proxy shape');
}

export function getOpenWorldTrunkProxyGeometryProfile({radiusTop,radiusBottom,height}={}){
 if(![radiusTop,radiusBottom,height].every(Number.isFinite)||radiusTop<=0||radiusBottom<=0||height<=0)throw new RangeError('Trunk proxy dimensions must be positive and finite');
 return Object.freeze({radiusTop,radiusBottom,height,radialSegments:4,heightSegments:1});
}
