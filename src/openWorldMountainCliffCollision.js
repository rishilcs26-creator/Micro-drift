// Static collision proxies for the generated open-world mountain cliff faces.
const finite=Number.isFinite;
export function createOpenWorldMountainCliffColliders(peaks,{maxPeaks=36,baseOffset=42,faceDepth=34,faceWidthScale=.82,radiusScale=.42,minRadius=24,maxRadius=190}={}){
 if(!Array.isArray(peaks))throw new TypeError('Mountain peak plan must be an array');
 if(!Number.isInteger(maxPeaks)||maxPeaks<1||maxPeaks>64||![baseOffset,faceDepth,faceWidthScale,radiusScale,minRadius,maxRadius].every(finite)||baseOffset<0||faceDepth<8||faceWidthScale<=0||radiusScale<=0||minRadius<=0||maxRadius<minRadius)throw new RangeError('Mountain cliff collision settings are invalid');
 const circles=[];
 for(const peak of peaks){
  if(circles.length>=maxPeaks)break;
  if(!peak||![peak.x,peak.z,peak.width].every(finite)||peak.width<=0)continue;
  const radial=Math.hypot(peak.x,peak.z);
  if(radial<1e-6)continue;
  const nx=peak.x/radial,nz=peak.z/radial;
  const width=Math.max(32,peak.width*faceWidthScale);
  const radius=Math.max(minRadius,Math.min(maxRadius,width*radiusScale+faceDepth*.5));
  circles.push(Object.freeze({x:nx*(radial+baseOffset+faceDepth*.5),z:nz*(radial+baseOffset+faceDepth*.5),radius,kind:'mountain-cliff'}));
 }
 return Object.freeze({segments:Object.freeze([]),circles:Object.freeze(circles)});
}
