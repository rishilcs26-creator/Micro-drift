const WHEEL_QUADRANTS = Object.freeze([
  { long: -1, lateral: -1, name: 'rearLeft' },
  { long: -1, lateral: 1, name: 'rearRight' },
  { long: 1, lateral: -1, name: 'frontLeft' },
  { long: 1, lateral: 1, name: 'frontRight' }
]);

function findRoot(parent, value) {
  let root = value;
  while (parent[root] !== root) {
    parent[root] = parent[parent[root]];
    root = parent[root];
  }
  return root;
}

function joinRoots(parent, size, left, right) {
  let a = findRoot(parent, left);
  let b = findRoot(parent, right);
  if (a === b) return;
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a;
  size[a] += size[b];
}

function componentData(geometry) {
  const position = geometry.getAttribute('position');
  const index = geometry.index;
  if (!position || !index || index.count < 36 || index.count % 3 !== 0) return null;

  const vertexCount = position.count;
  const parent = new Int32Array(vertexCount);
  const size = new Uint32Array(vertexCount);
  for (let i = 0; i < vertexCount; i++) {
    parent[i] = i;
    size[i] = 1;
  }

  const indices = index.array;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    joinRoots(parent, size, a, b);
    joinRoots(parent, size, a, c);
  }

  const min = new Float32Array(vertexCount * 3);
  const max = new Float32Array(vertexCount * 3);
  const vertexCounts = new Uint32Array(vertexCount);
  min.fill(Infinity);
  max.fill(-Infinity);
  for (let i = 0; i < vertexCount; i++) {
    const root = findRoot(parent, i);
    const offset = root * 3;
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    if (x < min[offset]) min[offset] = x;
    if (y < min[offset + 1]) min[offset + 1] = y;
    if (z < min[offset + 2]) min[offset + 2] = z;
    if (x > max[offset]) max[offset] = x;
    if (y > max[offset + 1]) max[offset + 1] = y;
    if (z > max[offset + 2]) max[offset + 2] = z;
    vertexCounts[root]++;
  }

  const faceCounts = new Uint32Array(vertexCount);
  for (let i = 0; i < indices.length; i += 3) {
    faceCounts[findRoot(parent, indices[i])]++;
  }

  return { parent, min, max, vertexCounts, faceCounts, indices, vertexCount };
}

function componentCenter(data, root) {
  const offset = root * 3;
  return [
    (data.min[offset] + data.max[offset]) * 0.5,
    (data.min[offset + 1] + data.max[offset + 1]) * 0.5,
    (data.min[offset + 2] + data.max[offset + 2]) * 0.5
  ];
}

function componentExtent(data, root) {
  const offset = root * 3;
  return [
    data.max[offset] - data.min[offset],
    data.max[offset + 1] - data.min[offset + 1],
    data.max[offset + 2] - data.min[offset + 2]
  ];
}

/**
 * Split a selected connected wheel island at triangle level. GLB exporters can
 * weld a small fender/duct/trim section into the tyre's vertex component, so
 * component-level isolation alone is not sufficient. Keep only triangles
 * fully contained by the seed's wheel-plane cylinder; rejected triangles stay
 * on the chassis instead of following the wheel pivot.
 */
export function isTriangleInsideWheelEnvelope(position, indices, offset, center, longitudinalAxis, lateralAxis, radius, halfWidth) {
  const radiusSquared = radius * radius;
  for (let corner = 0; corner < 3; corner++) {
    const vertex = indices[offset + corner];
    const x = position.getX(vertex), y = position.getY(vertex), z = position.getZ(vertex);
    const point = [x, y, z];
    const longitudinal = point[longitudinalAxis] - center[longitudinalAxis];
    const vertical = y - center[1];
    const lateral = point[lateralAxis] - center[lateralAxis];
    if (longitudinal * longitudinal + vertical * vertical > radiusSquared ||
        Math.abs(lateral) > halfWidth) return false;
  }
  return true;
}

