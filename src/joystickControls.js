const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function mapJoystickInput(dx,dy,radius,speed=0){
 const r=Math.max(1,Number(radius)||1),length=Math.hypot(Number(dx)||0,Number(dy)||0),scale=length>r?r/length:1;
 const x=(Number(dx)||0)*scale/r,y=(Number(dy)||0)*scale/r;
 const dead=.13,shape=v=>Math.sign(v)*clamp((Math.abs(v)-dead)/(1-dead),0,1);
 const horizontal=shape(x),vertical=shape(y);
 const reverse=vertical>.78&&Math.abs(Number(speed)||0)<1.35;
 const throttle=reverse?Math.max(0,vertical):Math.max(0,-vertical),brake=reverse?0:Math.max(0,vertical);
 return {dx:(Number(dx)||0)*scale,dy:(Number(dy)||0)*scale,throttle,brake,reverse,drive:{throttle,brake,reverse},drift:Math.abs(horizontal)>.34?clamp((Math.abs(horizontal)-.34)/.66,0,1):0};
}
