// Build 5 — deterministic, scenery-only wayfinding around free-roam streets.
const WAYFINDING_LABELS=Object.freeze({
 desk:['PIT DESK','PAPER LOOP','PEN PLAZA','START'],
 pencil:['PENCIL AVE','ERASER ROW','RULER WAY','START'],
 domino:['TILE STREET','STACK PLAZA','BRIDGE WAY','START'],
 watch:['GEAR SQUARE','BRASS ROW','CLOCK WAY','START'],
 painter:['CANVAS WAY','PALETTE ROW','BRUSH PLAZA','START'],
 vinyl:['RECORD ROW','CASSETTE WAY','HI-FI PLAZA','START'],
 carpenter:['TIMBER WAY','CLAMP ROW','SAWYARD','START'],
 scholar:['LIBRARY WAY','WALNUT ROW','STUDY SQUARE','START'],
 mechanic:['GARAGE WAY','TOOL ROW','SERVICE BAY','START'],
 breakfast:['MORNING WAY','HONEY ROW','CEREAL SQUARE','START'],
 attic:['ATTIC WAY','CARDBOARD ROW','TOY BRIDGE','START']
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function createOpenWorldWayfindingPlan(map,layout,{count=8,roadOffset=6.8}={}){
 if(!map||typeof map.id!=='string'||!layout||!Array.isArray(layout.roads))throw new TypeError('Wayfinding needs a map and open-world road layout');
 if(!Number.isInteger(count)||count<1||count>32||!Number.isFinite(roadOffset)||roadOffset<0)throw new RangeError('Wayfinding settings are invalid');
 const roads=layout.roads.filter(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&Number.isFinite(road.yaw)&&Number.isFinite(road.length)&&road.length>=75);
 if(!roads.length)return [];
 const labels=WAYFINDING_LABELS[map.id]||WAYFINDING_LABELS.desk,markers=[];
 const amount=Math.min(count,roads.length);
 for(let i=0;i<amount;i++){
  const index=Math.floor((i+.5)*roads.length/amount),road=roads[clamp(index,0,roads.length-1)];
  const side=i%2===0?1:-1,offset=road.width/2+roadOffset;
  const normalX=Math.cos(road.yaw)*side,normalZ=-Math.sin(road.yaw)*side;
  markers.push(Object.freeze({
   id:map.id+'-wayfinding-'+i,label:labels[i%labels.length],
   x:road.x+normalX*offset,z:road.z+normalZ*offset,
   yaw:road.yaw,side,roadIndex:index
  }));
 }
 return Object.freeze(markers);
}