function findWheelAnchors(data, rotationY, wheelCenters) {
  if (wheelCenters && WHEEL_QUADRANTS.some(({ name }) => {
    const center = wheelCenters[name];
    return !Array.isArray(center) || center.length !== 3 || !center.every(Number.isFinite);
  })) return null;
  const longitudinalAxis = Math.abs(rotationY) > 0.1 ? 0 : 2;
  const lateralAxis = longitudinalAxis === 0 ? 2 : 0;
  const candidates = [];

  for (let root = 0; root < data.vertexCount; root++) {
    const faces = data.faceCounts[root];
    if (!faces) continue;
    const center = componentCenter(data, root);
    const extent = componentExtent(data, root);
    const planeLong = extent[longitudinalAxis];
    const planeVertical = extent[1];
    const axleThickness = extent[lateralAxis];
    const planeRatio = Math.min(planeLong, planeVertical) / Math.max(planeLong, planeVertical, 1e-6);
    const maxExtent = Math.max(...extent);

    const nearCalibratedWheel = !wheelCenters || Object.values(wheelCenters).some(expected =>
      Math.hypot(center[0] - expected[0], center[2] - expected[2]) <= 0.16 &&
      Math.abs(center[1] - expected[1]) <= 0.16);
    if (faces < 12 || center[1] > 0.035 || !nearCalibratedWheel ||
        (!wheelCenters && (Math.abs(center[longitudinalAxis]) < 0.12 || Math.abs(center[lateralAxis]) < 0.06)) || planeRatio < 0.48 ||
        planeLong < 0.035 || planeVertical < 0.035 || maxExtent > 0.27 ||
        axleThickness > 0.22) continue;

    const quadrant = WHEEL_QUADRANTS.find(item =>
      Math.sign(center[longitudinalAxis]) === item.long &&
      Math.sign(center[lateralAxis]) === item.lateral);
    if (wheelCenters || quadrant) candidates.push({ root, center, extent, faces, planeRatio, quadrant });
  }

  if (wheelCenters) {
    const points = WHEEL_QUADRANTS.map(({ name }) => wheelCenters[name]);
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (Math.hypot(points[i][0] - points[j][0], points[i][2] - points[j][2]) < 0.12) return null;
      }
    }
  }

  const best = new Map();
  const usedSeedRoots = new Set();
  for (const quadrant of WHEEL_QUADRANTS) {
    const expected = wheelCenters?.[quadrant.name];
    const group = candidates.filter(candidate => expected
      ? Math.hypot(candidate.center[0] - expected[0], candidate.center[2] - expected[2]) <= 0.12 &&
        Math.abs(candidate.center[1] - expected[1]) <= 0.12
      : candidate.quadrant?.name === quadrant.name);
    let selected = null;
    for (const candidate of group) {
      if (usedSeedRoots.has(candidate.root)) continue;
      const support = group.reduce((count, other) => {
        const dx = candidate.center[longitudinalAxis] - other.center[longitudinalAxis];
        const dy = candidate.center[1] - other.center[1];
        const dz = candidate.center[lateralAxis] - other.center[lateralAxis];
        return count + (Math.hypot(dx, dz) <= 0.12 && Math.abs(dy) <= 0.12 ? 1 : 0);
      }, 0);
      // Dense clusters of separate tyre, rim, hub and brake islands are a
      // stronger wheel signal than one large fender/underbody island.
      const calibrationDistance = expected
        ? Math.hypot(candidate.center[0] - expected[0], candidate.center[2] - expected[2]) +
          Math.abs(candidate.center[1] - expected[1]) * 0.65
        : 0;
      const score = support * support * Math.sqrt(candidate.faces) * candidate.planeRatio *
        (1 + Math.min(0.5, Math.max(0, -candidate.center[1]))) /
        (1 + calibrationDistance * 4);
      candidate.confidenceScore = score;
      candidate.support = support;
      if (!selected || score > selected.score) selected = { ...candidate, score, support };
    }
    if (!selected) return null;

    const cluster = group.filter(candidate => {
      const dx = candidate.center[longitudinalAxis] - selected.center[longitudinalAxis];
      const dy = candidate.center[1] - selected.center[1];
      const dz = candidate.center[lateralAxis] - selected.center[lateralAxis];
      return Math.hypot(dx, dz) <= 0.12 && Math.abs(dy) <= 0.12;
    });
    let totalWeight = 0;
    const center = [0, 0, 0];
    for (const candidate of cluster) {
      const weight = Math.sqrt(candidate.faces) * candidate.planeRatio;
      totalWeight += weight;
      for (let axis = 0; axis < 3; axis++) center[axis] += candidate.center[axis] * weight;
    }
    for (let axis = 0; axis < 3; axis++) center[axis] /= Math.max(totalWeight, 1e-6);
    // Asset calibration is the pivot authority. Never let a welded fender or
    // trim island shift the wheel pivot away from the measured tyre centre.
    if (expected) for (let axis = 0; axis < 3; axis++) center[axis] = expected[axis];
    usedSeedRoots.add(selected.root);
    best.set(quadrant.name, { root: selected.root, center, score: selected.score });
  }

  if (best.size !== 4) return null;
  return { best, candidates, longitudinalAxis, lateralAxis };
}

