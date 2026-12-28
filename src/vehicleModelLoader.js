import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { calculateVehicleModelFit, getVehicleModelAsset, VEHICLE_MODEL_TARGET_LENGTH } from './vehicleModelManifest.js?v=vehicle-model-manifest-1';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

function upgradeAutomotiveMaterial(source) {
  const material = new THREE.MeshPhysicalMaterial({
    name:source.name||'Imported vehicle finish',
    color:source.color?.clone()||new THREE.Color(0xffffff),
    map:source.map||null,
    lightMap:source.lightMap||null,
    aoMap:source.aoMap||null,
    emissive:source.emissive?.clone()||new THREE.Color(0x000000),
    emissiveMap:source.emissiveMap||null,
    emissiveIntensity:Number.isFinite(source.emissiveIntensity)?source.emissiveIntensity:1,
    bumpMap:source.bumpMap||null,
    bumpScale:Number.isFinite(source.bumpScale)?source.bumpScale:1,
    normalMap:source.normalMap||null,
    normalMapType:source.normalMapType??THREE.TangentSpaceNormalMap,
    normalScale:source.normalScale?.clone()||new THREE.Vector2(1,1),
    displacementMap:source.displacementMap||null,
    displacementScale:Number.isFinite(source.displacementScale)?source.displacementScale:1,
    displacementBias:Number.isFinite(source.displacementBias)?source.displacementBias:0,
    roughnessMap:source.roughnessMap||null,
    roughness:THREE.MathUtils.clamp(Number.isFinite(source.roughness)?source.roughness:.5,.28,.72),
    metalnessMap:source.metalnessMap||null,
    metalness:THREE.MathUtils.clamp(Number.isFinite(source.metalness)?source.metalness:.18,.04,.62),
    alphaMap:source.alphaMap||null,
    alphaTest:Number.isFinite(source.alphaTest)?source.alphaTest:0,
    opacity:Number.isFinite(source.opacity)?source.opacity:1,
    transparent:!!source.transparent,
    side:Number.isFinite(source.side)?source.side:THREE.FrontSide,
    vertexColors:!!source.vertexColors,
    depthWrite:source.depthWrite!==false,
    depthTest:source.depthTest!==false
  });
  material.clearcoat=.62;
  material.clearcoatRoughness=.2;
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
