import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldBuildContextRegistry} from '../src/worldBuildContext.js';
import {getWorldBuildResource} from '../src/worldBuildContextAccess.js';
const fill=(c,collision)=>{c.set('scene',{});c.set('collision',collision);c.set('runtime',{});};
test('world resource access prefers the staging generation and falls back to committed resources until replaced',()=>{const registry=createWorldBuildContextRegistry(),oldCollision={id:'old'};const first=registry.begin('bigsur');fill(first,oldCollision);registry.commit(first);const next=registry.begin('agumbe');assert.equal(getWorldBuildResource(registry,'collision'),oldCollision);const nextCollision={id:'next'};next.set('collision',nextCollision);assert.equal(getWorldBuildResource(registry,'collision'),nextCollision);next.set('scene',{});next.set('runtime',{});registry.commit(next);assert.equal(getWorldBuildResource(registry,'collision'),nextCollision);});
test('world resource access safely handles missing registries, slots and invalid keys',()=>{const registry=createWorldBuildContextRegistry();assert.equal(getWorldBuildResource(null,'collision'),null);assert.equal(getWorldBuildResource(registry,'collision'),null);assert.equal(getWorldBuildResource(registry,''),null);});
