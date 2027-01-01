// Full-scale road-to-landscape earthwork transitions for free-drive routes.
 // The outer verge is a broad, low-profile landscape band beyond the asphalt shoulder.
export function createRoadEarthworkPlan(paths,{shoulderWidth=2.4,outerWidth=12.8,minWidth=4}={}){
 if(!Array.isArray(paths))throw new TypeError('Road paths must be an array');
 if(!Number.isFinite(shoulderWidth)||shoulderWidth<0||!Number.isFinite(outerWidth)||outerWidth<=shoulderWidth||!Number.isFinite(minWidth)||minWidth<0)throw new RangeError('Earthwork widths are invalid');
 return paths.filter(path=>path&&Array.isArray(path.points)&&path.points.length>=2&&Number.isFinite(path.width)&&path.width>=minWidth&&path.points.every(point=>Array.isArray(point)&&point.length>=2&&point.slice(0,2).every(Number.isFinite)))
  .map(path=>Object.freeze({points:path.points,width:path.width,closed:!!path.closed,shoulderWidth,outerWidth:path.width+outerWidth,transitionWidth:outerWidth-shoulderWidth}));
}

// Conform both sides of a generated earthwork ribbon to the exact terrain sampler
// used by the destination. A small negative offset seats the verge into the ground
// mesh and prevents z-fighting; invalid samples use a finite, reported fallback.
export function conformRoadEarthworkRibbon(positions,heightAt,{offset=-.105,fallbackHeight=0}={}){
 if(!Array.isArray(positions)&&!ArrayBuffer.isView(positions))throw new TypeError('Earthwork ribbon positions must be an array-like sequence');
 if(positions.length<6||positions.length%3!==0||!positions.every(Number.isFinite))throw new RangeError('Earthwork ribbon positions must contain finite xyz vertices');
 if(typeof heightAt!=='function')throw new TypeError('Earthwork terrain sampler must be a function');
 if(!Number.isFinite(offset)||Math.abs(offset)>2||!Number.isFinite(fallbackHeight))throw new RangeError('Earthwork terrain offsets are invalid');
 const conformed=new Float32Array(positions.length);
 let validSamples=0,invalidSamples=0,minHeight=Infinity,maxHeight=-Infinity;
 for(let i=0;i<positions.length;i+=3){
  const x=positions[i],z=positions[i+2],sampled=heightAt(x,z),valid=Number.isFinite(sampled),height=(valid?sampled:fallbackHeight)+offset;
  if(valid)validSamples++;else invalidSamples++;
  minHeight=Math.min(minHeight,height);maxHeight=Math.max(maxHeight,height);
  conformed[i]=x;conformed[i+1]=height;conformed[i+2]=z;
 }
 return Object.freeze({positions:conformed,validSamples,invalidSamples,minHeight,maxHeight});
}
