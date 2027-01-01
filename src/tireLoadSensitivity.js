const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Empirical power-law load sensitivity: mu(Fz)=mu0*(Fz/Fz0)^(c-1).
// c=1 preserves Coulomb's load-proportional grip; c<1 models diminishing
// friction growth as a tyre is loaded above its nominal vertical force.
export function calculateTireLoadSensitivity(normalLoad=0,referenceLoad=1,exponent=.9){
 const load=Math.max(0,finite(normalLoad,0));
 const reference=clamp(finite(referenceLoad,1),.01,1e7);
 const power=clamp(finite(exponent,.9),.7,1);
 if(load<=1e-9)return Object.freeze({factor:0,normalLoad:0,referenceLoad:reference,exponent:power});
 const factor=clamp(Math.pow(load/reference,power-1),.5,1.5);
 return Object.freeze({factor,normalLoad:load,referenceLoad:reference,exponent:power});
}
