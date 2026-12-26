// Open-world off-road terrain: deterministic surface regions spanning the full free-roam envelope.
// Surface IDs deliberately match ENGINE_CONFIG.surfaces so visual ground and tyre grip agree.
const SURFACE_SETS=Object.freeze({
 paper:['paper','wood','cardboard','cloth','metal'],wood:['wood','paper','oak','cardboard','varnished'],
 metal:['metal','brushed','wood','paper','cardboard'],cloth:['cloth','paper','wood','cardboard','honey'],
 cardboard:['cardboard','wood','paper','plastic','trainwood'],oak:['oak','wood','paper','varnished','cardboard'],
 floorboard:['floorboard','wood','cardboard','paper','trainwood'],varnished:['varnished','oak','wood','paper','cardboard']
});
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
export function createOpenWorldTerrainPlan({halfExtent=5000,tileSize=500,baseSurface='paper',seed=0}={}){
 if(!Number.isFinite(halfExtent)||halfExtent<tileSize||!Number.isFinite(tileSize)||tileSize<50)throw new RangeError('Open-world terrain dimensions are invalid');
 const count=Math.ceil(halfExtent*2/tileSize),start=-halfExtent,types=SURFACE_SETS[baseSurface]||SURFACE_SETS.paper,tiles=[];
 for(let ix=0;ix<count;ix++)for(let iz=0;iz<count;iz++){
  const x=start+(ix+.5)*tileSize,z=start+(iz+.5)*tileSize,index=hash(ix,iz,seed)%types.length;
  tiles.push(Object.freeze({x,z,width:tileSize,depth:tileSize,surface:types[index],ix,iz}));
 }
 return Object.freeze({halfExtent,tileSize,count,tiles:Object.freeze(tiles)});
}
export function openWorldSurfaceAt(x,z,plan){
 if(!plan||!Number.isFinite(x)||!Number.isFinite(z))return 'paper';
 const ix=Math.floor((x+plan.halfExtent)/plan.tileSize),iz=Math.floor((z+plan.halfExtent)/plan.tileSize);
 if(ix<0||iz<0||ix>=plan.count||iz>=plan.count)return 'paper';
 return plan.tiles[ix*plan.count+iz]?.surface||'paper';
}
