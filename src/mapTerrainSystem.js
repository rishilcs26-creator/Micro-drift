// Build 2.45: precision tabletop underframe, load-bearing rails and exposed hardware.
// This is visual scenery only; no terrain pieces enter the driving collider set.
const FINISHES={
 desk:[0x594331,0xb18a55],pencil:[0x314b55,0xd5ad4f],domino:[0x49312a,0xb94f38],
 watch:[0x263b34,0xb18a48],painter:[0x51473f,0x8b628d],vinyl:[0x28252b,0x78517c],
 carpenter:[0x523a28,0x9b7045],scholar:[0x443023,0x68764e],mechanic:[0x343a3d,0xd5b64c],
 breakfast:[0x77664f,0xb64d3e],attic:[0x60472f,0xd6a33d],
 bigsur:[0x4a4d48,0xd8a66d],waikiki01:[0x5b6258,0xe0b56e],waikiki02:[0x4d5a51,0xe4ad63],
 waikiki03:[0x52604f,0xdca76c],waikiki04:[0x4b554d,0xe5b46d],waikiki05:[0x6b705a,0xe7bb72],waikiki06:[0x5e685a,0xe0b16d]
};
export function createTerrainEdgePlan({halfExtent=560,slabTop=-.2,slabBottom=-1.1}={}){
 if(!Number.isFinite(halfExtent)||halfExtent<20)throw new RangeError('Terrain half extent must be at least 20 metres');
 if(!Number.isFinite(slabTop)||!Number.isFinite(slabBottom)||slabTop<=slabBottom)throw new RangeError('Terrain slab elevations are invalid');
 const height=slabTop-slabBottom,midY=(slabTop+slabBottom)/2,edge=halfExtent-.035;
 const parts=[];
 for(const side of [-1,1]){
  parts.push({kind:'fascia',w:halfExtent*2,h:height,d:.09,x:side*edge,y:midY,z:0});
  parts.push({kind:'fascia',w:.09,h:height,d:halfExtent*2,x:0,y:midY,z:side*edge});
  parts.push({kind:'reveal',w:halfExtent*2,h:.045,d:.12,x:side*edge,y:slabTop-.09,z:0});
  parts.push({kind:'reveal',w:.12,h:.045,d:halfExtent*2,x:0,y:slabTop-.09,z:side*edge});
 }
 // Structural underframe: paired perimeter rails carry the layered tabletop slab.
 for(const side of [-1,1]){
  parts.push({kind:'underrail',w:halfExtent*2-18,h:.48,d:.72,x:0,y:slabBottom-.26,z:side*(halfExtent-9)});
  parts.push({kind:'underrail',w:.72,h:.48,d:halfExtent*2-18,x:side*(halfExtent-9),y:slabBottom-.26,z:0});
 }
 // Repeated crossmembers make the platform read as a built miniature set, not a floating plane.
 for(const fraction of [-.72,-.48,-.24,0,.24,.48,.72]){
  parts.push({kind:'crossmember',w:halfExtent*2-28,h:.32,d:.46,x:0,y:slabBottom-.24,z:fraction*halfExtent});
 }
 // Corner plates and regularly spaced exposed fasteners complete the joinery.
 for(const x of [-1,1])for(const z of [-1,1]){
  parts.push({kind:'bracket',w:3.8,h:.16,d:3.8,x:x*(halfExtent-10),y:slabBottom+.02,z:z*(halfExtent-10)});
 }
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const offset=-halfExtent+80+i*((halfExtent*2-160)/5);
  parts.push({kind:'bolt',w:.42,h:.12,d:.42,x:side*(halfExtent-9),y:slabBottom+.015,z:offset});
  parts.push({kind:'bolt',w:.42,h:.12,d:.42,x:offset,y:slabBottom+.015,z:side*(halfExtent-9)});
 }
 for(const x of [-1,1])for(const z of [-1,1]){
  parts.push({kind:'corner',w:5.2,h:height+.12,d:5.2,x:x*(halfExtent-2.6),y:midY,z:z*(halfExtent-2.6)});
  for(const offset of [-1,1])parts.push({kind:'fastener',w:.62,h:.16,d:.62,x:x*(halfExtent-7),y:slabTop+.035,z:z*(halfExtent-7)+offset*2.2});
 }
 return Object.freeze(parts.map(part=>Object.freeze(part)));
}
export function buildTerrainEdges({id,addBox,mat,halfExtent=560,slabTop=-.2,slabBottom=-1.1}){
 if(typeof addBox!=='function'||typeof mat!=='function')throw new TypeError('Terrain edge construction needs addBox and mat callbacks');
 const [wood,accent]=FINISHES[id]||FINISHES.desk;
 const materials={fascia:mat(wood,.76,.08),reveal:mat(0x17191b,.52,.22),corner:mat(accent,.46,.32),fastener:mat(0xb9a16c,.28,.72),underrail:mat(wood,.68,.12),crossmember:mat(accent,.58,.2),bracket:mat(0x34383b,.42,.62),bolt:mat(0xc1a36b,.28,.78)};
 const plan=createTerrainEdgePlan({halfExtent,slabTop,slabBottom});
 for(const part of plan){const {kind,w,h,d,x,y,z}=part;addBox(w,h,d,materials[kind],x,y,z);}
 return plan.length;
}
