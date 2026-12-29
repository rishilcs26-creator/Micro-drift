const EPSILON=1e-6;

/**
 * Auditable report for a supplied GLB's fit transform. This intentionally
 * diagnoses axis/scale mismatches instead of guessing a corrective rotation.
 */
export function createVehicleFitDiagnostics({sourceDimensions,scale,fittedDimensions,rotationY=0,targetDimensions}={}){
 const finite=v=>Number.isFinite(v)&&v>EPSILON;
 const source=sourceDimensions||{};
 const fitted=fittedDimensions||{};
 const valid=finite(source.width)&&finite(source.height)&&finite(source.length)&&finite(scale)&&finite(fitted.width)&&finite(fitted.height)&&finite(fitted.length);
 if(!valid)return {valid:false,errors:['invalid-fit-measurements'],warnings:[],rotationY:Number.isFinite(rotationY)?rotationY:0};
 const horizontalLongAxis=source.width>source.length*1.12?'x':source.length>source.width*1.12?'z':'ambiguous';
 const warnings=[];
 if(horizontalLongAxis==='x'&&Math.abs(Math.sin(rotationY))<.7)warnings.push('source-long-axis-x-but-no-quarter-turn-applied');
 if(horizontalLongAxis==='z'&&Math.abs(Math.sin(rotationY))>.7)warnings.push('source-long-axis-z-but-quarter-turn-applied');
 const fill=targetDimensions?{
  width:fitted.width/targetDimensions.width,
  height:fitted.height/targetDimensions.height,
  length:fitted.length/targetDimensions.length
 }:null;
 if(fill&&Object.values(fill).some(v=>v<.35))warnings.push('one-or-more-target-axes-underfilled');
 return {valid:true,errors:[],warnings,sourceDimensions:source,fittedDimensions:fitted,scale,rotationY,horizontalLongAxis,targetFillRatios:fill};
}
