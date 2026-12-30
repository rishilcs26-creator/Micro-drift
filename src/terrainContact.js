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


export function sampleTerrainGridHeight(x,z,plan){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!plan||!Array.isArray(plan.positions)||!Array.isArray(plan.surfaceCells))return 0;
 const {extent,segments,positions,surfaceCells}=plan;
 if(!Number.isFinite(extent)||extent<=0||!Number.isInteger(segments)||segments<1||surfaceCells.length!==segments*segments)return 0;
 const step=extent*2/segments,gx=(x+extent)/step,gz=(z+extent)/step;
 if(gx<0||gz<0||gx>=segments||gz>=segments)return 0;
 const ix=Math.floor(gx),iz=Math.floor(gz),cell=iz*segments+ix;
 if(!surfaceCells[cell])return 0;
 const u=gx-ix,v=gz-iz,stride=segments+1;
 const heightAt=(row,col)=>positions[(row*stride+col)*3+1];
 const a=heightAt(iz,ix),b=heightAt(iz,ix+1),c=heightAt(iz+1,ix),d=heightAt(iz+1,ix+1);
 if(![a,b,c,d].every(Number.isFinite))return 0;
 return u+v<=1?a*(1-u-v)+b*u+c*v:b*(1-v)+d*(u+v-1)+c*(1-u);
}
