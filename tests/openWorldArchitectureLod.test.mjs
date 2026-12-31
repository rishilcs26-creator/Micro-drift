import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldArchitectureLodCells} from '../src/openWorldArchitectureLod.js';

const building=(id,x,z)=>({id,x,z,width:18,depth:22,height:10,yaw:.4});

test('architecture HLOD cells deterministically partition every building',()=>{
  const buildings=[building('a',10,10),building('b',510,10),building('c',-1,-1),building('d',510,510)];
  const first=createOpenWorldArchitectureLodCells(buildings);
  const second=createOpenWorldArchitectureLodCells(buildings);
  assert.deepEqual(first,second);
  assert.equal(first.reduce((sum,cell)=>sum+cell.buildings.length,0),buildings.length);
  assert.deepEqual(first.flatMap(cell=>cell.buildings.map(item=>item.id)).sort(),['a','b','c','d']);
});

test('architecture cells use floor coordinates across negative and exact boundaries',()=>{
  const cells=createOpenWorldArchitectureLodCells([building('west',-500,0),building('origin',0,0),building('east',500,0)]);
  assert.deepEqual(cells.map(cell=>[cell.x,cell.z]),[[-1,0],[0,0],[1,0]]);
});

test('architecture cell ordering is stable in row-major z/x order',()=>{
  const cells=createOpenWorldArchitectureLodCells([building('d',500,500),building('b',500,0),building('c',0,500),building('a',0,0)]);
  assert.deepEqual(cells.map(cell=>cell.key),['0:0','0:1','1:0','1:1']);
});

test('architecture LOD planner validates dimensions and cell size',()=>{
  assert.throws(()=>createOpenWorldArchitectureLodCells(null),/array/);
  assert.throws(()=>createOpenWorldArchitectureLodCells([],{cellSize:10}),/between 32 and 4000/);
  assert.throws(()=>createOpenWorldArchitectureLodCells([building('bad',0,0)] .map(b=>({...b,width:0}))),/positive dimensions/);
  assert.throws(()=>createOpenWorldArchitectureLodCells([{x:0,z:0,width:1,depth:1,height:1}]),/yaw/);
});

test('cell and building arrays are immutable snapshots',()=>{
  const input=[building('a',1,1)],cells=createOpenWorldArchitectureLodCells(input);
  assert.ok(Object.isFrozen(cells));
  assert.ok(Object.isFrozen(cells[0]));
  assert.ok(Object.isFrozen(cells[0].buildings));
  assert.equal(cells[0].buildings[0],input[0]);
});


test('architecture HLOD rejects finite coordinates outside safe cell-index range',()=>{
  assert.throws(()=>createOpenWorldArchitectureLodCells([building('east',Number.MAX_VALUE,0)]),/safe spatial cell index range/);
  assert.throws(()=>createOpenWorldArchitectureLodCells([building('south',0,-Number.MAX_VALUE)]),/safe spatial cell index range/);
});

test('architecture HLOD accepts the maximum safe cell-index boundary',()=>{
  const cellSize=32,x=Number.MAX_SAFE_INTEGER*cellSize;
  const cells=createOpenWorldArchitectureLodCells([building('edge',x,0)],{cellSize});
  assert.equal(cells[0].x,Number.MAX_SAFE_INTEGER);
});
