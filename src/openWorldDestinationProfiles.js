// Destination identity profiles: distinct road grammar, landform and surface character.
import {IMPORTED_MAPS} from './maps.js?v=build-595-lookout-route-integration-1';
const PROFILES=Object.freeze({
 desk:Object.freeze({topology:'alpine-valley',landform:'glaciated-valley',relief:118,roughness:0.82,detail:1.18,water:'river',rock:'granite',vegetation:'conifer-mixed',settlement:'scattered'}),
 pencil:Object.freeze({topology:'coastal-spine',landform:'marine-cliffs',relief:54,roughness:0.68,detail:1.12,water:'ocean',rock:'limestone',vegetation:'coastal-scrub',settlement:'coastal'}),
 domino:Object.freeze({topology:'canyon-switchback',landform:'incised-canyon',relief:142,roughness:1.32,detail:1.28,water:'dry-wash',rock:'stratified-sandstone',vegetation:'arid-shrub',settlement:'sparse'}),
 watch:Object.freeze({topology:'forest-winding',landform:'old-growth-ridges',relief:86,roughness:0.9,detail:1.2,water:'forest-creek',rock:'dark-basalt',vegetation:'dense-conifer',settlement:'forest-village'}),
 painter:Object.freeze({topology:'lakeside-loop',landform:'glacial-highlands',relief:108,roughness:0.92,detail:1.2,water:'large-lake',rock:'gneiss',vegetation:'mixed-highland',settlement:'lakeside'}),
 vinyl:Object.freeze({topology:'coastal-flow',landform:'sunset-dunes',relief:42,roughness:0.72,detail:1.08,water:'ocean',rock:'sandstone',vegetation:'palm-coastal',settlement:'beach-town'}),
 carpenter:Object.freeze({topology:'redwood-pass',landform:'forested-ridges',relief:126,roughness:1.04,detail:1.24,water:'mountain-stream',rock:'granite',vegetation:'redwood',settlement:'logging-town'}),
 scholar:Object.freeze({topology:'heritage-grid',landform:'river-terrace',relief:24,roughness:0.48,detail:1.06,water:'canal',rock:'brick-stone',vegetation:'urban-park',settlement:'historic-dense'}),
 mechanic:Object.freeze({topology:'industrial-grid',landform:'reclaimed-harbour',relief:16,roughness:0.52,detail:1.1,water:'harbour',rock:'concrete-steel',vegetation:'industrial-fringe',settlement:'industrial'}),
 breakfast:Object.freeze({topology:'rural-grid',landform:'rolling-prairie',relief:34,roughness:0.64,detail:1.12,water:'ponds-streams',rock:'sedimentary',vegetation:'grassland-crops',settlement:'rural'}),
 attic:Object.freeze({topology:'frontier-switchback',landform:'alpine-frontier',relief:148,roughness:1.38,detail:1.32,water:'snowmelt',rock:'schist-granite',vegetation:'subalpine',settlement:'remote'})
});
export const OPEN_WORLD_DESTINATION_IDS=Object.freeze(Object.keys(PROFILES));
export function getOpenWorldDestinationProfile(destinationId){
 const profileId=PROFILES[destinationId]?destinationId:(IMPORTED_MAPS[destinationId]?.openWorldTemplate||destinationId);
 return PROFILES[profileId]||PROFILES.desk;
}
function sampleLine(points,steps=8){
 const out=[];
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1];
  for(let j=0;j<steps;j++){const t=j/steps;out.push(Object.freeze({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}));}
 }
 out.push(Object.freeze(points.at(-1)));
 return out;
}
function curve(a,c,b,steps=28){
 const out=[];
 for(let i=0;i<=steps;i++){const t=i/steps,u=1-t;out.push(Object.freeze({x:u*u*a.x+2*u*t*c.x+t*t*b.x,z:u*u*a.z+2*u*t*c.z+t*t*b.z}));}
 return out;
}
export function createDestinationRoadTopology({topology='alpine-valley',seed=1}={}){
 if(!Number.isInteger(seed))throw new RangeError('Destination road seed must be an integer');
 const paths=[],add=(points,width,kind='regional',closed=false)=>paths.push(Object.freeze({points:Object.freeze(points),width,kind,closed}));
 const wave=(x,phase,amplitude,frequency)=>Math.sin(x*frequency+phase)*amplitude+Math.sin(x*frequency*.43+phase*1.7)*amplitude*.28;
 if(topology==='alpine-valley')return null;
 if(topology==='coastal-spine'||topology==='coastal-flow'){
  const bend=topology==='coastal-flow'?82:42;
  for(let lane=-1;lane<=1;lane++){
   const pts=[];for(let i=0;i<=44;i++){const x=-520+i*(1040/44),z=lane*76+wave(x,seed*.13+lane,bend,topology==='coastal-flow'?.0048:.0032);pts.push({x,z});}
   add(pts,lane===0?13.2:9.2,lane===0?'coastal-highway':'coastal-access');
  }
  for(const x of [-360,-120,140,380])add(curve({x,z:-160},{x:x+65,z:0},{x:x+12,z:165},18),8.8,'coastal-connector');
 }else if(topology==='canyon-switchback'||topology==='frontier-switchback'||topology==='redwood-pass'){
  const amplitude=topology==='canyon-switchback'?205:topology==='frontier-switchback'?235:165;
  const turns=topology==='redwood-pass'?5:7;
  const pts=[];for(let i=0;i<=turns*12;i++){const t=i/(turns*12),z=-520+t*1040,x=Math.sin(t*Math.PI*turns)*amplitude+wave(z,seed*.07,18,.009);pts.push({x,z});}
  add(pts,topology==='frontier-switchback'?12.8:11.8,'mountain-switchback');
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const z=-390+i*270;add(curve({x:side*amplitude*.42,z},{x:side*300,z:z+65},{x:side*amplitude*.22,z:z+130},14),8.2,'ridge-access');
  }
 }else if(topology==='forest-winding'){
  for(let lane=-1;lane<=1;lane++){
   const pts=[];for(let i=0;i<=40;i++){const z=-520+i*26,x=wave(z,seed*.09+lane*1.8,170,topology==='forest-winding'?.0055:.004);pts.push({x:x+lane*85,z});}
   add(pts,lane===0?12:8.8,lane===0?'forest-spine':'forest-trail');
  }
  add(curve({x:-330,z:-250},{x:40,z:-70},{x:300,z:210},30),8.5,'forest-connector');
 }else if(topology==='lakeside-loop'){
  const shore=[];for(let i=0;i<=48;i++){const a=-Math.PI*.82+i/48*Math.PI*1.64;shore.push({x:Math.cos(a)*470,z:Math.sin(a)*330+90});}
  add(shore,12.4,'lakeshore-parkway');
  add(curve({x:-420,z:-210},{x:0,z:-440},{x:420,z:-210},34),9.2,'highland-connector');
  add(curve({x:-300,z:250},{x:0,z:450},{x:320,z:250},30),8.6,'ridge-road');
  add(curve({x:-30,z:-350},{x:40,z:0},{x:20,z:340},30),8.4,'valley-crossing');
 }else if(topology==='heritage-grid'||topology==='industrial-grid'||topology==='rural-grid'){
  const spacing=topology==='heritage-grid'?118:topology==='industrial-grid'?155:190;
  const extent=topology==='rural-grid'?510:470;
  for(let i=-2;i<=2;i++){
   const offset=i*spacing+(topology==='rural-grid'?wave(i,seed,24,.8):0);
   const h=[];for(let j=0;j<=24;j++){const x=-extent+j*extent*2/24;h.push({x,z:offset+wave(x,seed*.03+i,topology==='heritage-grid'?8:14,.006)});}
   add(h,topology==='industrial-grid'?13.2:topology==='heritage-grid'?10.8:9.8,'district-avenue');
   const v=[];for(let j=0;j<=24;j++){const z=-extent+j*extent*2/24;v.push({x:offset+wave(z,seed*.05-i,topology==='heritage-grid'?7:12,.006),z});}
   add(v,topology==='industrial-grid'?12.4:9.6,'district-street');
  }
  if(topology==='industrial-grid')for(let i=-1;i<=1;i++)add(curve({x:-500,z:i*240},{x:0,z:i*240+32},{x:500,z:i*240},24),14,'freight-corridor');
 }else throw new RangeError('Unknown destination road topology: '+topology);
 const totalLength=paths.reduce((sum,p)=>sum+p.points.slice(1).reduce((n,b,i)=>n+Math.hypot(b.x-p.points[i].x,b.z-p.points[i].z),0),0);
 const bounds=paths.flatMap(p=>p.points).reduce((b,p)=>({minX:Math.min(b.minX,p.x),maxX:Math.max(b.maxX,p.x),minZ:Math.min(b.minZ,p.z),maxZ:Math.max(b.maxZ,p.z)}),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
 return Object.freeze({topology,paths:Object.freeze(paths),pathCount:paths.length,totalLength,bounds});
}
