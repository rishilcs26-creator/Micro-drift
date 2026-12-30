const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/**
 * Gravity projected onto the local ground plane. Pitch is positive when the
 * vehicle's nose is uphill; roll is positive when its right side is uphill.
 */
export function sampleTerrainSlopeAcceleration({pitch=0,roll=0,grounded=true,gravity=9.81,maxSlopeAngle=.2}={}){
 const g=Number.isFinite(gravity)&&gravity>=0?gravity:9.81;
 const limit=Number.isFinite(maxSlopeAngle)&&maxSlopeAngle>0?clamp(maxSlopeAngle,.01,.65):.2;
 if(!grounded)return Object.freeze({longitudinal:0,lateral:0});
 const p=clamp(Number.isFinite(pitch)?pitch:0,-limit,limit);
 const r=clamp(Number.isFinite(roll)?roll:0,-limit,limit);
 const longitudinal=-g*Math.sin(p),lateral=-g*Math.sin(r);
 return Object.freeze({longitudinal:longitudinal===0?0:longitudinal,lateral:lateral===0?0:lateral});
}
