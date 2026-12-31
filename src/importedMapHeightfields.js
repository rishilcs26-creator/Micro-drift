import { heightData as importedBigSurHeight } from './importedHeightfields/bigsur.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki01Height } from './importedHeightfields/waikiki01.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki02Height } from './importedHeightfields/waikiki02.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki03Height } from './importedHeightfields/waikiki03.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki04Height } from './importedHeightfields/waikiki04.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki05Height } from './importedHeightfields/waikiki05.js?v=msp-imported-heightfields-1';
import { heightData as importedWaikiki06Height } from './importedHeightfields/waikiki06.js?v=msp-imported-heightfields-1';
import { heightData as importedAgumbeHeight } from './importedHeightfields/agumbe.js?v=msp-nine-imported-terrain-1';
import { heightData as importedWaikiki07Height } from './importedHeightfields/waikiki07.js?v=msp-nine-imported-terrain-1';

export const IMPORTED_HEIGHT_DATA = Object.freeze({
  bigsur: { data: importedBigSurHeight, min: 2.384, max: 34.242 },
  waikiki01: { data: importedWaikiki01Height, min: 2.907, max: 24.706 },
  waikiki02: { data: importedWaikiki02Height, min: 2.616, max: 18.416 },
  waikiki03: { data: importedWaikiki03Height, min: 1.55, max: 46.951 },
  waikiki04: { data: importedWaikiki04Height, min: 4.478, max: 39.67 },
  waikiki05: { data: importedWaikiki05Height, min: 1.55, max: 2.953 },
  waikiki06: { data: importedWaikiki06Height, min: 1.983, max: 2.849 },
  agumbe: { data: importedAgumbeHeight, min: 1.000, max: 24.057 },
  waikiki07: { data: importedWaikiki07Height, min: 1.000, max: 35.115 }
});

export function createImportedMapHeightSampler(mapId, roads = []) {
  const source = IMPORTED_HEIGHT_DATA[mapId];
  if (!source) return null;
  const n = Math.round(Math.sqrt(source.data.length));
  const halfWidth = 500;
  const halfDepth = mapId === 'agumbe' || mapId === 'waikiki07' ? 500 : 333.25;
  const scale = 6.25;
  const fade = new Float32Array(n * n);
  const smooth = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };

  for (let iz = 0; iz < n; iz += 1) {
    for (let ix = 0; ix < n; ix += 1) {
      const x = -halfWidth + ix / (n - 1) * halfWidth * 2;
      const z = -halfDepth + iz / (n - 1) * halfDepth * 2;
      let nearest = Infinity;
      for (const road of roads) {
        if (!road || ![road.x, road.z, road.length, road.yaw].every(Number.isFinite)) continue;
        const dx = Math.sin(road.yaw) * road.length * 0.5;
        const dz = Math.cos(road.yaw) * road.length * 0.5;
        const t = Math.max(0, Math.min(1, ((x - road.x + dx) * dx + (z - road.z + dz) * dz) / (road.length * road.length || 1)));
        nearest = Math.min(nearest, Math.max(0, Math.hypot(x - (road.x - dx + 2 * dx * t), z - (road.z - dz + 2 * dz * t)) - (road.width || 9.2) * 0.5));
      }
      fade[iz * n + ix] = smooth((nearest - 34) / 96);
    }
  }

  return (x, z) => {
    const u = (x + halfWidth) / (halfWidth * 2) * (n - 1);
    const v = (z + halfDepth) / (halfDepth * 2) * (n - 1);
    if (u < 0 || v < 0 || u > n - 1 || v > n - 1) return null;
    const ix = Math.min(n - 2, Math.floor(u));
    const iz = Math.min(n - 2, Math.floor(v));
    const fx = u - ix;
    const fz = v - iz;
    const sample = array => {
      const a = array[iz * n + ix];
      const b = array[iz * n + ix + 1];
      const c = array[(iz + 1) * n + ix];
      const d = array[(iz + 1) * n + ix + 1];
      return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
    };
    return Math.max(0, sample(source.data) / 255 * (source.max - source.min) * scale * sample(fade));
  };
}
