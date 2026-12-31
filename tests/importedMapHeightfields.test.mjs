import test from 'node:test';
import assert from 'node:assert/strict';
import { IMPORTED_HEIGHT_DATA, createImportedMapHeightSampler } from '../src/importedMapHeightfields.js';

const MAP_IDS=['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07'];

test('all nine imported destination heightfields remain registered and square',()=>{
  assert.deepEqual(Object.keys(IMPORTED_HEIGHT_DATA).sort(),[...MAP_IDS].sort());
  for(const id of MAP_IDS){
    const source=IMPORTED_HEIGHT_DATA[id];
    const side=Math.sqrt(source.data.length);
    assert.ok(Number.isInteger(side),id+' heightfield must be square');
    assert.ok(side>=16,id+' heightfield must retain useful spatial resolution');
    assert.ok(Number.isFinite(source.min)&&Number.isFinite(source.max)&&source.max>source.min,id+' elevation range must be valid');
  }
});

test('every imported destination produces finite in-bounds terrain heights',()=>{
  for(const id of MAP_IDS){
    const sample=createImportedMapHeightSampler(id);
    assert.equal(typeof sample,'function',id+' sampler must be available');
    assert.ok(Number.isFinite(sample(0,0)),id+' centre height must be finite');
    assert.equal(sample(501,0),null,id+' must reject positions beyond its map bounds');
  }
});

test('road corridors smoothly suppress imported heightfield elevation under roads',()=>{
  const natural=createImportedMapHeightSampler('agumbe');
  const roadAligned=createImportedMapHeightSampler('agumbe',[{x:0,z:0,length:300,yaw:0,width:12}]);
  assert.ok(natural(0,0)>0);
  assert.ok(roadAligned(0,0) < natural(0,0) * 0.05, 'road centre must suppress imported terrain elevation');
  assert.equal(roadAligned(501,0),null);
});

test('unknown destination identifiers do not silently sample another map',()=>{
  assert.equal(createImportedMapHeightSampler('unknown-map'),null);
});