function buildCompactWheelGeometry(source, faceIndices, transform, THREE) {
  if (Object.values(source.attributes).some(attribute => attribute.isInterleavedBufferAttribute)) return null;
  const vertexCount = source.getAttribute('position').count;
  const remap = new Int32Array(vertexCount);
  remap.fill(-1);
  const oldVertices = [];
  const compactIndices = new Uint32Array(faceIndices.length);

  for (let i = 0; i < faceIndices.length; i++) {
    const oldIndex = faceIndices[i];
    let mapped = remap[oldIndex];
    if (mapped < 0) {
      mapped = oldVertices.length;
      remap[oldIndex] = mapped;
      oldVertices.push(oldIndex);
    }
    compactIndices[i] = mapped;
  }

  const geometry = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(source.attributes)) {
    const itemSize = attribute.itemSize;
    const ArrayType = attribute.array.constructor;
    const values = new ArrayType(oldVertices.length * itemSize);
    for (let i = 0; i < oldVertices.length; i++) {
      const from = oldVertices[i] * itemSize;
      const to = i * itemSize;
      values.set(attribute.array.subarray(from, from + itemSize), to);
    }
    geometry.setAttribute(name, new THREE.BufferAttribute(values, itemSize, attribute.normalized));
  }
  const IndexType = oldVertices.length > 65535 ? Uint32Array : Uint16Array;
  geometry.setIndex(new THREE.BufferAttribute(new IndexType(compactIndices), 1));
  geometry.applyMatrix4(transform);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function assignWheelComponentRootsToAnchors(candidates, best, { includeNearbyComponents = true } = {}) {
  const assignments = new Map();
  const anchors = WHEEL_QUADRANTS.map((quadrant, index) => ({
    index,
    center: best.get(quadrant.name)?.center,
    seed: best.get(quadrant.name)?.root
  }));

  // Reserve the four independently selected wheel seeds before considering
  // neighbouring geometry, so overlapping envelopes cannot steal a seed.
  for (const anchor of anchors) {
    if (anchor.center?.length === 3 && Number.isInteger(anchor.seed)) {
      assignments.set(anchor.seed, anchor.index);
    }
  }

  for (const candidate of includeNearbyComponents ? candidates : []) {
    if (!Number.isInteger(candidate?.root) || assignments.has(candidate.root)) continue;
    const center = candidate.center;
    if (!Array.isArray(center) || center.length !== 3 || !center.every(Number.isFinite)) continue;

    let nearestIndex = -1;
    let nearestDistance = Infinity;
    let ambiguous = false;
    for (const anchor of anchors) {
      if (!anchor.center?.every(Number.isFinite)) continue;
      const dx = center[0] - anchor.center[0];
      const dz = center[2] - anchor.center[2];
      const dy = center[1] - anchor.center[1];
      const horizontalDistance = Math.hypot(dx, dz);
      if (horizontalDistance > 0.12 || Math.abs(dy) > 0.12) continue;
      const distance = horizontalDistance + Math.abs(dy) * 0.65;
      if (distance < nearestDistance - 1e-6) {
        nearestDistance = distance;
        nearestIndex = anchor.index;
        ambiguous = false;
      } else if (Math.abs(distance - nearestDistance) <= 1e-6) {
        ambiguous = true;
      }
    }
    // A component equidistant from two wheel anchors is safer left on the
    // chassis than arbitrarily attached to one rotating wheel.
    if (nearestIndex >= 0 && !ambiguous) assignments.set(candidate.root, nearestIndex);
  }
  return assignments;
}

