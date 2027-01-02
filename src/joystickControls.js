const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function mapJoystickInput(dx,dy,radius,speed=0){
 const r=Math.max(1,Number(radius)||1),nx=Number(dx),ny=Number(dy),rawDx=Number.isFinite(nx)?nx:0,rawDy=Number.isFinite(ny)?ny:0;
 const length=Math.hypot(rawDx,rawDy),scale=length>r?r/length:1;
 // Preserve exact cardinal response while recovering diagonal sensitivity lost to circular normalization.
 const ax=Math.abs(rawDx),ay=Math.abs(rawDy),diagonal=Math.max(ax,ay)>0?Math.min(ax,ay)/Math.max(ax,ay):0;
 const boost=1+.22*diagonal;
 const x=clamp((rawDx*scale/r)*boost,-1,1),y=clamp((rawDy*scale/r)*boost,-1,1);
 const dead=.13,shape=v=>Math.sign(v)*clamp((Math.abs(v)-dead)/(1-dead),0,1);
 const horizontal=shape(x),vertical=shape(y);
 const reverse=vertical>.78&&Math.abs(Number(speed)||0)<1.35;
 const throttle=reverse?Math.max(0,vertical):Math.max(0,-vertical),brake=reverse?0:Math.max(0,vertical);
 return {dx:rawDx*scale,dy:rawDy*scale,steer:horizontal,throttle,brake,reverse,drive:{throttle,brake,reverse},drift:Math.abs(horizontal)>.34?clamp((Math.abs(horizontal)-.34)/.66,0,1):0};
}
