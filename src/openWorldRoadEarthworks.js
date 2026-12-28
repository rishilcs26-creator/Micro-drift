// Full-scale road-to-landscape earthwork transitions for free-drive routes.
// The outer verge is a broad, low-profile landscape band beyond the asphalt shoulder.
export function createRoadEarthworkPlan(paths,{shoulderWidth=2.4,outerWidth=12.8,minWidth=4}={}){
 if(!Array.isArray(paths))throw new TypeError('Road paths must be an array');
 if(!Number.isFinite(shoulderWidth)||shoulderWidth<0||!Number.isFinite(outerWidth)||outerWidth<=shoulderWidth||!Number.isFinite(minWidth)||minWidth<0)throw new RangeError('Earthwork widths are invalid');
 return paths.filter(path=>path&&Array.isArray(path.points)&&path.points.length>=2&&Number.isFinite(path.width)&&path.width>=minWidth&&path.points.every(point=>Array.isArray(point)&&point.length>=2&&point.slice(0,2).every(Number.isFinite)))
  .map(path=>Object.freeze({points:path.points,width:path.width,closed:!!path.closed,shoulderWidth,outerWidth:path.width+outerWidth,transitionWidth:outerWidth-shoulderWidth}));
}
