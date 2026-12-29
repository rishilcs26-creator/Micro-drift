const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

// Progressive end stops add damping only when a spring is moving into its
// travel boundary. The quadratic ramp avoids a hard, discontinuous impact.
export function sampleProgressiveSuspensionStops({
 travel=0,velocity=0,minTravel=.01,maxTravel=.15,zoneFraction=.2,
 compressionStrength=3.2,reboundStrength=2.1
}={}){
 const min=finite(minTravel,.01),max=Math.max(min+.001,finite(maxTravel,.15));
 const span=max-min,zone=clamp(finite(zoneFraction,.2),.05,.5)*span;
 const position=clamp(finite(travel,min),min,max);
 const speed=finite(velocity,0);
 const upperDepth=clamp((position-(max-zone))/zone,0,1);
 const lowerDepth=clamp(((min+zone)-position)/zone,0,1);
 const upperEngagement=speed>0?upperDepth*upperDepth:0;
 const lowerEngagement=speed<0?lowerDepth*lowerDepth:0;
 return Object.freeze({
  upperEngagement,lowerEngagement,
  compressionStrength:clamp(finite(compressionStrength,3.2),0,12),
  reboundStrength:clamp(finite(reboundStrength,2.1),0,12)
 });
}
