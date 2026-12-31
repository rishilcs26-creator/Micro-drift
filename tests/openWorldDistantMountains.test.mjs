import test from 'node:test';
import assert from 'node:assert/strict';
import { createDistantMountainRangePlan } from '../src/openWorldDistantMountains.js';

test('builds three bounded mountain layers around the horizon',()=>{
 const plan=createDistantMountainRangePlan({seed:4,layers:3,peaksPerLayer:36});
 assert.equal(plan.peakCount,108);
 assert.equal(plan.peaks.filter(p=>p.layer===0).length,36);
 for(const peak of plan.peaks){assert.ok(peak.height>=145&&peak.height<=360);assert.ok(peak.width>=105&&peak.width<=250);assert.ok(Math.hypot(peak.x,peak.z)>=1650);}
});
test('mountain layout is deterministic and seed-sensitive',()=>{
 const a=createDistantMountainRangePlan({seed:12}),b=createDistantMountainRangePlan({seed:12}),c=createDistantMountainRangePlan({seed:13});
 assert.deepEqual(a.peaks,b.peaks);assert.notDeepEqual(a.peaks,c.peaks);
});
test('layers sit progressively farther from the playable world',()=>{
 const p=createDistantMountainRangePlan({layers:3,peaksPerLayer:24,innerRadius:1700,layerSpacing:500});
 for(let layer=1;layer<3;layer++){
  const prev=p.peaks.filter(x=>x.layer===layer-1),next=p.peaks.filter(x=>x.layer===layer);
  assert.ok(Math.min(...next.map(x=>Math.hypot(x.x,x.z)))>Math.min(...prev.map(x=>Math.hypot(x.x,x.z))));
 }
});
test('rejects unsafe mountain range settings',()=>{
 assert.throws(()=>createDistantMountainRangePlan({layers:0}),RangeError);
 assert.throws(()=>createDistantMountainRangePlan({peaksPerLayer:4}),RangeError);
 assert.throws(()=>createDistantMountainRangePlan({maxHeight:20}),RangeError);
});

test('destination width scale changes peak silhouettes deterministically',()=>{
 const narrow=createDistantMountainRangePlan({seed:7,widthScale:.75});
 const wide=createDistantMountainRangePlan({seed:7,widthScale:1.4});
 assert.equal(narrow.widthScale,.75);assert.equal(wide.widthScale,1.4);
 assert.ok(wide.peaks[0].width>narrow.peaks[0].width);
 assert.throws(()=>createDistantMountainRangePlan({widthScale:2}),RangeError);
});
