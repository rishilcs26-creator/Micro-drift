import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Unreal project is configured as a high-end Windows PC renderer baseline', () => {
  const project = JSON.parse(read('../Unreal/MacroDrift/MacroDrift.uproject'));
  const engine = read('../Unreal/MacroDrift/Config/DefaultEngine.ini');
  const scale = read('../Unreal/MacroDrift/Config/DefaultScalability.ini');
  assert.equal(project.EngineAssociation, '5.6');
  assert.match(engine, /DefaultGraphicsRHI=DefaultGraphicsRHI_DX12/);
  assert.match(engine, /D3D12TargetedShaderFormats=PCD3D_SM6/);
  assert.match(engine, /r\.DynamicGlobalIlluminationMethod=1/);
  assert.match(engine, /r\.ReflectionMethod=1/);
  assert.match(engine, /r\.Shadow\.Virtual\.Enable=1/);
  assert.match(engine, /r\.Nanite\.ProjectEnabled=True/);
  assert.match(engine, /r\.AntiAliasingMethod=4/);
  assert.match(scale, /r\.ViewDistanceScale=2\.0/);
  assert.match(scale, /r\.MaxAnisotropy=16/);
});

test('Unreal migration preserves original vehicle assets and rejects unverified wheel articulation', () => {
  const plan = read('../docs/UNREAL_PC_VERTICAL_SLICE.md');
  assert.match(plan, /preserve embedded textures and material identity/);
  assert.match(plan, /verify scale, forward axis, wheel pivots/);
  assert.match(plan, /body panels, axles and brake assemblies must not rotate as wheels/);
  assert.match(plan, /temporary rigid-body pawn/);
});

test('the agreed MACRO DRIFT visual standard is explicit and release-gated', () => {
  const standard = read('../docs/UNREAL_VISUAL_STANDARD.md');
  assert.match(standard, /full-scale, realistic, premium cinematic motorsport world/);
  assert.match(standard, /Original vehicle silhouette, proportions, details, embedded textures/);
  assert.match(standard, /60 FPS baseline must be measured/);
});
