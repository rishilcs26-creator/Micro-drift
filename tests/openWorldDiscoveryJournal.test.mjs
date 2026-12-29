import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('landmark journal is reachable from open-world pause controls',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
 assert.match(html,/id="pauseDiscoveriesBtn"/);
 assert.match(html,/id="discoveryJournalPanel"/);
 assert.match(html,/id="discoveryJournalEntries"/);
 assert.match(main,/renderOpenWorldDiscoveryJournal/);
 assert.match(main,/discoveredOpenWorldIds\.has\(point\.id\)/);
 assert.match(main,/activeGameMode!=='openWorld'/);
 assert.match(css,/\.discovery-journal-panel/);
});
test('journal labels use text nodes and do not inject landmark data as markup',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/title\.textContent=unlocked\?point\.title/);
 assert.match(main,/caption\.textContent=unlocked\?point\.caption/);
 assert.doesNotMatch(main,/innerHTML\s*=.*point\.(title|caption)/);
});
