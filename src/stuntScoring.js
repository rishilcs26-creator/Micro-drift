// Player-earned stunt scoring. Only real airborne time and chassis yaw contribute.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class StuntScoringController{
 reset(){this.airTime=0;this.airRotation=0;this.previousYaw=0;this.takeoffYaw=0;this.maxHeight=0;this.combo=0;this.comboTimer=0;this.totalScore=0;this.lastAward=0;this.lastLabel='';this.popupTimer=0;this.active=false;}
 constructor(){this.reset();}
 step(dt,{airborne=false,yaw=0,height=0,launched=false,landed=false,landingImpact=0}={}){
  const d=clamp(Number.isFinite(dt)?dt:0,0,.05);this.popupTimer=Math.max(0,this.popupTimer-d);this.comboTimer=Math.max(0,this.comboTimer-d);
  let award=0,label='';
  if(launched){this.active=true;this.airTime=0;this.airRotation=0;this.previousYaw=yaw;this.takeoffYaw=yaw;this.maxHeight=height;}
  if(this.active&&airborne){this.airTime+=d;this.airRotation+=wrap(yaw-this.previousYaw);this.previousYaw=yaw;this.maxHeight=Math.max(this.maxHeight,height);}
  if(this.active&&landed){
   const spins=Math.floor((Math.abs(this.airRotation)+.08)/(Math.PI*2));
   const airtimePoints=Math.floor(this.airTime*120);
   const spinPoints=spins*500;
   const heightPoints=Math.floor(this.maxHeight*35);
   const clean=landingImpact<5.5;
   const base=airtimePoints+spinPoints+heightPoints;
   if(base>=80){this.combo=this.comboTimer>0?this.combo+1:1;const multiplier=Math.min(4,1+(this.combo-1)*.5);award=Math.round(base*multiplier*(clean?1:.55));label=(spins?spins+'X SPIN':'AIRTIME')+(clean?' · CLEAN':' · HARD LANDING')+(this.combo>1?' · '+this.combo+'X COMBO':'');this.totalScore+=award;this.lastAward=award;this.lastLabel=label;this.popupTimer=2.6;this.comboTimer=4.5;}
   this.active=false;this.airTime=0;this.airRotation=0;this.maxHeight=0;
  }
  return this.snapshot({award,label});
 }
 snapshot(extra={}){return Object.freeze({totalScore:this.totalScore,lastAward:this.lastAward,lastLabel:this.lastLabel,popupTimer:this.popupTimer,combo:this.combo,comboTimer:this.comboTimer,airTime:this.airTime,airRotation:this.airRotation,...extra});}
}
