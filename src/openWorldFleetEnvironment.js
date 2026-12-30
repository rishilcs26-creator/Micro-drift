import {createLandscapeApronPlan} from './openWorldLandscapeApron.js?v=qa-startup-progress-telemetry-1';
import {createOpenWorldTerrainPlan,openWorldSurfaceAt} from './openWorldTerrain.js?v=qa-startup-progress-telemetry-1';
import {sampleTerrainHeight} from './terrainContact.js';

export function createOpenWorldFleetEnvironment({terrain,surface}={}){
 if(!terrain||!surface||!Array.isArray(terrain.roads))throw new TypeError('Fleet terrain and surface configuration are required');
 const apron=createLandscapeApronPlan(terrain);
 const surfacePlan=createOpenWorldTerrainPlan(surface);
 const surfaceAt=(x,z)=>openWorldSurfaceAt(x,z,surfacePlan);
 const terrainHeightAt=(x,z)=>apron.heightAt(x,z)+sampleTerrainHeight(x,z,surfaceAt(x,z));
 return Object.freeze({surfaceAt,terrainHeightAt,apron,surfacePlan});
}
