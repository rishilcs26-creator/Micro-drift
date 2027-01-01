// Deterministic cultivated crop fields placed in reserved space beside farmsteads.
const finite=Number.isFinite;
export function createOpenWorldFarmFieldPlan(buildings,{maxFields=4,width=26,depth=34,sideClearance=8,frontClearance=6,rowCount=8,plantsPerRow=5,edgeMargin=2.5}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxFields)||maxFields<0||maxFields>16||
  ![width,depth,sideClearance,frontClearance,edgeMargin].every(finite)||
  !Number.isInteger(rowCount)||!Number.isInteger(plantsPerRow)||
  width<18||width>40||depth<24||depth>48||sideClearance<4||sideClearance>14||
  frontClearance<3||frontClearance>12||rowCount<4||rowCount>14||plantsPerRow<3||plantsPerRow>8||
  edgeMargin<1||edgeMargin>5)
  throw new RangeError('Farm field settings are invalid');
 const fields=[];
 for(let buildingIndex=0;buildingIndex<buildings.length&&fields.length<maxFields;buildingIndex++){
  const b=buildings[buildingIndex];
  if(!b||b.kind!=='farmstead'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<14||b.depth<16||b.height<6)continue;
  const across=-(b.width*.5+width*.5+sideClearance),along=-(b.depth*.5+depth*.5+frontClearance);
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw),x=b.x+across*c+along*s,z=b.z-across*s+along*c;
  const rows=[];
  for(let row=0;row<rowCount;row++){
   const rowAcross=-width*.5+(row+1)*width/(rowCount+1),usable=depth-edgeMargin*2,plants=[];
   for(let plant=0;plant<plantsPerRow;plant++){
    const plantAlong=-usable*.5+(plant+.5)*usable/plantsPerRow;
    plants.push(Object.freeze({along:plantAlong,width:.58,height:.62+(plant%3)*.1,depth:.5,yaw:(plant%2?1:-1)*.28}));
   }
   rows.push(Object.freeze({across:rowAcross,width:Math.min(.9,width/(rowCount+1)*.48),length:depth*.9,plants:Object.freeze(plants),plantCount:plants.length}));
  }
  fields.push(Object.freeze({buildingIndex,x,z,yaw:b.yaw,width,depth,rows:Object.freeze(rows),rowCount:rows.length,
   cropCount:rows.reduce((sum,row)=>sum+row.plantCount,0),kindTag:'farmstead-cultivated-field'}));
 }
 return Object.freeze({fields:Object.freeze(fields),fieldCount:fields.length,cropCount:fields.reduce((sum,f)=>sum+f.cropCount,0),
  truncated:fields.length===maxFields&&buildings.filter(b=>b&&b.kind==='farmstead').length>fields.length});
}
