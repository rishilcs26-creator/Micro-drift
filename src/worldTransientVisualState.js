/** Transient scene effects and reactive props scoped to one destination environment. */
export function createWorldTransientVisualState(){
 return {dynamicDominoes:[],skidMarkMesh:null,skidMarkIndex:0,skidMarkClock:0,driftSparks:null,sparkClock:0,
  driftSmoke:null,
  smokeClock:0,
  tireSpray:null,
  roadRippleState:null};
}
