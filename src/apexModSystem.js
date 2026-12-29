// Apex Garage modification and compatibility engine.
// Independent of Three.js and the garage UI so it can be tested in Node.
import {V8_POWERTRAIN} from './v8Powertrain.js?v=v8-powertrain-wheel-torque-1';
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
const clone=value=>JSON.parse(JSON.stringify(value));

export const GARAGE_CARS=Object.freeze({
  timeAttack:{id:'timeAttack',name:'Time-Attack Hot Hatch',mass:1.15,power:1.00,torque:1.00,grip:1.02,topSpeed:1.02,archLimitMm:16,minRideHeightMm:4,baseAero:1.04,engineFamily:'V8',engineDisplacementLitres:5.0},
  outlaw:{id:'outlaw',name:'Twin-Turbo Outlaw Muscle Coupe',mass:1.22,power:1.12,torque:1.16,grip:.98,topSpeed:1.08,archLimitMm:20,minRideHeightMm:5,baseAero:1.08,engineFamily:'V8',engineDisplacementLitres:5.7},
  kei:{id:'kei',name:'Kei Drift Truck',mass:1.08,power:.88,torque:.94,grip:1.08,topSpeed:.92,archLimitMm:18,minRideHeightMm:3,baseAero:.96,engineFamily:'V8',engineDisplacementLitres:4.0},
  jdm:{id:'jdm',name:'90s JDM Drift Coupe',mass:1.16,power:1.02,torque:1.04,grip:1.10,topSpeed:1.00,archLimitMm:18,minRideHeightMm:4,baseAero:1.06,engineFamily:'V8',engineDisplacementLitres:5.0},
  classicMuscle:{id:'classicMuscle',name:'Classic Widebody Muscle',mass:1.15,power:1.14,torque:1.18,grip:.98,topSpeed:1.08,archLimitMm:22,minRideHeightMm:5,baseAero:1.1,engineFamily:'V8',engineDisplacementLitres:5.7},
  trackHatch:{id:'trackHatch',name:'Widebody Track Hatch',mass:1.1,power:1.03,torque:1.02,grip:1.13,topSpeed:.99,archLimitMm:20,minRideHeightMm:3,baseAero:1.12,engineFamily:'V8',engineDisplacementLitres:4.8},
  retroCoupe:{id:'retroCoupe',name:'Retro Drift Coupe',mass:1.15,power:1.04,torque:1.06,grip:1.08,topSpeed:1.01,archLimitMm:21,minRideHeightMm:4,baseAero:1.08,engineFamily:'V8',engineDisplacementLitres:5.2},
  classicGT:{id:'classicGT',name:'Champagne Classic GT',mass:1.18,power:1.08,torque:1.1,grip:1.04,topSpeed:1.05,archLimitMm:21,minRideHeightMm:4,baseAero:1.1,engineFamily:'V8',engineDisplacementLitres:5.6},
  openBuggy:{id:'openBuggy',name:'Open-Frame Track Buggy',mass:1.02,power:1.12,torque:1.08,grip:1.16,topSpeed:.96,archLimitMm:24,minRideHeightMm:9,baseAero:1.16,engineFamily:'V8',engineDisplacementLitres:5.0}
});

