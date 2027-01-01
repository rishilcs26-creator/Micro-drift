// Static collision proxies for full-scale open-world scenery.
import {OPEN_WORLD_ROCK_OUTCROP_MAX_RADIAL_EXTENT} from './openWorldRockOutcropGeometry.js';
const finite=(value)=>Number.isFinite(value);
export function createOpenWorldSceneryColliders({trees=[],buildings=[],rocks=[],treeRadius=.5,wallRadius=.58,rockRadiusScale=OPEN_WORLD_ROCK_OUTCROP_MAX_RADIAL_EXTENT,buildingFoundationMargin=.9}={}){
 if(!Array.isArray(trees)||!Array.isArray(buildings)||!Array.isArray(rocks))throw new TypeError('Scenery trees, buildings and rocks must be arrays');
 if(!finite(treeRadius)||treeRadius<=0||!finite(wallRadius)||wallRadius<=0||!finite(rockRadiusScale)||rockRadiusScale<=0||!finite(buildingFoundationMargin)||buildingFoundationMargin<0)throw new RangeError('Scenery collider radii must be positive finite numbers');
 const circles=[],segments=[];
 for(const tree of trees){if(!tree||!finite(tree.x)||!finite(tree.z))continue;const scale=finite(tree.scale)?Math.max(.25,Math.min(2,tree.scale)):1;circles.push(Object.freeze({x:tree.x,z:tree.z,radius:treeRadius*scale,kind:'tree-trunk'}));}
 for(const rock of rocks){if(!rock||!finite(rock.x)||!finite(rock.z))continue;const sx=finite(rock.scaleX)?Math.max(.5,Math.min(8,rock.scaleX)):2;const sz=finite(rock.scaleZ)?Math.max(.5,Math.min(8,rock.scaleZ)):2;circles.push(Object.freeze({x:rock.x,z:rock.z,radius:Math.max(sx,sz)*rockRadiusScale,kind:'rock-outcrop'}));}
 for(const building of buildings){if(!building||![building.x,building.z,building.yaw,building.width,building.depth].every(finite)||building.width<=0||building.depth<=0)continue;const c=Math.cos(building.yaw),s=Math.sin(building.yaw),hw=building.width*.5+buildingFoundationMargin,hd=building.depth*.5+buildingFoundationMargin;const point=(along,side)=>({x:building.x+along*s+side*c,z:building.z+along*c-side*s});const corners=[point(-hd,-hw),point(-hd,hw),point(hd,hw),point(hd,-hw)];for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4];segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius:wallRadius,kind:'building-wall'}));}}
 return Object.freeze({circles:Object.freeze(circles),segments:Object.freeze(segments)});
}