// Deterministic raised crop beds and repeated plant placements inside greenhouses.
const finite=Number.isFinite;
export function createOpenWorldGreenhouseCropPlan(greenhouses,{maxBeds=96,rowsPerHouse=3,plantsPerRow=6,bedWidth=.68,bedLengthRatio=.74,edgeMargin=1.15}={}){
 if(!Array.isArray(greenhouses)||!Number.isInteger(maxBeds)||maxBeds<0||maxBeds>256||
  !Number.isInteger(rowsPerHouse)||rowsPerHouse<1||rowsPerHouse>5||
  !Number.isInteger(plantsPerRow)||plantsPerRow<3||plantsPerRow>10||
  ![bedWidth,bedLengthRatio,edgeMargin].every(finite)||bedWidth<.4||bedWidth>1||
  bedLengthRatio<.55||bedLengthRatio>.86||edgeMargin<.5||edgeMargin>2.5)
  throw new RangeError('Greenhouse crop settings are invalid');
 const beds=[];
 for(let greenhouseIndex=0;greenhouseIndex<greenhouses.length&&beds.length<maxBeds;greenhouseIndex++){
  const g=greenhouses[greenhouseIndex];
  if(!g||![g.x,g.z,g.yaw,g.width,g.depth,g.height].every(finite)||g.width<6||g.width>14||g.depth<8||g.depth>20||g.height<3||g.height>6)continue;
  const length=g.depth*bedLengthRatio,usable=length-edgeMargin*2;
  if(usable<plantsPerRow*.55)continue;
  for(let row=0;row<rowsPerHouse&&beds.length<maxBeds;row++){
   const across=(row-(rowsPerHouse-1)*.5)*g.width/(rowsPerHouse+1);
   const plants=[];
   for(let i=0;i<plantsPerRow;i++){
    const along=-usable*.5+(i+.5)*usable/plantsPerRow;
    plants.push(Object.freeze({along,stemHeight:.24+(i%3)*.035,leafWidth:.3,leafHeight:.32,leafDepth:.26,leafYaw:(i%2?1:-1)*.38}));
   }
   beds.push(Object.freeze({greenhouseIndex,across,width:bedWidth,length,plants:Object.freeze(plants),plantCount:plants.length,kindTag:'greenhouse-crop-bed'}));
  }
 }
 return Object.freeze({beds:Object.freeze(beds),bedCount:beds.length,plantCount:beds.reduce((sum,b)=>sum+b.plantCount,0),
  truncated:beds.length===maxBeds&&greenhouses.length*rowsPerHouse>maxBeds});
}
