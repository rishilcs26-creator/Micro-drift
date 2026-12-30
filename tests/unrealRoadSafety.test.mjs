import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read=(path)=>readFileSync(new URL(path,import.meta.url),'utf8');

test('road safety geometry includes full-scale editable guardrail and post dimensions',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadSafety.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadSafety.cpp');
 for(const token of ['RailOffset','RailHeight','PostSpacing','WorldExtent']) assert.ok(header.includes(token));
 for(const token of ['AddBox','BuildSafety','Finish(Guardrails','Finish(Posts','TerrainHeight']) assert.ok(source.includes(token));
});

test('guardrail and support geometry is sampled along both road edges',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadSafety.cpp');
 assert.match(source,/for\(float Sign:\{-1\.0f,1\.0f\}\)/);
 assert.match(source,/Samples=240/);
 assert.match(source,/TerrainHeight\(RailAFlat\.X,RailAFlat\.Y\)/);
});

test('generated Alpine Pass map includes the road safety actor',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_alpine_pass.py');
 assert.match(script,/MacroDriftRoadSafety/);
 assert.match(script,/road_safety_class/);
});
