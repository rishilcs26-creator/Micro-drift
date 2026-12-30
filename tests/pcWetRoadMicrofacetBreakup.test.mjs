import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('PC wet asphalt adds subtle two-scale roughness breakup outside deep puddles',()=>{
 assert.ok(main.includes('macroRoadGrainA'));
 assert.ok(main.includes('macroRoadGrainB'));
 assert.ok(main.includes('macroRoadMicrofacetBreakup'));
 assert.ok(main.includes("const roadMicrofacetStrength=!pcGraphicsDevice?0:(pcGraphicsProfile.id==='ultra'?1:pcGraphicsProfile.id==='high'?.78:.48)"));
 assert.ok(main.includes('uRoadMicrofacetStrength:{value:roadMicrofacetStrength}'));
 assert.ok(main.includes('uniform float uRoadMicrofacetStrength;'));
 assert.ok(main.includes('macroRoadStreakMask = macroRoadWetMask * (1.0 - macroRoadPuddle * 0.72) * uRoadMicrofacetStrength'));
 assert.ok(main.includes('macroRoadMicrofacetBreakup * 0.032 * macroRoadStreakMask'));
});

test('mobile graphics skip PC-only microfacet breakup and the shader cache is versioned',()=>{
 assert.ok(main.includes('!pcGraphicsDevice?0:'));
 assert.ok(main.includes('|pc-wet-road-microfacet-breakup-1'));
 assert.ok(html.includes('pc-wet-road-microfacet-breakup-1'));
});