/**
 * Reject wheel splits that technically produce four groups but capture only
 * tiny brake/trim fragments, or wildly different amounts of geometry per
 * corner. This is a fail-closed confidence gate: the untouched GLB remains
 * visible whenever the extracted geometry does not look like four tyres.
 */
export function validateWheelIsolationMetrics(triangleCounts, { minimumTriangles = 96, maximumCornerRatio = 8 } = {}) {
  if (!Array.isArray(triangleCounts) || triangleCounts.length !== 4 ||
      triangleCounts.some(count => !Number.isInteger(count) || count < 0)) {
    return { valid: false, reason: 'wheel-isolation-four-corner-metrics-required' };
  }
  const minimum = Math.min(...triangleCounts);
  const maximum = Math.max(...triangleCounts);
  if (minimum < minimumTriangles) {
    return { valid: false, reason: 'wheel-isolation-triangle-count-too-low', minimum, maximum };
  }
  if (maximum / Math.max(minimum, 1) > maximumCornerRatio) {
    return { valid: false, reason: 'wheel-isolation-corner-geometry-imbalanced', minimum, maximum };
  }
  return { valid: true, reason: null, minimum, maximum, cornerRatio: maximum / minimum };
}

/**
 * Produce a non-destructive per-corner audit of every plausible wheel seed.
 * This deliberately reports ambiguity instead of silently treating a high
 * scoring island as verified tyre geometry. Bounds and offsets make asset
 * calibration mistakes inspectable before any wheel pivot is enabled.
 */
export function createWheelCandidateConfidenceReport(candidates, best, wheelCenters) {
  if (!Array.isArray(candidates) || !(best instanceof Map) ||
      candidates.some(candidate => !candidate || !Number.isInteger(candidate.root) ||
        !Array.isArray(candidate.center) || candidate.center.length !== 3 ||
        !candidate.center.every(Number.isFinite) || !Number.isInteger(candidate.faces) ||
        candidate.faces < 0 || (candidate.extent !== undefined &&
          (!Array.isArray(candidate.extent) || candidate.extent.length !== 3 ||
            !candidate.extent.every(value => Number.isFinite(value) && value >= 0)))) ||
      new Set(candidates.map(candidate => candidate.root)).size !== candidates.length ||
      [...best.values()].some(selected => !selected || !Number.isInteger(selected.root) ||
        (selected.score !== undefined && !Number.isFinite(selected.score))) ||
      new Set([...best.values()].map(selected => selected.root)).size !== best.size ||
      [...best.values()].some(selected => !candidates.some(candidate => candidate.root === selected.root)) ||
      (wheelCenters != null && WHEEL_QUADRANTS.some(({ name }) =>
        !Array.isArray(wheelCenters[name]) || wheelCenters[name].length !== 3 ||
        !wheelCenters[name].every(Number.isFinite)))) {
    return { valid: false, reason: 'wheel-candidate-audit-input-invalid', wheels: [] };
  }
  const wheels = WHEEL_QUADRANTS.map(({ name }) => {
    const expected = wheelCenters?.[name] || null;
    const selected = best.get(name);
    const nearby = candidates.filter(candidate => expected
      ? Math.hypot(candidate.center[0] - expected[0], candidate.center[2] - expected[2]) <= 0.12 &&
        Math.abs(candidate.center[1] - expected[1]) <= 0.12
      : candidate.quadrant?.name === name);
    const seed = selected && candidates.find(candidate => candidate.root === selected.root);
    const rankedCandidates = nearby.slice().sort((a, b) =>
      (b.confidenceScore ?? 0) - (a.confidenceScore ?? 0));
    const runnerUp = rankedCandidates.find(candidate => candidate.root !== selected?.root) || null;
    const scoreMargin = seed && runnerUp
      ? (seed.confidenceScore - runnerUp.confidenceScore) / Math.max(seed.confidenceScore, 1e-6)
      : null;
    const offset = seed && expected
      ? seed.center.map((value, axis) => value - expected[axis])
      : null;
    return {
      wheel: name,
      candidateCount: nearby.length,
      selectedRoot: selected?.root ?? null,
      selectedScore: selected?.score ?? null,
      runnerUpRoot: runnerUp?.root ?? null,
      runnerUpScore: runnerUp?.confidenceScore ?? null,
      scoreMargin,
      candidateRanking: rankedCandidates.map(candidate => ({
        root: candidate.root,
        score: candidate.confidenceScore ?? null,
        support: candidate.support ?? 0,
        triangles: candidate.faces
      })),
      selectedTriangles: seed?.faces ?? 0,
      bounds: seed?.extent?.slice?.() ?? null,
      calibrationOffset: offset,
      calibrated: Boolean(expected)
    };
  });
  return {
    valid: wheels.every(wheel => wheel.selectedRoot !== null && wheel.selectedTriangles > 0),
    reason: wheels.every(wheel => wheel.selectedRoot !== null && wheel.selectedTriangles > 0)
      ? null : 'wheel-candidate-audit-incomplete',
    wheels
  };
}

