// Deterministic, low-cost survey grid for the complete 10 km x 10 km open-world envelope.
// Samples the destination biome envelope and authored ground-surface tiles; it is not a vehicle collider test.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function createWorldDriveQaSurveyPlan({extent=5000,spacing=250,gradientSpacing=25,heightAt=()=>0,groundContactHeightAt=null,heightSourceAt=()=> 'biome-envelope',surfaceAt=()=> 'unknown'}={}){
 if(!Number.isFinite(extent)||extent<=0||!Number.isFinite(spacing)||spacing<=0||!Number.isFinite(gradientSpacing)||gradientSpacing<=0||Math.abs(extent*2/spacing-Math.round(extent*2/spacing))>1e-8||typeof heightAt!=='function'||(groundContactHeightAt!==null&&typeof groundContactHeightAt!=='function')||typeof heightSourceAt!=='function'||typeof surfaceAt!=='function')throw new RangeError('World QA survey settings are invalid');
 const intervals=Math.round(extent*2/spacing),columns=intervals+1,sampleCount=columns*columns;
 const pointAt=index=>{
  if(!Number.isSafeInteger(index)||index<0||index>=sampleCount)throw new RangeError('World QA survey index is outside the grid');
  const row=Math.floor(index/columns),offset=index%columns,col=row%2===0?offset:columns-1-offset;
  return Object.freeze({index,row,col,x:-extent+col*spacing,z:-extent+row*spacing,cell:col+':'+row});
 };
 const sample=index=>{
  const point=pointAt(index),left=clamp(point.x-gradientSpacing,-extent,extent),right=clamp(point.x+gradientSpacing,-extent,extent),near=clamp(point.z-gradientSpacing,-extent,extent),far=clamp(point.z+gradientSpacing,-extent,extent);
  const height=heightAt(point.x,point.z),groundContactHeight=(groundContactHeightAt??heightAt)(point.x,point.z),heightSource=heightSourceAt(point.x,point.z),hLeft=heightAt(left,point.z),hRight=heightAt(right,point.z),hNear=heightAt(point.x,near),hFar=heightAt(point.x,far);
  if(![height,groundContactHeight,hLeft,hRight,hNear,hFar].every(Number.isFinite))throw new RangeError('World QA survey height sampler returned a non-finite value');
  if(typeof heightSource!=='string'||!heightSource)throw new TypeError('World QA survey height source must be a non-empty string');
  const dx=Math.max(1,right-left),dz=Math.max(1,far-near),gradeX=(hRight-hLeft)/dx,gradeZ=(hFar-hNear)/dz,surface=surfaceAt(point.x,point.z);
  if(typeof surface!=='string'||!surface)throw new TypeError('World QA survey surface sampler must return a non-empty string');
  return Object.freeze({...point,kind:'biome-envelope',heightEstimate:height,groundContactHeightEstimate:groundContactHeight,heightSource,gradeEstimate:Math.hypot(gradeX,gradeZ),surface});
 };
 return Object.freeze({extent,spacing,gradientSpacing,columns,sampleCount,pointAt,sample});
}
