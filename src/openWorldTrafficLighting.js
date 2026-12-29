const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Ambient traffic lamps become more visible as darkness, rain and mist reduce visibility.
// Values are bounded so adverse weather never overwhelms the scene exposure.
export function sampleTrafficHeadlightResponse({nightBlend=0,rainIntensity=0,mistIntensity=0}={}){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 const mist=clamp(Number.isFinite(mistIntensity)?mistIntensity:0,0,1);
 const adverseVisibility=clamp(rain*.48+mist*.62,0,.82);
 const demand=clamp(night*.82+adverseVisibility*(.38+night*.18),0,1);
 return Object.freeze({opacity:.12+demand*.86,emissiveIntensity:Math.min(2.4,.2+demand*2.2),visibilityDemand:demand});
}