export function analyzeReferenceWheelGeometry(geometry, { rotationY = 0, wheelCenters } = {}) {
  const data = componentData(geometry);
  if (!data) return { loaded: false, reason: 'indexed-triangle-geometry-required' };
  const anchors = findWheelAnchors(data, rotationY, wheelCenters);
  if (!anchors) return { loaded: false, reason: 'four-wheel-corners-not-confidently-detected' };
  return {
    loaded: true,
    componentCount: data.faceCounts.reduce((count, faces) => count + (faces > 0 ? 1 : 0), 0),
    wheelAnchors: WHEEL_QUADRANTS.map(quadrant => ({
      name: quadrant.name,
      center: anchors.best.get(quadrant.name).center,
      seedTriangles: anchors.best.get(quadrant.name).score
    })),
    candidateConfidence: createWheelCandidateConfidenceReport(anchors.candidates, anchors.best, wheelCenters)
  };
}

export function createWheelIsolationAudit(acceptedTriangleCounts, rejectedEnvelopeTriangleCounts) {
  if (!Array.isArray(acceptedTriangleCounts) || !Array.isArray(rejectedEnvelopeTriangleCounts) ||
      acceptedTriangleCounts.length !== 4 || rejectedEnvelopeTriangleCounts.length !== 4 ||
      [...acceptedTriangleCounts, ...rejectedEnvelopeTriangleCounts].some(value =>
        !Number.isInteger(value) || value < 0)) {
    throw new TypeError('Four non-negative integer wheel triangle counts are required');
  }
  return WHEEL_QUADRANTS.map((quadrant, index) => ({
    wheel: quadrant.name,
    acceptedTriangles: acceptedTriangleCounts[index],
    rejectedEnvelopeTriangles: rejectedEnvelopeTriangleCounts[index]
  }));
}

/**
 * Recovers four actual wheel assemblies from the disconnected islands inside
 * each supplied single-primitive GLB. Wheel meshes are compacted and attached
 * to the game's existing steer/spin/suspension pivots; the remaining triangles
 * stay on the imported body mesh.
 */