export const PART_CATALOG=Object.freeze({
  bodyKit:{stock:{label:'Factory body',mass:0,aero:0,arch:0},overfender:{label:'Riveted overfenders',mass:.025,aero:.025,arch:12},widebody:{label:'Widebody conversion',mass:.04,aero:.055,arch:22}},
  frontAero:{oem:{label:'OEM bumper',mass:0,aero:0,power:0},lip:{label:'Front lip',mass:.006,aero:.035,power:0},splitter:{label:'Track splitter',mass:.012,aero:.09,power:0},fmic:{label:'Front-mount intercooler',mass:.014,aero:.065,power:.055}},
  rearWing:{none:{label:'No wing',mass:0,aero:0},ducktail:{label:'Ducktail',mass:.008,aero:.045},street:{label:'Street wing',mass:.014,aero:.09},gt:{label:'GT wing',mass:.024,aero:.16}},
  engine:{stock:{label:'Factory V8',mass:0,power:0,torque:0,boosted:false},streetTurbo:{label:'Turbocharged V8 tune',mass:.018,power:.12,torque:.14,boosted:true},builtTwinTurbo:{label:'Twin-turbo V8 build',mass:.035,power:.24,torque:.22,boosted:true},highRevNA:{label:'High-rev naturally aspirated V8',mass:-.006,power:.09,torque:.045,boosted:false},trackV8:{label:'Race-prepped V8',mass:.055,power:.20,torque:.24,boosted:false}},
  exhaust:{oem:{label:'Factory exhaust',mass:0,power:0,torque:0},titanium:{label:'Burnt titanium',mass:-.008,power:.025,torque:.02},quad:{label:'Quad performance',mass:-.004,power:.035,torque:.025},sideExit:{label:'Side-exit system',mass:-.006,power:.045,torque:.035}},
  tires:{street:{label:'Street compound',mass:0,grip:0,speed:0},semiSlick:{label:'Semi-slick',mass:.008,grip:.10,speed:-.015},slick:{label:'Track slick',mass:.012,grip:.17,speed:-.025},drift:{label:'Drift compound',mass:.004,grip:.055,speed:0}},
  wheels:{turbofan:{label:'Aero turbofan',mass:.002,grip:.015},deepDish:{label:'Deep-dish mesh',mass:.006,grip:.01},sixSpoke:{label:'Forged six-spoke',mass:-.004,grip:.02},alloy:{label:'Lightweight alloy',mass:-.006,grip:.012}},
  suspension:{street:{label:'Street dampers',mass:0,grip:0,ride:0},track:{label:'Track coilovers',mass:.006,grip:.055,ride:-2},low:{label:'Low stance',mass:.004,grip:-.025,ride:-7},rally:{label:'Long-travel setup',mass:.012,grip:.025,ride:5}},
  brakes:{street:{label:'Factory brakes',mass:0,brake:1},sport:{label:'Sport brakes',mass:.006,brake:1.08},track:{label:'Track brakes',mass:.012,brake:1.16}},
  finish:{paint:{label:'Paint finish',mass:0},carbon:{label:'Carbon panels',mass:-.018},brushed:{label:'Brushed metal',mass:.002}},
  rollCage:{off:{label:'No cage',mass:0},half:{label:'Half cage',mass:.012},full:{label:'Full cage',mass:.024}}
});

export const DEFAULT_BUILDS=Object.freeze({
  timeAttack:{bodyKit:'overfender',frontAero:'splitter',rearWing:'street',engine:'streetTurbo',exhaust:'titanium',tires:'semiSlick',wheels:'turbofan',suspension:'track',brakes:'sport',finish:'carbon',rollCage:'off',wheelDiam:18,offset:8,rideHeight:10,frontCamber:-2.8,rearCamber:-2.2},
  outlaw:{bodyKit:'overfender',frontAero:'oem',rearWing:'ducktail',engine:'builtTwinTurbo',exhaust:'sideExit',tires:'slick',wheels:'deepDish',suspension:'track',brakes:'track',finish:'brushed',rollCage:'half',wheelDiam:19,offset:10,rideHeight:12,frontCamber:-2.4,rearCamber:-1.8},
  kei:{bodyKit:'widebody',frontAero:'lip',rearWing:'none',engine:'streetTurbo',exhaust:'sideExit',tires:'drift',wheels:'deepDish',suspension:'low',brakes:'sport',finish:'paint',rollCage:'half',wheelDiam:18,offset:12,rideHeight:6,frontCamber:-5.2,rearCamber:-3.8},
  jdm:{bodyKit:'widebody',frontAero:'fmic',rearWing:'gt',engine:'streetTurbo',exhaust:'titanium',tires:'drift',wheels:'sixSpoke',suspension:'track',brakes:'sport',finish:'carbon',rollCage:'half',wheelDiam:18,offset:12,rideHeight:8,frontCamber:-4.5,rearCamber:-3.2},
  classicMuscle:{bodyKit:'widebody',frontAero:'fmic',rearWing:'gt',engine:'builtTwinTurbo',exhaust:'sideExit',tires:'semiSlick',wheels:'deepDish',suspension:'track',brakes:'track',finish:'brushed',rollCage:'half',wheelDiam:19,offset:12,rideHeight:12,frontCamber:-2.4,rearCamber:-1.8},
  trackHatch:{bodyKit:'widebody',frontAero:'fmic',rearWing:'gt',engine:'streetTurbo',exhaust:'quad',tires:'semiSlick',wheels:'deepDish',suspension:'track',brakes:'track',finish:'carbon',rollCage:'full',wheelDiam:18,offset:10,rideHeight:8,frontCamber:-3,rearCamber:-2.4},
  retroCoupe:{bodyKit:'widebody',frontAero:'splitter',rearWing:'gt',engine:'streetTurbo',exhaust:'titanium',tires:'drift',wheels:'sixSpoke',suspension:'track',brakes:'sport',finish:'carbon',rollCage:'half',wheelDiam:18,offset:12,rideHeight:9,frontCamber:-4.2,rearCamber:-3},
  classicGT:{bodyKit:'widebody',frontAero:'fmic',rearWing:'gt',engine:'streetTurbo',exhaust:'quad',tires:'semiSlick',wheels:'deepDish',suspension:'track',brakes:'sport',finish:'carbon',rollCage:'full',wheelDiam:18,offset:12,rideHeight:9,frontCamber:-3.2,rearCamber:-2.4},
  openBuggy:{bodyKit:'overfender',frontAero:'splitter',rearWing:'gt',engine:'builtTwinTurbo',exhaust:'titanium',tires:'slick',wheels:'deepDish',suspension:'rally',brakes:'track',finish:'brushed',rollCage:'full',wheelDiam:19,offset:14,rideHeight:18,frontCamber:-1.5,rearCamber:-1}
});

