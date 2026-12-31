// Cell-local architecture HLOD planning. Visual proxies never alter collision inputs.
export function createOpenWorldArchitectureLodCells(buildings,{cellSize=500}={}){
  if(!Array.isArray(buildings))throw new TypeError('Architecture buildings must be an array');
  if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Architecture LOD cell size must be between 32 and 4000 metres');
  const cells=new Map();
  for(const building of buildings){
    if(!building||!Number.isFinite(building.x)||!Number.isFinite(building.z)||
      !Number.isFinite(building.width)||building.width<=0||
      !Number.isFinite(building.depth)||building.depth<=0||
      !Number.isFinite(building.height)||building.height<=0||
      !Number.isFinite(building.yaw))throw new TypeError('Architecture buildings require finite positions, positive dimensions and yaw');
    const x=Math.floor(building.x/cellSize),z=Math.floor(building.z/cellSize);
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z))throw new RangeError('Architecture positions exceed the safe spatial cell index range');
    const key=z+':'+x;
    let cell=cells.get(key);
    if(!cell){cell={key,x,z,buildings:[]};cells.set(key,cell);}
    cell.buildings.push(building);
  }
  return Object.freeze([...cells.values()]
    .sort((a,b)=>a.z-b.z||a.x-b.x)
    .map(cell=>Object.freeze({...cell,buildings:Object.freeze([...cell.buildings])})));
}
