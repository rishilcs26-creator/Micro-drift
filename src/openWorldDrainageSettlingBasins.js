// Shallow gravel settling basins at the downstream ends of culvert scour ribbons.
// Static visual dressing only; this planner does not model water or sediment transport.
export function createRoadDrainageSettlingBasinPlan(channels,{
 terrainHeightAt=null,maxBasins=16,length=8.5,width=6.2,seed=1
}={}){
 if(!Array.isArray(channels)||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')||
  !Number.isInteger(maxBasins)||maxBasins<0||maxBasins>64||
  ![length,width].every(Number.isFinite)||length<=0||width<=0||!Number.isInteger(seed))
  throw new RangeError('Drainage settling basin settings are invalid');
 const basins=[];
 const validChannelCount=channels.reduce((count,channel)=>{
  if(!channel||![channel.startX,channel.startZ,channel.directionX,channel.directionZ,channel.length].every(Number.isFinite)||channel.length<=0)return count;
  return Math.hypot(channel.directionX,channel.directionZ)>=1e-6?count+1:count;
 },0);
 for(let index=0;index<channels.length&&basins.length<maxBasins;index++){
  const channel=channels[index];
  if(!channel||![channel.startX,channel.startZ,channel.directionX,channel.directionZ,channel.length].every(Number.isFinite)||channel.length<=0)continue;
  const magnitude=Math.hypot(channel.directionX,channel.directionZ);
  if(magnitude<1e-6)continue;
  const dx=channel.directionX/magnitude,dz=channel.directionZ/magnitude;
  const x=channel.startX+dx*(channel.length+length*.28);
  const z=channel.startZ+dz*(channel.length+length*.28);
  const sampled=terrainHeightAt?terrainHeightAt(x,z):0;
  const y=Number.isFinite(sampled)?sampled:0;
  const yaw=Math.atan2(-dz,dx);
  basins.push(Object.freeze({x,z,y,yaw,length,width,channelIndex:index,seed}));
 }
 return Object.freeze({basins:Object.freeze(basins),count:basins.length,truncatedCount:channels.length-validChannelCount,capTruncatedCount:Math.max(0,validChannelCount-basins.length)});
}
