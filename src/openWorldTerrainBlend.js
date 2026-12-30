// Smooth, single-mesh visual ground transitions with continuous world-space albedo breakup.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const toLinear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
function axisWeights(value,halfExtent,tileSize,count,blendWidth){
 const scaled=(value+halfExtent)/tileSize,index=Math.floor(scaled),local=(scaled-index)*tileSize;
 if(index<=0){
  if(count>1&&local>tileSize-blendWidth){const t=smooth((local-(tileSize-blendWidth))/(blendWidth*2));return [{index:0,weight:1-t},{index:1,weight:t}];}
  return [{index:0,weight:1}];
 }
 if(index>=count-1){
  if(count>1&&local<blendWidth){const t=smooth((local+blendWidth)/(blendWidth*2));return [{index:count-2,weight:1-t},{index:count-1,weight:t}];}
  return [{index:count-1,weight:1}];
 }
 if(local<blendWidth){
  const t=smooth((local+blendWidth)/(blendWidth*2));
  return [{index:index-1,weight:1-t},{index,weight:t}];
 }
 if(local>tileSize-blendWidth){
  const t=smooth((local-(tileSize-blendWidth))/(blendWidth*2));
  return [{index,weight:1-t},{index:index+1,weight:t}];
 }
 return [{index:index,weight:1}];
}
export function createOpenWorldTerrainBlendPlan({terrainPlan,palettes={},subdivisionsPerTile=8,blendWidth=72,variationAmplitude=.035}={}){
 if(!terrainPlan||!Array.isArray(terrainPlan.tiles)||!Number.isFinite(terrainPlan.halfExtent)||!Number.isFinite(terrainPlan.tileSize)||!Number.isInteger(terrainPlan.count)||terrainPlan.count<1)throw new TypeError('A valid open-world terrain plan is required');
 if(!Number.isInteger(subdivisionsPerTile)||subdivisionsPerTile<2||subdivisionsPerTile>24||!Number.isFinite(blendWidth)||blendWidth<0||blendWidth>=terrainPlan.tileSize*.5||!Number.isFinite(variationAmplitude)||variationAmplitude<0||variationAmplitude>.12)throw new RangeError('Terrain blend settings are invalid');
 const {halfExtent,tileSize,count}=terrainPlan,segments=count*subdivisionsPerTile,side=segments+1,step=tileSize/subdivisionsPerTile;
 const tileColors=terrainPlan.tiles.map(tile=>{const hex=palettes[tile.surface]??palettes.grass??0x54734b;return [(hex>>16)&255,(hex>>8)&255,hex&255].map(toLinear);});
 const positions=[],colors=[],indices=[];
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const x=-halfExtent+ix*step,z=-halfExtent+iz*step;
  positions.push(x,-.115,z);
  const wx=axisWeights(x,halfExtent,tileSize,count,blendWidth),wz=axisWeights(z,halfExtent,tileSize,count,blendWidth);
  const color=[0,0,0];
  for(const ax of wx)for(const az of wz){
   const rgb=tileColors[ax.index*count+az.index],weight=ax.weight*az.weight;
   for(let c=0;c<3;c++)color[c]+=rgb[c]*weight;
  }
  // Two broad, low-amplitude world-space bands prevent the blended ground
  // from reading as a perfectly smooth painted grid. Shared coordinates keep
  // the modulation continuous across tile and material boundaries.
  const broad=Math.sin(x*.0041+Math.sin(z*.0027)*1.7)*Math.sin(z*.0051-x*.0019);
  const fine=Math.sin(x*.013+z*.0105)*Math.sin(z*.011-x*.006);
  const modulation=1+variationAmplitude*(broad+fine*.22);
  colors.push(...color.map(channel=>clamp(channel*modulation,0,1)));
 }
 for(let iz=0;iz<segments;iz++)for(let ix=0;ix<segments;ix++){
  const a=iz*side+ix,b=a+1,c=a+side,d=c+1;indices.push(a,c,b,b,c,d);
 }
 return Object.freeze({positions:Object.freeze(positions),colors:Object.freeze(colors),indices:Object.freeze(indices),segments,vertexCount:side*side,triangleCount:indices.length/3,blendWidth,variationAmplitude});
}
