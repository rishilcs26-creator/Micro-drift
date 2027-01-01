import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('entry module URL invalidates the previously cached grassUp build',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/build-667-grassup-scope-fix-1/);
});
test('service worker rotates the shell cache to evict stale app shell',async()=>{
 const sw=await readFile(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.ok(sw.includes("CACHE_NAME=CACHE_PREFIX+'shell-v4'"));
 assert.match(sw,/key!==CACHE_NAME/);
});
