const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function mapJoystickInput(dx,dy,radius,speed=0){
 const rawX=Number.isFinite(dx)?dx:0,rawY=Number.isFinite(dy)?dy:0;
 const r=Number.isFinite(radius)&&radius>0?radius:1;
 const safeSpeed=Number.isFinite(speed)?speed:0;
 const length=Math.hypot(rawX,rawY),scale=length>r?r/length:1;
 const limitedX=rawX*scale,limitedY=rawY*scale;
 const x=limitedX/r,y=limitedY/r;
 const dead=.13,shape=v=>Math.sign(v)*clamp((Math.abs(v)-dead)/(1-dead),0,1);
 const horizontal=shape(x),vertical=shape(y);
 const reverse=vertical>.78&&Math.abs(safeSpeed)<1.35;
 const throttle=reverse?Math.max(0,vertical):Math.max(0,-vertical),brake=reverse?0:Math.max(0,vertical);
 return {dx:limitedX,dy:limitedY,throttle,brake,reverse,drive:{throttle,brake,reverse},drift:Math.abs(horizontal)>.34?clamp((Math.abs(horizontal)-.34)/.66,0,1):0};
}
