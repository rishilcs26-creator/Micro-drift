// Deterministic micro-terrain contact profile. Height is deliberately subtle:
// the visual track remains continuous while wheel loads react to surface texture.
const AMPLITUDE=Object.freeze({asphalt:.004,rubber:.003,paper:.012,wood:.009,oak:.011,cardboard:.014,cloth:.016,metal:.006,varnished:.007,plastic:.008,honey:.018,sandpaper:.02,blueprint:.009,file:.007,floorboard:.012,trainwood:.01,eraser:.005,brushed:.006});
export function sampleTerrainHeight(x,z,surface='paper'){
 if(!Number.isFinite(x)||!Number.isFinite(z))return 0;
 const a=AMPLITUDE[surface]??.01;
 const broad=Math.sin(x*.71+Math.sin(z*.31)*.7)*Math.cos(z*.63+x*.17);
 const fine=Math.sin(x*2.7+z*1.9)*Math.sin(z*2.3-x*.8);
 const micro=Math.sin(x*7.1+z*5.3)*Math.cos(z*6.7-x*4.1);
 return a*(.58*broad+.27*fine+.15*micro);
}
