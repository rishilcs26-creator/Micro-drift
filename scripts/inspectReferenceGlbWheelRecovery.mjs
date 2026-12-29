#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { analyzeReferenceWheelGeometry } from '../src/vehicleWheelSegmentation.js';
import { REFERENCE_VEHICLE_MODELS } from '../src/referenceVehicleModels.js';

function readGlb(path) {
  const bytes = readFileSync(path);
  if (bytes.toString('utf8', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2) {
    throw new Error(path + ': expected a GLB 2.0 file');
  }
  let offset = 12, document = null, binary = null;
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32LE(offset);
    const type = bytes.toString('utf8', offset + 4, offset + 8);
    const start = offset + 8, end = start + length;
    if (end > bytes.length) throw new Error(path + ': truncated GLB chunk');
    if (type === 'JSON') document = JSON.parse(bytes.toString('utf8', start, end).trim());
    if (type === 'BIN\\0') binary = bytes.subarray(start, end);
    offset = end;
  }
  if (!document || !binary) throw new Error(path + ': missing JSON or BIN chunk');
  const primitive = document.meshes?.[0]?.primitives?.[0];
  if (!primitive || primitive.mode !== undefined && primitive.mode !== 4) {
    throw new Error(path + ': expected a triangle mesh primitive');
  }
  const positionAccessor = document.accessors[primitive.attributes.POSITION];
  const indexAccessor = document.accessors[primitive.indices];
  if (!positionAccessor || !indexAccessor || positionAccessor.componentType !== 5126 ||
      positionAccessor.type !== 'VEC3' || indexAccessor.type !== 'SCALAR') {
    throw new Error(path + ': unsupported POSITION or index accessor');
  }
  if (positionAccessor.sparse || indexAccessor.sparse) throw new Error(path + ': sparse accessors are unsupported');
  const positionView = document.bufferViews[positionAccessor.bufferView];
  const indexView = document.bufferViews[indexAccessor.bufferView];
  const positionStride = positionView.byteStride || 12;
  const positionStart = (positionView.byteOffset || 0) + (positionAccessor.byteOffset || 0);
  const positions = {
    count: positionAccessor.count,
    getX: i => binary.readFloatLE(positionStart + i * positionStride),
    getY: i => binary.readFloatLE(positionStart + i * positionStride + 4),
    getZ: i => binary.readFloatLE(positionStart + i * positionStride + 8)
  };
  const indexStart = (indexView.byteOffset || 0) + (indexAccessor.byteOffset || 0);
  const indexWidth = indexAccessor.componentType === 5125 ? 4 :
    indexAccessor.componentType === 5123 ? 2 :
    indexAccessor.componentType === 5121 ? 1 : 0;
  if (!indexWidth) throw new Error(path + ': unsupported index component type');
  const indices = new Uint32Array(indexAccessor.count);
  for (let i = 0; i < indices.length; i++) {
    indices[i] = indexWidth === 4 ? binary.readUInt32LE(indexStart + i * 4) :
      indexWidth === 2 ? binary.readUInt16LE(indexStart + i * 2) :
      binary.readUInt8(indexStart + i);
  }
  return {
    geometry: { getAttribute: name => name === 'position' ? positions : null, index: { array: indices, count: indices.length } },
    triangleCount: Math.floor(indices.length / 3),
    vertexCount: positions.count
  };
}

const inputs = process.argv.slice(2);
if (!inputs.length) {
  process.stderr.write('Usage: node scripts/inspectReferenceGlbWheelRecovery.mjs vehicleId=/path/to/model.glb ...\\n');
  process.exitCode = 2;
} else {
  const results = [];
  for (const input of inputs) {
    const split = input.indexOf('=');
    if (split < 1) throw new Error('Expected vehicleId=path: ' + input);
    const vehicleId = input.slice(0, split), path = input.slice(split + 1);
    const entry = REFERENCE_VEHICLE_MODELS[vehicleId];
    if (!entry?.wheelCenters) throw new Error('No measured wheel calibration for vehicle: ' + vehicleId);
    const asset = readGlb(path);
    const recovery = analyzeReferenceWheelGeometry(asset.geometry, {
      rotationY: entry.rotationY || 0,
      wheelCenters: entry.wheelCenters
    });
    results.push({
      vehicleId,
      vertices: asset.vertexCount,
      triangles: asset.triangleCount,
      loaded: recovery.loaded,
      reason: recovery.reason || null,
      connectedComponents: recovery.componentCount || 0,
      wheelAnchors: recovery.wheelAnchors || [],
      wheelTriangleCounts: recovery.wheelTriangleCounts || [],
      wheelComponentCounts: recovery.wheelComponentCounts || []
    });
  }
  process.stdout.write(JSON.stringify(results, null, 2) + '\\n');
  if (results.some(result => !result.loaded)) process.exitCode = 1;
}
