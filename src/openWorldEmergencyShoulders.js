// Full-scale paved emergency shoulder bands beside open-world asphalt.
export function createEmergencyShoulderPlan(paths,{extraWidth=6.4,minRoadWidth=6,maxRoads=8}={}){
 if(!Array.isArray(paths))throw new TypeError('Road paths must be an array');
 if(!Number.isFinite(extraWidth)||extraWidth<=0||!Number.isFinite(minRoadWidth)||minRoadWidth<0||!Number.isInteger(maxRoads)||maxRoads<0)throw new RangeError('Emergency shoulder settings are invalid');
 return paths.filter(path=>path&&Array.isArray(path.points)&&path.points.length>=2&&Number.isFinite(path.width)&&path.width>=minRoadWidth&&path.points.every(point=>Array.isArray(point)&&point.length>=2&&point.slice(0,2).every(Number.isFinite))).slice(0,maxRoads).map((path,index)=>Object.freeze({points:path.points,width:path.width,shoulderWidth:path.width+extraWidth,extraWidth,closed:!!path.closed,index}));
}
