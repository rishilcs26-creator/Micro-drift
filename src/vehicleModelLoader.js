import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { calculateVehicleModelFit, getVehicleModelAsset, VEHICLE_MODEL_TARGET_LENGTH } from './vehicleModelManifest.js?v=vehicle-model-manifest-1';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

function upgradeAutomotiveMaterial(source) {
  const material = new THREE.MeshPhysicalMaterial().copy(source);
  material.roughness = THREE.MathUtils.clamp(Number.isFinite(source.roughness) ? source.roughness : .5, .28, .72);
  material.metalness = THREE.MathUtils.clamp(Number.isFinite(source.metalness) ? source.metalness : .18, .04, .62);
  material.clearcoat = .62;
  material.clearcoatRoughness = .2;
  source.dispose();
  return material;
}

function normalizeVehicleScene(scene, flip, targetLength) {
  const outer = new THREE.Group();
  const spin = new THREE.Group();
  spin.add(scene);
  outer.add(spin);

  outer.updateMatrixWorld(true);
  const raw = new THREE.Box3().setFromObject(outer).getSize(new THREE.Vector3());
  const fit = calculateVehicleModelFit({sizeX:raw.x,sizeY:raw.y,sizeZ:raw.z,targetLength,flip});
  spin.rotation.y = fit.rotationY;

  outer.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(outer);
  const centre = box.getCenter(new THREE.Vector3());
  spin.position.set(-centre.x,-box.min.y,-centre.z);

  outer.updateMatrixWorld(true);
  const fitted = new THREE.Box3().setFromObject(outer).getSize(new THREE.Vector3());
  const scale = targetLength / fitted.z;
  outer.scale.setScalar(scale);
  outer.userData.bounds = Object.freeze({
    length:fitted.z*scale,
    width:fitted.x*scale,
    height:fitted.y*scale,
    scale,
    sourceLongAxis:fit.longAxis
  });

  outer.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    object.frustumCulled = true;
    if (Array.isArray(object.material)) object.material = object.material.map(upgradeAutomotiveMaterial);
    else if (object.material) object.material = upgradeAutomotiveMaterial(object.material);
  });
  return outer;
}

export async function loadVehicleModel(vehicleId, options = {}) {
  const asset = getVehicleModelAsset(vehicleId);
  await MeshoptDecoder.ready;
  const gltf = await loader.loadAsync(asset.url);
  const targetLength = Number.isFinite(options.targetLength) && options.targetLength > 0
    ? options.targetLength : VEHICLE_MODEL_TARGET_LENGTH;
  const root = normalizeVehicleScene(gltf.scene,asset.flip,targetLength);
  root.name = 'importedVehicle:' + vehicleId;
  root.userData.vehicleId = vehicleId;
  root.userData.assetSlot = asset.assetSlot;
  return Object.freeze({root,bounds:root.userData.bounds,assetSlot:asset.assetSlot});
}
