// Cross-system identity manifest for a destination. This is read-only runtime
// diagnostics: every visual subsystem reports the profile it actually consumes.
import {OPEN_WORLD_DESTINATION_IDS,getOpenWorldDestinationProfile} from './openWorldDestinationProfiles.js?v=destination-topologies-1';
import {getOpenWorldGroundMaterialProfile} from './openWorldGroundMaterialProfile.js?v=build-527-destination-ground-materials-1';
import {getOpenWorldTreeSpeciesProfile} from './openWorldTreeSpecies.js?v=destination-tree-species-1';
import {getOpenWorldGroundCoverProfile} from './openWorldGroundCover.js?v=destination-ground-cover-1';
import {getOpenWorldArchitectureProfile} from './openWorldArchitecture.js?v=destination-architecture-1';
import {getOpenWorldWaterMaterialProfile} from './openWorldWaterMaterialProfile.js?v=build-536-destination-water-materials-1';
import {getOpenWorldAtmosphereProfile} from './openWorldAtmosphereProfiles.js?v=build-538-destination-atmosphere-1';
import {getOpenWorldMountainProfile} from './openWorldMountainProfiles.js?v=build-539-destination-mountain-geology-1';
import {getOpenWorldMountainEcologyProfile} from './openWorldMountainEcologyProfiles.js?v=build-540-destination-mountain-ecology-1';
import {getOpenWorldRoadMaterialProfile} from './openWorldRoadMaterialProfile.js?v=build-535-destination-road-pbr-1';
export function createOpenWorldDestinationVisualManifest(destinationId='desk'){
 const id=OPEN_WORLD_DESTINATION_IDS.includes(destinationId)?destinationId:'desk';
 const destination=getOpenWorldDestinationProfile(id),ground=getOpenWorldGroundMaterialProfile(id),
  trees=getOpenWorldTreeSpeciesProfile(id),cover=getOpenWorldGroundCoverProfile(id,{pc:true}),
  architecture=getOpenWorldArchitectureProfile(id),water=getOpenWorldWaterMaterialProfile(id),
  atmosphere=getOpenWorldAtmosphereProfile(id),mountain=getOpenWorldMountainProfile(id),
  ecology=getOpenWorldMountainEcologyProfile(id),road=getOpenWorldRoadMaterialProfile(id);
 return Object.freeze({
  destinationId:id,landform:destination.landform,roadTopology:destination.topology,rockType:destination.rock,
  groundSurface:ground.surface,architectureStyle:architecture.style,
  treeCanopyShapes:trees.canopyShapes,grassPalette:cover.palette,
  waterColor:water.color,fogNear:atmosphere.fogNear,fogFar:atmosphere.fogFar,
  mountain:Object.freeze({peakWidthScale:mountain.peakWidthScale,angularSpread:mountain.angularSpread,geologyAmplitude:mountain.geologyAmplitude,mountainColor:mountain.mountainColor,rockColor:mountain.rockColor}),
  ecology:Object.freeze({conifers:ecology.coniferCount,broadleaf:ecology.broadleafCount,scrub:ecology.scrubCount,meadowGrass:ecology.grassCount,meadowFlowers:ecology.flowerCount}),
  roadPbr:Object.freeze({roughness:road.roughness,normalStrength:road.normalStrength,repeat:road.repeat})
 });
}