export function segmentReferenceWheelNodes(model, chassis, { THREE, rotationY = 0, wheelCenters, wheelEnvelope = { radius: 0.135, halfWidth: 0.075 } } = {}) {
  if (!THREE?.Matrix4 || !model?.traverse || !chassis?.getObjectByName) {
    return { loaded: false, reason: 'invalid-scene' };
  }

  model.updateMatrixWorld(true);
  chassis.updateMatrixWorld(true);
  const meshes = [];
  model.traverse(node => {
    if (node.isMesh && node.geometry) meshes.push(node);
  });
  if (meshes.length !== 1) {
    return { loaded: false, reason: 'expected-one-combined-mesh', meshCount: meshes.length };
  }

  const node = meshes[0];
  const originalGeometry = node.geometry;
  const data = componentData(originalGeometry);
  if (!data) return { loaded: false, reason: 'indexed-triangle-geometry-required' };
  const anchors = findWheelAnchors(data, rotationY, wheelCenters);
  if (!anchors) return { loaded: false, reason: 'four-wheel-corners-not-confidently-detected' };

  // First isolate only the four calibrated wheel seed components. Then split
  // each seed using a fixed, per-vehicle tyre cylinder centred on the authored
  // wheel calibration. Never derive the cylinder from the whole connected
  // island: a welded fender would inflate that bound and rotate with the tyre.
  const assignments = new Int8Array(data.vertexCount);
  assignments.fill(-1);
  const seedAssignments = assignWheelComponentRootsToAnchors(
    anchors.candidates, anchors.best, { includeNearbyComponents: false });
  for (const [root, quadrant] of seedAssignments) assignments[root] = quadrant;

  const wheelEnvelopes = new Map();
  for (const [root, quadrant] of seedAssignments) {
    const name = WHEEL_QUADRANTS[quadrant].name;
    const center = wheelCenters?.[name]?.slice?.() || componentCenter(data, root);
    const radius = Number(wheelEnvelope?.radius);
    const halfWidth = Number(wheelEnvelope?.halfWidth);
    if (!(radius > 0 && radius <= 0.2 && halfWidth > 0 && halfWidth <= 0.12)) {
      return { loaded: false, reason: 'invalid-asset-wheel-envelope', wheel: name };
    }
    wheelEnvelopes.set(root, { name, center, radius, halfWidth });
  }

  const faceGroups = new Int8Array(data.indices.length / 3);
  faceGroups.fill(-1);
  const indexCounts = new Uint32Array(5);
  const envelopeRejectedCounts = new Uint32Array(4);
  for (let face = 0; face < faceGroups.length; face++) {
    const offset = face * 3;
    const root = findRoot(data.parent, data.indices[offset]);
    const quadrant = assignments[root];
    let group = 0;
    if (quadrant >= 0) {
      const envelope = wheelEnvelopes.get(root);
      if (isTriangleInsideWheelEnvelope(
        node.geometry.getAttribute('position'), data.indices, offset,
        envelope.center, anchors.longitudinalAxis, anchors.lateralAxis,
        envelope.radius, envelope.halfWidth)) group = quadrant + 1;
      else envelopeRejectedCounts[quadrant]++;
    }
    faceGroups[face] = group;
    indexCounts[group] += 3;
  }
  const wheelIsolationAudit = createWheelIsolationAudit(
    Array.from(indexCounts).slice(1).map(count => count / 3),
    Array.from(envelopeRejectedCounts));
  const isolationMetrics = validateWheelIsolationMetrics(
    wheelIsolationAudit.map(entry => entry.acceptedTriangles));
  if (!isolationMetrics.valid) {
    return { loaded: false, reason: isolationMetrics.reason, isolationMetrics, wheelIsolationAudit };
  }
  if (wheelIsolationAudit.some(entry => entry.acceptedTriangles < 36)) {
    return { loaded: false, reason: 'wheel-component-triangles-incomplete-after-envelope-clipping', wheelIsolationAudit };
  }

  const groupedIndices = Array.from({ length: 5 }, (_, group) =>
    new Uint32Array(indexCounts[group]));
  const cursors = new Uint32Array(5);
  for (let face = 0; face < faceGroups.length; face++) {
    const group = faceGroups[face];
    const offset = face * 3;
    const cursor = cursors[group];
    groupedIndices[group][cursor] = data.indices[offset];
    groupedIndices[group][cursor + 1] = data.indices[offset + 1];
    groupedIndices[group][cursor + 2] = data.indices[offset + 2];
    cursors[group] += 3;
  }

  const wheelBuilds = [];
  const disposePendingWheelGeometry = () => {
    for (const build of wheelBuilds) build.geometry?.dispose?.();
  };
  const usedPivotNames = new Set();
  for (let q = 0; q < WHEEL_QUADRANTS.length; q++) {
    const quadrant = WHEEL_QUADRANTS[q];
    const seed = anchors.best.get(quadrant.name);
    const localCenter = new THREE.Vector3(...seed.center);
    const worldCenter = node.localToWorld(localCenter.clone());
    const chassisCenter = chassis.worldToLocal(worldCenter.clone());
    const pivotName = (chassisCenter.z > 0 ? 'front' : 'rear') +
      (chassisCenter.x < 0 ? 'Left' : 'Right') + 'WheelPivot';
    const pivot = chassis.getObjectByName(pivotName);
    if (!pivot) {
      disposePendingWheelGeometry();
      return { loaded: false, reason: 'wheel-physics-pivot-missing', pivotName };
    }
    if (usedPivotNames.has(pivotName)) {
      disposePendingWheelGeometry();
      return { loaded: false, reason: 'wheel-corners-collapsed', pivotName };
    }
    usedPivotNames.add(pivotName);

    pivot.updateMatrix();
    const desiredPivotMatrix = pivot.matrix.clone().setPosition(chassisCenter);
    const pivotWorld = new THREE.Matrix4().copy(chassis.matrixWorld).multiply(desiredPivotMatrix);
    const transform = new THREE.Matrix4().copy(pivotWorld).invert().multiply(node.matrixWorld);
    const geometry = buildCompactWheelGeometry(originalGeometry, groupedIndices[q + 1], transform, THREE);
    if (!geometry) {
      disposePendingWheelGeometry();
      return { loaded: false, reason: 'unsupported-interleaved-attributes' };
    }
    wheelBuilds.push({ quadrant, pivot, geometry, pivotName, chassisCenter });
  }

  const bodyGeometry = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(originalGeometry.attributes)) {
    bodyGeometry.setAttribute(name, attribute);
  }
  bodyGeometry.setIndex(new THREE.BufferAttribute(
    new (data.vertexCount > 65535 ? Uint32Array : Uint16Array)(groupedIndices[0]), 1));
  bodyGeometry.computeBoundingBox();
  bodyGeometry.computeBoundingSphere();

  for (const build of wheelBuilds) {
    build.pivot.position.copy(build.chassisCenter);
    build.pivot.userData.referenceBaseY = build.chassisCenter.y;
  }
  chassis.updateMatrixWorld(true);

  const hiddenWheelVisuals = [];
  for (const build of wheelBuilds) {
    for (const child of build.pivot.children) {
      if (child.name !== 'heat-responsive-brake-ring') {
        hiddenWheelVisuals.push({ node: child, visible: child.visible });
        child.visible = false;
      }
    }
    const wheelNode = new THREE.Mesh(build.geometry, node.material);
    wheelNode.name = build.pivotName.replace('WheelPivot', 'WheelNode');
    wheelNode.castShadow = true;
    wheelNode.receiveShadow = true;
    wheelNode.userData.recoveredFromCombinedGLB = true;
    build.pivot.add(wheelNode);
  }
  node.geometry = bodyGeometry;

  const wheelNodeNames = wheelBuilds.map(build =>
    build.pivotName.replace('WheelPivot', 'WheelNode'));
  return {
    loaded: true,
    wheelNodeNames,
    hiddenWheelVisuals,
    componentCount: data.faceCounts.reduce((count, faces) => count + (faces > 0 ? 1 : 0), 0),
    wheelTriangleCounts: wheelBuilds.map(build => build.geometry.index.count / 3),
    wheelIsolationAudit,
    wheelCandidateConfidence: createWheelCandidateConfidenceReport(anchors.candidates, anchors.best, wheelCenters),
    wheelAnchorCenters: WHEEL_QUADRANTS.map(quadrant => ({ name: quadrant.name, center: anchors.best.get(quadrant.name).center })),
    bodyTriangleCount: bodyGeometry.index.count / 3
  };
}
