import test from 'node:test';
import assert from 'node:assert/strict';
import {trackGameEvent} from '../src/analytics.js';

test('analytics is optional and does not break when PostHog is unavailable',()=>{
 const previous=globalThis.window;
 try{delete globalThis.window;assert.equal(trackGameEvent('game_started',{game_mode:'race'}),false);}
 finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
});
test('only approved game events and low-risk properties are captured',()=>{
 const previous=globalThis.window,calls=[];
 globalThis.window={posthog:{capture:(...args)=>calls.push(args)}};
 try{
  assert.equal(trackGameEvent('game_started',{game_mode:'race',map_id:'desk',email:'not-captured'}),true);
  assert.equal(trackGameEvent('unknown_event',{game_mode:'race'}),false);
  assert.deepEqual(calls,[['game_started',{game_mode:'race',map_id:'desk'}]]);
 }finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
});
test('analytics failures never interrupt gameplay',()=>{
 const previous=globalThis.window;globalThis.window={posthog:{capture(){throw new Error('network failure');}}};
 try{assert.equal(trackGameEvent('game_started'),false);}
 finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
});
