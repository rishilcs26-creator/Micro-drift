import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPlayerPreferences,savePlayerPreferences,resetPlayerPreferences} from '../src/playerPreferences.js';

const MAP_IDS=['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07'];

function createStorage(){
  const values=new Map();
  return {
    getItem(key){return values.has(key)?values.get(key):null;},
    setItem(key,value){values.set(key,String(value));},
    removeItem(key){values.delete(key);}
  };
}

test('all nine active map ids survive preference save and reload',()=>{
  for(const map of MAP_IDS){
    const storage=createStorage();
    const saved=savePlayerPreferences({map},storage);
    assert.equal(saved.map,map,'save should retain '+map);
    assert.equal(loadPlayerPreferences(storage).map,map,'reload should retain '+map);
  }
});

test('Agumbe and Waikiki 07 are valid persisted destinations, not Big Sur fallbacks',()=>{
  for(const map of ['agumbe','waikiki07']){
    const storage=createStorage();
    savePlayerPreferences({map},storage);
    assert.equal(JSON.parse(storage.getItem('macro-drift.player-preferences.v1')).map,map);
    assert.equal(loadPlayerPreferences(storage).map,map);
  }
});

test('unknown map ids still fall back safely to Big Sur',()=>{
  const storage=createStorage();
  savePlayerPreferences({map:'retired-destination'},storage);
  assert.equal(loadPlayerPreferences(storage).map,'bigsur');
});

test('reset restores the default destination',()=>{
  const storage=createStorage();
  savePlayerPreferences({map:'waikiki07'},storage);
  assert.equal(resetPlayerPreferences(storage).map,'bigsur');
  assert.equal(loadPlayerPreferences(storage).map,'bigsur');
});
