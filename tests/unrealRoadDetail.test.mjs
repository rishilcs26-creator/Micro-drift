import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read=(path)=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Unreal road detail builds separate shoulders, edge lines and broken centre markings',()=>{
 const header=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadDetail.h');
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadDetail.cpp');
 for(const token of ['Shoulders','EdgeLines','CentreDashes','RoadWidth','EdgeLineWidth']) assert.ok(header.includes(token));
 for(const token of ['BuildRoadDetail','AddRibbon','(N%22)<9','Finish(Shoulders','Finish(EdgeLines','Finish(CentreDashes']) assert.ok(source.includes(token));
});

test('road details follow the same full-scale Alpine Pass centreline and terrain function',()=>{
 const source=read('../Unreal/MacroDrift/Source/MacroDrift/MacroDriftRoadDetail.cpp');
 assert.match(source,/WorldExtent\*0\.43f/);
 assert.match(source,/1080\.0f/);
 assert.match(source,/TerrainHeight\(X,Y\)\+51\.0f/);
 assert.match(source,/Samples=240/);
});

test('editor map generation places the road detail actor',()=>{
 const script=read('../Unreal/MacroDrift/Content/Python/create_macro_drift_alpine_pass.py');
 assert.match(script,/MacroDriftRoadDetail/);
 assert.match(script,/road_detail_class/);
});
