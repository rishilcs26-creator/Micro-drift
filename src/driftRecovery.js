const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Countersteering should settle lateral velocity progressively, not snap it away.
export function sampleDriftRecoveryDamping({steer=0,slipAngle=0,speed=0,drifting=false,dt=0}={}){
 const input=clamp(Number.isFinite(steer)?steer:0,-1,1);
 const slip=clamp(Number.isFinite(slipAngle)?slipAngle:0,-Math.PI/2,Math.PI/2);
 const velocity=Math.max(0,Number.isFinite(speed)?speed:0);
 const step=clamp(Number.isFinite(dt)?dt:0,0,.05);
 const countersteering=Boolean(drifting)&&velocity>4&&input*slip<-.015;
 const rate=countersteering?(1.15+1.65*Math.abs(input))*clamp(velocity/20,.4,1.4):0;
 return Object.freeze({countersteering,damping:Math.exp(-rate*step)});
}
