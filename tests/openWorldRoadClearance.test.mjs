import test from 'node:test';import assert from 'node:assert/strict';
import {createOpenWorldTerrainReliefPlan} from '../src/openWorldTerrainRelief.js';
import {createLandscapeApronPlan} from '../src/openWorldLandscapeApron.js';
import {createOpenWorldGeologyPlan} from '../src/openWorldGeology.js';
const road={x:0,z:0,yaw:Math.PI/4,length:240,width:9.2};
const dist=(x,z,r)=>{const dx=x-r.x,dz=z-r.z,c=Math.cos(r.yaw),s=Math.sin(r.yaw),a=Math.abs(dx*c+dz*s)-r.length/2,b=Math.abs(-dx*s+dz*c)-r.width/2;return Math.hypot(Math.max(0,a),Math.max(0,b));};
function clear(plan,margin){for(const i of new Set(plan.indices)){const x=plan.positions[i*3],z=plan.positions[i*3+2];assert.ok(dist(x,z,road)>=margin-1e-5,`terrain triangle intrudes at ${x},${z}`);}}
test('rolling relief removes complete cells across diagonal road corridors',()=>{const p=createOpenWorldTerrainReliefPlan({roads:[road],extent:320,segments:96,roadClearance:32});clear(p,32);assert.ok(p.triangleCount>0);});
test('kilometre apron removes complete cells across diagonal road corridors',()=>{const p=createLandscapeApronPlan({roads:[road],extent:700,segments:80,roadClearance:42});clear(p,42);assert.ok(p.triangleCount>0);});
test('boulders keep their full horizontal footprint outside asphalt',()=>{const p=createOpenWorldGeologyPlan({roads:[road],districts:[],seed:42,maxCount:144,extent:520});for(const rock of p.rocks)assert.ok(dist(rock.x,rock.z,road)>=Math.hypot(rock.scaleX,rock.scaleZ)+8-1e-6);});
