import test from 'node:test';
import assert from 'node:assert/strict';
import { createDestinationLoopGateDetector } from '../src/destinationLoopGateDetector.js';
const gate={x:100,z:0};
test('outbound gate fires once for a forward crossing',()=>{
 const d=createDestinationLoopGateDetector({triggerDistance:10,minOutwardStep:.1,cooldownMs:500});
 const a={mapId:'bigsur',nextMapId:'waikiki01',outboundGate:gate};
 assert.equal(d.update({...a,position:{x:80,z:0},now:0}),null);
 assert.equal(d.update({...a,position:{x:92,z:0},now:100}),null);
 const event=d.update({...a,position:{x:94,z:0},now:120});
 assert.equal(event.toMapId,'waikiki01');assert.equal(event.gate,'outbound');
 assert.equal(d.update({...a,position:{x:96,z:0},now:140}),null);
});
test('reverse and tangential movement do not trigger',()=>{
 const d=createDestinationLoopGateDetector({triggerDistance:10,minOutwardStep:.1});
 d.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:0},now:0});
 assert.equal(d.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:93,z:0},now:20}),null);
 const t=createDestinationLoopGateDetector({triggerDistance:10,minOutwardStep:.1});
 t.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:-4},now:0});
 assert.equal(t.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:-2},now:20}),null);
});
test('invalid and disabled samples never trigger',()=>{
 const d=createDestinationLoopGateDetector();
 assert.equal(d.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:0},now:0,enabled:false}),null);
 assert.equal(d.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:0},now:0}),null);
 assert.equal(d.update({mapId:'a',nextMapId:'b',outboundGate:gate,position:{x:95,z:0},now:20}),null);
});