const CATEGORY_DEFAULTS={bodyKit:'stock',frontAero:'oem',rearWing:'none',engine:'stock',exhaust:'oem',tires:'street',wheels:'alloy',suspension:'street',brakes:'street',finish:'paint',rollCage:'off'};
const assertCatalog=(category,value)=>Boolean(PART_CATALOG[category]?.[value]);

export class ApexModSystem{
  constructor(carId='timeAttack'){
    this.setCar(carId);
    this.lastResult=null;
  }
  setCar(carId){
    if(!GARAGE_CARS[carId])throw new RangeError('Unknown garage vehicle: '+carId);
    this.car=GARAGE_CARS[carId];
    return this.car;
  }
  defaultBuild(carId=this.car.id){
    if(!GARAGE_CARS[carId])throw new RangeError('Unknown garage vehicle: '+carId);
    return clone(DEFAULT_BUILDS[carId]);
  }
  validateAndOptimise(rawState={},autoFix=true){
    const state={...this.defaultBuild(),...(rawState&&typeof rawState==='object'?rawState:{})};
    const warnings=[],autoFixed=[];
    const fix=(key,value,message)=>{if(autoFix){state[key]=value;autoFixed.push(message);}};
    for(const [category,fallback] of Object.entries(CATEGORY_DEFAULTS)){
      if(!assertCatalog(category,state[category])){
        warnings.push('Unknown '+category+' part; using '+fallback+'.');
        fix(category,fallback,'Replaced invalid '+category+' selection');
      }
    }
    const numericRules={wheelDiam:[16,20,1],offset:[-8,24,1],rideHeight:[-2,24,1],frontCamber:[-9,1,.1],rearCamber:[-9,1,.1]};
    for(const [key,[min,max]] of Object.entries(numericRules)){
      const value=finite(state[key],this.defaultBuild()[key]);
      if(value!==state[key]||value<min||value>max){
        warnings.push(key+' is outside its safe range.');
        fix(key,clamp(value,min,max),'Clamped '+key+' to a safe value');
      }else state[key]=value;
    }
    const body=PART_CATALOG.bodyKit[state.bodyKit]||PART_CATALOG.bodyKit.stock;
    const archLimit=this.car.archLimitMm+body.arch;
    if(state.offset>archLimit){warnings.push('Wheel offset exceeds the selected arch clearance.');fix('offset',archLimit,'Moved wheels inside the fender line');}
    const tireRadiusPenalty=(state.wheelDiam-18)*2.5;
    const suspension=PART_CATALOG.suspension[state.suspension]||PART_CATALOG.suspension.street;
    const minHeight=this.car.minRideHeightMm+tireRadiusPenalty+(suspension.ride<0?Math.abs(suspension.ride)*.35:0);
    if(state.rideHeight<minHeight){warnings.push('Ride height risks tyre-to-arch and floor contact.');fix('rideHeight',Math.ceil(minHeight),'Raised ride height for tyre and floor clearance');}
    if(state.frontCamber< -6||state.rearCamber< -6){warnings.push('Extreme camber reduces braking and usable contact patch.');fix('frontCamber',Math.max(-6,state.frontCamber),'Limited front camber to a usable range');fix('rearCamber',Math.max(-6,state.rearCamber),'Limited rear camber to a usable range');}
    const engine=PART_CATALOG.engine[state.engine]||PART_CATALOG.engine.stock;
    if(state.frontAero==='fmic'&&!engine.boosted){warnings.push('The front-mount intercooler needs a turbocharged engine.');fix('frontAero','splitter','Replaced the intercooler with a compatible splitter');}
    if(engine.power>=.2&&state.rearWing==='none'){warnings.push('High-output builds need rear aero balance.');fix('rearWing','ducktail','Added a ducktail for rear stability');}
    if(state.suspension==='low'&&state.tires==='slick'){warnings.push('Low stance and slick tyres need extra bump clearance.');fix('rideHeight',Math.max(state.rideHeight,minHeight+3),'Added bump clearance for low slick setup');}
    const parts=Object.fromEntries(Object.keys(CATEGORY_DEFAULTS).map(k=>[k,PART_CATALOG[k][state[k]]||PART_CATALOG[k][CATEGORY_DEFAULTS[k]]]));
    const massKg=Math.max(.82,this.car.mass+Object.values(parts).reduce((sum,p)=>sum+(p.mass||0),0)+Math.max(0,state.wheelDiam-18)*.009+(state.rollCage==='full'?.018:state.rollCage==='half'?.009:0));
    const power=this.car.power*(1+engine.power+(parts.exhaust.power||0)+(parts.frontAero.power||0));
    const torque=this.car.torque*(1+engine.torque+(parts.exhaust.torque||0));
    const aero=this.car.baseAero+(parts.bodyKit.aero||0)+(parts.frontAero.aero||0)+(parts.rearWing.aero||0);
    const camberPenalty=Math.max(0,Math.abs(state.frontCamber)-3)*.018+Math.max(0,Math.abs(state.rearCamber)-3)*.02;
    const grip=clamp(this.car.grip+(parts.tires.grip||0)+(parts.wheels.grip||0)+(parts.suspension.grip||0)-camberPenalty,.72,1.42);
    const brake=parts.brakes.brake||1;
    const speedFactor=clamp(this.car.topSpeed+(parts.tires.speed||0)+clamp((1-aero)*.018,-.018,.012),.92,1.16);
    const powerToMass=power/massKg;
    const zeroTo60=(2.85+Math.max(0,1.35-powerToMass)*2.2)/clamp(grip,.82,1.3);
    const handlingScore=Math.round(clamp(72+(grip-1)*72+(aero-1)*28-(camberPenalty*85)+(brake-1)*35-Math.max(0,massKg-1.18)*35,35,99));
    const result={state,stats:{massKg:Number(massKg.toFixed(3)),powerIndex:Number(power.toFixed(3)),torqueIndex:Number(torque.toFixed(3)),aeroIndex:Number(aero.toFixed(3)),grip:Number(grip.toFixed(3)),brake:Number(brake.toFixed(3)),topSpeedFactor:Number(speedFactor.toFixed(3)),zeroTo60:Number(zeroTo60.toFixed(2)),handlingScore},warnings,autoFixed};
    this.lastResult=result;
    return result;
  }
  getEngineConfig(result=this.lastResult){
    if(!result)result=this.validateAndOptimise(this.defaultBuild());
    const {stats}=result;
    const suspensionTravel=result.state.suspension==='rally'?.195:result.state.suspension==='low'?.125:result.state.suspension==='track'?.15:.16;
    return {...V8_POWERTRAIN,engineDisplacementLitres:this.car.engineDisplacementLitres,tireCompound:result.state.tires,mass:clamp(stats.massKg,.82,1.35),peakTorque:.76*stats.torqueIndex,maxSpeed:55*stats.topSpeedFactor,maxLateralGrip:1.35*clamp(stats.grip+(stats.aeroIndex-1)*.025,.72,1.42),brakeForce:32*stats.brake,aeroDrag:.0007*clamp(1+(stats.aeroIndex-1)*.16,.9,1.12),suspensionTravel};
  }
  getPartOptions(category){
    if(!PART_CATALOG[category])return [];
    return Object.entries(PART_CATALOG[category]).map(([id,part])=>({id,label:part.label}));
  }
}
