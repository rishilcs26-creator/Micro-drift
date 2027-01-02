import { createImportedMapLoadLifecycle } from './importedMapLoadLifecycle.js?v=rebuild-map-load-lifecycle-1';
import { createWorldSceneScope } from './worldSceneScope.js?v=world-scene-scope-1';
import { createWorldReplacementLifecycle } from './worldReplacementLifecycle.js?v=world-replacement-lifecycle-1';
import { createWorldBuildContextRegistry } from './worldBuildContext.js?v=world-build-context-2';
import { getWorldBuildResource } from './worldBuildContextAccess.js?v=world-context-access-1';
import { applyImportedMapAssetTransform } from './importedMapAssetTransform.js?v=rebuild-imported-map-transform-1';
import { classifyImportedMapMesh, summarizeImportedMapMeshes } from './importedMapLayerClassification.js?v=build-261-semantic-map-layers-1';
import { auditImportedMapScene } from './importedMapSceneAudit.js?v=build-263-imported-map-semantic-evidence-1';
import { updateVehicleWheelPresentation } from './vehicleWheelPresentation.js?v=build-315-wheel-spin-1';
import { createFrameScheduler } from './runtimeFrameScheduler.js?v=rebuild-frame-scheduler-1';
import { runRuntimeBootSequence } from './runtimeBootSequence.js?v=rebuild-runtime-boot-1';
import { StuntScoringController } from './stuntScoring.js?v=stunt-score-1';
import { trackGameEvent } from './analytics.js?v=posthog-game-events-1';
import {createV8EngineAudio} from './v8EngineAudio.js?v=vehicle-audio-profiles-1';
import {createGamepadController} from './gamepadControls.js?v=gamepad-haptics-2';
import {photoLensFov,photoRollRadians,photoHourToElapsed,photoElapsedToHour} from './photoModeControls.js?v=photo-mode-pro-camera-1';
import {collectRearMirrorContacts} from './rearMirror.js?v=rear-mirror-closing-awareness-2';
import {createGameSfx} from './gameSfx.js?v=wind-loop-lifecycle-2';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {runNonCriticalFrameTask} from './frameTaskGuard.js?v=weather-frame-fault-isolation-1';
import {updateFoliageWindShader} from './foliageWindUniforms.js?v=foliage-weather-turbulence-2';
import {createStartupDiagnostics} from './startupDiagnostics.js?v=startup-event-diagnostics-2';
import {createPageLifecycleDiagnostics} from './pageLifecycleDiagnostics.js?v=build-252-lifecycle-reload-forensics-1';
import {snapshotGarageRenderState} from './garageRenderDiagnostics.js?v=build-253-garage-render-forensics-1';
import {createGarageVisibilityDiagnostics} from './garageVisibilityDiagnostics.js?v=build-257-garage-effective-visibility-1';
import {selectRuntimeRepairDiagnostics} from './runtimeRepairPacket.js?v=build-250-repair-packet-diagnostics-1';
import {createSessionDiagnostics} from './sessionDiagnostics.js?v=session-stop-trace-2';
import {getWorldReadinessSnapshot} from './worldReadiness.js?v=build-569-world-readiness-gate-2';
import {createMobilePerformanceState,stepMobilePerformanceBudget,mobileShadowMapSize} from './mobilePerformance.js?v=mobile-adaptive-shadow-quality-2';
import {normalizePCGraphicsMode,getPCGraphicsProfile,applyPCGraphicsProfile} from './pcGraphicsControl.js?v=pc-graphics-control-1';
import {getPbrTextureResolution} from './pbrTextureResolution.js?v=build-534-pc-pbr-texture-resolution-1';
import {createPCShadowFitState,stepPCShadowFit} from './pcShadowFit.js?v=pc-camera-fitted-shadow-1';
import {applyPCMetallicFlakes} from './pcMetallicFlakes.js?v=pc-cellular-fresnel-orange-peel-2';
import {applyMobileMetallicFlakes} from './mobileVehicleMaterials.js?v=mobile-adaptive-metallic-paint-1';
import {applyMobileVehicleReflectionGrade} from './mobileVehicleReflections.js?v=mobile-vehicle-reflection-grade-1';
import {applyPCTextureFiltering} from './pcTextureFiltering.js?v=pc-anisotropic-texture-filtering-1';
import {configurePCParallaxOcclusion,applyPCParallaxOcclusion} from './pcParallaxOcclusion.js?v=pc-explicit-height-map-pom-2';
import {createFoliageTranslucencyShaderPatch,injectFoliageTranslucencyBody,getLeafTranslucencyProfile,getLeafSunTransmissionIntensity} from './foliageTranslucency.js?v=build-269-foliage-shader-order-1';
import {configurePCVolumetricSmoke,updatePCVolumetricSmoke} from './pcVolumetricSmoke.js?v=pc-volumetric-drift-smoke-2';
import {createPCVolumetricClouds,updatePCVolumetricClouds,disposePCVolumetricClouds} from './pcVolumetricClouds.js?v=pc-volumetric-clouds-2';
import {configureMobileVolumetricSmoke,updateMobileVolumetricSmoke} from './mobileVolumetricSmoke.js?v=mobile-drift-smoke-1';
import {getPCHeatHazeProfile,getPCHeatHazeIntensity} from './pcHeatHaze.js?v=pc-thermal-heat-haze-motion-blur-2';
import {createMobileHeatHazeState,updateMobileHeatHaze,disposeMobileHeatHazeState,getMobileHeatHazeIntensity} from './mobileHeatHaze.js?v=mobile-thermal-shimmer-1';
import {createMacroDriftComposer} from './postProcessing.js?v=pc-hdr-postprocessing-1';
import {PCHeatHazeEffect,updatePCHeatHazeEffect} from './pcHeatHazeEffect.js?v=pc-heat-haze-composer-effect-1';
import {CSM} from 'three/addons/csm/CSM.js';
import {createPCCascadedShadowState} from './pcCascadedShadows.js?v=pc-cascaded-shadows-1';
import {createPCTyreContactShadows} from './pcTyreContactShadows.js?v=pc-tyre-contact-grounding-1';
import {samplePCAtmosphereGrade} from './pcAtmosphereGrade.js?v=pc-atmosphere-grade-5';
import {sampleMobileAtmosphereGrade} from './mobileAtmosphere.js?v=mobile-atmosphere-grade-1';
import {samplePCCinematicLighting} from './pcCinematicLighting.js?v=pc-cinematic-lighting-grade-2';
import {applyPCAtmosphereFogRange} from './pcAtmosphereFog.js?v=pc-atmospheric-depth-1';
import {createPCHeightFogState,samplePCHeightFog} from './pcHeightFog.js?v=pc-height-fog-aerial-perspective-1';
import {createGpuFrameTimer} from './pcGpuFrameTimer.js?v=pc-gpu-frame-timer-diagnostics-2';
import {createPCResolutionState,stepPCResolutionBudget,resetPCResolutionState} from './pcAdaptiveResolution.js?v=pc-adaptive-resolution-1';
import {snapshotPCPerformanceTelemetry} from './pcPerformanceTelemetry.js?v=pc-performance-runtime-telemetry-1';
import {createPCVehicleReflectionState,getPCVehicleReflectionProfile,configurePCVehicleReflections,bindPCVehicleReflectionMaterials,stepPCVehicleReflections,disposePCVehicleReflections} from './pcVehicleReflections.js?v=pc-reflection-lifecycle-rotation-2';
import {loadReferenceVehicleModel,resetVehicleWheelEntries} from './referenceVehicleModels.js?v=build-244-vehicle-fetch-diagnostics-1&build-603-procedural-launch-fallback-1&build-603-vehicle-runtime-diagnostics-1&build-611-device-aware-vehicle-reload-1&build-246-visible-glb-guard-1&build-612-per-instance-glb-resource-ownership-1&build-251-gltf-scene-extraction-1&build-258-actual-asset-tier-1&build-260-wheel-cache-integration-1&build-1271-pivot-mesh-isolation-1&build-1280-mobile-lod-original-fallback-1&build-1282-four-wheel-count-gate-1';
import {sampleVehicleVisualGroundOffset} from './vehicleGrounding.js?v=terrain-grounded-vehicle-offset-1';


import { createImportedMapHeightSampler } from './importedMapHeightfields.js?v=rebuild-map-heightfield-boundary-1';
import { createWorldTerrainBundle } from './worldTerrainBundle.js?v=world-terrain-bundle-1';
import { createWorldCollisionBundle } from './worldCollisionBundle.js?v=world-collision-bundle-1';
import { createWorldRuntimeBundle } from './worldRuntimeBundle.js?v=world-runtime-bundle-2';
import { createWorldEnvironmentBundle } from './worldEnvironmentBundle.js?v=world-environment-bundle-1';
import { createWorldCollisionRegistries } from './worldCollisionRegistries.js?v=world-collision-registries-1';

const ACTIVE_MAPS=IMPORTED_MAPS;
const DESTINATION_LOOP=createDestinationLoop(Object.keys(IMPORTED_MAPS));
const ipadOSDesktopMode=navigator.maxTouchPoints>1&&(navigator.platform==='MacIntel'||/Macintosh/.test(navigator.userAgent));
// iPadOS Safari can request the desktop site and identify itself as a Mac.
// Keep touch-capable iPads on the mobile GPU budget instead of enabling PC-only CSM/effects.
const mobileGraphics=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||ipadOSDesktopMode;
const pcGraphicsDevice=!mobileGraphics&&!/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);
let pcGraphicsMode='auto';try{pcGraphicsMode=normalizePCGraphicsMode(localStorage.getItem('macro-drift.pc-graphics.v1'));}catch{}
let pcGraphicsProfile=getPCGraphicsProfile(pcGraphicsMode,{hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory});
const SURFACE_TEXTURE_SIZE=getPbrTextureResolution({pc:pcGraphicsDevice,profileId:pcGraphicsProfile.id});
const mobilePerformanceState=createMobilePerformanceState({basePixelRatio:Math.min(devicePixelRatio||1,mobileGraphics?1.25:1.5),mobile:mobileGraphics});

import { MacroDriftEngine } from './engine.js?v=progressive-brake-pressure-1&adaptive-wheel-torque-1&adaptive-abs-hysteresis-1&progressive-suspension-stops-1&progressive-tire-thermal-grip-1&tyre-pressure-thermal-1&per-wheel-tyre-service-telemetry-1&progressive-anti-roll-1&speed-sensitive-aero-downforce-1&adaptive-high-speed-steering-1&progressive-lateral-tire-force-1&combined-slip-friction-circle-1&power-matched-drift-handling-1&adaptive-brake-cooling-1&adaptive-engine-thermal-1&adaptive-transmission-thermal-1&transmission-overheat-protection-1&thermal-adaptive-shift-1&progressive-shift-torque-1&clutch-thermal-wear-1&rear-axle-torque-vectoring-1&power-close-camera-1&performance-gearing-1&launch-control-rpm-1&thermal-brake-bias-1&soft-ground-tire-ruts-1&adaptive-offroad-tread-1&garage-tread-setups-1&live-tire-diagnostics-1&garage-tire-service-1&adaptive-drift-recovery-1&four-wheel-contact-vectors-1&transient-tyre-relaxation-1&restore-kinematic-yaw-response-1';
import {normalizeTirePressureSetup,sampleGarageTireDiagnostics} from './tirePressureSetup.js?v=garage-tire-pressure-setup-1';
import {rotateTireWearState,replaceTireWearState} from './tireService.js?v=garage-tire-service-1';
import { createRivalPilot } from './rivalAI.js?v=rival-2';
import { createSimBot } from './simBot.js?v=simbot-24';
import { composeGestureControls, readDriveStick } from './inputControls.js?v=joystick-direct-engine-6';
import { shouldEmitSkidMarks } from './skidMarks.js?v=skid-trails-1';
import { nearestRouteRecoveryPose } from './routeRecovery.js?v=nearest-route-recovery-1';
import { checkpointRecoveryPose } from './checkpointRecovery.js?v=checkpoint-recovery-1';
import { ApexModSystem } from './apexModSystem.js?v=garage-mod-41-kei-roll-cage-default-1';
import { IMPORTED_MAPS, MAP_WORLD_SCALE, buildTrackGeometry, buildOpenWorldGeometry, isOnTrack } from './maps.js?v=msp-nine-imported-destinations-2';
import { createDestinationLoop } from './destinationLoop.js?v=destination-loop-topology-1';
import { createDestinationLoopGateDetector } from './destinationLoopGateDetector.js?v=destination-loop-gate-detector-1';
import { createMspRoadGraph } from './mspRoadGraph.js?v=build-601-msp-road-graph-1';
import { surveyRoute, formatRouteKm } from './routeSurvey.js?v=route-survey-1';
import { createRouteGatePlan } from './routeGateSystem.js?v=checkpoint-recovery-1';
import { advanceRaceProgress } from './raceProgression.js?v=race-progression-1';
import { buildDestinationLandmarks, getDestinationLandmarkSpec } from './mapLandmarkSystem.js?v=imported-map-landmark-alias-1';
import { buildMapStructures, createStructurePlan } from './mapStructureSystem.js?v=checkpoint-recovery-1';
import { buildMapDistricts } from './mapDistrictSystem.js?v=district-paving-1';
import { buildTerrainEdges } from './mapTerrainSystem.js?v=map-underframe-imported-1';
import { createOpenWorldTerrainPlan, openWorldSurfaceAt } from './openWorldTerrain.js?v=open-world-terrain-1';
import { createOpenWorldTerrainBlendPlan } from './openWorldTerrainBlend.js?v=blended-ground-surfaces-1';
import { createOpenWorldGroundDetailConfig } from './openWorldGroundDetail.js?v=procedural-ground-detail-1';
import { sampleOpenWorldGroundMoisture } from './openWorldGroundMoisture.js?v=weather-responsive-ground-moisture-1';
import { createOpenWorldLightingProfile, sampleOpenWorldLighting } from './openWorldLighting.js?v=living-day-night-1';
import { createOpenWorldNightSkyPlan, sampleOpenWorldNightSky } from './openWorldNightSky.js?v=moonlit-night-sky-1';
import { sampleOpenWorldHeadlights } from './openWorldHeadlights.js?v=adaptive-night-headlights-1';
import { createOpenWorldLandscapePlan } from './openWorldLandscape.js?v=build-295-deterministic-forest-groves-1';
import { createOpenWorldForestUnderstoryPlan } from './openWorldForestUnderstory.js?v=build-329-terrain-aligned-forest-ferns-1';
import { createOpenWorldForestFloorPlan } from './openWorldForestFloor.js?v=build-299-forest-floor-litter-moss-1';
import { createOpenWorldDeadwoodPlan } from './openWorldDeadwood.js?v=build-300-forest-deadwood-logs-1';
import { createOpenWorldForestFungiPlan } from './openWorldForestFungi.js?v=build-309-forest-fungal-ecology-1';
import { createOpenWorldTrunkEpiphytePlan } from './openWorldTrunkEpiphytes.js?v=build-310-trunk-epiphytes-1';
import { createOpenWorldTreeRootPlan } from './openWorldTreeRoots.js?v=build-311-tree-root-flare-1';
import { createOpenWorldFernFrondGeometryData } from './openWorldFernFrondGeometry.js?v=build-297-pinnate-fern-frond-geometry-1';
import { getOpenWorldBiomeProfile } from './openWorldBiomeProfiles.js?v=imported-map-biome-alias-1';
import { getOpenWorldDestinationProfile } from './openWorldDestinationProfiles.js?v=imported-map-topology-alias-1';
import { getOpenWorldGroundMaterialProfile } from './openWorldGroundMaterialProfile.js?v=build-527-destination-ground-materials-1';
import { getOpenWorldRoadMaterialProfile } from './openWorldRoadMaterialProfile.js?v=build-535-destination-road-pbr-1';



import { createOpenWorldSceneryColliders } from './openWorldSceneryCollision.js?v=build-491-scenery-collision-integration-1&build-490-foundation-clearance-1';
import { createOpenWorldWeatherProfile, sampleOpenWorldWeather } from './openWorldWeather.js?v=weather-gust-fronts-2';
import { createOpenWorldRainImpactState, stepOpenWorldRainImpacts } from './openWorldRainImpacts.js?v=rain-impact-splashes-1';
import { createOpenWorldOuterSettlementLandmarkPlan } from './openWorldOuterSettlementLandmarks.js?v=outer-settlement-landmark-identity-1';
import { sampleOpenWorldFoliageWind } from './openWorldFoliage.js?v=wind-responsive-foliage-1';
import { sampleOpenWorldWindDynamics } from './openWorldWindDynamics.js?v=dynamic-wind-gusts-2';
import { createOpenWorldMistPlan, sampleOpenWorldMistField, sampleOpenWorldMistOpacity } from './openWorldMist.js?v=low-lying-mist-1';
import { sampleOpenWorldRoadWetnessResponse } from './openWorldRoadWetness.js?v=wet-road-reflections-1';
import { getPbrSurfaceProfile } from './pbrSurfaceProfiles.js?v=layered-pbr-surface-foundation-1';
import { createOpenWorldTireSprayState, stepOpenWorldTireSpray } from './openWorldTireSpray.js?v=weather-driven-tire-spray-1';
import { createOpenWorldRoadRippleState, stepOpenWorldRoadRipples } from './openWorldRoadRipples.js?v=tire-water-displacement-1';
import { SOFT_GROUND_RUT_VISUAL_CAPACITY } from './softGroundRutVisuals.js?v=visible-soft-ground-tire-tracks-1';
import { createOpenWorldGrassPlan } from './openWorldGrass.js?v=wind-swept-roadside-grass-1';
import { partitionOpenWorldInstances } from './openWorldInstanceBatches.js?v=build-522-safe-spatial-cell-indexes-1';
import { createOpenWorldInstanceLodPlan } from './openWorldInstanceLod.js?v=far-field-instance-density-lod-1';
import { getOpenWorldVegetationLodProfile } from './openWorldVegetationLodProfile.js?v=biome-vegetation-streaming-profile-1';
import { createOpenWorldVisibilityBatch, updateOpenWorldVisibilityBatchesBudgeted } from './openWorldVegetationVisibility.js?v=vegetation-visibility-sweep-gate-552-1&build-295-dithered-vegetation-lod-transitions-1';
import { createOpenWorldVisibilitySweepGate } from './openWorldVisibilitySweepGate.js?v=coalesced-vegetation-sweep-gate-1';
import { snapshotOpenWorldVegetationVisibility } from './openWorldVegetationVisibilityTelemetry.js?v=build-1276-vegetation-visibility-telemetry-1';
import { getOpenWorldGroundCoverProfile } from './openWorldGroundCover.js?v=biome-ground-cover-density-1';
import { createOpenWorldWildflowerPlan } from './openWorldWildflowers.js?v=destination-wildflower-meadows-1';
import { createOpenWorldGeologyPlan } from './openWorldGeology.js?v=build-301-terrain-conforming-geology-1';
import { createOpenWorldRockOutcropGeometryData } from './openWorldRockOutcropGeometry.js?v=build-301-layered-rock-outcrops-1';
import { createOpenWorldTalusPlan } from './openWorldTalus.js?v=build-334-graded-scree-aprons-1';
import { createOpenWorldRockLichenPlan } from './openWorldRockLichen.js?v=build-332-surface-aligned-rock-lichen-1';
import { createOpenWorldShrubPlan } from './openWorldShrubs.js?v=destination-roadside-shrubbery-1';
import { createOpenWorldTreeSpeciesPlan } from './openWorldTreeSpecies.js?v=destination-tree-species-1';
import { getOpenWorldCanopyProxyGeometryProfile, getOpenWorldTrunkProxyGeometryProfile } from './openWorldVegetationProxyGeometry.js?v=build-293-far-field-vegetation-geometry-lod-1';
import { installOpenWorldVegetationLodFade, bindOpenWorldVegetationLodFade } from './openWorldVegetationLodFade.js?v=build-295-dithered-vegetation-lod-transitions-1';
import { createOpenWorldArchitecturePlan, buildOpenWorldArchitecture } from './openWorldArchitecture.js?v=build-269-grounded-architecture-1';
import { createOpenWorldPropertyFencePlan } from './openWorldPropertyFences.js?v=build-358-property-fences-gates-2';
import { createOpenWorldPropertyDrivewayPlan } from './openWorldPropertyDriveways.js?v=build-359-property-driveways-1';
import { createOpenWorldSettlementStreetscape } from './openWorldSettlementStreetscape.js?v=build-350-pedestrian-network-1';
import { createOpenWorldSettlementLightingPlan } from './openWorldSettlementLighting.js?v=build-353-settlement-lighting-1';
import { createOpenWorldSettlementFurniturePlan } from './openWorldSettlementFurniture.js?v=build-354-settlement-furniture-1';
import { createOpenWorldSettlementPlanterPlan } from './openWorldSettlementPlanters.js?v=build-387-settlement-street-planters-1';
import { createOpenWorldSettlementBusShelterPlan } from './openWorldSettlementBusShelters.js?v=build-374-settlement-bus-shelters-1';
import { createSettlementTransitInformationPlan } from './openWorldSettlementTransitInformation.js?v=build-383-settlement-transit-information-1';
import { createOpenWorldBusBoardingPadPlan } from './openWorldBusBoardingPads.js?v=build-375-transit-boarding-platforms-1';
import { createOpenWorldSettlementSignalPlan } from './openWorldSettlementSignals.js?v=build-376-settlement-traffic-signals-1';
import { createOpenWorldSettlementDrainagePlan } from './openWorldSettlementDrainage.js?v=build-356-settlement-drainage-1';
import { createOpenWorldSettlementParkingPlan } from './openWorldSettlementParking.js?v=build-357-settlement-curbside-parking-1';
import { createOpenWorldSettlementMarketStallPlan } from './openWorldSettlementMarketStalls.js?v=build-359-settlement-market-stalls-1';
import { createOpenWorldLandmarkForecourtPlan } from './openWorldLandmarkForecourts.js?v=build-360-landmark-forecourts-1';
import { createOpenWorldLandmarkMonumentPlan } from './openWorldLandmarkMonuments.js?v=build-361-landmark-monuments-1';
import { createOpenWorldCommercialStorefrontPlan } from './openWorldCommercialStorefronts.js?v=build-363-commercial-storefront-facades-1';
import { createOpenWorldMarketAwningPlan } from './openWorldMarketAwnings.js?v=build-364-market-window-awnings-1';
import { createOpenWorldServiceBayApronPlan } from './openWorldServiceBayAprons.js?v=build-365-workshop-service-aprons-1';
import { createOpenWorldRoofPlantPlan } from './openWorldRoofPlant.js?v=build-367-industrial-roof-plant-2';
import { createOpenWorldFarmSiloPlan } from './openWorldFarmSilos.js?v=build-368-farmstead-grain-silos-1';
import { createOpenWorldFarmWaterTowerPlan } from './openWorldFarmWaterTowers.js?v=build-369-farmstead-water-towers-1';
import { createOpenWorldFarmBarnFacadePlan } from './openWorldFarmBarnFacades.js?v=build-373-farmstead-barn-facades-1';
import { createOpenWorldFarmGreenhousePlan } from './openWorldFarmGreenhouses.js?v=build-376-farmstead-greenhouses-1';
import { createOpenWorldFarmFieldPlan } from './openWorldFarmFields.js?v=build-378-farmstead-cultivated-fields-1';
import { createOpenWorldFarmMachineryYardPlan } from './openWorldFarmMachineryYards.js?v=build-380-farm-machinery-yards-1';
import { createOpenWorldFarmWeighbridgePlan } from './openWorldFarmWeighbridges.js?v=build-381-farmstead-weighbridges-1';
import { getStaticBoxMaterialSignature } from './staticBoxMaterialSignature.js?v=build-379-static-material-batch-keys-1';
import { createOpenWorldFarmIrrigationPlan } from './openWorldFarmIrrigation.js?v=build-379-farm-field-irrigation-1';
import { createOpenWorldGreenhouseCropPlan } from './openWorldGreenhouseCrops.js?v=build-377-greenhouse-crops-glazing-1';
import { createOpenWorldLivestockPenPlan } from './openWorldLivestockPens.js?v=build-370-farmstead-livestock-pens-1';
import { createOpenWorldHayStoragePlan } from './openWorldHayStorage.js?v=build-371-farmstead-hay-storage-1';
import { createOpenWorldLoadingDockPlan } from './openWorldLoadingDocks.js?v=build-366-warehouse-loading-docks-2';
import { createOpenWorldServiceCanopyPlan } from './openWorldServiceCanopies.js?v=build-372-service-bay-canopies-1';
import { createOpenWorldLandmarkSeatingPlan } from './openWorldLandmarkSeating.js?v=build-362-landmark-public-seating-1';
import { createOpenWorldArchitectureColliders } from './openWorldArchitectureCollision.js?v=build-490-destination-building-collisions-1';
import { createOpenWorldArchitectureLodCells } from './openWorldArchitectureLod.js?v=build-522-safe-spatial-cell-indexes-2';
import { disposeUniqueSceneResources } from './sceneResourceDisposal.js?v=build-523-deduplicated-scene-resource-disposal-1';
import { sampleTerrainHeight } from './terrainContact.js?v=terrain-contact-1';
import { createOpenWorldGroundContactSampler } from './openWorldGroundContact.js?v=build-580-ground-contact-sampler-1';
import { CockpitPOVCamera, DynamicChaseCamera, AdaptiveCinematicDirector, AdaptiveActionDirector, CAMERA_IDS, CAMERA_LABELS, CAMERA_DESCRIPTIONS, blendCameraPoses, anchorThirdPersonCameraPose } from './viewCameras.js?v=world-space-centre-lock-camera-follow-1';
import { loadPlayerPreferences, savePlayerPreferences } from './playerPreferences.js?v=build-247-nine-map-preference-ids-1';
import { loadGarageSave, saveGarageSave } from './garagePersistence.js?v=tire-thermal-1';
import { createOpenWorldStuntPlan } from './openWorldStunts.js?v=open-world-stunts-1';
import { createTrackSurfaceDetails } from './trackSurfaceSystem.js?v=surface-wear-1';
import { buildTrackRibbon } from './trackRibbon.js?v=continuous-road-ribbon-1';
import { getRoadSurfaceElevationProfile } from './roadSurfaceElevation.js?v=build-529-road-terrain-clearance-1';
import { buildBridgePlan } from './roadsideInfrastructure.js?v=roadside-bridges-1';
import { buildBridgePortalDetails } from './roadBridgePortalDetail.js?v=build-551-engineered-bridge-portals-1';
import { createOpenWorldBridgeColliders } from './openWorldBridgeCollision.js?v=road-bridge-pier-colliders-1';
import { buildRoadsideLighting, createRoadsideLightingPlan } from './roadsideLighting.js?v=track-markings-1&build-489-shared-lamp-plan-1';
import { createOpenWorldRoadsideLampColliders } from './openWorldRoadsideLampCollision.js?v=build-489-roadside-lamp-collisions-1';
import { buildRoadDelineators, createRoadDelineatorPlan } from './roadDelineators.js?v=track-markings-1&build-576-shared-delineator-plan-1';
import { createOpenWorldUtilityLinePlan } from './openWorldUtilityLines.js?v=build-382-roadside-utility-lines-1';
import { buildRoadBarriers, createRoadBarrierPlan } from './openWorldRoadInfrastructure.js?v=full-scale-road-infrastructure-1';
import { createOpenWorldBarrierColliders } from './openWorldBarrierCollision.js?v=road-safety-barrier-colliders-1';
import { createRoadEarthworkPlan, conformRoadEarthworkRibbon } from './openWorldRoadEarthworks.js?v=build-284-terrain-conforming-road-verges-1';
import { createOpenWorldRoadCuttingPlan } from './openWorldRoadCuttings.js?v=build-286-shared-road-cut-profile-1';
import { createRoadCutGeologyPlan } from './roadCutGeology.js?v=build-286-shared-road-cut-profile-1';
import { createRoadDrainagePlan, createRoadDrainageOutletPlan } from './openWorldRoadDrainage.js?v=build-273-culvert-outlet-aprons-1';
import { createRoadDrainageScourChannelPlan } from './openWorldDrainageScour.js?v=build-307-drainage-scour-channels-1';
import { createRoadDrainageSettlingBasinPlan } from './openWorldDrainageSettlingBasins.js?v=build-392-culvert-settling-basins-1';
import { createRoadRunoffPlan } from './openWorldRunoffChannels.js?v=build-274-paired-terrain-conforming-swales-1';
import { createRoadReflectorPlan } from './openWorldRoadReflectors.js?v=full-scale-road-reflectors-1';
import { createOpenWorldRemoteTrailReflectorPlan } from './openWorldRemoteTrailReflectors.js?v=build-593-remote-trail-reflective-delineators-1';
import { createOpenWorldRoadReflectorColliders } from './openWorldRoadReflectorCollision.js?v=build-485-road-delineator-collisions-1';
import { createOpenWorldRoadMarkingPlan } from './openWorldRoadMarkings.js?v=full-scale-road-markings-1';
import { sampleOpenWorldRoadMarkingResponse } from './openWorldRoadMarkingResponse.js?v=weather-responsive-road-markings-1';
import { sampleOpenWorldDriftFx } from './openWorldDriftFx.js?v=surface-aware-drift-effects-1';
import { createNightRoadMarkerPlan, sampleNightRoadMarkerGlow } from './nightRoadMarkers.js?v=night-road-markers-1';
import { createRoadsideLuminairePlan, sampleRoadsideLuminaireState } from './openWorldLuminaires.js?v=cinematic-roadside-lighting-1';
import { createDestinationWindowGlowPlan, sampleDestinationWindowGlow } from './destinationWindowGlow.js?v=destination-window-glow-1';
import { sampleTrafficHeadlightResponse } from './openWorldTrafficLighting.js?v=weather-responsive-traffic-headlights-1';
import { createOpenWorldTrafficPlan,sampleOpenWorldTraffic } from './openWorldTraffic.js?v=progressive-brake-lamps-1';
import { createOpenWorldTrafficColliders } from './openWorldTrafficCollision.js?v=ambient-road-traffic-collision-integration-1';
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
import { createOpenWorldNightMarkerColliders } from './openWorldNightMarkerCollision.js?v=build-487-night-marker-collisions-1';
import { createOpenWorldMountainStreamRockColliders } from './openWorldMountainStreamRockCollision.js?v=build-485-mountain-stream-rock-collisions-1';
import { createOpenWorldMountainStreamBankColliders } from './openWorldMountainStreamBankCollision.js?v=build-577-stream-bank-collision-1';
import { createCollisionSpatialGrid, createCollisionSpatialGridQueryView, getCollisionSpatialGridStats } from './collisionSpatialGrid.js?v=build-577-collision-broadphase-diagnostics-1';
import { createRoadShoulderRumblePlan } from './openWorldRoadShoulders.js?v=full-scale-road-shoulders-1';
import { createEmergencyShoulderPlan } from './openWorldEmergencyShoulders.js?v=full-scale-emergency-shoulders-1';
import { createRoadDirectionGantryPlan } from './openWorldDirectionGantries.js?v=full-scale-direction-gantries-1';
import { createRoadRetainingWallPlan } from './openWorldRetainingWalls.js?v=full-scale-retaining-walls-1';
import { createOpenWorldRetainingWallColliders } from './openWorldRetainingWallCollision.js?v=build-482-retaining-wall-collisions-1';
import { createOpenWorldRoadCutBankColliders } from './openWorldRoadCutBankCollision.js?v=build-483-road-cut-bank-collisions-1';
import { createOpenWorldDrainageHeadwallColliders } from './openWorldDrainageHeadwallCollision.js?v=build-484-drainage-headwall-collisions-1';
import { createLandscapeApronPlan } from './openWorldLandscapeApron.js?v=build-269-district-pads-1';
import { auditOpenWorldRoadGrades } from './openWorldRoadGradeAudit.js?v=authoritative-road-grade-audit-1';
import { auditOpenWorldRoadSurfaceClearance } from './openWorldRoadSurfaceClearanceAudit.js?v=build-532-road-surface-clearance-audit-1';
import { auditOpenWorldRoadCorridors } from './openWorldRoadCorridorAudit.js?v=road-corridor-terrain-profile-audit-1';
import { auditOpenWorldRoadNetwork } from './openWorldRoadNetworkAudit.js?v=regional-road-network-topology-audit-1';
import { createRegionalTerrainLodPlan } from './openWorldTerrainLod.js?v=build-324-terrain-lod-apply-rollback-1';
import { createMspTerrainLodLifecycle } from './mspTerrainLodLifecycle.js?v=build-324-terrain-lod-apply-rollback-1';
import { snapshotOpenWorldTerrainRuntime } from './openWorldTerrainRuntimeTelemetry.js?v=build-290-terrain-morph-normal-telemetry-1';
import { createDistantMountainRangePlan, getDistantMountainHeightRange } from './openWorldDistantMountains.js?v=build-249-low-relief-mountain-height-guard-1';
import { createContinuousMountainBeltPlan, sampleContinuousMountainBeltHeight } from './openWorldMountainBelt.js?v=foothill-transition-1';
import { createMountainRockStrataPlan } from './openWorldMountainRockStrata.js?v=build-348-slope-aware-contact-1';
import { createMountainCliffTransitionPlan } from './openWorldMountainCliffTransitions.js?v=build-348-slope-aware-contact-1';
import { createMountainSurfaceLayerColors } from './openWorldMountainSurfaceLayers.js?v=build-349-slope-altitude-geology-1';
import { createOpenWorldMountainCliffColliders } from './openWorldMountainCliffCollision.js?v=build-480-mountain-cliff-collision-1';
import { createOpenWorldRoadsideColliders } from './openWorldRoadsideCollision.js?v=build-481-roadside-infrastructure-collisions-2';
import { createMountainEcologyPlan } from './openWorldMountainEcology.js?v=build-337-topographic-shelter-ecotones-1';
import { createMountainMeadowPlan } from './openWorldMountainMeadows.js?v=mountain-road-meadow-clearance-1';
import { createMountainBoulderFieldPlan } from './openWorldMountainBoulderFields.js?v=build-393-alpine-boulder-fields-1';
import { createMountainScreePlan } from './openWorldMountainScree.js?v=build-394-alpine-scree-fans-1';
import { createMountainStreamPlan, auditMountainStreamFlow } from './openWorldMountainStreams.js?v=mountain-road-stream-crossings-1';
import { createMountainStreamCrossingPlan } from './openWorldMountainStreamCrossings.js?v=build-308-stone-arch-stream-crossings-1';
import { createMountainStreamDetailPlan } from './openWorldMountainStreamDetails.js?v=build-345-exact-stream-surface-runtime-1';
import { createMountainStreamGravelBarPlan } from './openWorldMountainStreamGravelBars.js?v=build-395-stream-gravel-bars-1';
import { createMountainStreamDriftwoodPlan } from './openWorldMountainStreamDriftwood.js?v=build-396-stream-driftwood-1';
import { createMountainRiparianPlan } from './openWorldMountainRiparian.js?v=build-346-exact-riparian-facets-1';
import { createMountainStreamPoolPlan } from './openWorldMountainStreamPools.js?v=build-345-exact-stream-surface-runtime-1';
import { createMountainPoolWetRockPlan } from './openWorldMountainWetRocks.js?v=build-345-exact-stream-surface-runtime-1';
import { createMountainWaterfallSprayPlan } from './openWorldWaterfallSpray.js?v=waterfall-spray-1';
import { createWaterfallFlowConfig } from './openWorldWaterfallFlow.js?v=waterfall-flow-1';
import { getOpenWorldWaterMaterialProfile } from './openWorldWaterMaterialProfile.js?v=build-536-destination-water-materials-1';
import { getOpenWorldAtmosphereProfile } from './openWorldAtmosphereProfiles.js?v=build-538-destination-atmosphere-1';
import { getOpenWorldMountainProfile } from './openWorldMountainProfiles.js?v=build-539-destination-mountain-geology-1';
import { getOpenWorldMountainEcologyProfile } from './openWorldMountainEcologyProfiles.js?v=build-540-destination-mountain-ecology-1';
import { createMountainPoolRippleConfig } from './openWorldPoolRipples.js?v=mountain-pool-ripples-1';
import { createMountainStreamFlowConfig } from './openWorldStreamFlow.js?v=mountain-stream-flow-1';
import { createOpenWorldRemoteLookoutAccessPads } from './openWorldRemoteLookoutAccessPads.js?v=build-283-terrain-conforming-lookout-aprons-1';
import { createOpenWorldScenicStopColliders } from './openWorldScenicStopCollision.js?v=build-590-nineteen-scenic-collisions-1';
import { createOpenWorldScenicStopTerrainPlan } from './openWorldScenicStopTerrain.js?v=build-282-terrain-conforming-lookout-decks-1';
import { createOpenWorldDiscoveryPlan, findNearbyOpenWorldDiscovery, countOpenWorldDiscoveries } from './openWorldDiscoveries.js?v=build-590-nineteen-open-world-discoveries-1';
import { createOpenWorldDiscoveryLandmarkPlan, buildOpenWorldDiscoveryLandmarks } from './openWorldDiscoveryLandmarks.js?v=physical-discovery-landmarks-1';
import { createOpenWorldDiscoveryLandmarkColliders } from './openWorldDiscoveryLandmarkCollision.js?v=build-590-nineteen-landmark-collisions-1';
import { createDiscoveryLandscapeTransitionPlan, buildDiscoveryLandscapeTransitions } from './openWorldDiscoveryLandscape.js?v=discovery-landscape-transitions-1';
import { createDiscoveryEcologyPlan, buildDiscoveryEcology } from './openWorldDiscoveryEcology.js?v=destination-discovery-ecology-1';
import { createDiscoveryWildlifePlan, buildDiscoveryWildlife } from './openWorldDiscoveryWildlife.js?v=scenic-discovery-wildlife-1';
import { createTrackMarkingPlan } from './trackMarkings.js?v=track-markings-1';
import { createCornerKerbPlan } from './cornerKerbs.js?v=corner-kerbs-1';
import { buildReferenceProps } from './referencePropSystem.js?v=reference-props-3';

const $ = id => document.getElementById(id);
const getGameViewportSize=()=>{const rect=$('game')?.getBoundingClientRect();return {width:Math.max(1,Math.round(rect?.width||document.documentElement.clientWidth||innerWidth)),height:Math.max(1,Math.round(rect?.height||document.documentElement.clientHeight||innerHeight))};};
const v8EngineAudio=createV8EngineAudio();
const gameSfx=createGameSfx();
let lastSfxGear=1,lastSfxHandbrake=false,lastSfxBoost=false,lastSfxDrifting=false,lastSfxImpactCount=0;
let engineAudioEnabled=true,engineAudioVolume=.65;
try{const saved=JSON.parse(localStorage.getItem('macro-drift.engine-audio.v1')||'null');if(saved&&typeof saved==='object'){if(typeof saved.enabled==='boolean')engineAudioEnabled=saved.enabled;if(Number.isFinite(saved.volume))engineAudioVolume=THREE.MathUtils.clamp(saved.volume,0,1);}}catch{}
v8EngineAudio.setEnabled(engineAudioEnabled);v8EngineAudio.setVolume(engineAudioVolume);
function syncEngineAudioControls(){const toggle=$('engineAudioToggle'),slider=$('engineAudioVolume'),output=$('engineAudioVolumeValue');if(toggle){toggle.textContent=engineAudioEnabled?'ON':'OFF';toggle.setAttribute('aria-pressed',String(engineAudioEnabled));}if(slider)slider.value=String(engineAudioVolume);if(output)output.textContent=Math.round(engineAudioVolume*100)+'%';}
function saveEngineAudioPreferences(){try{localStorage.setItem('macro-drift.engine-audio.v1',JSON.stringify({enabled:engineAudioEnabled,volume:engineAudioVolume}));}catch{}v8EngineAudio.setEnabled(engineAudioEnabled);v8EngineAudio.setVolume(engineAudioVolume);syncEngineAudioControls();}
const playerPreferences=loadPlayerPreferences();
// Expanded racing and open-world layouts are kilometre-class; physics bounds must match their world coordinates.
const WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-560,maxX:560,minZ:-560,maxZ:560});
// Free drive is not a closed race circuit: let the player explore well beyond the road network.
const OPEN_WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-5000,maxX:5000,minZ:-5000,maxZ:5000});
const capturePointer=(element,pointerId)=>{try{if(element?.isConnected&&element.setPointerCapture)element.setPointerCapture(pointerId);return true;}catch{return false;}};
const canvas = $('world');
const OPEN_WORLD_DISCOVERY_KEY='macro-drift.open-world-discoveries.v1';
const discoveredOpenWorldIds=new Set();
try{const saved=JSON.parse(localStorage.getItem(OPEN_WORLD_DISCOVERY_KEY)||'[]');if(Array.isArray(saved))for(const id of saved)if(typeof id==='string')discoveredOpenWorldIds.add(id);}catch{}
let discoveryToastTimer=0;

function renderOpenWorldDiscoveryJournal(){
 const entries=$('discoveryJournalEntries'),count=$('discoveryJournalCount');
 if(!entries||!count)return;
 const total=getOpenWorldRuntimeState().discoveries.length;
 const found=countOpenWorldDiscoveries(getOpenWorldRuntimeState().discoveries,[...discoveredOpenWorldIds]);
 count.textContent=found+' OF '+total+' LANDMARKS FOUND · '+(ACTIVE_MAPS[activeMapId]?.name||'OPEN WORLD').toUpperCase();
 entries.replaceChildren();
 for(const point of getOpenWorldRuntimeState().discoveries){
  const unlocked=discoveredOpenWorldIds.has(point.id);
  const card=document.createElement('article');card.className='discovery-journal-entry'+(unlocked?' discovered':' undiscovered');
  const marker=document.createElement('span');marker.className='discovery-journal-marker';marker.textContent=unlocked?'✦':'—';
  const copy=document.createElement('div');copy.className='discovery-journal-copy';
  const title=document.createElement('b');title.textContent=unlocked?point.title:'Uncharted landmark';
  const caption=document.createElement('span');caption.textContent=unlocked?point.caption:'Keep exploring. This place has not been found yet.';
  copy.append(title,caption);card.append(marker,copy);entries.append(card);
 }
 if(!total){const empty=document.createElement('p');empty.className='discovery-journal-empty';empty.textContent='Choose an open-world destination to begin collecting quiet roadside discoveries.';entries.append(empty);}
}
function announceOpenWorldDiscovery(point){
 const toast=$('openWorldDiscoveryToast');if(!toast||!point)return;
 const count=countOpenWorldDiscoveries(getOpenWorldRuntimeState().discoveries,[...discoveredOpenWorldIds]);
 const total=getOpenWorldRuntimeState().discoveries.length;
 $('openWorldDiscoveryEyebrow').textContent='LANDMARK DISCOVERED · '+count+' / '+total;
 $('openWorldDiscoveryTitle').textContent=point.title;
 $('openWorldDiscoveryCaption').textContent=point.caption;
 toast.classList.add('visible');
 clearTimeout(discoveryToastTimer);discoveryToastTimer=setTimeout(()=>toast.classList.remove('visible'),6200);
}
const state = { started:false, steer:0, throttle:0, drift:false, handbrake:false, boostRequested:false, boostActive:false, brake:false, reverse:false, neutral:false, autoSequential:true, manualGear:1, launchControl:false, clutchKick:false, speed:0, yaw:0, rpm:1050, gear:1, charge:0, collisionCount:0, impactSpeed:0, lap:1, checkpoint:0, raceTime:0, finished:false, driveStickInput:{active:false,source:'—',x:0,y:0,throttle:0,reverse:false,steer:0} };
let sessionReason='menu',sessionChangedAt=performance.now();
const sessionDiagnostics=createSessionDiagnostics();
function setDrivingSession(active,reason){state.started=Boolean(active);sessionReason=reason;sessionChangedAt=performance.now();sessionDiagnostics.record(state.started,reason,new Error().stack);}
let runtimeFrameCount=0,runtimePhysicsStepCount=0,lastInputEvent='NONE',lastInputAt=0,lastFrameAt=0,lastPhysicsStepAt=0,lastRuntimeError=null,lastRuntimeErrorStack='',lastMenuExitAction=null,lastMenuPointerType='unknown',lastPauseAction=null,lastPausePointerType='unknown';
const startupDiagnostics=createStartupDiagnostics();
const pageLifecycleDiagnostics=createPageLifecycleDiagnostics();
try{const storage=window.localStorage;storage?.removeItem('macro-drift.qa-fleet-checkpoint.v1');storage?.removeItem('macro-drift.qa-fleet-checkpoint.v1.previous');}catch{}
pageLifecycleDiagnostics.bind({windowRef:window,documentRef:document});
const garageVisibilityDiagnostics=createGarageVisibilityDiagnostics({studio:document.getElementById('garageStudio'),menu:document.getElementById('menu'),documentRef:document,getComputedStyleRef:globalThis.getComputedStyle});
addEventListener('error',event=>{lastRuntimeError=String(event.message||event.error?.message||'window error');lastRuntimeErrorStack=String(event.error?.stack||'');});
addEventListener('unhandledrejection',event=>{lastRuntimeError=String(event.reason?.message||event.reason||'unhandled rejection');lastRuntimeErrorStack=String(event.reason?.stack||'');});
window.__macroDriftRuntime={snapshot:()=>{const physics={x:engine.x,z:engine.z},rendered=car?{x:car.position.x,y:car.position.y,z:car.position.z}:null,view=camera?{x:camera.position.x,y:camera.position.y,z:camera.position.z,targetX:camera.getWorldDirection(new THREE.Vector3()).x,targetY:camera.getWorldDirection(new THREE.Vector3()).y,targetZ:camera.getWorldDirection(new THREE.Vector3()).z}:null;return {deviceClass:{platform:navigator.platform,mobileGraphics,pcGraphicsDevice,maxTouchPoints:navigator.maxTouchPoints},mobileQuality:{tier:mobilePerformanceState.qualityTier,renderScale:mobilePerformanceState.scale,averageFrameMs:Number(mobilePerformanceState.averageFrameMs.toFixed(1))},pcPerformance:snapshotPCPerformanceTelemetry({gpuTimer:pcGpuFrameTimer,resolutionState:pcResolutionState,renderer,profile:pcGraphicsProfile}),pcGpuTiming:pcGpuFrameTimer?.getStats?.()??null,renderDiagnostics:{webglContextLost:!!renderer?.getContext?.()?.isContextLost?.(),canvasWidth:canvas?.width??0,canvasHeight:canvas?.height??0,canvasClientWidth:canvas?.clientWidth??0,canvasClientHeight:canvas?.clientHeight??0,rendererPixelRatio:renderer?.getPixelRatio?.()??0,rendererInfo:renderer?.info?{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures}:null},terrainLod:snapshotOpenWorldTerrainRuntime({plan:getOpenWorldRuntimeState().terrainLod,meshes:getOpenWorldRuntimeState().terrainLodMeshes,mapId:activeMapId,buildBudget:OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET}),terrainChunkLifecycle:getOpenWorldRuntimeState().terrainLifecycle?.snapshot?.()??null,collisionBroadphase:getCollisionSpatialGridStats(OPEN_WORLD_COLLISION_QUERY.spatialGrid),roadSurfaceClearanceAudit:getOpenWorldRuntimeState().roadSurfaceReport,roadGraph:getOpenWorldRuntimeState().roadGraph?.snapshot??null,roadGraphBuildMs:getOpenWorldRuntimeState().roadGraphBuildMs,vegetationVisibility:snapshotOpenWorldVegetationVisibility(getWorldEnvironmentState('vegetationVisibility')),started:state.started,paused:!!state.paused,vehicleAsset:car?{status:car.userData.referenceModelStatus||null,fallbackReason:car.userData.referenceModelFallbackReason||null,error:car.userData.referenceModelError||null,diagnostics:car.userData.referenceModelDiagnostics||null,dimensions:car.userData.referenceModelDimensions||null,loaded:car.userData.referenceModelLoaded===true,selectedVehicleId}:null,worldReadiness:{...getWorldReadinessSnapshot({worldReady,scene,renderer,car,clock}),stage:worldInitializationStage,bootError:worldInitializationError?String(worldInitializationError.message||worldInitializationError):null,bootErrorStack:worldInitializationError?String(worldInitializationError.stack||''):null},sessionReason,sessionChangedAt,frames:runtimeFrameCount,physicsSteps:runtimePhysicsStepCount,lastFrameAt,lastPhysicsStepAt,lastRuntimeError,lastRuntimeErrorStack,lastMenuExitAction,lastMenuPointerType,startup:startupDiagnostics.snapshot(),pageLifecycle:pageLifecycleDiagnostics.snapshot(),garage:(()=>{const categories=['bodyKit','engine','frontAero','rearWing','exhaust','tires','wheels','suspension','brakes','finish','rollCage'];const controls=categories.map(category=>{const node=$('mod-'+category);return [category,{exists:!!node,optionCount:node?.options?.length??0,value:node?.value??null,hidden:!!node?.closest('[data-tune-group]')?.classList.contains('tune-hidden'),disabled:!!node?.disabled}];});const studio=$('garageStudio'),menu=$('menu');const renderState=snapshotGarageRenderState({car,rig:garageDisplayRig,studio,menu,camera,THREE});return {selectedVehicleId,selectedVehicleName:VEHICLES[selectedVehicleId]?.name||null,originalModelStatus:car?.userData?.referenceModelStatus||null,originalModelLoaded:car?.userData?.referenceModelLoaded===true,originalModelFallbackReason:car?.userData?.referenceModelFallbackReason||null,...renderState,visibilityTransitions:garageVisibilityDiagnostics.snapshot(),activeTuneTab:document.querySelector('[data-tune-tab].active')?.dataset.tuneTab||null,catalogOptions:Object.fromEntries(categories.map(category=>[category,modSystem.getPartOptions(category).length])),controls:Object.fromEntries(controls),activeBuild:{...activeBuild}};})(),sessionTransitions:sessionDiagnostics.snapshot(),stick:{...state.driveStickInput},inputSource:state.driveStickInput?.source||'—',inputActive:!!state.driveStickInput?.active,throttle:state.throttle,brake:state.brake,reverse:state.reverse,steer:state.steer,handbrake:state.handbrake,boostRequested:state.boostRequested,boostActive:state.boostActive,boostCharge:state.charge,speed:state.speed,speedKmh:state.speed*3.6,cameraMode:raceCameraMode,physicsPosition:physics,renderedCarPosition:rendered,physicsRenderError:rendered?Math.hypot(rendered.x-physics.x,rendered.z-physics.z):null,camera:view,lastInputEvent,lastInputAt,}}};

let pcGpuFrameTimer=null,pcResolutionState=createPCResolutionState({basePixelRatio:Math.min(devicePixelRatio||1,pcGraphicsProfile.maxPixelRatio)}),pcAppliedResolutionScale=1;




let pcVehicleReflectionProfile=getPCVehicleReflectionProfile(pcGraphicsProfile.id);
let scene, camera, renderer, car, garageDisplayRig=null, garageTurntable=null, wheels=[], windupKey, clock, latestSim=null, engine=new MacroDriftEngine(), tiltZero=null, motionReady=false, steeringMode=playerPreferences.steeringMode, steeringPointer=null, steeringSensitivity=playerPreferences.steeringSensitivity;
let worldInitializationStage='not-started',worldInitializationError=null,worldReady=false,launchControlsBound=false;
let lastSpeedBlurIntensity=-1;



function addOpenWorldVegetationBatch(mesh,cell,{cellSize=500,enterDistance=1800,exitDistance=enterDistance*1.12,farDensityRatio=null,minFarInstances=null,detailDistance=null,detailExitDistance=null,proxyGeometry=null}={}){
  const lodProfile=getOpenWorldVegetationLodProfile(activeMapId,{pc:pcGraphicsDevice});
  farDensityRatio??=lodProfile.farDensityRatio;minFarInstances??=lodProfile.minFarInstances;
  detailDistance??=Math.min(2200,Math.max(600,enterDistance*.42*lodProfile.detailDistanceScale));
  detailExitDistance??=detailDistance*1.15;
  let proxyMesh=null;
  if(mesh.isInstancedMesh&&mesh.count>minFarInstances){
    const indices=createOpenWorldInstanceLodPlan(mesh.count,{ratio:farDensityRatio,minInstances:minFarInstances});
    if(indices.length<mesh.count){
      proxyMesh=new THREE.InstancedMesh(proxyGeometry||mesh.geometry,mesh.material,indices.length);
      const matrix=new THREE.Matrix4(),color=new THREE.Color();
      indices.forEach((sourceIndex,index)=>{
        mesh.getMatrixAt(sourceIndex,matrix);proxyMesh.setMatrixAt(index,matrix);
        if(mesh.instanceColor){mesh.getColorAt(sourceIndex,color);proxyMesh.setColorAt(index,color);}
      });
      proxyMesh.instanceMatrix.needsUpdate=true;
      if(proxyMesh.instanceColor)proxyMesh.instanceColor.needsUpdate=true;
      proxyMesh.name=(mesh.name||'open-world-instance-batch')+'-far-density-lod';
      proxyMesh.castShadow=false;proxyMesh.receiveShadow=false;proxyMesh.computeBoundingSphere();proxyMesh.visible=false;
      scene.add(proxyMesh);
    }
  }
  if(proxyMesh){
    installOpenWorldVegetationLodFade(mesh.material);
    bindOpenWorldVegetationLodFade(mesh,{role:'detail'});
    bindOpenWorldVegetationLodFade(proxyMesh,{role:'proxy'});
  }
  const batch=createOpenWorldVisibilityBatch(mesh,cell,{cellSize,enterDistance,exitDistance,proxyMesh,detailDistance,detailExitDistance});
  getWorldEnvironmentState('vegetationVisibility')?.batches.push(batch);
  scene.add(mesh);
  return mesh;
}
const foliageSunDirection=new THREE.Vector3();

const ORIGINAL_VEHICLE_IDS=Object.freeze(['timeAttack','outlaw','kei','jdm']);
let selectedVehicleId=ORIGINAL_VEHICLE_IDS.includes(playerPreferences.vehicle)?playerPreferences.vehicle:'timeAttack';
let stuntRamp=null,stuntRamps=[];

let activeMapId=ACTIVE_MAPS[playerPreferences.map]?playerPreferences.map:Object.keys(ACTIVE_MAPS)[0];
let builtWorldMapId=null;
const OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET=Object.freeze({maxBuilds:2,maxBuildBytes:4718592,maxTransientGeometryBytes:67108864,maxMillisecondsPerTick:3});
let activeWorldRuntimeBundle=null;


const destinationLoopGateDetector=createDestinationLoopGateDetector();
let lastDestinationLoopGateEvent=null;
const OPEN_WORLD_MAP_AUDIT_HISTORY_KEY='macro-drift.open-world-map-audits.v1';
let openWorldMapAuditHistory={};
try{const saved=JSON.parse(localStorage.getItem(OPEN_WORLD_MAP_AUDIT_HISTORY_KEY)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))openWorldMapAuditHistory=saved;}catch{}

function persistOpenWorldMapAudits(){if(!getOpenWorldRuntimeState().auditMapId)return;const audits={roadGradeAudit:getOpenWorldRuntimeState().roadGradeReport,roadNetworkAudit:getOpenWorldRuntimeState().roadNetworkReport,roadCorridorAudit:getOpenWorldRuntimeState().roadCorridorReport,roadSurfaceClearanceAudit:getOpenWorldRuntimeState().roadSurfaceReport,waterNetworkAudit:getOpenWorldRuntimeState().waterNetworkReport};if(!Object.values(audits).some(Boolean))return;openWorldMapAuditHistory={...openWorldMapAuditHistory,[getOpenWorldRuntimeState().auditMapId]:audits};try{localStorage.setItem(OPEN_WORLD_MAP_AUDIT_HISTORY_KEY,JSON.stringify(openWorldMapAuditHistory));}catch{}}
const OPEN_WORLD_COLLISION_QUERY={spatialGrid:null,dynamicSegments:[],dynamicCircles:[]};

let raceCameraMode=CAMERA_IDS.includes(playerPreferences.camera)?playerPreferences.camera:'chase';
const gamepadController=createGamepadController({onAction:action=>{if(action==='pause'&&state.started)togglePause({source:'gamepad'});else if(action==='camera')setRaceCameraMode(CAMERA_IDS[(CAMERA_IDS.indexOf(raceCameraMode)+1)%CAMERA_IDS.length]);else if((action==='shiftUp'||action==='shiftDown')&&state.started&&!photoMode&&!(activeGameMode==='race'&&raceCountdown>0))shiftGear(action==='shiftUp'?1:-1);}});
let cameraTransition=null,lastRaceCameraPose=null;
let photoMode=false,photoYaw=0,photoPitch=0,photoSpeed=28,photoDrag=null,photoLensMm=35,photoRollDegrees=0,photoSunHour=null,photoOriginalFov=68;
const keys=new Set();
const photoMoveKeys=new Set();
const cameraControllers={chase:new DynamicChaseCamera(),cockpit:new CockpitPOVCamera(),cinematic:new AdaptiveCinematicDirector(),action:new AdaptiveActionDirector()};
let activeGameMode=playerPreferences.gameMode||'openWorld';
const HUD_OPTION_DEFAULTS=Object.freeze({raceHeader:false,trackMap:false,rearMirror:false,telemetry:false,driftCallout:false,carSwitcher:false,instructions:false,speedMeta:false,gearMode:false,reverse:false});
let hudOptions={...HUD_OPTION_DEFAULTS};
try{const saved=JSON.parse(localStorage.getItem('macro-drift.hud-options.v1')||'{}');for(const key of Object.keys(HUD_OPTION_DEFAULTS))if(typeof saved[key]==='boolean')hudOptions[key]=saved[key];}catch{}
function applyHudOptions(){
 const hud=$('hud');if(!hud)return;
 for(const [key,value] of Object.entries(hudOptions))hud.classList.toggle('hud-show-'+key,value);
 document.querySelectorAll('[data-hud-option]').forEach(input=>{input.checked=!!hudOptions[input.dataset.hudOption];});
}
function setHudOption(key,value){
 if(!(key in HUD_OPTION_DEFAULTS))return;
 hudOptions[key]=!!value;
 try{localStorage.setItem('macro-drift.hud-options.v1',JSON.stringify(hudOptions));}catch{}
 applyHudOptions();
}
const persistPreferences=patch=>savePlayerPreferences(patch);
const TIRE_TREAD_PATTERN_IDS=Object.freeze(['road','allTerrain','mudTerrain','snowTerrain']);
let selectedTirePressureSetup=normalizeTirePressureSetup();
try{const saved=JSON.parse(localStorage.getItem('macro-drift.tire-pressure-setup.v1')||'null');if(saved&&typeof saved==='object')selectedTirePressureSetup=normalizeTirePressureSetup(saved);}catch{}

let selectedTireTreadPattern='allTerrain';
try{const saved=localStorage.getItem('macro-drift.tire-tread-pattern.v1');if(TIRE_TREAD_PATTERN_IDS.includes(saved))selectedTireTreadPattern=saved;}catch{}
const modSystem=new ApexModSystem(selectedVehicleId);
let activeBuild=modSystem.defaultBuild(),modResult=modSystem.validateAndOptimise(activeBuild);
engine=new MacroDriftEngine({...modSystem.getEngineConfig(modResult),tirePressures:[...selectedTirePressureSetup.wheelPressures]});engine.config.tireTreadPattern=selectedTireTreadPattern;
let raceCountdown=0,raceGoTimer=0,routeProgressIndex=0,raceFinishArmed=false,racePreviousPosition=null,menuReturnToRace=false,trackMapRefresh=0,garageStatsRefresh=0,garageSaveRefresh=0;
let START_POS=new THREE.Vector3(), routeCheckpoints=[], TRACK_COLLIDERS={segments:[],circles:[]}, startYaw=-Math.PI/2;
const rivalDrivers=[];
let dynamicDominoes=[];
let skidMarkMesh=null,skidMarkIndex=0,skidMarkClock=0;
let driftSparks=null,sparkClock=0;
const sparkCapacity=36,sparkTransform=new THREE.Object3D();
const skidMarkCapacity=600,skidMarkTransform=new THREE.Object3D();
const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
// Lightweight procedural PBR maps: generated locally, no external downloads.
// The same texture families are shared across meshes to keep draw calls and GPU memory bounded.
function makeSurfaceMap(kind){
  const size=SURFACE_TEXTURE_SIZE,detailDensity=(size/256)**2;
  const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.scale(size/256,size/256);
  const palettes={
    carbon:['#151719','#292d30'],rubber:['#191a1b','#303234'],
    brushed:['#777d80','#9ba0a2'],wood:['#68482f','#98704a'],
    asphalt:['#b8babb','#d0d1d1'],grass:['#b8c6aa','#d2ddc3'],
    dirt:['#b9a58b','#d5c1a2'],gravel:['#aeb0aa','#d0cfc6'],rock:['#a6a7a3','#c9c7bf'],sand:['#c5b18a','#e2d0a8'],mud:['#958a7b','#b6aa98'],snow:['#d9e0e1','#f0f3f2'],concrete:['#b6b8b5','#d0d1ce'],paper:['#d8d1bf','#f0e9d8'],
    cloth:['#dce0d8','#f2eee3'],cardboard:['#ad8052','#d0ad7d'],
    plastic:['#b7b9b6','#d7d8d4'],paint:['#b8b8b8','#d0d0d0']
  };
  const colors=palettes[kind]||palettes.paint;
  ctx.fillStyle=colors[0];ctx.fillRect(0,0,256,256);
  let seed=kind.split('').reduce((n,c)=>n+c.charCodeAt(0),17);
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  if(kind==='cloth'){
    // Fine woven gingham: alternating muted blue-grey and warm ivory checks,
    // with thread-level warp/weft detail so fabric reads naturally at road scale.
    const cell=32;
    for(let y=0;y<256;y+=cell)for(let x=0;x<256;x+=cell){
      ctx.fillStyle=((x/cell+y/cell)%2===0?'#718c98':'#e8e2d5');
      ctx.fillRect(x,y,cell,cell);
    }
    for(let y=0;y<256;y+=3){
      ctx.strokeStyle=y%6===0?'rgba(255,255,255,.22)':'rgba(48,58,61,.10)';
      ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(256,y+.5);ctx.stroke();
    }
    for(let x=0;x<256;x+=3){
      ctx.strokeStyle=x%6===0?'rgba(255,255,255,.18)':'rgba(48,58,61,.08)';
      ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,256);ctx.stroke();
    }
    for(let i=0;i<Math.round(900*detailDensity);i++){
      ctx.strokeStyle=rand()>.5?'rgba(255,255,255,.18)':'rgba(45,54,58,.10)';
      const x=rand()*256,y=rand()*256;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1+rand()*4,y+(rand()-.5)*.7);ctx.stroke();
    }
  }else if(kind==='cardboard'){
    // Kraft board fibres, faint pressed lines and irregular flecks.
    for(let i=0;i<Math.round(2600*detailDensity);i++){
      const v=rand();ctx.fillStyle=v>.5?'rgba(255,245,220,.16)':'rgba(74,48,25,.12)';
      ctx.fillRect(rand()*256,rand()*256,1+rand()*3,.5+rand()*1.4);
    }
    for(let y=0;y<256;y+=16){
      ctx.strokeStyle='rgba(92,62,35,.075)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(0,y+rand()*2);ctx.lineTo(256,y+rand()*2);ctx.stroke();
    }
    for(let i=0;i<Math.round(22*detailDensity);i++){
      const x=rand()*256,y=rand()*256;
      ctx.strokeStyle='rgba(255,239,207,.13)';ctx.lineWidth=.6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12+rand()*24,y+(rand()-.5)*2);ctx.stroke();
    }
  }else if(kind==='carbon'){
    for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=8){
      ctx.fillStyle=((x/8+y/8)%2?'#34383a':'#202326');ctx.fillRect(x,y,8,8);
      ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(x+1,y+1,5,1);ctx.fillRect(x+1,y+1,1,5);
    }
  }else if(kind==='rubber'){
    for(let y=-16;y<280;y+=22){ctx.save();ctx.translate(128,y);ctx.rotate(-.28);ctx.fillStyle='#090a0b';for(let x=-170;x<180;x+=28)ctx.fillRect(x,0,15,9);ctx.restore();}
    for(let i=0;i<Math.round(950*detailDensity);i++){const v=rand();ctx.fillStyle=v>.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)';ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
  }else if(kind==='brushed'){
    for(let i=0;i<Math.round(500*detailDensity);i++){ctx.strokeStyle=rand()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.12)';ctx.lineWidth=rand()*1.1;const y=rand()*256;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y+(rand()-.5)*2);ctx.stroke();}
  }else if(kind==='wood'){
    // Plank-aware oak grain: long flowing fibres, darker growth rings,
    // subtle board joints, pores and small knots rather than a flat noise tile.
    const plank=64;
    for(let y=0;y<256;y+=plank){
      ctx.fillStyle=y%128===0?'rgba(31,18,11,.10)':'rgba(225,190,143,.055)';
      ctx.fillRect(0,y,256,plank);
      ctx.strokeStyle='rgba(28,17,10,.34)';ctx.lineWidth=1.15;
      ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(256,y+.5);ctx.stroke();
      ctx.strokeStyle='rgba(235,205,165,.18)';ctx.beginPath();ctx.moveTo(0,y+2);ctx.lineTo(256,y+2);ctx.stroke();
    }
    // Staggered board-end joints break the texture into believable oak planks.
    for(let row=0;row<4;row++){
      const y=row*plank,offset=row%2?38:0;
      for(let joint=0;joint<2;joint++){
        const x=(offset+joint*128+96)%256;
        ctx.fillStyle='rgba(25,14,8,.30)';ctx.fillRect(x,y+3,1.15,plank-6);
        ctx.fillStyle='rgba(238,207,164,.16)';ctx.fillRect(x+1.2,y+4,.8,plank-8);
        ctx.strokeStyle='rgba(36,22,13,.20)';ctx.lineWidth=.55;
        ctx.beginPath();ctx.moveTo(x-2,y+plank*.5);ctx.lineTo(x+3,y+plank*.5+1.5);ctx.stroke();
      }
      ctx.strokeStyle='rgba(239,208,166,.11)';ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(0,y+4);ctx.lineTo(256,y+4);ctx.stroke();
    }
    for(let i=0;i<Math.round(118*detailDensity);i++){
      const y=rand()*256,x0=rand()*256,amp=.5+rand()*2.2,freq=.012+rand()*.035;
      ctx.strokeStyle=rand()>.5?'rgba(35,19,10,.24)':'rgba(226,185,132,.20)';
      ctx.lineWidth=.35+rand()*1.35;ctx.beginPath();
      for(let x=0;x<=256;x+=8){
        const yy=y+Math.sin(x*freq+i*1.7)*amp+Math.sin(x*.009+i)*amp*.45;
        if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
      }
      ctx.stroke();
    }
    for(let i=0;i<Math.round(10*detailDensity);i++){
      const x=rand()*256,y=rand()*256,rx=3+rand()*8,ry=1+rand()*2.5;
      for(let ring=0;ring<3;ring++){
        ctx.strokeStyle=ring===0?'rgba(29,16,9,.42)':'rgba(218,177,124,.24)';
        ctx.lineWidth=ring===0?.9:.65;ctx.beginPath();
        ctx.ellipse(x,y,rx+ring*2.1,ry+ring*.85,(rand()-.5)*.12,0,Math.PI*2);ctx.stroke();
      }
    }
    for(let i=0;i<Math.round(1700*detailDensity);i++){
      const v=rand();ctx.fillStyle=v>.52?'rgba(240,211,170,.11)':'rgba(24,14,8,.13)';
      const x=rand()*256,y=rand()*256;ctx.fillRect(x,y,.5+rand()*1.2,.5+rand()*1.2);
    }
  }else{
    for(let i=0;i<Math.round(2600*detailDensity);i++){const v=rand();ctx.fillStyle=v>.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.07)';ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
    if(kind==='grass')for(let i=0;i<Math.round(1800*detailDensity);i++){const x=rand()*256,y=rand()*256;ctx.strokeStyle=rand()>.5?'rgba(142,164,91,.32)':'rgba(17,35,18,.30)';ctx.lineWidth=.55+rand()*.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.5)*3,y-2-rand()*5);ctx.stroke();}
    if(kind==='dirt')for(let i=0;i<Math.round(900*detailDensity);i++){ctx.fillStyle=rand()>.5?'rgba(191,155,104,.12)':'rgba(25,18,12,.16)';ctx.beginPath();ctx.arc(rand()*256,rand()*256,.35+rand()*1.3,0,Math.PI*2);ctx.fill();}
    if(kind==='asphalt'){
      for(let i=0;i<Math.round(120*detailDensity);i++){ctx.fillStyle='rgba(20,20,20,.16)';ctx.beginPath();ctx.arc(rand()*256,rand()*256,rand()*1.6,0,Math.PI*2);ctx.fill();}
      for(let i=0;i<Math.round(34*detailDensity);i++){const x=rand()*256,y=rand()*256;ctx.strokeStyle='rgba(255,255,255,.09)';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rand()*7,y+(rand()-.5)*2);ctx.stroke();}
    }
    if(kind==='gravel'||kind==='rock'){
      for(let i=0;i<Math.round((kind==='gravel'?520:260)*detailDensity);i++){const x=rand()*256,y=rand()*256,rx=.6+rand()*(kind==='gravel'?2.8:5.8),ry=rx*(.55+rand()*.65);ctx.fillStyle=rand()>.5?'rgba(255,255,255,.17)':'rgba(25,25,23,.16)';ctx.beginPath();ctx.ellipse(x,y,rx,ry,rand()*Math.PI,0,Math.PI*2);ctx.fill();}
      if(kind==='rock')for(let i=0;i<Math.round(38*detailDensity);i++){const x=rand()*256,y=rand()*256;ctx.strokeStyle='rgba(35,34,31,.18)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.5)*20,y+3+rand()*18);ctx.stroke();}
    }
    if(kind==='sand')for(let i=0;i<Math.round(48*detailDensity);i++){const y=rand()*256;ctx.strokeStyle=rand()>.5?'rgba(255,255,255,.14)':'rgba(75,58,35,.08)';ctx.lineWidth=.5+rand()*.8;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(72,y-3,172,y+4,256,y+(rand()-.5)*5);ctx.stroke();}
    if(kind==='mud')for(let i=0;i<Math.round(180*detailDensity);i++){const x=rand()*256,y=rand()*256;ctx.fillStyle=rand()>.5?'rgba(255,255,255,.12)':'rgba(25,17,12,.13)';ctx.beginPath();ctx.ellipse(x,y,1+rand()*5,.6+rand()*2,rand()*Math.PI,0,Math.PI*2);ctx.fill();}
    if(kind==='snow')for(let i=0;i<Math.round(420*detailDensity);i++){const x=rand()*256,y=rand()*256;ctx.fillStyle=rand()>.5?'rgba(255,255,255,.18)':'rgba(105,120,128,.09)';ctx.beginPath();ctx.arc(x,y,.25+rand()*.9,0,Math.PI*2);ctx.fill();}
    if(kind==='concrete')for(let i=0;i<Math.round(700*detailDensity);i++){ctx.fillStyle=rand()>.5?'rgba(255,255,255,.12)':'rgba(35,38,39,.1)';ctx.fillRect(rand()*256,rand()*256,.5+rand()*1.5,.5+rand()*1.5);}
    if(kind==='paper')for(let y=20;y<256;y+=32){ctx.strokeStyle='rgba(90,120,150,.12)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();}
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(renderer?.capabilities?.getMaxAnisotropy?.()||4,8);
  return texture;
}
let surfaceMaps=null,surfaceDetailMaps=null;
const PBR_ALBEDO_KINDS=new Set(['carbon','rubber','brushed','wood','asphalt','grass','dirt','gravel','rock','sand','mud','snow','concrete','cloth','cardboard','paint']);
const SURFACE_TEXTURE_KINDS=['carbon','rubber','brushed','wood','asphalt','grass','dirt','gravel','rock','sand','mud','snow','concrete','paper','cloth','cardboard','plastic','paint'];
function getSurfaceMaps(){
  if(!surfaceMaps)surfaceMaps=Object.fromEntries(SURFACE_TEXTURE_KINDS.map(kind=>[kind,makeSurfaceMap(kind)]));
  return surfaceMaps;
}
function createSurfaceDetailMaps(kind){
  if(!surfaceDetailMaps)surfaceDetailMaps={};
  if(surfaceDetailMaps[kind])return surfaceDetailMaps[kind];
  const profile=getPbrSurfaceProfile(kind),source=getSurfaceMaps()[kind]?.image;
  if(!source)return {normalMap:null,roughnessMap:null};
  const size=source.width||256,sourceCanvas=document.createElement('canvas');sourceCanvas.width=sourceCanvas.height=size;
  const sourceContext=sourceCanvas.getContext('2d',{willReadFrequently:true});sourceContext.drawImage(source,0,0,size,size);
  const pixels=sourceContext.getImageData(0,0,size,size).data;
  const luminance=(x,y)=>{const i=((y+size)%size*size+(x+size)%size)*4;return (pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255;};
  const normalCanvas=document.createElement('canvas');normalCanvas.width=normalCanvas.height=size;
  const normalContext=normalCanvas.getContext('2d'),normalImage=normalContext.createImageData(size,size);
  const roughCanvas=document.createElement('canvas');roughCanvas.width=roughCanvas.height=size;
  const roughContext=roughCanvas.getContext('2d'),roughImage=roughContext.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const index=(y*size+x)*4,dx=(luminance(x+1,y)-luminance(x-1,y))*profile.normalStrength*2.4,dy=(luminance(x,y+1)-luminance(x,y-1))*profile.normalStrength*2.4;
    const inv=1/Math.hypot(dx,dy,1);
    normalImage.data[index]=Math.round((-.5*dx*inv+.5)*255);
    normalImage.data[index+1]=Math.round((-.5*dy*inv+.5)*255);
    normalImage.data[index+2]=Math.round((inv+.5)*255);
    normalImage.data[index+3]=255;
    const value=Math.max(0,Math.min(1,profile.roughness+(luminance(x,y)-.5)*profile.roughnessVariation));
    const channel=Math.round(value*255);roughImage.data[index]=roughImage.data[index+1]=roughImage.data[index+2]=channel;roughImage.data[index+3]=255;
  }
  normalContext.putImageData(normalImage,0,0);roughContext.putImageData(roughImage,0,0);
  const textureFromCanvas=(canvas,colorSpace)=>{const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=colorSpace;texture.anisotropy=Math.min(renderer?.capabilities?.getMaxAnisotropy?.()||4,8);return texture;};
  surfaceDetailMaps[kind]={normalMap:textureFromCanvas(normalCanvas,THREE.NoColorSpace),roughnessMap:textureFromCanvas(roughCanvas,THREE.NoColorSpace)};
  return surfaceDetailMaps[kind];
}
function setSurfaceRepeat(kind,x,y=x){
  const map=getSurfaceMaps()[kind],detail=createSurfaceDetailMaps(kind);
  if(map)map.repeat.set(x,y);
  detail.normalMap?.repeat.set(x,y);detail.roughnessMap?.repeat.set(x,y);
}
function texturedMaterial(color,kind,roughness,metalness,options={}){
  const maps=getSurfaceMaps(),map=maps[kind],profile=getPbrSurfaceProfile(kind),detail=createSurfaceDetailMaps(kind);
  const material=new THREE.MeshStandardMaterial({color,map:PBR_ALBEDO_KINDS.has(kind)?map:null,
    roughness,metalness,normalMap:detail.normalMap,normalScale:new THREE.Vector2(1,1),
    roughnessMap:detail.roughnessMap,...options});
  return material;
}
// Static box scenery uses one unit cube and one InstancedMesh per
// parent/material pair. Per-instance transforms preserve each box's size,
// position and rotation while submitting a single draw call per batch.
const boxBatches=new Map();
const unitBoxGeometry=new THREE.BoxGeometry(1,1,1);
const boxTransform=new THREE.Object3D();
let sceneryPlacement=false,sceneryRoute=[],sceneryLaneWidth=0;
function sceneryOverlapsDriveLine(x,z,w,d){
  const clearance=sceneryLaneWidth*.5+Math.min(4,Math.max(.9,Math.hypot(w,d)*.18));
  for(let i=0;i<sceneryRoute.length;i++){
    const a=sceneryRoute[i],b=sceneryRoute[(i+1)%sceneryRoute.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
    const t=l2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)):0;
    if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<clearance)return true;
  }
  return false;
}
const boxMaterialCache=new Map();
function addBox(parent,w,h,d,material,x,y,z,rx=0,ry=0,rz=0){
  // Coordinates are already converted by addSceneryBox; never scale here.
  // This keeps drive-line clearance checks in the same world-space coordinate system.
  // Landmark set dressing is automatically kept outside the drivable corridor.
  if(sceneryPlacement&&parent===scene&&sceneryOverlapsDriveLine(x,z,w,d))return;
  // Canonicalise identical static-box finishes so repeated props share one batch.
  const signature=getStaticBoxMaterialSignature(material);
  let shared=boxMaterialCache.get(signature);
  if(!shared){shared=material;boxMaterialCache.set(signature,shared);}
  material=shared;
  const key=[parent.uuid,material.uuid].join(':');
  let batch=boxBatches.get(key);
  if(!batch){batch={parent,material,boxes:[]};boxBatches.set(key,batch);}
  batch.boxes.push({w,h,d,x,y,z,rx,ry,rz});
}
function flushBoxBatches(){
  for(const batch of boxBatches.values()){
    const mesh=new THREE.InstancedMesh(unitBoxGeometry,batch.material,batch.boxes.length);
    mesh.name='static-box-batch';
    // Static desk/track batches keep receiving the key light's shadow, but do
    // not enter the directional-light shadow pass. The moving player and rival
    // still cast dynamic shadows onto the world and each other.
    mesh.castShadow=batch.parent!==scene;mesh.receiveShadow=true;mesh.frustumCulled=true;
    batch.boxes.forEach((box,index)=>{
      boxTransform.position.set(box.x,box.y,box.z);
      boxTransform.rotation.set(box.rx,box.ry,box.rz);
      boxTransform.scale.set(box.w,box.h,box.d);
      boxTransform.updateMatrix();
      mesh.setMatrixAt(index,boxTransform.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
    mesh.computeBoundingSphere();
    batch.parent.add(mesh);
  }
  boxBatches.clear();
}
const VEHICLES=Object.freeze({
  timeAttack:{name:'TIME-ATTACK HOT HATCH',subtitle:'GUNMETAL / CARBON / ORANGE',body:0x45494c,accent:0xe66a32,roof:0x282c30,roughness:.38,metalness:.82,clearcoat:1,coatRoughness:.14,tire:0x101112,wheel:0x202428,style:'turbofan'},
  outlaw:{name:'TWIN-TURBO OUTLAW',subtitle:'SATIN OLIVE / BURNT TITANIUM',body:0x62654a,accent:0x8f9670,roof:0x383a2d,roughness:.7,metalness:.28,clearcoat:.28,coatRoughness:.42,tire:0x0b0c0c,wheel:0x242522,style:'slick'},
  kei:{name:'KEI DRIFT TRUCK',subtitle:'VERMILION / CREAM / COPPER',body:0xb9362b,accent:0xe7d9bd,roof:0xe7d9bd,roughness:.32,metalness:.38,clearcoat:.94,coatRoughness:.17,tire:0x101010,wheel:0x272522,style:'mesh'},
  jdm:{name:'90s JDM DRIFT COUPE',subtitle:'MIDNIGHT PURPLE / GOLD',body:0x30213e,accent:0xb48a43,roof:0x1b1a20,roughness:.3,metalness:.76,clearcoat:1,coatRoughness:.12,tire:0x0c0c0e,wheel:0xb18a43,style:'six-spoke'}
});
const garageVehicleIds=Object.keys(VEHICLES);
const garageSave=loadGarageSave(undefined,garageVehicleIds,Object.fromEntries(garageVehicleIds.map(id=>[id,modSystem.defaultBuild(id)])));
const savedVehicleBuilds=Object.fromEntries(garageVehicleIds.map(id=>[id,{...garageSave[id].build}]));
const savedTireConditions=Object.fromEntries(garageVehicleIds.map(id=>[id,[...garageSave[id].tireCondition]]));
const savedTireTemperatures=Object.fromEntries(garageVehicleIds.map(id=>[id,[...garageSave[id].tireTemperature]]));
activeBuild={...savedVehicleBuilds[selectedVehicleId]};modResult=modSystem.validateAndOptimise(activeBuild,true);activeBuild={...modResult.state};engine.config={...engine.config,...modSystem.getEngineConfig(modResult)};engine.tireCondition=[...savedTireConditions[selectedVehicleId]];engine.tireTemperature=[...garageSave[selectedVehicleId].tireTemperature];
function saveGarageProgress(){savedVehicleBuilds[selectedVehicleId]={...activeBuild};savedTireConditions[selectedVehicleId]=engine.tireCondition.map(v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:1)));savedTireTemperatures[selectedVehicleId]=engine.tireTemperature.map(v=>Math.max(15,Math.min(180,Number.isFinite(v)?v:22)));const vehicles=Object.fromEntries(garageVehicleIds.map(id=>[id,{build:savedVehicleBuilds[id],tireCondition:savedTireConditions[id],tireTemperature:savedTireTemperatures[id]}]));return saveGarageSave(vehicles,undefined,garageVehicleIds,Object.fromEntries(garageVehicleIds.map(id=>[id,modSystem.defaultBuild(id)])));}
addEventListener('pagehide',saveGarageProgress);
function metalMesh(parent,geometry,material,x,y,z,rx=0,ry=0,rz=0){
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
// Smooth, lofted body shells replace the old box-only silhouette. The sections
// create a continuous stamped-metal profile with tapered bumpers and rounded shoulders.
function createLoftedShell(sections,radialSegments=16){
  const positions=[],uvs=[],indices=[];
  sections.forEach((section,row)=>{
    for(let ring=0;ring<radialSegments;ring++){
      const angle=(ring/radialSegments)*Math.PI*2;
      positions.push(Math.cos(angle)*section.width,section.centerY+Math.sin(angle)*section.height,section.z);
      uvs.push(ring/radialSegments,row/Math.max(1,sections.length-1));
    }
  });
  for(let row=0;row<sections.length-1;row++)for(let ring=0;ring<radialSegments;ring++){
    const a=row*radialSegments+ring,b=row*radialSegments+(ring+1)%radialSegments;
    const c=(row+1)*radialSegments+(ring+1)%radialSegments,d=(row+1)*radialSegments+ring;
    indices.push(a,b,d,b,c,d);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  return geometry;
}
function addLoftedShell(parent,sections,material,name){
  const mesh=new THREE.Mesh(createLoftedShell(sections),material);
  mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function vehicleShellProfile(vehicleId){
  const profiles={
    timeAttack:{
      body:[[-1.18,.30,.47,.13],[-1.02,.48,.48,.18],[-.66,.58,.49,.22],[0,.61,.49,.24],[.62,.58,.49,.23],[1.0,.49,.47,.17],[1.16,.31,.46,.10]],
      cabin:[[-.68,.29,.77,.09],[-.48,.38,.84,.17],[-.2,.40,.87,.19],[.2,.38,.86,.18],[.48,.30,.81,.12],[.6,.21,.77,.06]]
    },
    outlaw:{
      body:[[-1.18,.34,.49,.16],[-1.02,.53,.51,.23],[-.66,.63,.52,.28],[0,.65,.52,.29],[.62,.62,.51,.27],[1.0,.54,.50,.23],[1.16,.35,.48,.15]],
      cabin:[[-.72,.30,.80,.10],[-.49,.40,.89,.20],[-.18,.42,.94,.24],[.22,.40,.93,.23],[.49,.32,.86,.15],[.62,.22,.80,.07]]
    },
    kei:{
      body:[[-1.18,.35,.50,.17],[-1.02,.53,.52,.24],[-.66,.60,.53,.27],[0,.61,.53,.28],[.62,.60,.52,.27],[1.0,.54,.51,.24],[1.16,.38,.50,.17]],
      cabin:[[-.44,.34,.88,.13],[-.32,.40,.98,.23],[-.02,.41,1.00,.25],[.42,.40,.99,.24],[.68,.34,.91,.16],[.78,.26,.84,.08]]
    },
    jdm:{
      body:[[-1.18,.31,.46,.12],[-1.02,.49,.47,.18],[-.66,.59,.48,.22],[0,.62,.48,.23],[.62,.59,.47,.21],[1.0,.48,.46,.15],[1.16,.29,.45,.09]],
      cabin:[[-.78,.28,.74,.08],[-.56,.37,.81,.15],[-.25,.40,.84,.17],[.17,.38,.83,.16],[.45,.29,.78,.11],[.58,.20,.74,.05]]
    },
    classicMuscle:{
      body:[[-1.2,.32,.47,.14],[-1.04,.52,.49,.21],[-.68,.64,.51,.27],[0,.66,.51,.28],[.66,.64,.50,.26],[1.04,.55,.49,.22],[1.2,.34,.47,.13]],
      cabin:[[-.72,.29,.78,.09],[-.5,.39,.87,.17],[-.2,.41,.91,.2],[.24,.39,.9,.19],[.55,.31,.84,.13],[.7,.21,.78,.06]]
    },
    trackHatch:{
      body:[[-1.16,.33,.48,.15],[-1.0,.53,.5,.22],[-.64,.62,.51,.26],[0,.63,.51,.27],[.62,.62,.5,.26],[1.0,.54,.49,.23],[1.17,.38,.48,.17]],
      cabin:[[-.5,.34,.83,.12],[-.32,.42,.94,.21],[.02,.43,.98,.23],[.42,.41,.97,.22],[.72,.34,.91,.16],[.88,.25,.84,.09]]
    },
    retroCoupe:{
      body:[[-1.2,.3,.46,.12],[-1.04,.49,.48,.19],[-.67,.6,.5,.24],[0,.63,.5,.25],[.63,.6,.49,.23],[1.02,.5,.48,.18],[1.18,.31,.46,.11]],
      cabin:[[-.78,.28,.75,.08],[-.56,.37,.83,.16],[-.25,.4,.86,.18],[.16,.38,.85,.17],[.46,.3,.8,.12],[.62,.2,.75,.06]]
    },
    classicGT:{
      body:[[-1.2,.31,.46,.12],[-1.02,.5,.48,.19],[-.65,.6,.49,.23],[0,.62,.49,.24],[.65,.6,.48,.22],[1.03,.5,.47,.18],[1.2,.32,.46,.11]],
      cabin:[[-.76,.28,.75,.08],[-.55,.37,.82,.15],[-.22,.4,.85,.17],[.2,.38,.84,.16],[.5,.29,.79,.11],[.66,.2,.74,.05]]
    },
    openBuggy:{
      body:[[-1.15,.28,.43,.1],[-.95,.48,.46,.15],[-.6,.56,.49,.18],[0,.58,.49,.18],[.6,.56,.48,.17],[.95,.48,.45,.14],[1.15,.28,.42,.09]],
      cabin:[[-.5,.3,.76,.07],[-.3,.34,.82,.11],[.05,.34,.84,.12],[.4,.32,.82,.1],[.65,.25,.76,.05]]
    }
  };
  const profile=profiles[vehicleId]||profiles.timeAttack;
  return {body:profile.body.map(([z,width,centerY,height])=>({z,width,centerY,height})),
    cabin:profile.cabin.map(([z,width,centerY,height])=>({z,width,centerY,height}))};
}
function addWheelArchTrim(parent,material){
  for(const side of [-1,1])for(const wheelZ of [-.68,.68]){
    const points=[];
    for(let i=0;i<=18;i++){
      const angle=Math.PI*i/18;
      points.push(new THREE.Vector3(side*.635,.30+.355*Math.sin(angle),wheelZ+.355*Math.cos(angle)));
    }
    const curve=new THREE.CatmullRomCurve3(points);
    const arch=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.022,7,false),material);
    arch.name='formed-wheel-arch-lip';arch.castShadow=true;arch.receiveShadow=true;parent.add(arch);
  }
}
function makeCar(vehicleId=selectedVehicleId) {
  // Player vehicles are now built around the supplied GLB itself. This function
  // creates only the non-rendering physics/animation rig; it creates no substitute
  // body, cabin, tyres, rims or aero meshes.
  const group=new THREE.Group();group.name='playerVehicle';
  const chassisRoot=new THREE.Group();chassisRoot.name='chassisRoot';group.add(chassisRoot);
  const bodywork=new THREE.Group();bodywork.name='bodywork';chassisRoot.add(bodywork);
  // Visible fallback remains until the supplied GLB passes validation and is mounted.
  const fallbackPaint=new THREE.MeshPhysicalMaterial({color:vehicleId==='outlaw'?0x59634b:vehicleId==='kei'?0xb6402e:vehicleId==='jdm'?0x403b68:0x343a40,metalness:.72,roughness:.29,clearcoat:1,clearcoatRoughness:.18});
  const fallbackGlass=new THREE.MeshPhysicalMaterial({color:0x101c25,metalness:.42,roughness:.12,transparent:true,opacity:.94});
  const fallbackRubber=new THREE.MeshStandardMaterial({color:0x101113,roughness:.94});
  const fallbackMetal=new THREE.MeshStandardMaterial({color:0x9da5a8,metalness:.9,roughness:.24});
  const fallbackBody=new THREE.Mesh(new THREE.BoxGeometry(1.18,.38,1.92),fallbackPaint);fallbackBody.name='procedural-fallback-body';fallbackBody.position.set(0,.49,0);fallbackBody.castShadow=true;fallbackBody.receiveShadow=true;bodywork.add(fallbackBody);
  const fallbackHood=new THREE.Mesh(new THREE.BoxGeometry(1.12,.12,.62),fallbackPaint);fallbackHood.name='procedural-fallback-hood';fallbackHood.position.set(0,.72,.59);fallbackHood.castShadow=true;bodywork.add(fallbackHood);
  const fallbackCabin=new THREE.Mesh(new THREE.BoxGeometry(.91,.43,.88),fallbackPaint);fallbackCabin.name='procedural-fallback-cabin';fallbackCabin.position.set(0,.88,-.12);fallbackCabin.castShadow=true;bodywork.add(fallbackCabin);
  const fallbackWindows=new THREE.Mesh(new THREE.BoxGeometry(.925,.31,.84),fallbackGlass);fallbackWindows.name='procedural-fallback-glazing';fallbackWindows.position.set(0,.91,-.105);bodywork.add(fallbackWindows);
  const fallbackFront=new THREE.Mesh(new THREE.BoxGeometry(1.05,.075,.055),new THREE.MeshStandardMaterial({color:0xd9e1e3,emissive:0x8296a0,emissiveIntensity:.65}));fallbackFront.name='procedural-fallback-headlamps';fallbackFront.position.set(0,.57,.985);bodywork.add(fallbackFront);
  const fallbackRear=new THREE.Mesh(new THREE.BoxGeometry(1.04,.07,.055),new THREE.MeshStandardMaterial({color:0x8e1715,emissive:0x9d100c,emissiveIntensity:.7}));fallbackRear.name='procedural-fallback-taillamps';fallbackRear.position.set(0,.57,-.985);bodywork.add(fallbackRear);
  const fallbackWheels=new THREE.Group();fallbackWheels.name='procedural-fallback-wheels';chassisRoot.add(fallbackWheels);
  for(const x of [-.62,.62])for(const z of [-.61,.61]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.19,24),fallbackRubber);tire.name='procedural-fallback-tire';tire.rotation.z=Math.PI/2;tire.position.set(x,.31,z);tire.castShadow=true;fallbackWheels.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.205,20),fallbackMetal);rim.name='procedural-fallback-rim';rim.rotation.z=Math.PI/2;rim.position.set(x,.31,z);fallbackWheels.add(rim);}
  const aero=new THREE.Group();aero.name='aero';chassisRoot.add(aero);
  const engineBay=new THREE.Group();engineBay.name='engineBay';chassisRoot.add(engineBay);
  const exhausts=new THREE.Group();exhausts.name='exhausts';chassisRoot.add(exhausts);
  const fit=activeBuild||{};
  const archScale=fit.bodyKit==='widebody'?1.085:fit.bodyKit==='overfender'?1.045:1;
  bodywork.scale.x=archScale;
  const wheelStyle=fit.wheels==='turbofan'?'turbofan':fit.wheels==='deepDish'?'mesh':fit.wheels==='sixSpoke'?'six-spoke':'alloy';
  group.userData.wheelStyle=wheelStyle;
  const carbon=new THREE.MeshPhysicalMaterial({color:0x24282b,roughness:.34,metalness:.72,clearcoat:.8});
  if(fit.frontAero==='splitter'||fit.frontAero==='fmic'){
    addBox(aero,1.52,.055,.42,carbon,0,.25,1.13);
    if(fit.frontAero==='fmic')addBox(engineBay,.82,.22,.12,new THREE.MeshStandardMaterial({color:0x7d8587,metalness:.65,roughness:.38}),0,.52,1.02);
  }
  if(fit.rearWing==='ducktail')addBox(aero,1.12,.09,.2,carbon,0,.91,-1.06);
  if(fit.rearWing==='street'||fit.rearWing==='gt'){
    const wingWidth=fit.rearWing==='gt'?1.58:1.28;
    addBox(aero,wingWidth,.07,.2,carbon,0,fit.rearWing==='gt'?1.16:1.02,-1.08);
    for(const x of [-.48,.48])addBox(aero,.07,.34,.08,carbon,x,.84,-1.03);
  }
  if(fit.rollCage!=='off'){
    const cageMat=new THREE.MeshStandardMaterial({color:0x777a78,metalness:.55,roughness:.38});
    const cageRoot=new THREE.Group();cageRoot.name='vehicleRollCage';
    // Keep bolt-on parts aligned with the imported GLB's source forward axis.
    cageRoot.rotation.y=vehicleId==='kei'?-Math.PI/2:vehicleId==='timeAttack'?Math.PI/2:0;
    bodywork.add(cageRoot);
    const compactTruck=vehicleId==='kei';
    const postHeight=compactTruck ? .34 : .48;
    const postCentreY=compactTruck ? .78 : .99;
    const crossbarY=compactTruck ? .96 : 1.22;
    const rearZ=compactTruck ? -.34 : -.48,frontZ=compactTruck ? .22 : .28;
    for(const x of [-.34,.34])for(const z of [rearZ,frontZ])addBox(cageRoot,.035,postHeight,.035,cageMat,x,postCentreY,z,0,0,(z<0?-.08:.08));
    addBox(cageRoot,.72,.035,.035,cageMat,0,crossbarY,-.1);
    if(fit.rollCage==='full')addBox(cageRoot,.035,postHeight,.035,cageMat,0,postCentreY,rearZ);
  }
  const keyRig=new THREE.Group();keyRig.name='windupKey';chassisRoot.add(keyRig);windupKey=keyRig;
  const wheelAnchors={
    timeAttack:{x:.31,z:.17},outlaw:{x:.17,z:.32},kei:{x:.24,z:.18},jdm:{x:.17,z:.31}
  };
  const anchor=wheelAnchors[vehicleId]||wheelAnchors.timeAttack;
  for(const side of [-1,1])for(const axle of [-1,1]){
    const front=axle>0;
    const wheel=new THREE.Group();
    wheel.name=(front?'front':'rear')+(side<0?'Left':'Right')+'WheelPivot';
    wheel.position.set(side*anchor.x,.09,axle*anchor.z);
    chassisRoot.add(wheel);
    const brakeGlowMaterial=new THREE.MeshStandardMaterial({color:0x6d1d08,emissive:0xff3b08,emissiveIntensity:0,roughness:.32,metalness:.35,transparent:true,opacity:.92});
    const brakeGlow=new THREE.Mesh(new THREE.TorusGeometry(.12,.004,5,24),brakeGlowMaterial);
    brakeGlow.rotation.y=Math.PI/2;brakeGlow.name='heat-responsive-brake-ring';brakeGlow.visible=false;wheel.add(brakeGlow);
    wheels.push({mesh:wheel,front,brakeGlow,brakeHeat:0});
  }
  const headlightSpots=[],headlightBeams=[];
  for(const x of [-.34,.34]){
    const target=new THREE.Object3D();target.position.set(x,.04,42);group.add(target);
    const spot=new THREE.SpotLight(0xffe8c8,0,82,.42,.62,2);
    spot.position.set(x,.61,1.105);spot.target=target;spot.castShadow=false;spot.name='adaptive-low-beam';group.add(spot);
    const beamMaterial=new THREE.MeshBasicMaterial({color:0xffe7c2,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
    const beam=new THREE.Mesh(new THREE.ConeGeometry(4.4,42,18,1,true),beamMaterial);
    beam.position.set(x,.42,22.1);beam.rotation.x=-Math.PI/2;beam.frustumCulled=false;beam.renderOrder=3;beam.name='low-beam-atmospheric-cone';group.add(beam);
    headlightSpots.push(spot);headlightBeams.push(beam);
  }
  const exhaustFlames=[];
  for(const x of [-.36,.36]){
    const flameMaterial=new THREE.MeshBasicMaterial({color:0xff8a32,transparent:true,opacity:.88,blending:THREE.AdditiveBlending,depthWrite:false});
    const flame=new THREE.Mesh(new THREE.ConeGeometry(.072,.34,9),flameMaterial);
    flame.rotation.x=-Math.PI/2;flame.position.set(x,.37,-1.22);flame.visible=false;flame.name='boost-exhaust-flame';chassisRoot.add(flame);
    const core=new THREE.Mesh(new THREE.ConeGeometry(.034,.22,8),new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
    core.rotation.x=-Math.PI/2;core.position.set(x,.37,-1.3);core.visible=false;core.name='exhaust-flame-core';chassisRoot.add(core);
    exhaustFlames.push({flame,core,phase:Math.random()*Math.PI*2});
  }
  const tailLampMaterial=new THREE.MeshStandardMaterial({color:0x9c1e19,emissive:0x7d0804,emissiveIntensity:.28});
  const headlampMaterial=new THREE.MeshStandardMaterial({color:0xdde8ed,emissive:0x8ca8b5,emissiveIntensity:.12});
  group.userData.vehicleId=vehicleId;
  group.userData.chassisRoot=chassisRoot;
  group.userData.exhaustFlames=exhaustFlames;
  group.userData.tailLampMaterial=tailLampMaterial;
  group.userData.headlights={spots:headlightSpots,beams:headlightBeams,material:headlampMaterial};
  return group;
}
function createRivalCar(){
  const group=new THREE.Group();
  const bodyMat=mat(0x244b68,.38,.38),roofMat=mat(0xd7d0bd,.5,.16),rubberMat=mat(0x141414,.9),hubMat=mat(0xb58b4d,.3,.7);
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.12,.34,1.95),bodyMat);body.position.y=.48;body.castShadow=true;group.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(.78,.43,.9),roofMat);cabin.position.set(0,.83,-.1);cabin.castShadow=true;group.add(cabin);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(.7,.28,.76),new THREE.MeshStandardMaterial({color:0x18252c,roughness:.2,metalness:.25}));glass.position.set(0,.86,-.1);group.add(glass);
  const wheels=[];
  for(const x of [-.64,.64])for(const z of [-.64,.64]){
    const pivot=new THREE.Group();pivot.position.set(x,.3,z);group.add(pivot);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.18,16),rubberMat);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.19,12),hubMat);hub.rotation.z=Math.PI/2;pivot.add(hub);
    wheels.push({pivot,front:z>0});
  }
  group.userData.wheels=wheels;
  return group;
}
function obstacleCirclesForMap(){
  // The roads are already technical enough. Keep props as visual scenery and
  // stunt interactions, but do not place invisible gameplay collision bodies
  // in the driving line.
  return [];
}
function buildDominoChain(){
  // Individual meshes can topple; static scenery remains instanced.
  const start=activeMapId==='scholar'?{x:-45,z:5}:{x:-59,z:-5.8};
  const dominoMat=mat(0x171719,.72);
  dynamicDominoes=[];
  for(let i=0;i<9;i++){
    const pivot=new THREE.Group();
    pivot.position.set(start.x+i*(activeMapId==='scholar'?1.45:.72),0,start.z+(i%2)*.3);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.48,.82,.14),dominoMat);
    body.position.y=.41;body.castShadow=true;body.receiveShadow=true;pivot.add(body);scene.add(pivot);
    dynamicDominoes.push({mesh:pivot,tilt:0,angularVelocity:0,fallen:false,index:i});
  }
}
function updateDominoChain(dt,carX,carZ,speed){
  for(let i=0;i<dynamicDominoes.length;i++){
    const domino=dynamicDominoes[i],p=domino.mesh.position;
    if(!domino.fallen&&speed>.55){
      const distance=Math.hypot(carX-p.x,carZ-p.z);
      const chainHit=i>0&&Math.abs(dynamicDominoes[i-1].tilt)>.58;
      if(distance<1.2||chainHit){
        const sign=chainHit?Math.sign(dynamicDominoes[i-1].tilt||1):(carZ-p.z)>=0?1:-1;
        domino.angularVelocity+=sign*(chainHit?2.5:Math.min(5,1.2+speed*.28));
      }
    }
    if(Math.abs(domino.angularVelocity)>.015||Math.abs(domino.tilt)>.015){
      domino.angularVelocity+=Math.sin(domino.tilt)*2.1*dt;
      domino.angularVelocity*=Math.exp(-1.7*dt);
      domino.tilt=THREE.MathUtils.clamp(domino.tilt+domino.angularVelocity*dt,-1.38,1.38);
      if(Math.abs(domino.tilt)>1.18){domino.fallen=true;domino.angularVelocity*=.25;}
      domino.mesh.rotation.z=domino.tilt;
    }
  }
}
function createGarageDisplayRig(){
  const rig=new THREE.Group();rig.name='garage-display-platform';
  const graphite=new THREE.MeshStandardMaterial({color:0x171a1c,roughness:.34,metalness:.82});
  const edge=new THREE.MeshStandardMaterial({color:0x77736a,roughness:.28,metalness:.9});
  const amber=new THREE.MeshStandardMaterial({color:0xb65a37,roughness:.3,metalness:.58,emissive:0x381407,emissiveIntensity:.42});
  const lower=new THREE.Mesh(new THREE.CylinderGeometry(2.38,2.46,.13,64),graphite);
  lower.position.y=-.145;lower.receiveShadow=true;rig.add(lower);
  const upper=new THREE.Mesh(new THREE.CylinderGeometry(2.27,2.34,.065,64),edge);
  upper.position.y=-.047;upper.receiveShadow=true;rig.add(upper);
  const deck=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.025,64),graphite);
  deck.position.y=-.002;deck.receiveShadow=true;rig.add(deck);
  const trim=new THREE.Mesh(new THREE.TorusGeometry(2.3,.026,8,80),amber);
  trim.rotation.x=Math.PI/2;trim.position.y=-.008;rig.add(trim);
  const turntable=new THREE.Group();turntable.name='garage-turntable-ring';
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.98,.012,6,80),edge);
  ring.rotation.x=Math.PI/2;ring.position.y=.014;turntable.add(ring);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(1.84,.008,6,80),amber);
  inner.rotation.x=Math.PI/2;inner.position.y=.015;turntable.add(inner);
  rig.add(turntable);
  // Three-point studio lighting stays inside the showroom rig, so it is
  // enabled only in the garage and never adds lighting cost during a race.
  const keyLight=new THREE.SpotLight(0xffdfc2,34,20,.72,.82,2);
  keyLight.position.set(-3.8,7.2,4.6);keyLight.target.position.set(0,.55,0);
  keyLight.castShadow=false;rig.add(keyLight);rig.add(keyLight.target);
  const fillLight=new THREE.SpotLight(0xd6e7ff,21,18,.82,.9,2);
  fillLight.position.set(4.6,5.4,1.2);fillLight.target.position.set(0,.55,0);
  fillLight.castShadow=false;rig.add(fillLight);rig.add(fillLight.target);
  const rimLight=new THREE.SpotLight(0xffa66e,27,17,.68,.88,2);
  rimLight.position.set(0,4.2,-5.2);rimLight.target.position.set(0,.62,0);
  rimLight.castShadow=false;rig.add(rimLight);rig.add(rimLight.target);
  const deckFill=new THREE.PointLight(0xb8c9dc,3.2,7,2);
  deckFill.position.set(0,1.25,2.2);rig.add(deckFill);
  // Small recessed light bars make the platform read as machined hardware.
  const lens=new THREE.MeshStandardMaterial({color:0xffc18b,roughness:.24,metalness:.22,emissive:0xc05a2b,emissiveIntensity:.8});
  for(const angle of [0,Math.PI*.5,Math.PI,Math.PI*1.5]){
    const bar=new THREE.Mesh(new THREE.BoxGeometry(.42,.018,.035),lens);
    bar.position.set(Math.sin(angle)*2.31,-.025,Math.cos(angle)*2.31);
    bar.rotation.y=angle;rig.add(bar);
  }
  rig.position.copy(car.position);rig.visible=false;
  scene.add(rig);return {rig,turntable};
}
function disposeSceneResources(root){return disposeUniqueSceneResources(root,{preserveGeometry:unitBoxGeometry});}
const worldReplacementLifecycle=createWorldReplacementLifecycle();
const worldBuildContextRegistry=createWorldBuildContextRegistry();
let activeWorldBuildContext=null;
function getActiveWorldResource(key){return getWorldBuildResource(worldBuildContextRegistry,key);}
function getWorldEnvironmentTime(){const environment=getActiveWorldResource('environment'),lighting=environment?.getState('dayNightLighting');if(photoMode&&Number.isFinite(photoSunHour)&&lighting?.profile)return photoHourToElapsed(lighting.profile,photoSunHour);return environment?.elapsedSeconds??0;}
function getWorldEnvironmentState(key){return getActiveWorldResource('environment')?.getState(key)??null;}
function getOpenWorldRuntimeState(){return getWorldEnvironmentState('openWorldRuntime')??{discoveries:[],discoveryScanClock:0,terrainLodMeshes:new Map()};}
const fallbackWorldCollisionRegistries=createWorldCollisionRegistries();
function getOpenWorldCollisionRegistries(){return getWorldEnvironmentState('collisionRegistries')??fallbackWorldCollisionRegistries;}
function setWorldEnvironmentState(key,value){return getActiveWorldResource('environment')?.setState(key,value)??false;}
const worldSceneScope=createWorldSceneScope({disposeScene:disposeSceneResources});
const importedMapAssetLoader=new GLTFLoader();
const importedMapLoadLifecycle=createImportedMapLoadLifecycle({
 load:(asset,onLoad,onError)=>importedMapAssetLoader.load(asset,onLoad,undefined,onError),
 dispose:root=>disposeSceneResources(root),
 isTargetCurrent:targetScene=>scene===targetScene
});
function loadImportedMapGeometry(map,targetScene){
 if(!map?.geometryAsset||!targetScene)return;
 importedMapLoadLifecycle.request({
  asset:map.geometryAsset,
  target:targetScene,
  onReady:root=>{
   root.name='imported-3mf-world-'+map.id;
   // Preserve the authored imported-map dimensions and orientation. Do not fit
   // the map to a preview box or apply camera-distance / mobile-quality scaling.
   applyImportedMapAssetTransform(root);
   root.updateMatrixWorld(true);
   const layerCounts={rendered:0,terrain:0,roads:0,trails:0,other:0,triangles:0};
   const meshLayerReports=[];
   root.traverse(node=>{
    if(!node.isMesh)return;
    node.visible=true;
    node.castShadow=pcGraphicsDevice;
    node.receiveShadow=true;
    node.frustumCulled=true;
    const ancestors=[];
    for(let parent=node.parent;parent&&parent!==root;parent=parent.parent)ancestors.push(parent);
    const classification=classifyImportedMapMesh(node,{ancestors});
    const geometry=node.geometry;
    if(geometry&&!geometry.boundingBox&&typeof geometry.computeBoundingBox==='function')geometry.computeBoundingBox();
    const worldBounds=geometry?.boundingBox?new THREE.Box3().copy(geometry.boundingBox).applyMatrix4(node.matrixWorld):null;
    const bounds=worldBounds&&!worldBounds.isEmpty()?{
     min:[worldBounds.min.x,worldBounds.min.y,worldBounds.min.z],
     max:[worldBounds.max.x,worldBounds.max.y,worldBounds.max.z]
    }:null;
    const materialList=Array.isArray(node.material)?node.material:node.material?[node.material]:[];
    const hierarchy=[...ancestors].reverse().map(parent=>String(parent.name||'(unnamed)')).concat(String(node.name||'(unnamed)'));
    layerCounts.triangles+=classification.triangles;
    layerCounts.rendered++;
    layerCounts[classification.layer]++;
    meshLayerReports.push({...classification,name:String(node.name||''),hierarchy,
     materialNames:materialList.map(material=>String(material?.name||'')),bounds});
   });
   const layerSummary=summarizeImportedMapMeshes(meshLayerReports);
   const sceneAudit=auditImportedMapScene(meshLayerReports);
   targetScene.add(root);
   startupDiagnostics.record('imported-map-geometry-ready',{
    mapId:map.id,asset:map.geometryAsset,...layerCounts,
    classifiedMeshCount:layerSummary.classifiedMeshCount,
    unclassifiedMeshCount:layerSummary.unclassifiedMeshCount,
    layerGeometry:layerSummary.layers,
    sceneAudit
   });
  },
  onError:error=>startupDiagnostics.record('imported-map-geometry-unavailable',{mapId:map.id,asset:map.geometryAsset,message:String(error?.message||error)})
 });
}
function buildWorld() {
  // Shared world-up axis for all terrain-aligned vegetation batches in this build.
  const grassUp=new THREE.Vector3(0,1,0);
  const grassNormal=new THREE.Vector3(); // shared terrain-normal scratch vector for instanced ground cover
  let mountainPlan=null,mountainBelt=null,mountainProfile=null;
  persistOpenWorldMapAudits();
  worldReplacementLifecycle.replace({
   disposeRuntime:()=>{activeWorldRuntimeBundle?.dispose();activeWorldRuntimeBundle=null;},
   clearRuntimeReferences:()=>{},
   clearCollisionState:()=>{
    getActiveWorldResource('collision')?.dispose();OPEN_WORLD_COLLISION_QUERY.spatialGrid=null;OPEN_WORLD_COLLISION_QUERY.dynamicSegments=[];OPEN_WORLD_COLLISION_QUERY.dynamicCircles=[];

   },
   clearRenderState:()=>{const visibility=getWorldEnvironmentState('vegetationVisibility');if(visibility){visibility.batches.length=0;visibility.cursor=0;visibility.lastUpdate=null;visibility.gate.reset();}}, 
   disposeScene:()=>{worldSceneScope.disposeCurrent();scene=null;},
   clearTransientState:()=>{boxBatches.clear();boxMaterialCache.clear();wheels.length=0;rivalDrivers.length=0;dynamicDominoes=[];windupKey=null;skidMarkMesh=null;skidMarkIndex=0;skidMarkClock=0;}
  });
  const map=ACTIVE_MAPS[activeMapId];
  const worldBuildContext=worldBuildContextRegistry.begin(map.id);
  const environmentBundle=createWorldEnvironmentBundle({mapId:map.id});
  worldBuildContext.set('environment',environmentBundle);
  setWorldEnvironmentState('openWorldRuntime',{terrainPlan:null,terrainHeightSampler:null,terrainLod:null,terrainLodMeshes:new Map(),terrainLodApply:null,terrainLifecycle:null,roadGradeReport:null,roadNetworkReport:null,roadGraph:null,roadGraphBuildMs:0,roadCorridorReport:null,roadSurfaceReport:null,waterNetworkReport:null,loopGates:null,auditMapId:null,discoveries:[],discoveryScanClock:0});
   setWorldEnvironmentState('collisionRegistries',createWorldCollisionRegistries());
  const openWorldLayout=activeGameMode==='openWorld'?buildOpenWorldGeometry(map):null,trackData=openWorldLayout||buildTrackGeometry(map);
  getOpenWorldRuntimeState().loopGates=openWorldLayout?.destinationLoopGates??null;
  destinationLoopGateDetector.reset();lastDestinationLoopGateEvent=null;
   const biome=getOpenWorldBiomeProfile(map.id),destinationProfile=getOpenWorldDestinationProfile(map.id);
  getOpenWorldRuntimeState().roadNetworkReport=openWorldLayout?auditOpenWorldRoadNetwork(trackData.roads,{endpointTolerance:1.5}):null;
  getOpenWorldRuntimeState().roadGraph=null;getOpenWorldRuntimeState().roadGraphBuildMs=0;
  if(openWorldLayout){const roadGraphStartedAt=performance.now();getOpenWorldRuntimeState().roadGraph=createMspRoadGraph({mapId:map.id,roads:trackData.roads,snapTolerance:1.5});getOpenWorldRuntimeState().roadGraphBuildMs=Math.max(0,performance.now()-roadGraphStartedAt);}
  getOpenWorldRuntimeState().terrainPlan=openWorldLayout?createOpenWorldTerrainPlan({halfExtent:5000,tileSize:500,baseSurface:map.offroad,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1}):null;
  sceneryRoute=openWorldLayout?[]:map.route.map(([x,z])=>[x*MAP_WORLD_SCALE,z*MAP_WORLD_SCALE]);sceneryLaneWidth=openWorldLayout?0:map.laneWidth;sceneryPlacement=false;
  setWorldEnvironmentState('shadowRig',null);setWorldEnvironmentState('discoveryWildlife',{instance:null,clock:0,time:0});setWorldEnvironmentState('pcCloudState',null);setWorldEnvironmentState('softGroundRutVisuals',{mesh:null,clock:0});setWorldEnvironmentState('roadMarkingMaterials',[]);setWorldEnvironmentState('foliageWindMaterials',[]);setWorldEnvironmentState('waterfallFlowMaterials',[]);setWorldEnvironmentState('poolRippleMaterials',[]);setWorldEnvironmentState('mountainStreamFlowMaterials',[]);setWorldEnvironmentState('pcCascadedShadowState',null);setWorldEnvironmentState('pcHeightFogState',null);setWorldEnvironmentState('pcAtmosphereFogTint',null);setWorldEnvironmentState('pcTyreContactShadowState',null);setWorldEnvironmentState('pcComposerState',null);setWorldEnvironmentState('pcBloomSelectionCar',null);setWorldEnvironmentState('pcVehicleReflectionState',createPCVehicleReflectionState());setWorldEnvironmentState('mobileHeatHazeState',null);setWorldEnvironmentState('vegetationVisibility',{batches:[],cursor:0,lastUpdate:null,gate:createOpenWorldVisibilitySweepGate({minMovement:12,minIntervalMs:120})});
  const atmosphereProfile=openWorldLayout?getOpenWorldAtmosphereProfile(map.id):null;
  scene=new THREE.Scene();worldSceneScope.adopt(scene);worldBuildContext.set('scene',scene);loadImportedMapGeometry(map,scene);scene.background=new THREE.Color(map.surface);scene.fog=openWorldLayout?new THREE.Fog(map.fog,atmosphereProfile.fogNear,atmosphereProfile.fogFar):new THREE.Fog(map.fog,650,1180);
  getOpenWorldRuntimeState().discoveries=[];getOpenWorldRuntimeState().discoveryScanClock=0;$('openWorldDiscoveryToast')?.classList.remove('visible');
  const destinationWeatherProfile=openWorldLayout?createOpenWorldWeatherProfile(map.id):null;setWorldEnvironmentState('weatherProfile',destinationWeatherProfile);setWorldEnvironmentState('weatherPalette',destinationWeatherProfile?{sky:new THREE.Color(destinationWeatherProfile.skyColor),fog:new THREE.Color(destinationWeatherProfile.fogColor)}:null);setWorldEnvironmentState('weatherRain',null);setWorldEnvironmentState('weatherRainImpacts',null);setWorldEnvironmentState('weatherMist',null);setWorldEnvironmentState('weatherMaterials',[]);setWorldEnvironmentState('roadWetnessMaterials',[]);setWorldEnvironmentState('weatherBaseFog',null);setWorldEnvironmentState('weatherBaseBackground',null);setWorldEnvironmentState('groundDetailMaterial',null);setWorldEnvironmentState('dayNightLighting',null);setWorldEnvironmentState('nightSky',null);setWorldEnvironmentState('nightRoadMarkers',null);setWorldEnvironmentState('roadsideLuminaires',null);setWorldEnvironmentState('destinationWindowGlow',null);setWorldEnvironmentState('ambientTraffic',null);getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS={segments:[],circles:[]};OPEN_WORLD_COLLISION_QUERY.spatialGrid=null;OPEN_WORLD_COLLISION_QUERY.dynamicSegments=[];OPEN_WORLD_COLLISION_QUERY.dynamicCircles=[];setWorldEnvironmentState('weatherBaseFog',scene.fog?{near:scene.fog.near,far:scene.fog.far,color:scene.fog.color.clone()}:null);setWorldEnvironmentState('weatherBaseBackground',scene.background?.isColor?scene.background.clone():null);setWorldEnvironmentState('pcAtmosphereFogTint',new THREE.Color(0x74828a));setWorldEnvironmentState('weatherColorScratch',{wetTint:new THREE.Color(0x8299a6),mistFog:new THREE.Color(0x9eabb5),nightFog:new THREE.Color(),backgroundMist:new THREE.Color(0x9eabb5),nightBackground:new THREE.Color()});
  if(openWorldLayout){
    const rutGeometry=new THREE.BoxGeometry(1,.006,1);
    const rutMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.99,metalness:0,transparent:true,opacity:.64,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    const rutMesh=new THREE.InstancedMesh(rutGeometry,rutMaterial,SOFT_GROUND_RUT_VISUAL_CAPACITY);
    rutMesh.name='live-soft-ground-tyre-impressions';
    rutMesh.count=0;rutMesh.frustumCulled=false;
    rutMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(rutMesh);setWorldEnvironmentState('softGroundRutVisuals',{mesh:rutMesh,clock:0});
  }
  const nativeSceneAdd=scene.add.bind(scene);scene.add=(...objects)=>{if(sceneryPlacement)for(const object of objects){if(object?.position){object.position.x*=MAP_WORLD_SCALE;object.position.z*=MAP_WORLD_SCALE;}}const result=nativeSceneAdd(...objects);const cascadedShadowState=getWorldEnvironmentState('pcCascadedShadowState'),heightFogState=getWorldEnvironmentState('pcHeightFogState');if(cascadedShadowState)for(const object of objects)cascadedShadowState.setupObject(object);if(heightFogState)for(const object of objects)heightFogState.setupObject(object);return result;};
  const viewport=getGameViewportSize();camera=new THREE.PerspectiveCamera(68,viewport.width/viewport.height,.1,openWorldLayout?4200:1800);
  if(!renderer)renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  // iPad Safari can lose a WebGL context under memory pressure; preserve a clear diagnostic and re-size on restoration.
  if(canvas.dataset.webglDiagnosticsBound!=='true'){
    canvas.dataset.webglDiagnosticsBound='true';
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lastRuntimeError='WebGL context lost; waiting for browser restoration';lastRuntimeErrorStack='';});
    canvas.addEventListener('webglcontextrestored',()=>{try{renderer?.setPixelRatio(mobilePerformanceState.basePixelRatio*mobilePerformanceState.scale);renderer?.setSize(innerWidth,innerHeight);lastRuntimeError=null;lastRuntimeErrorStack='';}catch(error){lastRuntimeError='WebGL restore failed: '+String(error?.message||error);lastRuntimeErrorStack=String(error?.stack||'');}});
  }
  if(pcGraphicsDevice&&!pcGpuFrameTimer){pcGpuFrameTimer=createGpuFrameTimer(renderer.getContext());pcResolutionState=createPCResolutionState({basePixelRatio:Math.min(devicePixelRatio||1,pcGraphicsProfile.maxPixelRatio),targetFrameMs:16.67,minScale:.68,maxScale:1});pcAppliedResolutionScale=1;}
  renderer.setPixelRatio(pcGraphicsDevice?Math.min(devicePixelRatio||1,pcGraphicsProfile.maxPixelRatio):mobilePerformanceState.basePixelRatio*mobilePerformanceState.scale);{const viewport=getGameViewportSize();renderer.setSize(viewport.width,viewport.height);}
  if(pcGraphicsDevice&&getWorldEnvironmentState('weatherProfile'))setWorldEnvironmentState('pcCloudState',createPCVolumetricClouds(THREE,scene,camera,{profile:pcGraphicsProfile.id}));
  setWorldEnvironmentState('mobileHeatHazeState',mobileGraphics?createMobileHeatHazeState(THREE,scene):null);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=mobileGraphics?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=pcGraphicsDevice?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  createOpenWorldWeatherVisuals();
  const hemisphereLight=new THREE.HemisphereLight(map.id==='mechanic'?0xc8e0d6:map.id==='breakfast'?0xfff1d2:0xffe8c8,0x51402f,map.id==='mechanic'?1.8:2.1);scene.add(hemisphereLight);
  const sun=new THREE.DirectionalLight(map.id==='mechanic'?0xd6e4eb:map.id==='breakfast'?0xffedc9:0xffdfad,3.4);sun.position.set(-380,520,300);sun.castShadow=true;
  
  const initialShadowSize=mobileGraphics?mobileShadowMapSize(mobilePerformanceState.qualityTier):pcGraphicsProfile.shadowMapSize;
  sun.shadow.mapSize.set(initialShadowSize,initialShadowSize);sun.shadow.camera.left=-300;sun.shadow.camera.right=300;sun.shadow.camera.top=300;sun.shadow.camera.bottom=-300;
  sun.userData.pcShadowDirection={x:-380,y:520,z:300};sun.shadow.camera.near=1;sun.shadow.camera.far=1200;sun.shadow.bias=-.0005;if(pcGraphicsDevice){sun.castShadow=false;sun.visible=false;applyPCGraphicsProfile(renderer,null,pcGraphicsProfile,devicePixelRatio||1);}else applyPCGraphicsProfile(renderer,sun,pcGraphicsProfile,devicePixelRatio||1);scene.add(sun,sun.target);setWorldEnvironmentState('shadowRig',{mobileLight:mobileGraphics?sun:null,pcLight:null,fitState:createPCShadowFitState(),cinematicSoftness:1});getWorldEnvironmentState('shadowRig').fitState.elapsed=getWorldEnvironmentState('shadowRig').fitState.interval;if(pcGraphicsDevice){const cascadedShadowState=createPCCascadedShadowState({THREE,CSM,scene,camera,sun,profile:pcGraphicsProfile});setWorldEnvironmentState('pcCascadedShadowState',cascadedShadowState);cascadedShadowState.setupObject(scene);const heightFogState=createPCHeightFogState({THREE,camera});setWorldEnvironmentState('pcHeightFogState',heightFogState);heightFogState.setupObject(scene);const heatHazeEffect=new PCHeatHazeEffect(getPCHeatHazeProfile(pcGraphicsProfile.id));setWorldEnvironmentState('pcComposerState',createMacroDriftComposer(THREE,renderer,scene,camera,{highQuality:pcGraphicsProfile.id!=='standard',multisampling:pcGraphicsProfile.id==='ultra'?4:pcGraphicsProfile.id==='high'?2:0,ssaoSamples:pcGraphicsProfile.id==='ultra'?16:pcGraphicsProfile.id==='high'?12:8,ssaoResolutionScale:pcGraphicsProfile.id==='ultra'?.75:pcGraphicsProfile.id==='high'?.65:.5,ssaoIntensity:pcGraphicsProfile.id==='ultra'?1.8:pcGraphicsProfile.id==='high'?1.55:1.25,ssaoRadius:pcGraphicsProfile.id==='ultra'?.14:pcGraphicsProfile.id==='high'?.135:.12,bloomThreshold:pcGraphicsProfile.id==='ultra'?1:pcGraphicsProfile.id==='high'?1.05:1.15,bloomIntensity:pcGraphicsProfile.id==='ultra'?.9:pcGraphicsProfile.id==='high'?.8:.68,heatHazeEffect}));}
  const fill=new THREE.DirectionalLight(0xb9d0e3,1.2);fill.position.set(10,8,-12);scene.add(fill);
  if(openWorldLayout){setWorldEnvironmentState('dayNightLighting',{profile:createOpenWorldLightingProfile(map.id),hemisphere:hemisphereLight,sun,fill});createOpenWorldNightSkyVisuals();}
  const paperKind=map.id==='breakfast'?'cloth':map.id==='attic'?'cardboard':'paper';
  const roadMaterialProfile=getOpenWorldRoadMaterialProfile(map.id);
  const wood=texturedMaterial(0xffffff,'wood',.76,0,{bumpScale:.038}),paper=texturedMaterial(paperKind==='cloth'||paperKind==='cardboard'?0xffffff:map.paper,paperKind,.94,0,{bumpScale:paperKind==='cloth'?.018:.012}),track=texturedMaterial(map.road,'asphalt',roadMaterialProfile.roughness,0,{bumpScale:.028,normalScale:new THREE.Vector2(roadMaterialProfile.normalStrength,roadMaterialProfile.normalStrength)}),rail=texturedMaterial(map.rail,'brushed',.58,.24,{bumpScale:.008});
  if(pcGraphicsDevice)configurePCParallaxOcclusion(track,pcGraphicsProfile);
  if(getWorldEnvironmentState('weatherProfile'))registerWeatherMaterial(track);
  setSurfaceRepeat('wood',9);setSurfaceRepeat('paper',5);setSurfaceRepeat('cloth',7);setSurfaceRepeat('cardboard',5);setSurfaceRepeat('asphalt',roadMaterialProfile.repeat);setSurfaceRepeat('grass',180);
  const edge=mat(map.accent,.55,.2),book=mat(activeMapId==='pencil'?0x536a70:activeMapId==='domino'?0x693b31:0x743126,.55),brass=mat(0xb18a4e,.28,.7);
  // A bounded instanced pool keeps drift trails visual-only and inexpensive.
  const skidRubber=mat(0x171819,.98,0);
  skidMarkMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),skidRubber,skidMarkCapacity);
  skidMarkMesh.name='player-tyre-skid-trails';skidMarkMesh.count=0;
  skidMarkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  skidMarkMesh.frustumCulled=false;skidMarkMesh.renderOrder=2;scene.add(skidMarkMesh);
  createDriftSmoke();createDriftSparks();createOpenWorldTireSpray();
  // Free-roam uses continuous natural ground; legacy circuit mode retains its original themed surface materials.
  let terrainBundle=null;
  if(openWorldLayout){
    const naturalGround=texturedMaterial(0x526544,'grass',.98,0,{bumpScale:.045});
    // Keep the geomorph shader isolated: roadside earthworks share the base material
    // but do not carry terrain-LOD attributes.
    const terrainLodGround=naturalGround.clone();
    const terrainMorphUniform={value:0};
    terrainLodGround.onBeforeCompile=shader=>{
      shader.uniforms.terrainMorphFactor=terrainMorphUniform;
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float terrainCoarseHeight;\nattribute vec3 terrainCoarseNormal;\nuniform float terrainMorphFactor;');
      shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(objectNormal,terrainCoarseNormal,terrainMorphFactor));');
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y=mix(transformed.y,terrainCoarseHeight,terrainMorphFactor);');
    };
    terrainLodGround.customProgramCacheKey=()=> 'macro-drift-terrain-lod-geomorph-normal-v2';
    setSurfaceRepeat('grass',180);
    addBox(scene,10000,.18,10000,naturalGround,0,-.22,0);
    // Full-scale lane paint gives the wide open-world asphalt a readable road hierarchy.
    const roadMarkings=createOpenWorldRoadMarkingPlan(trackData.roads,{maxRoads:8,minLength:45,dashLength:5,dashGap:13,edgeInset:.62,edgeSegmentLength:22,maxMarks:720});
    const addMarkingBatch=(items,name,color)=>{if(!items.length)return;const geometry=new THREE.BoxGeometry(1,.025,1);const baseColor=new THREE.Color(color);const material=new THREE.MeshStandardMaterial({color:0xffffff,emissive:baseColor,emissiveIntensity:.015,roughness:.82,metalness:.02});getWorldEnvironmentState('roadMarkingMaterials')?.push({material,baseColor:baseColor.clone()});const batch=new THREE.InstancedMesh(geometry,material,items.length);const pose=new THREE.Object3D(),wearTint=new THREE.Color();items.forEach((mark,index)=>{wearTint.copy(baseColor).multiplyScalar(.74+.26*Math.abs(Math.sin(mark.x*12.9898+mark.z*78.233)));batch.setColorAt(index,wearTint);pose.position.set(mark.x,.012,mark.z);pose.rotation.y=mark.yaw;pose.scale.set(mark.width,1,mark.length);pose.updateMatrix();batch.setMatrixAt(index,pose.matrix);});batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;batch.name=name;batch.castShadow=false;batch.receiveShadow=false;scene.add(batch);};
    addMarkingBatch(roadMarkings.centre,'full-scale-dashed-road-centre-lines',0xd6c9a8);
    addMarkingBatch(roadMarkings.edges,'full-scale-road-edge-lines',0xbfc5c1);
    const markerPlan=createNightRoadMarkerPlan(trackData.roads,{spacing:34,maxMarkers:520,shoulderOffset:3.4});
    getOpenWorldCollisionRegistries().OPEN_WORLD_NIGHT_MARKER_COLLIDERS=createOpenWorldNightMarkerColliders(markerPlan);
    if(markerPlan.length){
      const markerGeometry=new THREE.CylinderGeometry(.075,.095,1.25,6);
      const markerMaterial=new THREE.MeshStandardMaterial({color:0xd5dfd7,emissive:0xc9e5f2,emissiveIntensity:.15,roughness:.42,metalness:.12,transparent:true,opacity:0,depthWrite:false});
      const markerMesh=new THREE.InstancedMesh(markerGeometry,markerMaterial,markerPlan.length),markerPose=new THREE.Object3D();
      markerPlan.forEach((marker,index)=>{markerPose.position.set(marker.x,.64,marker.z);markerPose.rotation.y=marker.yaw;markerPose.updateMatrix();markerMesh.setMatrixAt(index,markerPose.matrix);});
      markerMesh.instanceMatrix.needsUpdate=true;markerMesh.name='night-visible-roadside-delineators';markerMesh.castShadow=false;markerMesh.receiveShadow=false;scene.add(markerMesh);
      setWorldEnvironmentState('nightRoadMarkers',{mesh:markerMesh,material:markerMaterial});
    }
    const luminairePlan=createRoadsideLuminairePlan(trackData.roads,{maxLights:6,minRoadLength:110,shoulderOffset:6.2,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1301});
    if(luminairePlan.length){
      const poleGeometry=new THREE.CylinderGeometry(.085,.13,6.8,6);
      const poleMaterial=mat(0x303b40,.48,.72);
      const poles=new THREE.InstancedMesh(poleGeometry,poleMaterial,luminairePlan.length);
      const headGeometry=new THREE.BoxGeometry(.9,.18,.48);
      const headMaterial=new THREE.MeshStandardMaterial({color:0x5a5142,emissive:0xffc77c,emissiveIntensity:.12,roughness:.38,metalness:.38,transparent:true,opacity:0,depthWrite:false});
      const heads=new THREE.InstancedMesh(headGeometry,headMaterial,luminairePlan.length);
      const pose=new THREE.Object3D(),lights=[];
      luminairePlan.forEach((lamp,index)=>{
        pose.position.set(lamp.x,3.4,lamp.z);pose.rotation.set(0,lamp.yaw,0);pose.scale.set(1,1,1);pose.updateMatrix();poles.setMatrixAt(index,pose.matrix);
        pose.position.set(lamp.x,6.75,lamp.z);pose.scale.set(1,1,1);pose.updateMatrix();heads.setMatrixAt(index,pose.matrix);
        const light=new THREE.PointLight(0xffc77c,0, lamp.range,2);light.position.set(lamp.x,6.55,lamp.z);light.castShadow=false;scene.add(light);lights.push(light);
      });
      poles.instanceMatrix.needsUpdate=true;heads.instanceMatrix.needsUpdate=true;
      poles.name='full-scale-roadside-lamp-posts';heads.name='warm-night-lamp-heads';poles.castShadow=false;poles.receiveShadow=false;heads.castShadow=false;heads.receiveShadow=false;scene.add(poles,heads);
      setWorldEnvironmentState('roadsideLuminaires',{lights,heads,material:headMaterial});
    }
    // Overhead direction gantries add full-size road infrastructure and a strong scale cue.
    // Each component is instanced; supports stand beyond the paved emergency shoulders.
    const gantries=createRoadDirectionGantryPlan(trackData.roads,{maxGantries:3,minLength:90,minSpacing:180,shoulderExtra:6.4,supportClearance:1.6,beamHeight:6.4,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+701});
    getOpenWorldCollisionRegistries().OPEN_WORLD_ROADSIDE_COLLIDERS=createOpenWorldRoadsideColliders({luminaires:luminairePlan,gantries});
    if(gantries.length){
      const postGeometry=new THREE.BoxGeometry(1,1,1),beamGeometry=new THREE.BoxGeometry(1,1,1),boardGeometry=new THREE.BoxGeometry(1,1,1);
      const postMaterial=mat(0x747b7c,.48,.62),beamMaterial=mat(0x42494b,.42,.68),boardMaterial=mat(map.id==='watch'?0x254a43:0x263d4c,.34,.32),edgeMaterial=mat(0xc3a46d,.38,.62);
      const posts=new THREE.InstancedMesh(postGeometry,postMaterial,gantries.length*2),beams=new THREE.InstancedMesh(beamGeometry,beamMaterial,gantries.length),boards=new THREE.InstancedMesh(boardGeometry,boardMaterial,gantries.length*2),frames=new THREE.InstancedMesh(boardGeometry,edgeMaterial,gantries.length*2);
      const arrowMaterial=mat(0xf0eadb,.48,.08),arrowStems=new THREE.InstancedMesh(boardGeometry,arrowMaterial,gantries.length*2),arrowHeads=new THREE.InstancedMesh(boardGeometry,arrowMaterial,gantries.length*4);
      const pose=new THREE.Object3D();let postIndex=0,boardIndex=0,arrowHeadIndex=0;
      for(const gantry of gantries){
        const c=Math.cos(gantry.yaw),s=Math.sin(gantry.yaw);
        for(const side of [-1,1]){
          const x=gantry.x+c*gantry.supportOffset*side,z=gantry.z-s*gantry.supportOffset*side;
          pose.position.set(x,gantry.beamHeight*.5,z);pose.rotation.set(0,gantry.yaw,0);pose.scale.set(.48,gantry.beamHeight,.62);pose.updateMatrix();posts.setMatrixAt(postIndex++,pose.matrix);
        }
        pose.position.set(gantry.x,gantry.beamHeight,gantry.z);pose.rotation.set(0,gantry.yaw,0);pose.scale.set(gantry.span,.52,.72);pose.updateMatrix();beams.setMatrixAt(gantries.indexOf(gantry),pose.matrix);
        for(const side of [-1,1]){
          const x=gantry.x+c*side*gantry.width*.2,z=gantry.z-s*side*gantry.width*.2;
          pose.position.set(x,gantry.beamHeight-.92,z);pose.rotation.set(0,gantry.yaw,0);pose.scale.set(gantry.boardWidth,gantry.boardHeight,.18);pose.updateMatrix();boards.setMatrixAt(boardIndex,pose.matrix);
          pose.position.set(x,gantry.beamHeight-.92,z);pose.scale.set(gantry.boardWidth+.12,gantry.boardHeight+.12,.12);pose.updateMatrix();frames.setMatrixAt(boardIndex,pose.matrix);
          // A clear straight-ahead arrow keeps the gantry readable without tiny text.
          const frontX=x+s*.12,frontZ=z+c*.12;
          pose.position.set(frontX,gantry.beamHeight-.96,frontZ);pose.rotation.set(0,gantry.yaw,0);pose.scale.set(.13,.58,.045);pose.updateMatrix();arrowStems.setMatrixAt(boardIndex,pose.matrix);
          for(const angle of [-Math.PI/4,Math.PI/4]){
            pose.position.set(frontX,gantry.beamHeight-.68,frontZ);pose.rotation.set(0,gantry.yaw,angle);pose.scale.set(.13,.38,.045);pose.updateMatrix();arrowHeads.setMatrixAt(arrowHeadIndex++,pose.matrix);
          }
          boardIndex++;
        }
      }
      posts.instanceMatrix.needsUpdate=true;beams.instanceMatrix.needsUpdate=true;boards.instanceMatrix.needsUpdate=true;frames.instanceMatrix.needsUpdate=true;arrowStems.instanceMatrix.needsUpdate=true;arrowHeads.instanceMatrix.needsUpdate=true;
      posts.name='full-scale-direction-gantry-supports';beams.name='full-scale-direction-gantry-crossbeams';boards.name='full-scale-overhead-direction-panels';frames.name='full-scale-direction-panel-trim';arrowStems.name='full-scale-gantry-direction-arrow-stems';arrowHeads.name='full-scale-gantry-direction-arrow-heads';
      for(const mesh of [posts,beams,boards,frames,arrowStems,arrowHeads]){mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}
    }
    // Long concrete retaining/acoustic walls give selected road corridors a stronger full-scale architectural frame.
    // Panels and their support piers are instanced; all geometry stays beyond the emergency shoulder.
    const retaining=createRoadRetainingWallPlan(trackData.roads,{maxRoads:2,minLength:110,offset:7.2,segmentLength:14,maxSegments:48,minHeight:3.2,maxHeight:5.4,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+809});
    getOpenWorldCollisionRegistries().OPEN_WORLD_RETAINING_WALL_COLLIDERS=createOpenWorldRetainingWallColliders(retaining.walls);
    if(retaining.segmentCount){
      const panelMaterial=mat(map.id==='watch'?0x626d6a:0x777875,.88,.08),pierMaterial=mat(0x4b5152,.62,.28);
      const panels=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),panelMaterial,retaining.segmentCount);
      const piers=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),pierMaterial,retaining.segmentCount*2);
      const capMaterial=mat(0x99958a,.82,.12);
      const capstones=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),capMaterial,retaining.segmentCount);
      const weepOutletMaterial=mat(0x292d2c,.95,0);
      const weepOutlets=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),weepOutletMaterial,retaining.segmentCount*3);
      const pose=new THREE.Object3D();let pierIndex=0,weepIndex=0;
      retaining.walls.forEach((wall,index)=>{
        pose.position.set(wall.x,wall.height+.08,wall.z);pose.rotation.set(0,wall.yaw,0);pose.scale.set(wall.width+.08,.16,.56);pose.updateMatrix();capstones.setMatrixAt(index,pose.matrix);
        pose.position.set(wall.x,wall.height*.5,wall.z);pose.rotation.set(0,wall.yaw,0);pose.scale.set(wall.width,wall.height,.34);pose.updateMatrix();panels.setMatrixAt(index,pose.matrix);
        // Three recessed drainage outlets per panel, on the outward-facing wall surface.
        for(const alongX of [-.32,0,.32]){
          const faceZ=wall.side*.181;
          pose.position.set(wall.x+Math.cos(wall.yaw)*alongX*wall.width+Math.sin(wall.yaw)*faceZ,.18,wall.z-Math.sin(wall.yaw)*alongX*wall.width+Math.cos(wall.yaw)*faceZ);
          pose.rotation.set(0,wall.yaw,0);pose.scale.set(.12,.06,.035);pose.updateMatrix();weepOutlets.setMatrixAt(weepIndex++,pose.matrix);
        }
        for(const end of [-1,1]){
          const x=wall.x+Math.sin(wall.yaw)*end*wall.width*.5,z=wall.z+Math.cos(wall.yaw)*end*wall.width*.5;
          pose.position.set(x,wall.height*.5,z);pose.scale.set(.48,wall.height+.22,.62);pose.updateMatrix();piers.setMatrixAt(pierIndex++,pose.matrix);
        }
      });
      panels.instanceMatrix.needsUpdate=true;piers.instanceMatrix.needsUpdate=true;capstones.instanceMatrix.needsUpdate=true;weepOutlets.instanceMatrix.needsUpdate=true;
      panels.name='full-scale-roadside-retaining-wall-panels';piers.name='full-scale-retaining-wall-structural-piers';capstones.name='full-scale-retaining-wall-capstones';weepOutlets.name='full-scale-retaining-wall-weep-outlets';
      panels.castShadow=true;panels.receiveShadow=true;piers.castShadow=true;piers.receiveShadow=true;capstones.castShadow=true;capstones.receiveShadow=true;weepOutlets.castShadow=false;weepOutlets.receiveShadow=false;scene.add(panels,piers,capstones,weepOutlets);
    }
    // Tactile shoulder rumble strips add a subtle full-scale road safety detail.
    const rumbleBars=createRoadShoulderRumblePlan(trackData.roads,{maxRoads:6,minLength:65,spacing:4.5,barLength:.72,barWidth:.42,edgeOffset:.52,maxBars:360});
    if(rumbleBars.length){
      const rumbleGeometry=new THREE.BoxGeometry(1,.025,1);
      const rumbleMaterial=mat(0x777b79,.92,0);
      const rumbleBatch=new THREE.InstancedMesh(rumbleGeometry,rumbleMaterial,rumbleBars.length);
      const rumblePose=new THREE.Object3D();
      rumbleBars.forEach((bar,index)=>{rumblePose.position.set(bar.x,.006,bar.z);rumblePose.rotation.y=bar.yaw;rumblePose.scale.set(bar.width,1,bar.length);rumblePose.updateMatrix();rumbleBatch.setMatrixAt(index,rumblePose.matrix);});
      rumbleBatch.instanceMatrix.needsUpdate=true;rumbleBatch.name='full-scale-paved-shoulder-rumble-strips';rumbleBatch.castShadow=false;rumbleBatch.receiveShadow=false;scene.add(rumbleBatch);
    }
    // Rolling natural terrain rises gradually away from roads; the drive corridor
    // remains level so this visual landscape pass cannot alter vehicle handling.
    // The authoritative terrain height field is shared by every visual LOD and
    // by player/QA wheel contacts. Nearby chunks use denser grids; distant chunks
    // step down in powers of two so adjacent chunk borders retain matching samples.
    const baseApron=createLandscapeApronPlan({roads:trackData.roads,pads:openWorldLayout.districts.map(d=>({x:d.x,z:d.z,radius:(Number(d.radius)||36)+30,fade:60})),extent:5000,segments:1024,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+211,roadClearance:34,maxRelief:destinationProfile.relief,edgeFade:destinationProfile.landform==='rolling-prairie'?900:destinationProfile.landform==='marine-cliffs'?520:620,detailExtent:680,detailSeed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+73,detailRoadClearance:34,detailMaxRelief:Math.max(8,Math.min(24,destinationProfile.relief*.16)),landform:destinationProfile.landform});
    const importedHeightAt=createImportedMapHeightSampler(map.id,trackData.roads);
    const apron=Object.freeze({...baseApron,heightAt:(x,z)=>Math.max(baseApron.heightAt(x,z),importedHeightAt?.(x,z)??0)});
    getOpenWorldRuntimeState().terrainHeightSampler=apron.heightAt;
    // Build the detailed mountain heightfield before terrain consumers and ecology.
    mountainProfile=getOpenWorldMountainProfile(map.id);
    const mountainRelief=Number.isFinite(destinationProfile?.relief)?Math.max(0,Math.min(250,destinationProfile.relief)):118;
    const mountainWidthScale=Number.isFinite(mountainProfile?.peakWidthScale)?Math.max(.65,Math.min(1.6,mountainProfile.peakWidthScale)):1;
    const mountainSeed=Math.max(0,Object.keys(ACTIVE_MAPS).indexOf(map.id)+307);
    const mountainHeightRange=getDistantMountainHeightRange(mountainRelief);
    mountainPlan=createDistantMountainRangePlan({seed:mountainSeed,layers:mountainRelief<28?1:mountainRelief<60?2:3,peaksPerLayer:mountainRelief<28?20:36,innerRadius:mountainRelief<28?2500:destinationProfile.landform==='marine-cliffs'?2050:1650,layerSpacing:520,...mountainHeightRange,widthScale:mountainWidthScale});
    mountainBelt=createContinuousMountainBeltPlan({peaks:mountainPlan.peaks,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,baseHeight:18,radialSpread:mountainProfile.radialSpread,angularSpread:mountainProfile.angularSpread,geologyAmplitude:mountainProfile.geologyAmplitude,blendPower:mountainProfile.blendPower,foothillLift:mountainProfile.foothillLift,foothillStart:.025,foothillEnd:.56,valleyDepth:mountainProfile.valleyDepth,roads:trackData.roads,roadClearance:34,roadBlend:76});
    terrainBundle=createWorldTerrainBundle({mapId:map.id,baseHeightAt:getOpenWorldRuntimeState().terrainHeightSampler,detailHeightAt:(x,z)=>sampleContinuousMountainBeltHeight(mountainBelt,x,z)});worldBuildContext.set('terrain',terrainBundle);
    getOpenWorldRuntimeState().terrainHeightSampler=terrainBundle.heightAt;
        // Audit centreline and both wheel-path edges against the exact same terrain
    // surface used by player and QA wheel contacts before terrain LOD is built.
    getOpenWorldRuntimeState().roadGradeReport=auditOpenWorldRoadGrades(trackData.roads,apron.heightAt,{sampleSpacing:20,roadElevation:0,maxLongitudinalGrade:.12,maxCrossfall:.16});
    getOpenWorldRuntimeState().roadSurfaceReport=auditOpenWorldRoadSurfaceClearance(trackData.roads,apron.heightAt,getRoadSurfaceElevationProfile(true),{sampleSpacing:20,minClearance:.001});
    getOpenWorldRuntimeState().roadCorridorReport=auditOpenWorldRoadCorridors(trackData.roads,apron.heightAt,{sampleSpacing:40,roadElevation:0,lateralOffsets:[0,4,8,16,24,32,48,64,80],maxLateralGrade:.35});
    getOpenWorldRuntimeState().terrainLod=createRegionalTerrainLodPlan({heightAt:apron.heightAt,extent:5000,chunkSize:1000,segments:[256,128,64,32],thresholds:[1450,2950,4350]});
    const applyTerrainChunk=chunk=>{
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(chunk.positions,3));
      geometry.setAttribute('normal',new THREE.BufferAttribute(chunk.normals,3));
      geometry.setAttribute('terrainCoarseHeight',new THREE.BufferAttribute(chunk.terrainCoarseHeight,1));
      geometry.setAttribute('terrainCoarseNormal',new THREE.BufferAttribute(chunk.terrainCoarseNormal,3));
      geometry.setIndex(new THREE.BufferAttribute(chunk.indices,1));
      geometry.computeBoundingSphere();
      let mesh=getOpenWorldRuntimeState().terrainLodMeshes.get(chunk.id);
      let previousGeometry=null;
      if(mesh){previousGeometry=mesh.geometry;mesh.geometry=geometry;}
      else{mesh=new THREE.Mesh(geometry,terrainLodGround);mesh.name='regional-terrain-lod-chunk-'+chunk.id;mesh.receiveShadow=true;mesh.castShadow=false;getOpenWorldRuntimeState().terrainLodMeshes.set(chunk.id,mesh);scene.add(mesh);}
      mesh.position.y=-.13;
      mesh.onBeforeRender=()=>{
        const terrainLod=getOpenWorldRuntimeState().terrainLod;
        if(chunk.lod>=terrainLod.thresholds.length||!latestSim){terrainMorphUniform.value=0;return;}
        const distance=Math.hypot(chunk.x0+terrainLod.chunkSize*.5-latestSim.x,chunk.z0+terrainLod.chunkSize*.5-latestSim.z);
        const threshold=terrainLod.thresholds[chunk.lod],band=Math.max(1,terrainLod.hysteresis*2);
        const start=threshold-terrainLod.hysteresis;
        terrainMorphUniform.value=Math.max(0,Math.min(1,(distance-start)/band));
      };
      return previousGeometry?()=>previousGeometry.dispose():null;
    };
    getOpenWorldRuntimeState().terrainLodApply=applyTerrainChunk;
    getOpenWorldRuntimeState().terrainLifecycle=createMspTerrainLodLifecycle({mapId:map.id,initialChunks:getOpenWorldRuntimeState().terrainLod.chunks,applyChunk:applyTerrainChunk,onApplyFailure:chunk=>getOpenWorldRuntimeState().terrainLod.rollbackChanged([chunk]),maxResidentChunks:getOpenWorldRuntimeState().terrainLod.chunks.length+2,loadBudget:2,unloadBudget:2});
    // Broad roadside cut banks add full-scale terrain transitions beyond the
    // clear driving corridor. One shared ground material keeps this visual pass light.
    const cuttings=createOpenWorldRoadCuttingPlan(trackData.roads,{maxRoads:8,minLength:54,innerOffset:7,crestOffset:18,outerOffset:27,segmentsPerRoad:12,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+101,maxHeight:5.2,heightAt:apron.heightAt,baseOffset:-.115});
    getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_CUT_COLLIDERS=createOpenWorldRoadCutBankColliders(cuttings);
    if(cuttings.indices.length){
      const cuttingGeometry=new THREE.BufferGeometry();
      cuttingGeometry.setAttribute('position',new THREE.Float32BufferAttribute(cuttings.positions,3));
      cuttingGeometry.setIndex(cuttings.indices);cuttingGeometry.computeVertexNormals();cuttingGeometry.computeBoundingSphere();
      const cuttingMesh=new THREE.Mesh(cuttingGeometry,naturalGround);
      cuttingMesh.name='full-scale-roadside-cut-bank-earthworks';cuttingMesh.receiveShadow=true;cuttingMesh.castShadow=false;scene.add(cuttingMesh);
      // Shallow swales collect runoff beyond the shoulder without intruding on the driving corridor.
      const runoff=createRoadRunoffPlan(trackData.roads,{maxRoads:6,minLength:58,innerOffset:2.5,outerOffset:6.5,segmentsPerRoad:16,depth:.42,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+401,terrainHeightAt:apron.heightAt});
      if(runoff.indices.length){
        const runoffGeometry=new THREE.BufferGeometry();
        runoffGeometry.setAttribute('position',new THREE.Float32BufferAttribute(runoff.positions,3));
        runoffGeometry.setIndex(runoff.indices);runoffGeometry.computeVertexNormals();runoffGeometry.computeBoundingSphere();
        const runoffMaterial=mat(map.id==='watch'?0x3b4940:0x4b5145,.98,0);
        const runoffMesh=new THREE.Mesh(runoffGeometry,runoffMaterial);
        runoffMesh.name='full-scale-roadside-runoff-swales';runoffMesh.receiveShadow=true;runoffMesh.castShadow=false;scene.add(runoffMesh);
      }
      // Full-scale reflective delineators improve road-edge readability at speed.
      const mapSeed=Object.keys(ACTIVE_MAPS).indexOf(map.id);
      const regionalReflectors=createRoadReflectorPlan(trackData.roads.filter(road=>road.kind!=='remote-scenic-trail'),{maxRoads:8,minLength:70,spacing:24,edgeOffset:3.2,maxPosts:120,seed:mapSeed+503});
      const remoteTrailReflectors=createOpenWorldRemoteTrailReflectorPlan(openWorldLayout.ribbons,{spacing:48,edgeOffset:2.5,maxPosts:256,seed:mapSeed+593});
      const reflectors={posts:[...regionalReflectors.posts,...remoteTrailReflectors.posts],count:regionalReflectors.count+remoteTrailReflectors.count,roadCount:regionalReflectors.roadCount+remoteTrailReflectors.roadCount};
      getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS=createOpenWorldRoadReflectorColliders(reflectors,{maxPosts:512});
      if(reflectors.count){
        const postGeometry=new THREE.CylinderGeometry(.075,.095,1.05,7);
        const postMaterial=mat(0xe0ded4,.72,.08);
        const postBatch=new THREE.InstancedMesh(postGeometry,postMaterial,reflectors.count);
        const reflectorGeometry=new THREE.BoxGeometry(.19,.24,.055);
        const reflectorMaterial=mat(0xd7d3bd,.32,.12);
        const reflectorBatch=new THREE.InstancedMesh(reflectorGeometry,reflectorMaterial,reflectors.count);
        const postPose=new THREE.Object3D(),reflectorPose=new THREE.Object3D();
        reflectors.posts.forEach((post,index)=>{
          const groundY=sampleOpenWorldGroundHeight(post.x,post.z);
          postPose.position.set(post.x,groundY+.525,post.z);postPose.rotation.y=post.yaw;postPose.updateMatrix();postBatch.setMatrixAt(index,postPose.matrix);
          reflectorPose.position.set(post.x,groundY+.79,post.z);reflectorPose.rotation.y=post.yaw+(post.side>0?Math.PI:0);reflectorPose.updateMatrix();reflectorBatch.setMatrixAt(index,reflectorPose.matrix);
        });
        postBatch.instanceMatrix.needsUpdate=true;reflectorBatch.instanceMatrix.needsUpdate=true;
        postBatch.name='full-scale-roadside-delineator-posts';reflectorBatch.name='roadside-reflective-delineator-faces';
        postBatch.castShadow=false;reflectorBatch.castShadow=false;scene.add(postBatch,reflectorBatch);
      }
      // Layered exposed rock seams make steep earthworks read as cut geology,
      // not uniformly grass-covered road ramps.
      const geology=createRoadCutGeologyPlan(trackData.roads,{maxRoads:6,minLength:62,innerOffset:18,outerOffset:27,segmentsPerRoad:18,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+101,maxHeight:5.2,layers:3,heightAt:apron.heightAt,baseOffset:-.115});
      if(geology.indices.length){
        const geologyGeometry=new THREE.BufferGeometry();
        geologyGeometry.setAttribute('position',new THREE.Float32BufferAttribute(geology.positions,3));
        geologyGeometry.setIndex(geology.indices);geologyGeometry.computeVertexNormals();geologyGeometry.computeBoundingSphere();
        const geologyMaterial=mat(map.id==='watch'||map.id==='mechanic'?0x514b43:0x6a5845,.96,0);
        const geologyMesh=new THREE.Mesh(geologyGeometry,geologyMaterial);
        geologyMesh.name='full-scale-road-cut-exposed-geological-strata';geologyMesh.receiveShadow=true;geologyMesh.castShadow=false;scene.add(geologyMesh);
      }
      // Concrete headwalls and recessed pipe sleeves add drainage infrastructure
      // to selected cut banks; one instanced pipe batch limits draw calls.
      const drainage=createRoadDrainagePlan(trackData.roads,{maxCulverts:8,minLength:68,bankInnerOffset:7,bankOuterOffset:27,pipeRadius:.82,pipeLength:18,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+307,terrainHeightAt:getOpenWorldRuntimeState().terrainHeightSampler});
      getOpenWorldCollisionRegistries().OPEN_WORLD_DRAINAGE_HEADWALL_COLLIDERS=createOpenWorldDrainageHeadwallColliders(drainage.culverts);
      if(drainage.count){
        const pipeGeometry=new THREE.CylinderGeometry(.82,.82,1,10,1,true);pipeGeometry.rotateZ(Math.PI/2);
        const pipeMaterial=mat(0x34383a,.94,.12);
        const pipes=new THREE.InstancedMesh(pipeGeometry,pipeMaterial,drainage.count);
        const pipeTransform=new THREE.Object3D();
        const wallMaterial=mat(0x77766f,.94,0);
        const wingwallBatch=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),wallMaterial,drainage.count*4);
        const wingwallPose=new THREE.Object3D();let wingwallIndex=0;
        drainage.culverts.forEach((culvert,index)=>{
          pipeTransform.position.set(culvert.x,culvert.elevation,culvert.z);pipeTransform.rotation.set(0,culvert.yaw,0);pipeTransform.scale.set(culvert.pipeLength,culvert.pipeRadius/.82,culvert.pipeRadius/.82);pipeTransform.updateMatrix();pipes.setMatrixAt(index,pipeTransform.matrix);
          const lateral=culvert.side*(culvert.pipeLength*.5);
          for(const end of [-1,1]){
            const x=culvert.x+Math.cos(culvert.yaw)*lateral*end,z=culvert.z-Math.sin(culvert.yaw)*lateral*end;
            addBox(scene,.72,culvert.wallHeight,culvert.wallWidth,wallMaterial,x,culvert.elevation+.35,z,0,culvert.yaw,0);
            // Flared wingwalls guide the embankment face into the culvert headwall.
            for(const side of [-1,1]){
              const axisX=Math.cos(culvert.yaw),axisZ=-Math.sin(culvert.yaw);
              const perpX=Math.sin(culvert.yaw),perpZ=Math.cos(culvert.yaw);
              wingwallPose.position.set(
                x+axisX*end*.85+perpX*side*1.05,
                culvert.elevation+.35,
                z+axisZ*end*.85+perpZ*side*1.05
              );
              wingwallPose.rotation.set(0,culvert.yaw+end*side*.35,0);
              wingwallPose.scale.set(2.2,culvert.wallHeight*.8,.48);
              wingwallPose.updateMatrix();wingwallBatch.setMatrixAt(wingwallIndex++,wingwallPose.matrix);
            }
          }
        });
        pipes.instanceMatrix.needsUpdate=true;
        wingwallBatch.instanceMatrix.needsUpdate=true;wingwallBatch.name='full-scale-culvert-flared-wingwalls';
        wingwallBatch.castShadow=true;wingwallBatch.receiveShadow=true;scene.add(wingwallBatch);pipes.name='full-scale-road-drainage-pipe-sleeves';pipes.castShadow=false;pipes.receiveShadow=true;scene.add(pipes);
        // Precast annular collars make both culvert mouths read as finished concrete outlets.
        const collarGeometry=new THREE.TorusGeometry(.9,.075,6,14);
        collarGeometry.rotateY(Math.PI/2);
        const collarMaterial=mat(0x85837b,.9,.04);
        const mouthCollars=new THREE.InstancedMesh(collarGeometry,collarMaterial,drainage.count*2);
        const collarPose=new THREE.Object3D();let collarIndex=0;
        drainage.culverts.forEach(culvert=>{
          const axisX=Math.cos(culvert.yaw),axisZ=-Math.sin(culvert.yaw);
          for(const end of [-1,1]){
            collarPose.position.set(
              culvert.x+axisX*end*culvert.pipeLength*.5,
              culvert.elevation,
              culvert.z+axisZ*end*culvert.pipeLength*.5
            );
            collarPose.rotation.set(0,culvert.yaw,0);collarPose.scale.set(1,1,1);
            collarPose.updateMatrix();mouthCollars.setMatrixAt(collarIndex++,collarPose.matrix);
          }
        });
        mouthCollars.instanceMatrix.needsUpdate=true;mouthCollars.name='full-scale-culvert-mouth-concrete-collars';
        mouthCollars.castShadow=true;mouthCollars.receiveShadow=true;scene.add(mouthCollars);
        const outlets=createRoadDrainageOutletPlan(drainage.culverts,{seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+719,terrainHeightAt:getOpenWorldRuntimeState().terrainHeightSampler});
        if(outlets.aprons.length){
          const apronGeometry=new THREE.BoxGeometry(1,.12,1);
          const apronMaterial=mat(0x5a574f,.98,0);
          const apronBatch=new THREE.InstancedMesh(apronGeometry,apronMaterial,outlets.aprons.length);
          const apronPose=new THREE.Object3D();
          outlets.aprons.forEach((apron,index)=>{
            apronPose.position.set(apron.x,apron.y+.045,apron.z);apronPose.rotation.y=apron.yaw;apronPose.scale.set(apron.length,1,apron.width);apronPose.updateMatrix();apronBatch.setMatrixAt(index,apronPose.matrix);
          });
          apronBatch.instanceMatrix.needsUpdate=true;apronBatch.name='full-scale-culvert-gravel-outlet-aprons';apronBatch.castShadow=false;apronBatch.receiveShadow=true;scene.add(apronBatch);
        }
        if(outlets.stones.length){
          const riprapGeometry=new THREE.DodecahedronGeometry(.5,0);
          const riprapMaterial=mat(0x69665e,.98,0);
          const riprapBatch=new THREE.InstancedMesh(riprapGeometry,riprapMaterial,outlets.stones.length);
          const rockPose=new THREE.Object3D();
          outlets.stones.forEach((stone,index)=>{
            rockPose.position.set(stone.x,stone.y+stone.scale*.22,stone.z);rockPose.rotation.set(.12,stone.yaw,.08);rockPose.scale.set(stone.scale,stone.scale*.62,stone.scale*.78);rockPose.updateMatrix();riprapBatch.setMatrixAt(index,rockPose.matrix);
          });
          riprapBatch.instanceMatrix.needsUpdate=true;riprapBatch.name='full-scale-culvert-outlet-riprap';riprapBatch.castShadow=false;riprapBatch.receiveShadow=true;scene.add(riprapBatch);
        }
        // A shallow, terrain-conforming scour ribbon carries the outlet visually
        // away from the road along the sampled downhill direction.
        const scour=createRoadDrainageScourChannelPlan(drainage.culverts,{seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1307,terrainHeightAt:getOpenWorldRuntimeState().terrainHeightSampler,maxChannels:16,length:24,width:5.4});
        if(scour.indices.length){
          const scourGeometry=new THREE.BufferGeometry();
          scourGeometry.setAttribute('position',new THREE.Float32BufferAttribute(scour.positions,3));
          scourGeometry.setAttribute('color',new THREE.Float32BufferAttribute(scour.colors,3));
          scourGeometry.setIndex(scour.indices);scourGeometry.computeVertexNormals();scourGeometry.computeBoundingSphere();
          const scourMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.97,metalness:0});
          const scourMesh=new THREE.Mesh(scourGeometry,scourMaterial);
          scourMesh.name='terrain-following-culvert-scour-channel-dressing';scourMesh.castShadow=false;scourMesh.receiveShadow=true;scene.add(scourMesh);
        }
        // Shallow gravel settling basins finish the downstream ends of the
        // terrain-following scour ribbons. They are visual dressing, not water simulation.
        const settling=createRoadDrainageSettlingBasinPlan(scour.channels,{
          terrainHeightAt:getOpenWorldRuntimeState().terrainHeightSampler,maxBasins:16,length:8.5,width:6.2
        });
        if(settling.basins.length){
          const basinGeometry=new THREE.SphereGeometry(1,12,6);
          const basinMaterial=mat(0x514e46,.99,0);
          const basinBatch=new THREE.InstancedMesh(basinGeometry,basinMaterial,settling.basins.length);
          const basinPose=new THREE.Object3D();
          settling.basins.forEach((basin,index)=>{
            basinPose.position.set(basin.x,basin.y+.075,basin.z);
            basinPose.rotation.y=basin.yaw;
            basinPose.scale.set(basin.length*.5,.075,basin.width*.5);
            basinPose.updateMatrix();basinBatch.setMatrixAt(index,basinPose.matrix);
          });
          basinBatch.instanceMatrix.needsUpdate=true;basinBatch.name='culvert-downstream-gravel-settling-basins';
          basinBatch.castShadow=false;basinBatch.receiveShadow=true;scene.add(basinBatch);
        }
      }
    }
  }else{
    addBox(scene,1120,.9,1120,wood,0,-.65,0);
    addBox(scene,1080,.12,1080,wood,0,-.13,0);
    addBox(scene,1050,.045,1050,edge,0,-.055,0);
    addBox(scene,1024,.055,1024,paper,0,-.16,0);
    buildTerrainEdges({id:map.id,addBox:(...args)=>addBox(scene,...args),mat});
  }
  if(openWorldLayout){
    // One batched landscape dressing pass: natural tree lines and a distant,
    // broken ridgeline add real-world depth without adding road colliders.
    const landscape=createOpenWorldLandscapePlan({roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+17,treeCount:biome.trees,extent:4300,heightAt:sampleOpenWorldGroundHeight,maxSlope:.72,slopeSampleSpacing:4});
    const forestUnderstory=createOpenWorldForestUnderstoryPlan({trees:landscape.trees,roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+7319,extent:4300,maxCount:Math.min(2400,Math.max(180,Math.round(biome.trees*.42))),heightAt:sampleOpenWorldGroundHeight,maxSlope:.72,slopeSampleSpacing:3.5});
    const forestFloor=createOpenWorldForestFloorPlan({trees:landscape.trees,roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+99173,destinationId:map.id,extent:4300,maxCount:Math.min(4200,Math.max(320,Math.round(biome.trees*.48))),heightAt:sampleOpenWorldGroundHeight,maxSlope:.82,slopeSampleSpacing:3.5});
    const deadwood=createOpenWorldDeadwoodPlan({trees:landscape.trees,roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+130363,destinationId:map.id,extent:4300,maxCount:Math.min(900,Math.max(90,Math.round(biome.trees*.11))),heightAt:sampleOpenWorldGroundHeight,maxSlope:.42,slopeSampleSpacing:3.5});
    const forestFungi=createOpenWorldForestFungiPlan({patches:forestFloor.patches,logs:deadwood.logs,roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+130931,destinationId:map.id,maxMushrooms:Math.min(900,Math.max(100,Math.round(biome.trees*.09))),maxBrackets:Math.min(500,Math.max(40,Math.round(biome.trees*.045))),extent:4300,heightAt:sampleOpenWorldGroundHeight,maxSlope:.8,slopeSampleSpacing:3.5});
    getOpenWorldRuntimeState().forestFungiReport={mushroomCount:forestFungi.mushroomCount,bracketCount:forestFungi.bracketCount,roadRejectedCount:forestFungi.roadRejectedCount,districtRejectedCount:forestFungi.districtRejectedCount,slopeRejectedCount:forestFungi.slopeRejectedCount};
    const treeTransform=new THREE.Object3D();
    const treeSpecies=createOpenWorldTreeSpeciesPlan({trees:landscape.trees,destinationId:map.id});
    // Match trunk collision radius to the destination's rendered cylinder profile.
    getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS=createOpenWorldSceneryColliders({trees:landscape.trees,treeRadius:treeSpecies.profile.trunkRadiusBottom});
    const trunkEpiphytes=createOpenWorldTrunkEpiphytePlan({trees:landscape.trees,destinationId:map.id,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+131071,trunkHeight:treeSpecies.profile.trunkHeight,trunkRadiusTop:treeSpecies.profile.trunkRadiusTop,trunkRadiusBottom:treeSpecies.profile.trunkRadiusBottom,canopyShapes:treeSpecies.profile.canopyShapes,maxCount:Math.min(1800,Math.max(120,Math.round(biome.trees*.18)))});
    const treeRoots=createOpenWorldTreeRootPlan({trees:landscape.trees,roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+131173,destinationId:map.id,extent:4300,maxSegments:Math.min(7200,Math.max(240,Math.round(biome.trees*.95))),trunkRadiusBottom:treeSpecies.profile.trunkRadiusBottom,heightAt:sampleOpenWorldGroundHeight,maxSlope:.48,slopeSampleSpacing:2.5,roadClearance:2.2,districtClearance:8,minScale:.85});
    getOpenWorldRuntimeState().treeRootReport={count:treeRoots.count,invalidTreeCount:treeRoots.invalidTreeCount,roadRejectedCount:treeRoots.roadRejectedCount,districtRejectedCount:treeRoots.districtRejectedCount,slopeRejectedCount:treeRoots.slopeRejectedCount,invalidHeightSampleCount:treeRoots.invalidHeightSampleCount,truncatedCount:treeRoots.truncatedCount};
    getOpenWorldRuntimeState().trunkEpiphyteReport={count:trunkEpiphytes.count,mossCount:trunkEpiphytes.mossCount,lichenCount:trunkEpiphytes.lichenCount,invalidTreeCount:trunkEpiphytes.invalidTreeCount};
    const trunkMaterial=mat(0x51402f,.96,0);
    const trunkGeometry=new THREE.CylinderGeometry(treeSpecies.profile.trunkRadiusTop,treeSpecies.profile.trunkRadiusBottom,treeSpecies.profile.trunkHeight,6);
    const trunkProxyProfile=getOpenWorldTrunkProxyGeometryProfile({radiusTop:treeSpecies.profile.trunkRadiusTop,radiusBottom:treeSpecies.profile.trunkRadiusBottom,height:treeSpecies.profile.trunkHeight});
    const trunkProxyGeometry=new THREE.CylinderGeometry(trunkProxyProfile.radiusTop,trunkProxyProfile.radiusBottom,trunkProxyProfile.height,trunkProxyProfile.radialSegments,trunkProxyProfile.heightSegments);
    const trunkCells=partitionOpenWorldInstances(landscape.trees,{cellSize:500});
    trunkCells.forEach(cell=>{
      const trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,cell.items.length);
      trunks.name='open-world-tree-trunks-'+cell.key;trunks.castShadow=false;trunks.receiveShadow=false;
      cell.items.forEach((tree,index)=>{
        treeTransform.position.set(tree.x,tree.y+treeSpecies.profile.trunkHeight*.5*tree.scale,tree.z);treeTransform.rotation.set(0,tree.rotation,0);treeTransform.scale.setScalar(tree.scale);treeTransform.updateMatrix();trunks.setMatrixAt(index,treeTransform.matrix);
      });
      trunks.instanceMatrix.needsUpdate=true;trunks.computeBoundingSphere();addOpenWorldVegetationBatch(trunks,cell,{enterDistance:5600,proxyGeometry:trunkProxyGeometry});
    });
    // Exposed root flares blend mature trunks into the sampled forest terrain.
    // Two tapered segments per radial root are batched in the existing 500m cells.
    if(treeRoots.count){
      const rootGeometry=new THREE.CylinderGeometry(.25,.5,1,6,1),rootMaterial=mat(0xffffff,.98,0);
      const rootCells=partitionOpenWorldInstances(treeRoots.segments,{cellSize:500}),rootPose=new THREE.Object3D(),rootDirection=new THREE.Vector3(),rootUp=new THREE.Vector3(0,1,0),rootColor=new THREE.Color();
      rootCells.forEach(cell=>{
        const roots=new THREE.InstancedMesh(rootGeometry,rootMaterial,cell.items.length);
        roots.name='open-world-tree-root-flares-'+cell.key;roots.castShadow=false;roots.receiveShadow=true;
        cell.items.forEach((root,index)=>{
          rootPose.position.set(root.x,root.y,root.z);rootDirection.set(root.dx,root.dy,root.dz).normalize();rootPose.quaternion.setFromUnitVectors(rootUp,rootDirection);rootPose.scale.set(root.radiusBottom*2,root.length,root.radiusBottom*2);rootPose.updateMatrix();roots.setMatrixAt(index,rootPose.matrix);
          rootColor.setHex(root.color);roots.setColorAt(index,rootColor);
        });
        roots.instanceMatrix.needsUpdate=true;if(roots.instanceColor)roots.instanceColor.needsUpdate=true;roots.computeBoundingSphere();addOpenWorldVegetationBatch(roots,cell,{enterDistance:1750});
      });
    }
    // Bark-hugging moss and crustose lichen add close-range trunk microdetail.
    // One shared ellipsoid geometry is instanced in the existing vegetation cells.
    if(trunkEpiphytes.count){
      const epiphyteGeometry=new THREE.SphereGeometry(.5,8,6),epiphyteMaterial=mat(0xffffff,.98,0);
      const epiphyteCells=partitionOpenWorldInstances(trunkEpiphytes.colonies,{cellSize:500}),epiphytePose=new THREE.Object3D(),epiphyteColor=new THREE.Color();
      epiphyteCells.forEach(cell=>{
        const colonies=new THREE.InstancedMesh(epiphyteGeometry,epiphyteMaterial,cell.items.length);
        colonies.name='open-world-tree-trunk-epiphytes-'+cell.key;colonies.castShadow=false;colonies.receiveShadow=false;
        cell.items.forEach((colony,index)=>{
          epiphytePose.position.set(colony.x,colony.y,colony.z);epiphytePose.rotation.set(0,colony.yaw,0);epiphytePose.scale.set(colony.scaleX,colony.scaleY,colony.scaleZ);epiphytePose.updateMatrix();colonies.setMatrixAt(index,epiphytePose.matrix);
          epiphyteColor.setHex(colony.color);epiphyteColor.offsetHSL(0,-.025,(colony.canopyCover-.5)*.045);colonies.setColorAt(index,epiphyteColor);
        });
        colonies.instanceMatrix.needsUpdate=true;if(colonies.instanceColor)colonies.instanceColor.needsUpdate=true;colonies.computeBoundingSphere();addOpenWorldVegetationBatch(colonies,cell,{enterDistance:1050});
      });
    }
    const canopyGeometries=treeSpecies.profile.canopyShapes.map((shape,index)=>{
      const radius=treeSpecies.profile.canopyRadii[index],height=treeSpecies.profile.canopyHeights[index]*1.55;
      if(shape==='conifer')return new THREE.ConeGeometry(radius,height,8);
      if(shape==='broadleaf')return new THREE.SphereGeometry(radius,10,7);
      if(shape==='umbrella'){const geometry=new THREE.SphereGeometry(radius,10,6);geometry.scale(1,.52,1);return geometry;}
      if(shape==='scrub'){const geometry=new THREE.IcosahedronGeometry(radius,0);geometry.scale(1,.62,1);return geometry;}
      return new THREE.IcosahedronGeometry(radius,1);
    });
    const canopyProxyGeometries=treeSpecies.profile.canopyShapes.map((shape,index)=>{
      const profile=getOpenWorldCanopyProxyGeometryProfile(shape,{radius:treeSpecies.profile.canopyRadii[index],height:treeSpecies.profile.canopyHeights[index]*1.55});
      let geometry;
      if(profile.type==='cone')geometry=new THREE.ConeGeometry(profile.radius,profile.height,profile.radialSegments,profile.heightSegments);
      else if(profile.type==='sphere')geometry=new THREE.SphereGeometry(profile.radius,profile.widthSegments,profile.heightSegments);
      else geometry=new THREE.IcosahedronGeometry(profile.radius,profile.detail);
      if(profile.scaleY!==1)geometry.scale(1,profile.scaleY,1);
      return geometry;
    });
    treeSpecies.groups.forEach((group,variant)=>{
      if(!group.length)return;
      const canopyMaterial=mat(group[0].color,.94,0);
      canopyMaterial.onBeforeCompile=shader=>{
        shader.uniforms.uFoliageTime={value:0};
        shader.uniforms.uFoliageWind={value:new THREE.Vector2(0,0)};
        shader.uniforms.uFoliageSway={value:0};
        shader.uniforms.uFoliageTurbulence={value:0};
        const leafProfile=getLeafTranslucencyProfile(variant);
        const leafPatch=createFoliageTranslucencyShaderPatch();
        shader.uniforms.uLeafSunDirection={value:new THREE.Vector3(0,1,0)};
        shader.uniforms.uLeafTranslucency={value:leafProfile.transmission};
        shader.uniforms.uLeafTransmissionColor={value:new THREE.Color(leafProfile.tint)};
        shader.uniforms.uLeafThickness={value:leafProfile.thickness};
        shader.uniforms.uLeafWrap={value:leafProfile.wrap};
        shader.uniforms.uLeafSunIntensity={value:1};
        shader.fragmentShader=shader.fragmentShader.replace(
          '#include <common>',
          '#include <common>\n'+leafPatch.fragmentHeader
        );
        shader.fragmentShader=injectFoliageTranslucencyBody(shader.fragmentShader,leafPatch.fragmentBody);
        shader.vertexShader=shader.vertexShader.replace(
          '#include <common>',
          '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;\nuniform float uFoliageTurbulence;'
        ).replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float macroWindWave=sin(uFoliageTime*0.85+instanceMatrix[3].x*0.013+instanceMatrix[3].z*0.017);
          float macroWindFlutter=sin(uFoliageTime*2.8+instanceMatrix[3].x*0.061+instanceMatrix[3].z*0.047);
          float macroWindBend=(0.035+macroWindWave*0.018+macroWindFlutter*0.009*uFoliageTurbulence)*uFoliageSway*max(position.y,0.0);
          transformed.x+=uFoliageWind.x*macroWindBend+macroWindWave*0.012*uFoliageSway*max(position.y,0.0);
          transformed.z+=uFoliageWind.y*macroWindBend;
          `
        );
        canopyMaterial.userData.foliageWindShader=shader;
      };
      canopyMaterial.customProgramCacheKey=()=>`macro-drift-foliage-wind-leaf-translucency-species-${variant}-v2`;
      getWorldEnvironmentState('foliageWindMaterials')?.push(canopyMaterial);
      const canopyCells=partitionOpenWorldInstances(group,{cellSize:500});
      canopyCells.forEach(cell=>{
        const mesh=new THREE.InstancedMesh(canopyGeometries[variant],canopyMaterial,cell.items.length);
        mesh.name='open-world-'+treeSpecies.profile.canopyShapes[variant]+'-canopies-'+cell.key;
        mesh.castShadow=false;mesh.receiveShadow=false;
        cell.items.forEach((tree,index)=>{
          // Canopy and trunk share the exact ground sample captured by the terrain-aware forest planner.
          treeTransform.position.set(tree.x,tree.y+treeSpecies.profile.canopyHeights[variant]*tree.scale,tree.z);
          treeTransform.rotation.set(0,tree.rotation,0);
          treeTransform.scale.setScalar(tree.scale);
          treeTransform.updateMatrix();mesh.setMatrixAt(index,treeTransform.matrix);
        });
        mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:5600,proxyGeometry:canopyProxyGeometries[variant]});
      });
    });
    // Canopy-aware fern clusters add a second ecological layer beneath the
    // regional tree groves. All fronds are instanced and use the same spatial
    // cell streaming and far-density proxy path as the surrounding vegetation.
    if(forestUnderstory.ferns.length){
      const fernFrondData=createOpenWorldFernFrondGeometryData({length:.72,maxWidth:.16,leafletPairs:8,stemWidth:.012,leafletAngle:.42});
      const fernGeometry=new THREE.BufferGeometry();
      fernGeometry.setAttribute('position',new THREE.Float32BufferAttribute(fernFrondData.positions,3));
      fernGeometry.computeVertexNormals();
      const fernMaterial=mat(0xffffff,.99,0);
      // Ferns share the destination foliage wind field. The squared height
      // weight anchors each frond at its base while gusts move the leaflet tips.
      fernMaterial.onBeforeCompile=shader=>{
        shader.uniforms.uFoliageTime={value:0};
        shader.uniforms.uFoliageWind={value:new THREE.Vector2(0,0)};
        shader.uniforms.uFoliageSway={value:0};
        shader.uniforms.uFoliageTurbulence={value:0};
        shader.vertexShader=shader.vertexShader.replace(
          '#include <common>',
          '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;\nuniform float uFoliageTurbulence;'
        ).replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float fernWave=sin(uFoliageTime*.82+instanceMatrix[3].x*.13+instanceMatrix[3].z*.11);
          float fernFlutter=sin(uFoliageTime*2.7+instanceMatrix[3].x*.23+instanceMatrix[3].z*.19);
          float fernHeight=clamp(position.y/.72,0.0,1.0);
          float fernBend=(.075+fernWave*.028+fernFlutter*.018*uFoliageTurbulence)*uFoliageSway*fernHeight*fernHeight;
          transformed.x+=uFoliageWind.x*fernBend+fernWave*.018*uFoliageSway*fernHeight*fernHeight;
          transformed.z+=uFoliageWind.y*fernBend;
          `
        );
        fernMaterial.userData.foliageWindShader=shader;
      };
      fernMaterial.customProgramCacheKey=()=>'macro-drift-forest-understory-wind-v1';
      getWorldEnvironmentState('foliageWindMaterials')?.push(fernMaterial);
      const fernPalette=[0x49633c,0x61794a,0x7b8650];
      const fernTransform=new THREE.Object3D(),fernColor=new THREE.Color();
      const fernCells=partitionOpenWorldInstances(forestUnderstory.ferns,{cellSize:500});
      fernCells.forEach(cell=>{
        const frondCount=5,ferns=new THREE.InstancedMesh(fernGeometry,fernMaterial,cell.items.length*frondCount);
        ferns.name='open-world-forest-understory-ferns-'+cell.key;ferns.castShadow=false;ferns.receiveShadow=false;
        let index=0;
        for(const plant of cell.items){
          for(let frond=0;frond<frondCount;frond++){
            const angle=plant.rotation+frond*Math.PI*2/frondCount;
            const radial=.12*plant.scale;
            fernTransform.position.set(plant.x+Math.cos(angle)*radial+plant.normalX*.06*plant.scale,plant.y+.32*plant.scale+plant.normalY*.06*plant.scale,plant.z+Math.sin(angle)*radial+plant.normalZ*.06*plant.scale);
            fernTransform.quaternion.setFromUnitVectors(grassUp,new THREE.Vector3(plant.normalX,plant.normalY,plant.normalZ));fernTransform.rotateY(angle);fernTransform.rotateX(.24*Math.cos(angle));fernTransform.rotateZ(.24*Math.sin(angle));
            fernTransform.scale.set(.78*plant.scale,.86*plant.scale,.78*plant.scale);
            fernTransform.updateMatrix();ferns.setMatrixAt(index,fernTransform.matrix);
            fernColor.setHex(fernPalette[plant.variant]);
            fernColor.offsetHSL(0,-.012,(plant.canopyCover-.35)*.08);
            ferns.setColorAt(index,fernColor);index++;
          }
        }
        ferns.instanceMatrix.needsUpdate=true;if(ferns.instanceColor)ferns.instanceColor.needsUpdate=true;
        ferns.computeBoundingSphere();addOpenWorldVegetationBatch(ferns,cell,{enterDistance:1450});
      });
    }
    // Low-profile leaf litter, forest duff and moss mats fill gaps beneath canopy.
    if(forestFloor.patches.length){
      const forestFloorGeometry=new THREE.DodecahedronGeometry(.5,0),forestFloorMaterial=mat(0xffffff,.99,0);
      const forestFloorCells=partitionOpenWorldInstances(forestFloor.patches,{cellSize:500}),floorTransform=new THREE.Object3D(),floorColor=new THREE.Color(),floorNormal=new THREE.Vector3(),floorUp=new THREE.Vector3(0,1,0);
      forestFloorCells.forEach(cell=>{
        const litter=new THREE.InstancedMesh(forestFloorGeometry,forestFloorMaterial,cell.items.length);
        litter.name='open-world-forest-floor-duff-moss-'+cell.key;litter.castShadow=false;litter.receiveShadow=true;
        cell.items.forEach((patch,index)=>{floorNormal.set(patch.normalX,patch.normalY,patch.normalZ).normalize();floorTransform.position.set(patch.x+floorNormal.x*.025,patch.y+floorNormal.y*.025,patch.z+floorNormal.z*.025);floorTransform.quaternion.setFromUnitVectors(floorUp,floorNormal);floorTransform.rotateY(patch.rotation);floorTransform.scale.set(patch.scaleX,patch.scaleY*.075,patch.scaleZ);floorTransform.updateMatrix();litter.setMatrixAt(index,floorTransform.matrix);floorColor.setHex(patch.color);litter.setColorAt(index,floorColor);});
        litter.instanceMatrix.needsUpdate=true;if(litter.instanceColor)litter.instanceColor.needsUpdate=true;litter.computeBoundingSphere();addOpenWorldVegetationBatch(litter,cell,{enterDistance:1750});
      });
    }
    // Fallen deadwood adds forest-floor scale cues and natural variation. Logs are
    // terrain-aligned at both ends, instanced by 500m cell and streamed with vegetation.
    if(deadwood.logs.length){
      const deadwoodGeometry=new THREE.CylinderGeometry(.5,.5,1,7,1),deadwoodMaterial=mat(0xffffff,.96,0);
      const deadwoodCells=partitionOpenWorldInstances(deadwood.logs,{cellSize:500}),logTransform=new THREE.Object3D(),logDirection=new THREE.Vector3(),logNormal=new THREE.Vector3(),logSide=new THREE.Vector3(),logUp=new THREE.Vector3(),logBasis=new THREE.Matrix4(),logColor=new THREE.Color();
      deadwoodCells.forEach(cell=>{
        const logs=new THREE.InstancedMesh(deadwoodGeometry,deadwoodMaterial,cell.items.length);
        logs.name='open-world-forest-deadwood-logs-'+cell.key;logs.castShadow=false;logs.receiveShadow=true;
        cell.items.forEach((log,index)=>{
          logTransform.position.set((log.x1+log.x2)*.5,(log.y1+log.y2)*.5,(log.z1+log.z2)*.5);
          logDirection.set(log.x2-log.x1,log.y2-log.y1,log.z2-log.z1).normalize();
          logNormal.set(log.normalX,log.normalY,log.normalZ);logNormal.addScaledVector(logDirection,-logNormal.dot(logDirection));if(logNormal.lengthSq()<1e-8)logNormal.set(0,1,0).addScaledVector(logDirection,-logDirection.y);logNormal.normalize();logSide.crossVectors(logDirection,logNormal).normalize();logUp.crossVectors(logSide,logDirection).normalize();logBasis.makeBasis(logSide,logDirection,logUp);logTransform.quaternion.setFromRotationMatrix(logBasis);
          logTransform.scale.set(log.radius,log.length,log.radius);logTransform.updateMatrix();
          logs.setMatrixAt(index,logTransform.matrix);logColor.setHex(log.color);logs.setColorAt(index,logColor);
        });
        logs.instanceMatrix.needsUpdate=true;if(logs.instanceColor)logs.instanceColor.needsUpdate=true;
        logs.computeBoundingSphere();addOpenWorldVegetationBatch(logs,cell,{enterDistance:1950});
      });
    }
    // Fungal fruiting bodies add a small-scale ecological layer to shaded
    // forest-floor patches and fallen logs. Separate cap/stem batches share the
    // existing 500m vegetation cells and are streamed only at close range.
    if(forestFungi.mushroomCount){
      const mushroomStemGeometry=new THREE.CylinderGeometry(.5,.5,1,7,1),mushroomCapGeometry=new THREE.SphereGeometry(.5,9,6);
      const mushroomStemMaterial=mat(0xe0d5bd,.94,0),mushroomCapMaterial=mat(0xffffff,.91,0);
      const mushroomCells=partitionOpenWorldInstances(forestFungi.mushrooms,{cellSize:500}),stemPose=new THREE.Object3D(),capPose=new THREE.Object3D(),fungusColor=new THREE.Color();
      mushroomCells.forEach(cell=>{
        const stems=new THREE.InstancedMesh(mushroomStemGeometry,mushroomStemMaterial,cell.items.length),caps=new THREE.InstancedMesh(mushroomCapGeometry,mushroomCapMaterial,cell.items.length);
        stems.name='open-world-forest-floor-mushroom-stems-'+cell.key;caps.name='open-world-forest-floor-mushroom-caps-'+cell.key;
        stems.castShadow=false;caps.castShadow=false;stems.receiveShadow=true;caps.receiveShadow=true;
        cell.items.forEach((mushroom,index)=>{
          stemPose.position.set(mushroom.x,mushroom.y+mushroom.stemHeight*.5,mushroom.z);stemPose.rotation.set(0,mushroom.yaw,0);stemPose.scale.set(mushroom.stemRadius*2,mushroom.stemHeight,mushroom.stemRadius*2);stemPose.updateMatrix();stems.setMatrixAt(index,stemPose.matrix);
          capPose.position.set(mushroom.x,mushroom.y+mushroom.stemHeight,mushroom.z);capPose.rotation.set(.08*Math.sin(mushroom.yaw),mushroom.yaw,.08*Math.cos(mushroom.yaw));capPose.scale.set(mushroom.capRadius*2,mushroom.capHeight*2,mushroom.capRadius*2);capPose.updateMatrix();caps.setMatrixAt(index,capPose.matrix);
          fungusColor.setHex(mushroom.color);fungusColor.offsetHSL(0,-.035,(mushroom.canopyCover-.4)*.06);caps.setColorAt(index,fungusColor);
        });
        stems.instanceMatrix.needsUpdate=true;caps.instanceMatrix.needsUpdate=true;if(caps.instanceColor)caps.instanceColor.needsUpdate=true;
        stems.computeBoundingSphere();caps.computeBoundingSphere();addOpenWorldVegetationBatch(stems,cell,{enterDistance:720});addOpenWorldVegetationBatch(caps,cell,{enterDistance:720});
      });
    }
    // Shelf fungi are flattened, layered brackets attached directly to deadwood.
    if(forestFungi.bracketCount){
      const bracketGeometry=new THREE.SphereGeometry(.5,9,5),bracketMaterial=mat(0xffffff,.93,0),bracketCells=partitionOpenWorldInstances(forestFungi.brackets,{cellSize:500}),bracketPose=new THREE.Object3D(),bracketColor=new THREE.Color();
      bracketCells.forEach(cell=>{
        const shelves=new THREE.InstancedMesh(bracketGeometry,bracketMaterial,cell.items.length);
        shelves.name='open-world-deadwood-shelf-fungi-'+cell.key;shelves.castShadow=false;shelves.receiveShadow=true;
        cell.items.forEach((fungus,index)=>{
          bracketPose.position.set(fungus.x,fungus.y,fungus.z);bracketPose.rotation.set(.08, fungus.yaw,.04);bracketPose.scale.set(fungus.width,fungus.thickness,fungus.depth);bracketPose.updateMatrix();shelves.setMatrixAt(index,bracketPose.matrix);
          bracketColor.setHex(fungus.color);shelves.setColorAt(index,bracketColor);
        });
        shelves.instanceMatrix.needsUpdate=true;if(shelves.instanceColor)shelves.instanceColor.needsUpdate=true;shelves.computeBoundingSphere();addOpenWorldVegetationBatch(shelves,cell,{enterDistance:950});
      });
    }
    // A single instanced roadside grass field adds close-range ground detail.
    // It stays outside road clearances and district footprints, and shares the
    // destination wind uniforms with the distant tree canopy animation.
    const groundCoverProfile=getOpenWorldGroundCoverProfile(map.id,{pc:pcGraphicsDevice});
    const grassBladeCount=groundCoverProfile.bladesPerTuft;
    const grassPlan=createOpenWorldGrassPlan({roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+311,maxCount:biome.grass,extent:4300,terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):0,maxSlope:.72});
    if(grassPlan.grass.length){
      const grassMaterial=mat(0xffffff,.98,0);
      grassMaterial.onBeforeCompile=shader=>{
        shader.uniforms.uFoliageTime={value:0};
        shader.uniforms.uFoliageWind={value:new THREE.Vector2(0,0)};
        shader.uniforms.uFoliageSway={value:0};
        shader.uniforms.uFoliageTurbulence={value:0};
        shader.vertexShader=shader.vertexShader.replace(
          '#include <common>',
          '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;\nuniform float uFoliageTurbulence;'
        ).replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float grassWave=sin(uFoliageTime*1.05+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17);
          float grassFlutter=sin(uFoliageTime*3.4+instanceMatrix[3].x*.37+instanceMatrix[3].z*.29);
          float grassHeight=max(position.y+.36,0.0);
          float grassBend=(.11+grassWave*.035+grassFlutter*.025*uFoliageTurbulence)*uFoliageSway*grassHeight*grassHeight;
          transformed.x+=uFoliageWind.x*grassBend+grassWave*.035*uFoliageSway*grassHeight*grassHeight;
          transformed.z+=uFoliageWind.y*grassBend;
          `
        );
        grassMaterial.userData.foliageWindShader=shader;
      };
      grassMaterial.customProgramCacheKey=()=>'macro-drift-roadside-grass-wind-v2';
      getWorldEnvironmentState('foliageWindMaterials')?.push(grassMaterial);
      const grassGeometry=new THREE.ConeGeometry(groundCoverProfile.radius*groundCoverProfile.bladeWidthScale,.72*groundCoverProfile.height,groundCoverProfile.bladeSegments,1);
      const grassCells=partitionOpenWorldInstances(grassPlan.grass,{cellSize:500});
      const grassColor=new THREE.Color();
      grassCells.forEach(cell=>{
        const grassMesh=new THREE.InstancedMesh(grassGeometry,grassMaterial,cell.items.length*grassBladeCount);
        grassMesh.name='open-world-wind-swept-roadside-grass-'+cell.key;
        grassMesh.castShadow=false;grassMesh.receiveShadow=false;
        let bladeIndex=0;
        for(const tuft of cell.items){
          for(let blade=0;blade<grassBladeCount;blade++){
            const angle=tuft.rotation+blade*Math.PI*2/grassBladeCount;
            const radial=grassBladeCount>3?groundCoverProfile.radius*(blade%2===0?.58:1):.12;
            const offset=radial*(blade%2===0?1:-1);
            const x=tuft.x+Math.cos(angle)*offset,z=tuft.z+Math.sin(angle)*offset;
            const ground=sampleOpenWorldGroundHeight(x,z);
            grassNormal.set(tuft.normalX,tuft.normalY,tuft.normalZ).normalize();
            const lift=.36*groundCoverProfile.height*tuft.scale;
            treeTransform.position.set(x+grassNormal.x*lift,ground+grassNormal.y*lift,z+grassNormal.z*lift);
            treeTransform.quaternion.setFromUnitVectors(grassUp,grassNormal);treeTransform.rotateY(angle);
            treeTransform.scale.set(1,tuft.scale*(blade%2===0?1:.82),1);
            treeTransform.updateMatrix();grassMesh.setMatrixAt(bladeIndex,treeTransform.matrix);
            grassColor.setHex(groundCoverProfile.palette[tuft.variant]);
            grassColor.offsetHSL(0,(blade%2===0?-.018:.018),blade%2===0?-.025:.025);
            grassMesh.setColorAt(bladeIndex,grassColor);bladeIndex++;
          }
        }
        grassMesh.instanceMatrix.needsUpdate=true;
        if(grassMesh.instanceColor)grassMesh.instanceColor.needsUpdate=true;
        grassMesh.computeBoundingSphere();addOpenWorldVegetationBatch(grassMesh,cell,{enterDistance:1550});
      });
    }
    // Destination-specific low shrubs add layered roadside ecology with one instanced draw.
    const shrubPlan=createOpenWorldShrubPlan({grass:grassPlan.grass,destinationId:map.id,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+2201,maxCount:biome.shrubs,minSpacing:9.5});
    if(shrubPlan.shrubs.length){
      const shrubMaterial=mat(0x536b43,.98,0);
      shrubMaterial.onBeforeCompile=shader=>{
        shader.uniforms.uFoliageTime={value:0};
        shader.uniforms.uFoliageWind={value:new THREE.Vector2(0,0)};
        shader.uniforms.uFoliageSway={value:0};
        shader.uniforms.uFoliageTurbulence={value:0};
        shader.vertexShader=shader.vertexShader.replace(
          '#include <common>',
          '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;\nuniform float uFoliageTurbulence;'
        ).replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float shrubWave=sin(uFoliageTime*.62+instanceMatrix[3].x*.11+instanceMatrix[3].z*.09);
          float shrubFlutter=sin(uFoliageTime*2.5+instanceMatrix[3].x*.043+instanceMatrix[3].z*.039);\n          float shrubBend=(.012+shrubWave*.008+shrubFlutter*.004*uFoliageTurbulence)*uFoliageSway*max(position.y+.25,0.0);
          transformed.x+=uFoliageWind.x*shrubBend;
          transformed.z+=uFoliageWind.y*shrubBend+shrubWave*.006*uFoliageSway*max(position.y+.25,0.0);
          `
        );
        shrubMaterial.userData.foliageWindShader=shader;
      };
      shrubMaterial.customProgramCacheKey=()=>'macro-drift-roadside-shrub-wind-v2';
      getWorldEnvironmentState('foliageWindMaterials')?.push(shrubMaterial);
      const shrubGeometry=new THREE.IcosahedronGeometry(1,1);
      const shrubCells=partitionOpenWorldInstances(shrubPlan.shrubs,{cellSize:500});
      const shrubColor=new THREE.Color();
      shrubCells.forEach(cell=>{
        const shrubs=new THREE.InstancedMesh(shrubGeometry,shrubMaterial,cell.items.length);
        shrubs.name='open-world-destination-roadside-shrubs-'+cell.key;
        shrubs.castShadow=false;shrubs.receiveShadow=false;
        cell.items.forEach((shrub,index)=>{
          const ground=sampleOpenWorldGroundHeight(shrub.x,shrub.z);
          const shrubNormal=new THREE.Vector3(shrub.normalX,shrub.normalY,shrub.normalZ).normalize();
          treeTransform.position.set(shrub.x+shrubNormal.x*shrub.scale*.08,ground+shrub.scale*.55+shrubNormal.y*shrub.scale*.08,shrub.z+shrubNormal.z*shrub.scale*.08);
          treeTransform.quaternion.setFromUnitVectors(grassUp,shrubNormal);treeTransform.rotateY(shrub.rotation);
          treeTransform.scale.set(shrub.scale*1.35,shrub.scale*.82,shrub.scale*1.15);
          treeTransform.updateMatrix();shrubs.setMatrixAt(index,treeTransform.matrix);
          shrubColor.setHex(shrub.color);shrubs.setColorAt(index,shrubColor);
        });
        shrubs.instanceMatrix.needsUpdate=true;
        if(shrubs.instanceColor)shrubs.instanceColor.needsUpdate=true;
        shrubs.computeBoundingSphere();addOpenWorldVegetationBatch(shrubs,cell,{enterDistance:2600});
      });
    }
    // Destination-specific wildflower pockets soften the roadside without
    // obscuring the road edge. All flower parts are instanced and scenery-only.
    const wildflowerPlan=createOpenWorldWildflowerPlan({grass:grassPlan.grass,destinationId:map.id,maxCount:biome.flowers});
    if(wildflowerPlan.flowers.length){
      const stemMaterial=mat(0x526b3c,.98,0);
      const petalMaterial=mat(0xe7d8bd,.82,0);
      const centerMaterial=mat(0xc59b48,.82,0);
      const configureFlowerWind=material=>{
        material.onBeforeCompile=shader=>{
          shader.uniforms.uFoliageTime={value:0};
          shader.uniforms.uFoliageWind={value:new THREE.Vector2(0,0)};
          shader.uniforms.uFoliageSway={value:0};
        shader.uniforms.uFoliageTurbulence={value:0};
          shader.vertexShader=shader.vertexShader.replace(
            '#include <common>',
            '#include <common>\nuniform float uFoliageTime;\nuniform vec2 uFoliageWind;\nuniform float uFoliageSway;\nuniform float uFoliageTurbulence;'
          ).replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            float flowerWave=sin(uFoliageTime*.9+instanceMatrix[3].x*.16+instanceMatrix[3].z*.13);
            float flowerFlutter=sin(uFoliageTime*3.1+instanceMatrix[3].x*.17+instanceMatrix[3].z*.13);\n            float flowerBend=(.025+flowerWave*.012+flowerFlutter*.006*uFoliageTurbulence)*uFoliageSway*max(position.y+.2,0.0);
            transformed.x+=uFoliageWind.x*flowerBend+flowerWave*.008*uFoliageSway*max(position.y+.2,0.0);
            transformed.z+=uFoliageWind.y*flowerBend;
            `
          );
          material.userData.foliageWindShader=shader;
        };
        material.customProgramCacheKey=()=>'macro-drift-wildflower-wind-v2';
        getWorldEnvironmentState('foliageWindMaterials')?.push(material);
      };
      configureFlowerWind(stemMaterial);configureFlowerWind(petalMaterial);
      const stemGeometry=new THREE.CylinderGeometry(.012,.018,.38,4);
      const petalGeometry=new THREE.SphereGeometry(1,5,4);
      const centerGeometry=new THREE.SphereGeometry(1,6,5);
      const flowerCells=partitionOpenWorldInstances(wildflowerPlan.flowers,{cellSize:500});
      const petalColor=new THREE.Color(),centerColor=new THREE.Color();
      flowerCells.forEach(cell=>{
        const stems=new THREE.InstancedMesh(stemGeometry,stemMaterial,cell.items.length);
        const petals=new THREE.InstancedMesh(petalGeometry,petalMaterial,cell.items.length*4);
        const centers=new THREE.InstancedMesh(centerGeometry,centerMaterial,cell.items.length);
        stems.name='open-world-wildflower-stems-'+cell.key;
        petals.name='open-world-wildflower-petals-'+cell.key;
        centers.name='open-world-wildflower-centers-'+cell.key;
        for(const mesh of [stems,petals,centers]){mesh.castShadow=false;mesh.receiveShadow=false;}
        let petalIndex=0;
        cell.items.forEach((flower,index)=>{
          const ground=sampleOpenWorldGroundHeight(flower.x,flower.z);
          const height=.38*flower.scale;
          treeTransform.position.set(flower.x,ground+height*.5,flower.z);
          treeTransform.rotation.set(0,flower.rotation,flower.lean);
          treeTransform.scale.set(1,flower.scale,1);treeTransform.updateMatrix();stems.setMatrixAt(index,treeTransform.matrix);
          for(let petal=0;petal<4;petal++){
            const angle=flower.rotation+petal*Math.PI*.5;
            treeTransform.position.set(flower.x+Math.cos(angle)*.075*flower.scale,ground+height*.91,flower.z+Math.sin(angle)*.075*flower.scale);
            treeTransform.rotation.set(0,-angle,flower.lean);
            treeTransform.scale.set(.075*flower.scale,.038*flower.scale,.052*flower.scale);
            treeTransform.updateMatrix();petals.setMatrixAt(petalIndex,treeTransform.matrix);
            petalColor.setHex(flower.palette[petal%flower.palette.length]);petals.setColorAt(petalIndex,petalColor);petalIndex++;
          }
          treeTransform.position.set(flower.x,ground+height*.91,flower.z);
          treeTransform.rotation.set(0,0,0);treeTransform.scale.setScalar(.047*flower.scale);
          treeTransform.updateMatrix();centers.setMatrixAt(index,treeTransform.matrix);
          centerColor.setHex(flower.center);centers.setColorAt(index,centerColor);
        });
        for(const mesh of [stems,petals,centers]){
          mesh.instanceMatrix.needsUpdate=true;
          if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
          mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:1850});
        }
      });
    }
    // Low roadside outcrops add destination-specific geology beyond the
    // shoulder while remaining scenery-only and outside the drivable corridor.
    const geologyPlan=createOpenWorldGeologyPlan({roads:trackData.roads,districts:openWorldLayout.districts,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1201,destinationId:map.id,maxCount:biome.rocks,extent:4300,heightAt:sampleOpenWorldGroundHeight,maxSlope:1.15,slopeSampleSpacing:4});
    const geologyColliders=createOpenWorldSceneryColliders({rocks:geologyPlan.rocks});
    getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS={segments:getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS.segments,circles:[...getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS.circles,...geologyColliders.circles]};
    if(geologyPlan.rocks.length){
      const geologyMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.96,metalness:.02});
      const rockData=createOpenWorldRockOutcropGeometryData({seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+301,radialSegments:10,ringCount:5});
      const rockGeometry=new THREE.BufferGeometry();
      rockGeometry.setAttribute('position',new THREE.BufferAttribute(rockData.positions,3));
      rockGeometry.setAttribute('color',new THREE.BufferAttribute(rockData.colors,3));
      rockGeometry.setIndex(new THREE.BufferAttribute(rockData.indices,1));
      const facetedGeometry=rockGeometry.toNonIndexed();rockGeometry.dispose();facetedGeometry.computeVertexNormals();facetedGeometry.computeBoundingSphere();
      const rockCells=partitionOpenWorldInstances(geologyPlan.rocks,{cellSize:500});
      const rockColor=new THREE.Color();
      rockCells.forEach(cell=>{
        const boulders=new THREE.InstancedMesh(facetedGeometry,geologyMaterial,cell.items.length);
        boulders.name='open-world-roadside-geology-outcrops-'+cell.key;
        boulders.castShadow=false;boulders.receiveShadow=false;
        cell.items.forEach((rock,index)=>{
          const ground=Number.isFinite(rock.y)?rock.y:sampleOpenWorldGroundHeight(rock.x,rock.z);
          treeTransform.position.set(rock.x,ground+rock.scaleY*.72,rock.z);
          treeTransform.rotation.set(rock.tiltX,rock.rotation,rock.tiltZ);
          treeTransform.scale.set(rock.scaleX,rock.scaleY,rock.scaleZ);
          treeTransform.updateMatrix();boulders.setMatrixAt(index,treeTransform.matrix);
          rockColor.setHex(rock.color);boulders.setColorAt(index,rockColor);
        });
        boulders.instanceMatrix.needsUpdate=true;
        if(boulders.instanceColor)boulders.instanceColor.needsUpdate=true;
        boulders.computeBoundingSphere();addOpenWorldVegetationBatch(boulders,cell,{enterDistance:4300});
      });

    // Small angular talus fragments collect around larger outcrops to blend
    // geology into the surrounding terrain without adding collision bodies.
    const talusPlan=createOpenWorldTalusPlan({rocks:geologyPlan.rocks,roads:trackData.roads,districts:openWorldLayout.districts,heightAt:sampleOpenWorldGroundHeight,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+302,maxCount:Math.min(1200,Math.max(120,Math.round(biome.rocks*1.6))),extent:4300,maxSlope:.9,slopeSampleSpacing:3,minSpacing:2.8});
    if(talusPlan.stones.length){
      const talusCells=partitionOpenWorldInstances(talusPlan.stones,{cellSize:500});
      const talusColor=new THREE.Color(),talusNormal=new THREE.Vector3();
      talusCells.forEach(cell=>{
        const talusMesh=new THREE.InstancedMesh(facetedGeometry,geologyMaterial,cell.items.length);
        talusMesh.name='open-world-roadside-talus-'+cell.key;
        talusMesh.castShadow=false;talusMesh.receiveShadow=false;
        cell.items.forEach((stone,index)=>{
          const ground=Number.isFinite(stone.y)?stone.y:sampleOpenWorldGroundHeight(stone.x,stone.z);
          treeTransform.position.set(stone.x,ground+stone.scaleY*.42,stone.z);
          talusNormal.set(stone.normalX,stone.normalY,stone.normalZ).normalize();treeTransform.quaternion.setFromUnitVectors(grassUp,talusNormal);treeTransform.rotateY(stone.rotation);
          treeTransform.scale.set(stone.scaleX,stone.scaleY,stone.scaleZ);
          treeTransform.updateMatrix();talusMesh.setMatrixAt(index,treeTransform.matrix);
          talusColor.setHex(stone.color);talusMesh.setColorAt(index,talusColor);
        });
        talusMesh.instanceMatrix.needsUpdate=true;
        if(talusMesh.instanceColor)talusMesh.instanceColor.needsUpdate=true;
        talusMesh.computeBoundingSphere();addOpenWorldVegetationBatch(talusMesh,cell,{enterDistance:3600});
      });
    }
    // Low-profile lichen colonies break up exposed rock crowns with destination-aware colour.
    const lichenPlan=createOpenWorldRockLichenPlan({rocks:geologyPlan.rocks,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+305,destinationId:map.id,maxCount:Math.min(1800,Math.max(120,Math.round(biome.rocks*2.1))),coverage:.58});
    if(lichenPlan.colonies.length){
      const lichenGeometry=new THREE.IcosahedronGeometry(1,0),lichenNormal=new THREE.Vector3(),lichenCells=partitionOpenWorldInstances(lichenPlan.colonies,{cellSize:500});
      lichenCells.forEach(cell=>{
        const batches=new Map();
        cell.items.forEach(colony=>{if(!batches.has(colony.color))batches.set(colony.color,[]);batches.get(colony.color).push(colony);});
        batches.forEach((items,color)=>{
          const mesh=new THREE.InstancedMesh(lichenGeometry,mat(color,.96,0),items.length);
          mesh.name='open-world-rock-lichen-'+cell.key+'-'+color;mesh.castShadow=false;mesh.receiveShadow=true;
          items.forEach((colony,index)=>{
            treeTransform.position.set(colony.x,colony.y,colony.z);lichenNormal.set(colony.normalX,colony.normalY,colony.normalZ).normalize();treeTransform.quaternion.setFromUnitVectors(grassUp,lichenNormal);treeTransform.rotateY(colony.rotation);
            treeTransform.scale.set(colony.scaleX,colony.scaleY,colony.scaleZ);treeTransform.updateMatrix();mesh.setMatrixAt(index,treeTransform.matrix);
          });
          mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:3600});
        });
      });
    }
    }
    const ridgeMaterial=mat(map.id==='watch'?0x263c35:0x465b43,.98,0);
    const ridgeGeometry=new THREE.ConeGeometry(1,1,7);
    const ridgeCells=partitionOpenWorldInstances(landscape.ridges.map(ridge=>({x:Math.cos(ridge.angle)*ridge.radius,z:Math.sin(ridge.angle)*ridge.radius,ridge})),{cellSize:1000});
    ridgeCells.forEach(cell=>{
      const ridgeMesh=new THREE.InstancedMesh(ridgeGeometry,ridgeMaterial,cell.items.length);
      ridgeMesh.name='open-world-distant-ridgeline-'+cell.key;ridgeMesh.castShadow=false;ridgeMesh.receiveShadow=false;
      cell.items.forEach(({ridge,x,z},index)=>{
        treeTransform.position.set(x,ridge.height*.46-1,z);treeTransform.rotation.set(0,ridge.angle,0);
        treeTransform.scale.set(ridge.width,ridge.height,ridge.width*1.8);treeTransform.updateMatrix();ridgeMesh.setMatrixAt(index,treeTransform.matrix);
      });
      ridgeMesh.instanceMatrix.needsUpdate=true;ridgeMesh.computeBoundingSphere();addOpenWorldVegetationBatch(ridgeMesh,cell,{cellSize:1000,enterDistance:9000});
    });
    // Scenic stops are optional dressing: invalid or unavailable stop data must
    // never prevent the core 3D driving world from starting.
    try{
      if(Array.isArray(openWorldLayout.scenicStops?.stops)){
        if(openWorldLayout.scenicStopError)throw new Error(openWorldLayout.scenicStopError);
        const scenicStops=openWorldLayout.scenicStops;
        getOpenWorldCollisionRegistries().OPEN_WORLD_SCENIC_STOP_COLLIDERS=createOpenWorldScenicStopColliders(scenicStops.stops);
        getOpenWorldRuntimeState().discoveries=createOpenWorldDiscoveryPlan({stops:scenicStops.stops,destinationId:map.id}).discoveries;
        const discoveryLandmarkPlan=createOpenWorldDiscoveryLandmarkPlan({stops:scenicStops.stops,discoveries:getOpenWorldRuntimeState().discoveries});
        getOpenWorldCollisionRegistries().OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS=createOpenWorldDiscoveryLandmarkColliders(discoveryLandmarkPlan);
        buildOpenWorldDiscoveryLandmarks({plan:discoveryLandmarkPlan,destinationId:map.id,scene,addBox,mat});
        const landscapeTransitionPlan=createDiscoveryLandscapeTransitionPlan({stops:scenicStops.stops,landmarkPlan:discoveryLandmarkPlan});
        buildDiscoveryLandscapeTransitions({plan:landscapeTransitionPlan,THREE,scene,addBox,mat});
        const discoveryEcologyPlan=createDiscoveryEcologyPlan({stops:scenicStops.stops,landmarkPlan:discoveryLandmarkPlan,destinationId:map.id});
        buildDiscoveryEcology({plan:discoveryEcologyPlan,THREE,scene,mat,groundY:(x,z)=>sampleOpenWorldGroundHeight(x,z)});
        const discoveryWildlifePlan=createDiscoveryWildlifePlan({stops:scenicStops.stops,landmarkPlan:discoveryLandmarkPlan,destinationId:map.id});
        setWorldEnvironmentState('discoveryWildlife',{instance:buildDiscoveryWildlife({plan:discoveryWildlifePlan,THREE,scene,mat}),clock:0,time:0});
        const stopDeckMaterial=mat(0x77766f,.92,0),stopEdgeMaterial=mat(0xb0a28a,.84,0);
        const stopTimberMaterial=mat(0x59432f,.9,0),stopMetalMaterial=mat(0x30383b,.55,.58);
         const lookoutAccessPads=createOpenWorldRemoteLookoutAccessPads({stops:scenicStops.stops,terrainHeightAt:(x,z)=>sampleOpenWorldGroundHeight(x,z)});
         const lookoutApronMaterial=mat(0x34393c,.96,0),lookoutApronEdgeMaterial=mat(0x8a8b83,.9,0);
         for(const pad of lookoutAccessPads.pads){
           for(const segment of pad.segments){
             addBox(scene,pad.width,.12,segment.length+.08,lookoutApronMaterial,segment.x,segment.y+.06,segment.z,segment.pitch,segment.yaw,segment.roll);
             for(const side of [-1,1]){
               const offset=side*(pad.width*.5-.24),edgeX=segment.x+Math.cos(pad.yaw)*offset,edgeZ=segment.z-Math.sin(pad.yaw)*offset;
               const edgeY=segment.y+Math.sin(segment.roll)*offset;
               addBox(scene,.16,.1,segment.length+.08,lookoutApronEdgeMaterial,edgeX,edgeY+.12,edgeZ,segment.pitch,segment.yaw,segment.roll);
             }
           }
         }

        const scenicStopTerrainPlan=createOpenWorldScenicStopTerrainPlan({stops:scenicStops.stops,terrainHeightAt:(x,z)=>sampleOpenWorldGroundHeight(x,z)});
        for(let stopIndex=0;stopIndex<scenicStops.stops.length;stopIndex++){
          const stop=scenicStops.stops[stopIndex],terrainStop=scenicStopTerrainPlan.stops[stopIndex],deckY=terrainStop?.deckY??sampleOpenWorldGroundHeight(stop.x,stop.z)+.42;
          if(terrainStop?.segments.length){
            for(const segment of terrainStop.segments)addBox(scene,segment.length,.22,segment.width,stopDeckMaterial,segment.x,segment.deckY,segment.z,0,segment.yaw,0);
            for(const support of terrainStop.supports)addBox(scene,support.width,support.height,support.width,stopMetalMaterial,support.x,support.y,support.z);
          }else addBox(scene,stop.length,.22,stop.width,stopDeckMaterial,stop.x,deckY,stop.z,0,stop.yaw,0);
          addBox(scene,stop.length-.6,.08,.32,stopEdgeMaterial,stop.x,deckY+.15,stop.z+Math.cos(stop.yaw)*(stop.width*.5-.35),0,stop.yaw,0);
          for(const side of [-1,1]){
            const railZ=stop.z+Math.cos(stop.yaw)*side*(stop.width*.5+.55);
            const railX=stop.x-Math.sin(stop.yaw)*side*(stop.width*.5+.55);
            addBox(scene,stop.length-.8,.16,.16,stopTimberMaterial,railX,deckY+.9,railZ,0,stop.yaw,0);
            for(const along of [-.42,0,.42]){
              const px=railX+Math.sin(stop.yaw)*stop.length*along,pz=railZ+Math.cos(stop.yaw)*stop.length*along;
              addBox(scene,.16,1.05,.16,stopMetalMaterial,px,deckY+.48,pz);
            }
          }
          const signX=stop.x+Math.sin(stop.yaw)*(stop.length*.34),signZ=stop.z+Math.cos(stop.yaw)*(stop.length*.34);
          addBox(scene,.14,1.65,.14,stopMetalMaterial,signX,deckY+.82,signZ);
          addBox(scene,1.35,.72,.12,stopEdgeMaterial,signX,deckY+.95,signZ);
          addBox(scene,.72,.08,.12,stopMetalMaterial,signX,deckY+.96,signZ-.01);
        }
      }
    }catch(scenicError){
      console.warn('Optional scenic pull-offs skipped; continuing 3D world startup.',scenicError);
    }
    // Three distant mountain bands establish a continuous kilometre-scale horizon.
    // Instanced peaks add silhouette depth without shadows, colliders or per-peak draw calls.
    const mountainGeometry=new THREE.BufferGeometry();
    mountainGeometry.setAttribute('position',new THREE.Float32BufferAttribute(mountainBelt.positions,3));
    mountainGeometry.setIndex(mountainBelt.indices);mountainGeometry.computeVertexNormals();
    const mountainSurfaceLayers=createMountainSurfaceLayerColors({positions:mountainBelt.positions,indices:mountainBelt.indices,mountainColor:mountainProfile.mountainColor,rockColor:mountainProfile.rockColor,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1849});
    mountainGeometry.setAttribute('color',new THREE.Float32BufferAttribute(mountainSurfaceLayers.colors,3));mountainGeometry.computeBoundingSphere();
    const mountainMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.98,metalness:0});
    const mountainMesh=new THREE.Mesh(mountainGeometry,mountainMaterial);
    mountainMesh.name='open-world-continuous-mountain-belt';mountainMesh.castShadow=false;mountainMesh.receiveShadow=true;scene.add(mountainMesh);
    // Exposed rock bands add geological structure to selected mountain-facing slopes.
    // A single mesh/material batch keeps this visual detail inexpensive on mobile GPUs.
    const rockStrata=createMountainRockStrataPlan({peaks:mountainPlan.peaks,terrainSurfacePlan:mountainBelt,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+911,strataPerSlope:3,segmentsPerSlope:18,minHeight:12,maxHeight:260,radialSpread:mountainProfile.radialSpread,angularSpread:mountainProfile.angularSpread,bandWidth:34,relief:5.5});
    const rockGeometry=new THREE.BufferGeometry();
    rockGeometry.setAttribute('position',new THREE.Float32BufferAttribute(rockStrata.positions,3));
    rockGeometry.setIndex(rockStrata.indices);rockGeometry.computeVertexNormals();rockGeometry.computeBoundingSphere();
    const rockMaterial=mat(mountainProfile.rockColor,.98,0);
    const rockMesh=new THREE.Mesh(rockGeometry,rockMaterial);
    rockMesh.name='open-world-mountain-exposed-rock-strata';rockMesh.castShadow=false;rockMesh.receiveShadow=true;scene.add(rockMesh);
    // Faceted cliff faces and broad scree fans create a natural rock-to-vegetation transition.
    // One vertex-coloured mesh keeps the additional mountain detail to a single draw call.
    const cliffPlan=createMountainCliffTransitionPlan({peaks:mountainPlan.peaks,terrainSurfacePlan:mountainBelt,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1207,facetsPerPeak:5,baseOffset:42,faceDepth:34,faceWidthScale:.82,baseHeight:16,minCliffHeight:24,maxCliffHeight:310,talusDepth:74,relief:8,maxPeaks:36,palette:mountainProfile.cliffPalette});
    getOpenWorldCollisionRegistries().OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS=createOpenWorldMountainCliffColliders(mountainPlan.peaks,{maxPeaks:36,baseOffset:42,faceDepth:34,faceWidthScale:.82});
    const cliffGeometry=new THREE.BufferGeometry();
    cliffGeometry.setAttribute('position',new THREE.Float32BufferAttribute(cliffPlan.positions,3));
    cliffGeometry.setAttribute('color',new THREE.Float32BufferAttribute(cliffPlan.colors,3));
    cliffGeometry.setIndex(cliffPlan.indices);cliffGeometry.computeVertexNormals();cliffGeometry.computeBoundingSphere();
    const cliffMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.98,metalness:0});
    const cliffMesh=new THREE.Mesh(cliffGeometry,cliffMaterial);
    cliffMesh.name='open-world-mountain-cliff-and-scree-transitions';cliffMesh.castShadow=false;cliffMesh.receiveShadow=true;scene.add(cliffMesh);
    // Ecological zoning creates clustered forests, open clearings and higher alpine scrub.
    // Each vegetation family uses one instanced batch; all foliage remains shadow-free on mobile.
    const mountainRoadIndex=createRoadEnvelopeIndex(trackData.roads,{cellSize:128,margin:64});
    const mountainEcologyProfile=getOpenWorldMountainEcologyProfile(map.id);
    const ecologyPlan=createMountainEcologyPlan({terrain:mountainBelt.positions,roads:trackData.roads,roadIndex:mountainRoadIndex,roadClearance:16,roadEdgeFadeDistance:140,roadEdgeMinimumDensity:.2,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+2401,coniferCount:mountainEcologyProfile.coniferCount,broadleafCount:mountainEcologyProfile.broadleafCount,scrubCount:mountainEcologyProfile.scrubCount,minSlope:0,maxSlope:34});
    const ecologyTransform=new THREE.Object3D();
    const ecologyGeometries={
      coniferTrunk:new THREE.CylinderGeometry(.22,.38,4.8,5),coniferCanopy:new THREE.ConeGeometry(2.9,9.2,6),
      broadleafTrunk:new THREE.CylinderGeometry(.28,.46,4.2,5),broadleafCanopy:new THREE.IcosahedronGeometry(1,1),
      scrub:new THREE.IcosahedronGeometry(1,1)
    };
    const ecologyMaterials={
      coniferTrunk:mat(mountainEcologyProfile.coniferTrunk,.98,0),coniferCanopy:mat(mountainEcologyProfile.coniferCanopy,.97,0),
      broadleafTrunk:mat(mountainEcologyProfile.broadleafTrunk,.98,0),broadleafCanopy:mat(mountainEcologyProfile.broadleafCanopy,.98,0),
      scrub:mat(mountainEcologyProfile.scrub,.98,0)
    };
    const ecologyCells=partitionOpenWorldInstances([...ecologyPlan.conifers,...ecologyPlan.broadleaf,...ecologyPlan.scrub],{cellSize:500});
    const coniferByCell=partitionOpenWorldInstances(ecologyPlan.conifers,{cellSize:500});
    const broadleafByCell=partitionOpenWorldInstances(ecologyPlan.broadleaf,{cellSize:500});
    const scrubByCell=partitionOpenWorldInstances(ecologyPlan.scrub,{cellSize:500});
    const cellLookup=groups=>new Map(groups.map(cell=>[cell.key,cell.items]));
    const coniferCells=cellLookup(coniferByCell),broadleafCells=cellLookup(broadleafByCell),scrubCells=cellLookup(scrubByCell);
    for(const cell of ecologyCells){
      const conifers=coniferCells.get(cell.key)||[],broadleaf=broadleafCells.get(cell.key)||[],scrub=scrubCells.get(cell.key)||[];
      const coniferTrunks=new THREE.InstancedMesh(ecologyGeometries.coniferTrunk,ecologyMaterials.coniferTrunk,conifers.length);
      const coniferCanopies=new THREE.InstancedMesh(ecologyGeometries.coniferCanopy,ecologyMaterials.coniferCanopy,conifers.length);
      const broadleafTrunks=new THREE.InstancedMesh(ecologyGeometries.broadleafTrunk,ecologyMaterials.broadleafTrunk,broadleaf.length);
      const broadleafCanopies=new THREE.InstancedMesh(ecologyGeometries.broadleafCanopy,ecologyMaterials.broadleafCanopy,broadleaf.length);
      const alpineScrub=new THREE.InstancedMesh(ecologyGeometries.scrub,ecologyMaterials.scrub,scrub.length);
      const meshes=[coniferTrunks,coniferCanopies,broadleafTrunks,broadleafCanopies,alpineScrub];
      for(const mesh of meshes){mesh.castShadow=false;mesh.receiveShadow=false;}
      coniferTrunks.name='open-world-ecology-conifer-trunks-'+cell.key;coniferCanopies.name='open-world-ecology-conifer-crowns-'+cell.key;
      broadleafTrunks.name='open-world-ecology-broadleaf-trunks-'+cell.key;broadleafCanopies.name='open-world-ecology-broadleaf-groves-'+cell.key;alpineScrub.name='open-world-ecology-alpine-scrub-'+cell.key;
      conifers.forEach((tree,index)=>{
        ecologyTransform.position.set(tree.x,tree.y+2.4*tree.scale,tree.z);ecologyTransform.rotation.set(0,tree.rotation,0);ecologyTransform.scale.setScalar(tree.scale);ecologyTransform.updateMatrix();coniferTrunks.setMatrixAt(index,ecologyTransform.matrix);
        ecologyTransform.position.set(tree.x,tree.y+7.2*tree.scale,tree.z);ecologyTransform.updateMatrix();coniferCanopies.setMatrixAt(index,ecologyTransform.matrix);
      });
      broadleaf.forEach((tree,index)=>{
        ecologyTransform.position.set(tree.x,tree.y+2.1*tree.scale,tree.z);ecologyTransform.rotation.set(0,tree.rotation,0);ecologyTransform.scale.setScalar(tree.scale);ecologyTransform.updateMatrix();broadleafTrunks.setMatrixAt(index,ecologyTransform.matrix);
        ecologyTransform.position.set(tree.x,tree.y+5.4*tree.scale,tree.z);ecologyTransform.scale.set(4.2*tree.scale,4.7*tree.scale,4.0*tree.scale);ecologyTransform.updateMatrix();broadleafCanopies.setMatrixAt(index,ecologyTransform.matrix);
      });
      scrub.forEach((plant,index)=>{ecologyTransform.position.set(plant.x,plant.y+.75*plant.scale,plant.z);ecologyTransform.rotation.set(0,plant.rotation,0);ecologyTransform.scale.set(2.1*plant.scale,1.2*plant.scale,1.8*plant.scale);ecologyTransform.updateMatrix();alpineScrub.setMatrixAt(index,ecologyTransform.matrix);});
      for(const mesh of meshes){mesh.instanceMatrix.needsUpdate=true;if(mesh.count){mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:5200});}}
    }
    // Meadow groundcover is also split into camera-cullable regional cells.
    const meadowPlan=createMountainMeadowPlan({terrain:mountainBelt.positions,peaks:mountainPlan.peaks,roads:trackData.roads,roadIndex:mountainRoadIndex,roadClearance:6,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+3301,grassCount:mountainEcologyProfile.grassCount,flowerCount:mountainEcologyProfile.flowerCount,minSlope:0,maxSlope:27,rockClearance:78});
    const meadowTransform=new THREE.Object3D(),meadowUp=new THREE.Vector3(0,1,0),meadowNormal=new THREE.Vector3();
    const alignMeadowPlant=(plant)=>{meadowNormal.set(plant.normalX,plant.normalY,plant.normalZ).normalize();meadowTransform.quaternion.setFromUnitVectors(meadowUp,meadowNormal);meadowTransform.rotateY(plant.rotation);};
    const meadowGrassGeometry=new THREE.ConeGeometry(.16,.78,3),meadowFlowerGeometry=new THREE.IcosahedronGeometry(.16,0);
    const meadowGrassMaterial=mat(mountainEcologyProfile.meadowGrass,.99,0),meadowFlowerMaterial=mat(mountainEcologyProfile.meadowFlower,.9,0);
    const meadowGrassCells=partitionOpenWorldInstances(meadowPlan.grass,{cellSize:500}),meadowFlowerCells=partitionOpenWorldInstances(meadowPlan.flowers,{cellSize:500});
    meadowGrassCells.forEach(cell=>{
      const mesh=new THREE.InstancedMesh(meadowGrassGeometry,meadowGrassMaterial,cell.items.length);mesh.name='open-world-mountain-meadow-grass-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=false;
      cell.items.forEach((plant,index)=>{meadowTransform.position.set(plant.x,plant.y+.38*plant.scale,plant.z);alignMeadowPlant(plant);meadowTransform.scale.set(plant.scale,plant.scale,plant.scale);meadowTransform.updateMatrix();mesh.setMatrixAt(index,meadowTransform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:2100});
    });
    meadowFlowerCells.forEach(cell=>{
      const mesh=new THREE.InstancedMesh(meadowFlowerGeometry,meadowFlowerMaterial,cell.items.length);mesh.name='open-world-mountain-wildflowers-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=false;
      cell.items.forEach((plant,index)=>{meadowTransform.position.set(plant.x,plant.y+.24*plant.scale,plant.z);alignMeadowPlant(plant);meadowTransform.scale.set(plant.scale,plant.scale*.8,plant.scale);meadowTransform.updateMatrix();mesh.setMatrixAt(index,meadowTransform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:1800});
    });
    // Scattered alpine boulder fields add rocky transitions between meadow patches and high terrain.
    // Regional instance batches preserve visibility culling and avoid per-rock draw calls.
    const boulderPlan=createMountainBoulderFieldPlan({terrain:mountainBelt.positions,peaks:mountainPlan.peaks,roads:trackData.roads,roadIndex:mountainRoadIndex,roadClearance:18,rockClearance:42,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+3907,boulderCount:190,maxSlope:34,minSpacing:9});
    const boulderGeometry=new THREE.DodecahedronGeometry(1,1),boulderMaterial=mat(0xffffff,.98,0),boulderColor=new THREE.Color(),boulderTone=[.78,.93,1.08];
    const boulderCells=partitionOpenWorldInstances(boulderPlan.boulders,{cellSize:500});
    boulderCells.forEach(cell=>{
      const mesh=new THREE.InstancedMesh(boulderGeometry,boulderMaterial,cell.items.length);
      mesh.name='open-world-mountain-alpine-boulders-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=true;
      cell.items.forEach((boulder,index)=>{
        meadowNormal.set(boulder.normalX,boulder.normalY,boulder.normalZ).normalize();
        meadowTransform.quaternion.setFromUnitVectors(meadowUp,meadowNormal);meadowTransform.rotateY(boulder.rotation);
        meadowTransform.position.set(boulder.x,boulder.y+boulder.scaleY*.98,boulder.z);
        meadowTransform.scale.set(boulder.scaleX,boulder.scaleY,boulder.scaleZ);
        meadowTransform.updateMatrix();mesh.setMatrixAt(index,meadowTransform.matrix);
        boulderColor.set(mountainProfile.rockColor).multiplyScalar(boulderTone[boulder.variant]??.93);mesh.setColorAt(index,boulderColor);
      });
      mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
      addOpenWorldVegetationBatch(mesh,cell,{enterDistance:3600});
    });
    // Loose talus fans soften transitions below exposed alpine rock faces.
    // Small stones use exact terrain normals and regional culling; they never alter collision or vehicle physics.
    const screePlan=createMountainScreePlan({terrain:mountainBelt.positions,peaks:mountainPlan.peaks,roads:trackData.roads,roadIndex:mountainRoadIndex,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+4703,count:420,roadClearance:20,rockClearance:34,minSlope:17,maxSlope:43});
    const screeGeometry=new THREE.DodecahedronGeometry(1,0),screeMaterial=mat(mountainProfile.rockColor,.99,0),screeCells=partitionOpenWorldInstances(screePlan.stones,{cellSize:500}),screeColor=new THREE.Color();
    screeCells.forEach(cell=>{
      const mesh=new THREE.InstancedMesh(screeGeometry,screeMaterial,cell.items.length);mesh.name='open-world-mountain-scree-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=true;
      cell.items.forEach((stone,index)=>{
        meadowNormal.set(stone.normalX,stone.normalY,stone.normalZ).normalize();meadowTransform.quaternion.setFromUnitVectors(meadowUp,meadowNormal);meadowTransform.rotateY(stone.rotation);
        meadowTransform.position.set(stone.x,stone.y+stone.scaleY*.48,stone.z);meadowTransform.scale.set(stone.scaleX,stone.scaleY,stone.scaleZ);meadowTransform.updateMatrix();mesh.setMatrixAt(index,meadowTransform.matrix);
        screeColor.set(mountainProfile.rockColor).multiplyScalar([.72,.86,1,1.12][stone.variant]);mesh.setColorAt(index,screeColor);
      });
      mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:2800});
    });
    const waterMaterialProfile=getOpenWorldWaterMaterialProfile(map.id);
    // Four narrow watercourses trace low corridors through the mountain terrain.
    // A single translucent ribbon mesh keeps the stream network inexpensive to render.
    const streamPlan=createMountainStreamPlan({terrain:mountainBelt.positions,roads:trackData.roads,roadIndex:mountainRoadIndex,roadClearance:12,innerRadius:1350,outerRadius:3650,angularSegments:384,radialSegments:64,streamCount:4,width:5.2,waterLift:.32,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+4409});
    const streamGeometry=new THREE.BufferGeometry();
    streamGeometry.setAttribute('position',new THREE.Float32BufferAttribute(streamPlan.positions,3));
    streamGeometry.setAttribute('aMountainStreamFlowDirection',new THREE.Float32BufferAttribute(streamPlan.flowDirections,2));
    getOpenWorldRuntimeState().waterNetworkReport=auditMountainStreamFlow(streamPlan.paths,{maxUphillGrade:.08,minNetDrop:.01,fallThreshold:4.5});getOpenWorldRuntimeState().auditMapId=map.id;persistOpenWorldMapAudits();
    streamGeometry.setIndex(streamPlan.indices);streamGeometry.computeVertexNormals();streamGeometry.computeBoundingSphere();
    const streamFlow=createMountainStreamFlowConfig({speed:1.2,intensity:.12,scale:.42});
    const streamFlowUniforms={time:{value:0},intensity:{value:streamFlow.intensity},scale:{value:streamFlow.scale},wind:{value:new THREE.Vector2()},turbulence:{value:0}};
    const streamMaterial=new THREE.MeshStandardMaterial({color:0x6d9ba5,roughness:.24,metalness:.08,transparent:true,opacity:.84,depthWrite:false});
    streamMaterial.onBeforeCompile=shader=>{
      shader.uniforms.uStreamTime=streamFlowUniforms.time;
      shader.uniforms.uStreamIntensity=streamFlowUniforms.intensity;
      shader.uniforms.uStreamScale=streamFlowUniforms.scale;
      shader.uniforms.uStreamWind=streamFlowUniforms.wind;
      shader.uniforms.uStreamTurbulence=streamFlowUniforms.turbulence;
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aMountainStreamFlowDirection;\nvarying vec2 vMountainStreamFlowDirection;\nvarying vec3 vMountainStreamWorldPosition;');
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMountainStreamWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;\nvMountainStreamFlowDirection=aMountainStreamFlowDirection;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMountainStreamFlowDirection;\nvarying vec3 vMountainStreamWorldPosition;\nuniform float uStreamTime;\nuniform float uStreamIntensity;\nuniform float uStreamScale;\nuniform vec2 uStreamWind;\nuniform float uStreamTurbulence;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 streamFlowDirection=normalize(vMountainStreamFlowDirection);\nvec2 streamCrossDirection=vec2(-streamFlowDirection.y,streamFlowDirection.x);\nfloat streamAlong=dot(vMountainStreamWorldPosition.xz,streamFlowDirection);\nfloat streamAcross=dot(vMountainStreamWorldPosition.xz,streamCrossDirection);\nfloat streamCurrentA=sin(streamAlong*uStreamScale-uStreamTime*1.7);\nfloat streamCurrentB=sin((streamAlong*.63+streamAcross*.35)*uStreamScale-uStreamTime*1.1);\nfloat streamWindRipple=sin(dot(vMountainStreamWorldPosition.xz,uStreamWind)*.16-uStreamTime*.72);\nfloat streamGlint=smoothstep(.72,1.55,streamCurrentA+streamCurrentB+streamWindRipple*uStreamTurbulence*.18);\ndiffuseColor.rgb*=1.0+streamGlint*uStreamIntensity;');
    };
    streamMaterial.customProgramCacheKey=()=> 'mountain-stream-currents-downhill-v3';
    getWorldEnvironmentState('mountainStreamFlowMaterials')?.push({uniforms:streamFlowUniforms,speed:streamFlow.speed});
    const mountainStreams=new THREE.Mesh(streamGeometry,streamMaterial);
    mountainStreams.name='open-world-mountain-valley-streams';mountainStreams.castShadow=false;mountainStreams.receiveShadow=false;scene.add(mountainStreams);
    // Stone arch culverts preserve a visible, physically clear water passage where
    // mountain streams intersect the regional road network. Reject crossings whose
    // water surface cannot fit beneath the road deck instead of forcing bad geometry.
    const streamCrossings=createMountainStreamCrossingPlan({paths:streamPlan.paths,roads:trackData.roads,maxCrossings:12,bankWidth:1.8,wallThickness:.72,innerRise:2.15,roadMargin:1.6,roadElevation:0,crownClearance:.22,waterClearance:.5,segments:16,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1308});
    getOpenWorldRuntimeState().mountainStreamCrossingReport={crossingCount:streamCrossings.crossingCount,rejectedClearanceCount:streamCrossings.rejectedClearanceCount,candidateCount:streamCrossings.candidateCount};
    if(streamCrossings.indices.length){
      const crossingGeometry=new THREE.BufferGeometry();
      crossingGeometry.setAttribute('position',new THREE.Float32BufferAttribute(streamCrossings.positions,3));
      crossingGeometry.setIndex(streamCrossings.indices);crossingGeometry.computeVertexNormals();crossingGeometry.computeBoundingSphere();
      const crossingMaterial=mat(waterMaterialProfile.bankColor,.97,0);crossingMaterial.side=THREE.DoubleSide;
      const crossingMesh=new THREE.Mesh(crossingGeometry,crossingMaterial);
      crossingMesh.name='open-world-mountain-stream-stone-arch-culvert-crossings';crossingMesh.castShadow=true;crossingMesh.receiveShadow=true;scene.add(crossingMesh);
    }
    // Rounded stones, shallow banks and occasional cascade sheets finish the stream edges.
    // All stream details are batched into one bank mesh, one stone instance set and one cascade mesh.
    const streamDetail=createMountainStreamDetailPlan({paths:streamPlan.paths,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+5513,bankWidth:1.8,rockCount:64,fallThreshold:4.5,maxFalls:12,terrainSurfacePlan:mountainBelt,terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):NaN});
    getOpenWorldCollisionRegistries().OPEN_WORLD_STREAM_ROCK_COLLIDERS=createOpenWorldMountainStreamRockColliders(streamDetail.stones);
    getOpenWorldCollisionRegistries().OPEN_WORLD_STREAM_BANK_COLLIDERS=createOpenWorldMountainStreamBankColliders(streamDetail);
    const streamBankGeometry=new THREE.BufferGeometry();
    streamBankGeometry.setAttribute('position',new THREE.Float32BufferAttribute(streamDetail.bankPositions,3));
    streamBankGeometry.setIndex(streamDetail.bankIndices);streamBankGeometry.computeVertexNormals();streamBankGeometry.computeBoundingSphere();
    const streamBankMesh=new THREE.Mesh(streamBankGeometry,mat(waterMaterialProfile.bankColor,.99,0));
    streamBankMesh.name='open-world-mountain-stream-natural-banks';streamBankMesh.castShadow=false;streamBankMesh.receiveShadow=true;scene.add(streamBankMesh);
    // Shallow gravel shoals sit on the stream margins, following the exact terrain triangles.
    // One vertex-coloured mesh avoids per-bar draw calls and remains outside road envelopes.
    const mountainStreamGravelBars=createMountainStreamGravelBarPlan({paths:streamPlan.paths,terrainSurfacePlan:mountainBelt,roads:trackData.roads,roadIndex:mountainRoadIndex,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+3957,maxBars:24,minWidth:2.2,maxWidth:5.5,minLength:5,maxLength:13,roadClearance:12,maxSlope:26});
    if(mountainStreamGravelBars.indices.length){
      const mountainStreamGravelGeometry=new THREE.BufferGeometry();
      mountainStreamGravelGeometry.setAttribute('position',new THREE.Float32BufferAttribute(mountainStreamGravelBars.positions,3));
      mountainStreamGravelGeometry.setAttribute('color',new THREE.Float32BufferAttribute(mountainStreamGravelBars.colors,3));
      mountainStreamGravelGeometry.setIndex(mountainStreamGravelBars.indices);mountainStreamGravelGeometry.computeVertexNormals();mountainStreamGravelGeometry.computeBoundingSphere();
      const mountainStreamGravelMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:THREE.DoubleSide});
      const mountainStreamGravelMesh=new THREE.Mesh(mountainStreamGravelGeometry,mountainStreamGravelMaterial);
      mountainStreamGravelMesh.name='open-world-mountain-stream-gravel-bars';mountainStreamGravelMesh.castShadow=false;mountainStreamGravelMesh.receiveShadow=true;scene.add(mountainStreamGravelMesh);
    }
    // Flow-aligned driftwood rests on sampled stream-margin terrain, outside road envelopes.
    // Regional instancing keeps log geometry out of the per-object draw-call path.
    const driftwoodPlan=createMountainStreamDriftwoodPlan({paths:streamPlan.paths,terrainSurfacePlan:mountainBelt,roads:trackData.roads,roadIndex:mountainRoadIndex,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+3961,maxLogs:32,minLength:2.4,maxLength:6.8,minRadius:.12,maxRadius:.32,bankOffset:1.4,roadClearance:14,maxSlope:24});
    const driftwoodGeometry=new THREE.CylinderGeometry(.78,1,1,7,1);driftwoodGeometry.rotateZ(Math.PI/2);
    const driftwoodMaterial=mat(0x66513a,.98,0),driftwoodTransform=new THREE.Object3D();
    partitionOpenWorldInstances(driftwoodPlan.logs,{cellSize:500}).forEach(cell=>{
      const mesh=new THREE.InstancedMesh(driftwoodGeometry,driftwoodMaterial,cell.items.length);
      mesh.name='open-world-mountain-stream-driftwood-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=false;
      cell.items.forEach((log,index)=>{driftwoodTransform.position.set(log.x,log.y,log.z);driftwoodTransform.rotation.set(log.pitch,log.yaw,log.rotation);driftwoodTransform.scale.set(log.length,log.radius,log.radius);driftwoodTransform.updateMatrix();mesh.setMatrixAt(index,driftwoodTransform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:1900});
    });
    const streamStoneGeometry=new THREE.IcosahedronGeometry(1,1),streamStoneMaterial=mat(waterMaterialProfile.rockColor,.96,0);
    const streamStoneTransform=new THREE.Object3D();
    partitionOpenWorldInstances(streamDetail.stones,{cellSize:500}).forEach(cell=>{
      const streamStones=new THREE.InstancedMesh(streamStoneGeometry,streamStoneMaterial,cell.items.length);
      streamStones.name='open-world-mountain-stream-rounded-stones-'+cell.key;streamStones.castShadow=false;streamStones.receiveShadow=false;
      cell.items.forEach((stone,index)=>{streamStoneTransform.position.set(stone.x,stone.y+stone.scale*.28,stone.z);streamStoneTransform.rotation.set(.12,stone.rotation,.08);streamStoneTransform.scale.set(stone.scale*1.15,stone.scale*.62,stone.scale*.88);streamStoneTransform.updateMatrix();streamStones.setMatrixAt(index,streamStoneTransform.matrix);});
      streamStones.instanceMatrix.needsUpdate=true;streamStones.computeBoundingSphere();addOpenWorldVegetationBatch(streamStones,cell,{enterDistance:2500});
    });
    // Riparian sedges and low shrubs form clustered, terrain-conforming streamside bands.
    // Their placement is slope-aware and stays outside the shared road safety envelope.
    const riparianPlan=createMountainRiparianPlan({paths:streamPlan.paths,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+8849,terrainSurfacePlan:mountainBelt,terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):NaN,roadIndex:mountainRoadIndex,reedCount:260,shrubCount:100,bankOffset:2.4,maxSlope:30,roadClearance:14});
    const riparianTransform=new THREE.Object3D();
    const riparianReedGeometry=new THREE.ConeGeometry(.085,.95,4),riparianShrubGeometry=new THREE.IcosahedronGeometry(.48,1);
    const riparianReedMaterial=mat(0x71845b,.98,0),riparianShrubMaterial=mat(0x526c49,.96,0);
    partitionOpenWorldInstances(riparianPlan.reeds,{cellSize:500}).forEach(cell=>{
      const mesh=new THREE.InstancedMesh(riparianReedGeometry,riparianReedMaterial,cell.items.length);mesh.name='open-world-mountain-riparian-sedges-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=false;
      cell.items.forEach((plant,index)=>{riparianTransform.position.set(plant.x,plant.y+.48*plant.scale,plant.z);riparianTransform.rotation.set(.08,plant.rotation,.04);riparianTransform.scale.set(plant.scale,plant.scale,plant.scale);riparianTransform.updateMatrix();mesh.setMatrixAt(index,riparianTransform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:1650});
    });
    partitionOpenWorldInstances(riparianPlan.shrubs,{cellSize:500}).forEach(cell=>{
      const mesh=new THREE.InstancedMesh(riparianShrubGeometry,riparianShrubMaterial,cell.items.length);mesh.name='open-world-mountain-riparian-shrubs-'+cell.key;mesh.castShadow=false;mesh.receiveShadow=false;
      cell.items.forEach((plant,index)=>{riparianTransform.position.set(plant.x,plant.y+.28*plant.scale,plant.z);riparianTransform.rotation.set(0,plant.rotation,0);riparianTransform.scale.set(plant.scale,plant.scale*.72,plant.scale);riparianTransform.updateMatrix();mesh.setMatrixAt(index,riparianTransform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();addOpenWorldVegetationBatch(mesh,cell,{enterDistance:1850});
    });
    // Natural pools widen the quiet low points of each mountain stream.
    // Pool water and shore shelves are each combined into one lightweight mesh.
    const poolPlan=createMountainStreamPoolPlan({paths:streamPlan.paths,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+6629,maxPools:4,minRadius:11,maxRadius:24,shoreWidth:3.5,segments:20,terrainSurfacePlan:mountainBelt,terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):0});
    const poolWaterGeometry=new THREE.BufferGeometry();
    poolWaterGeometry.setAttribute('position',new THREE.Float32BufferAttribute(poolPlan.waterPositions,3));
    poolWaterGeometry.setIndex(poolPlan.waterIndices);poolWaterGeometry.computeVertexNormals();poolWaterGeometry.computeBoundingSphere();
    const rippleConfig=createMountainPoolRippleConfig({speed:1.05,intensity:waterMaterialProfile.rippleIntensity,scale:waterMaterialProfile.rippleScale});
    const rippleUniforms={time:{value:0},intensity:{value:rippleConfig.intensity},scale:{value:rippleConfig.scale},wind:{value:new THREE.Vector2()},turbulence:{value:0}};
    const poolWaterMaterial=new THREE.MeshStandardMaterial({color:waterMaterialProfile.color,roughness:waterMaterialProfile.roughness,metalness:.04,transparent:true,opacity:waterMaterialProfile.opacity,depthWrite:false,side:THREE.DoubleSide});
    poolWaterMaterial.onBeforeCompile=shader=>{
      shader.uniforms.uPoolTime=rippleUniforms.time;
      shader.uniforms.uPoolIntensity=rippleUniforms.intensity;
      shader.uniforms.uPoolScale=rippleUniforms.scale;
      shader.uniforms.uPoolWind=rippleUniforms.wind;
      shader.uniforms.uPoolTurbulence=rippleUniforms.turbulence;
      shader.uniforms.uPoolFresnelStrength={value:waterMaterialProfile.fresnelStrength};
      shader.uniforms.uPoolEdgeTint={value:new THREE.Color(waterMaterialProfile.edgeTint)};
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPoolWorldPosition;');
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPoolWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPoolWorldPosition;\nuniform float uPoolTime;\nuniform float uPoolIntensity;\nuniform float uPoolScale;\nuniform vec2 uPoolWind;\nuniform float uPoolTurbulence;\nuniform float uPoolFresnelStrength;\nuniform vec3 uPoolEdgeTint;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat poolRippleA=sin((vPoolWorldPosition.x+vPoolWorldPosition.z*0.63)*uPoolScale-uPoolTime*1.35);\nfloat poolRippleB=sin((vPoolWorldPosition.z-vPoolWorldPosition.x*0.41)*uPoolScale*0.72-uPoolTime*0.82);\nfloat poolWindWave=sin(dot(vPoolWorldPosition.xz,uPoolWind)*.22-uPoolTime*.58);\nfloat poolGlint=smoothstep(0.55,1.35,poolRippleA+poolRippleB+poolWindWave*uPoolTurbulence*.2);\ndiffuseColor.rgb*=1.0+poolGlint*uPoolIntensity;\nfloat poolViewFacing=clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);\nfloat poolFresnel=pow(1.0-poolViewFacing,4.0);\ndiffuseColor.rgb=mix(diffuseColor.rgb,uPoolEdgeTint,poolFresnel*uPoolFresnelStrength);');
    };
    poolWaterMaterial.customProgramCacheKey=()=> 'mountain-pool-wind-ripples-v2';
    getWorldEnvironmentState('poolRippleMaterials')?.push({uniforms:rippleUniforms,speed:rippleConfig.speed});
    const poolWater=new THREE.Mesh(poolWaterGeometry,poolWaterMaterial);
    poolWater.name='open-world-mountain-stream-natural-pools';poolWater.castShadow=false;poolWater.receiveShadow=false;scene.add(poolWater);
    const poolShoreGeometry=new THREE.BufferGeometry();
    poolShoreGeometry.setAttribute('position',new THREE.Float32BufferAttribute(poolPlan.shorePositions,3));
    poolShoreGeometry.setIndex(poolPlan.shoreIndices);poolShoreGeometry.computeVertexNormals();poolShoreGeometry.computeBoundingSphere();
    const poolShore=new THREE.Mesh(poolShoreGeometry,mat(waterMaterialProfile.shoreColor,.98,0));
    poolShore.name='open-world-mountain-pool-shore-shelves';poolShore.castShadow=false;poolShore.receiveShadow=true;scene.add(poolShore);
    // Dark waterline rock ribbons and small foam crescents soften the pool-to-bank transition.
    const wetRockPlan=createMountainPoolWetRockPlan({pools:poolPlan.pools,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+7731,maxPatches:4,segments:24,foam:true,terrainSurfacePlan:mountainBelt,terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):NaN});
    const wetRockGeometry=new THREE.BufferGeometry();
    wetRockGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wetRockPlan.wetPositions,3));
    wetRockGeometry.setIndex(wetRockPlan.wetIndices);wetRockGeometry.computeVertexNormals();wetRockGeometry.computeBoundingSphere();
    if(wetRockPlan.patchCount){
      const wetRockMesh=new THREE.Mesh(wetRockGeometry,new THREE.MeshStandardMaterial({color:waterMaterialProfile.wetRockColor,roughness:.94,metalness:0}));
      wetRockMesh.name='open-world-mountain-pool-wet-rock-waterlines';wetRockMesh.castShadow=false;wetRockMesh.receiveShadow=true;scene.add(wetRockMesh);
    }
    if(wetRockPlan.foamIndices.length){
      const foamGeometry=new THREE.BufferGeometry();
      foamGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wetRockPlan.foamPositions,3));
      foamGeometry.setIndex(wetRockPlan.foamIndices);foamGeometry.computeVertexNormals();foamGeometry.computeBoundingSphere();
      const foamMesh=new THREE.Mesh(foamGeometry,new THREE.MeshStandardMaterial({color:waterMaterialProfile.foamColor,roughness:.32,metalness:0,transparent:true,opacity:.56,side:THREE.DoubleSide,depthWrite:false}));
      foamMesh.name='open-world-mountain-pool-edge-foam';foamMesh.castShadow=false;foamMesh.receiveShadow=false;scene.add(foamMesh);
    }

    if(streamDetail.fallCount){
      const cascadeGeometry=new THREE.BufferGeometry();
      cascadeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(streamDetail.fallPositions,3));
      cascadeGeometry.setIndex(streamDetail.fallIndices);cascadeGeometry.computeVertexNormals();cascadeGeometry.computeBoundingSphere();
      const flowConfig=createWaterfallFlowConfig({speed:1.15,intensity:waterMaterialProfile.waterfallIntensity});
      const flowUniforms={time:{value:0},intensity:{value:flowConfig.intensity},wind:{value:new THREE.Vector2()},turbulence:{value:0}};
      const cascadeMaterial=new THREE.MeshStandardMaterial({color:waterMaterialProfile.waterfallColor,roughness:waterMaterialProfile.waterfallRoughness,metalness:.04,transparent:true,opacity:waterMaterialProfile.waterfallOpacity,side:THREE.DoubleSide,depthWrite:false});
      cascadeMaterial.onBeforeCompile=shader=>{
        shader.uniforms.uWaterfallTime=flowUniforms.time;
        shader.uniforms.uWaterfallIntensity=flowUniforms.intensity;
        shader.uniforms.uWaterfallWind=flowUniforms.wind;
        shader.uniforms.uWaterfallTurbulence=flowUniforms.turbulence;
        shader.uniforms.uWaterfallFresnelStrength={value:waterMaterialProfile.fresnelStrength*.82};
        shader.uniforms.uWaterfallEdgeTint={value:new THREE.Color(waterMaterialProfile.edgeTint)};
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWaterfallWorldPosition;');
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWaterfallWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWaterfallWorldPosition;\nuniform float uWaterfallTime;\nuniform float uWaterfallIntensity;\nuniform vec2 uWaterfallWind;\nuniform float uWaterfallTurbulence;\nuniform float uWaterfallFresnelStrength;\nuniform vec3 uWaterfallEdgeTint;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat waterfallWave=sin(vWaterfallWorldPosition.y*2.6-uWaterfallTime*2.4+vWaterfallWorldPosition.x*0.42+vWaterfallWorldPosition.z*0.31);\nfloat waterfallWindRipple=sin(dot(vWaterfallWorldPosition.xz,uWaterfallWind)*.19-uWaterfallTime*.66);\nfloat waterfallGlint=smoothstep(0.35,0.98,waterfallWave+waterfallWindRipple*uWaterfallTurbulence*.16);\ndiffuseColor.rgb*=1.0+waterfallGlint*uWaterfallIntensity;\ndiffuseColor.a*=0.94+waterfallGlint*0.06;\nfloat waterfallViewFacing=clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);\nfloat waterfallFresnel=pow(1.0-waterfallViewFacing,3.0);\ndiffuseColor.rgb=mix(diffuseColor.rgb,uWaterfallEdgeTint,waterfallFresnel*uWaterfallFresnelStrength);');
      };
      cascadeMaterial.customProgramCacheKey=()=> 'mountain-waterfall-wind-flow-v2';
      getWorldEnvironmentState('waterfallFlowMaterials')?.push({uniforms:flowUniforms,speed:flowConfig.speed});
      const cascadeMesh=new THREE.Mesh(cascadeGeometry,cascadeMaterial);
      cascadeMesh.name='open-world-mountain-stream-small-waterfalls';cascadeMesh.castShadow=false;cascadeMesh.receiveShadow=false;scene.add(cascadeMesh);
      const sprayPlan=createMountainWaterfallSprayPlan({fallPositions:streamDetail.fallPositions,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+8849,maxDroplets:144,spread:3.4,minHeight:.7,maxHeight:5.2});
      if(sprayPlan.dropletCount){
        const sprayGeometry=new THREE.BufferGeometry();
        sprayGeometry.setAttribute('position',new THREE.Float32BufferAttribute(sprayPlan.positions,3));
        sprayGeometry.setAttribute('size',new THREE.Float32BufferAttribute(sprayPlan.sizes,1));
        sprayGeometry.computeBoundingSphere();
        const sprayMaterial=new THREE.PointsMaterial({color:0xc4d9dc,size:.72,sizeAttenuation:true,transparent:true,opacity:.48,depthWrite:false});
        const spray=new THREE.Points(sprayGeometry,sprayMaterial);
        spray.name='open-world-mountain-waterfall-mist-and-spray';spray.frustumCulled=true;scene.add(spray);
      }
    }



    // Full-scale destination buildings replace the former tiny plaza-style scenery.
    // Each building is planned clear of every drivable road and rendered through
    // the shared static-box batcher to keep draw calls bounded on high-end PC hardware.
    const architecturePlan=createOpenWorldArchitecturePlan({
      roads:trackData.roads,districts:openWorldLayout.districts,destinationId:map.id,
      seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+41
    });
    // Building collision is owned by the orientation-aware architecture collider plan below.
    // Do not also insert the older scenery wall proxies: duplicate walls cause double contacts.
    // Static architecture is split into 500 m cells. Nearby cells retain the
    // complete facade kit; distant cells switch to one low-cost silhouette box
    // per building. Collision plans above continue to use the full buildings.
    getOpenWorldCollisionRegistries().OPEN_WORLD_ARCHITECTURE_COLLIDERS=createOpenWorldArchitectureColliders(architecturePlan);
    const architectureLodCells=createOpenWorldArchitectureLodCells(architecturePlan.buildings,{cellSize:500});
    const architectureProxyMaterial=mat(0x62686b,.92,.02);
    const storefrontGlass=mat(0x536c70,.24,.48),storefrontTrim=mat(0xc39a64,.56,.22);
    const storefrontSign=mat(0x293238,.62,.18),storefrontPier=mat(0x777168,.82,.08);
    const storefrontSignMaterials=new Map();
    const awningFabricA=mat(0x9b5742,.78,.02),awningFabricB=mat(0xe0c99a,.82,.01),awningSupport=mat(0x4c4941,.72,.22);
    const serviceApronConcrete=mat(0x777873,.92,.01),serviceApronMarking=mat(0xd2b77b,.8,.02),serviceApronBollard=mat(0xd0a33f,.68,.12);
    const roofPlantHousing=mat(0x596166,.78,.16),roofPlantMetal=mat(0x303a40,.62,.32),roofPlantVent=mat(0x858b88,.72,.2);
    const farmSiloPad=mat(0x77766f,.92,.02),farmSiloBody=mat(0x788186,.54,.42),farmSiloRoof=mat(0x343d43,.62,.28);
    const farmTowerSteel=mat(0x525c60,.62,.34),farmTowerTank=mat(0x829094,.48,.38),farmTowerRoof=mat(0x343d43,.62,.28);
    const barnDoorTimber=mat(0x765038,.9,.04),barnDoorFrame=mat(0x42352b,.84,.04),barnVentMetal=mat(0x343e42,.62,.28),barnLanternGlass=mat(0xd3a45b,.48,.12);
    const greenhouseGlass=new THREE.MeshPhysicalMaterial({color:0x91b9bd,roughness:.16,metalness:.03,opacity:1,transmission:.18,thickness:.12,ior:1.45});
    const greenhouseFrame=mat(0x354344,.58,.38),greenhouseBase=mat(0x686e69,.9,.02),greenhouseDoor=mat(0x566f70,.34,.18);
    const greenhouseSoil=mat(0x493b2c,.96,0),greenhouseCropLeaf=mat(0x4c7b42,.84,.02),greenhouseCropHighlight=mat(0x7b9851,.76,.02);
    const farmFieldSoil=mat(0x65523a,.98,0),farmFieldFurrow=mat(0x3f3328,.99,0),farmFieldCrop=mat(0x557d38,.86,.02),farmFieldCropTip=mat(0x8a9d48,.82,.02);
    const farmMachineryPad=mat(0x66645b,.92,.04),farmMachineryBayMarking=mat(0xb9a66e,.84,.02),farmMachineryWheelStop=mat(0x484a46,.9,.03),farmMachineryBollard=mat(0xb58b3f,.82,.06);
    const farmWeighbridgeDeck=mat(0x555b5c,.86,.12),farmWeighbridgeRail=mat(0x3d4548,.62,.32),farmWeighbridgeMarking=mat(0xd0ad54,.72,.08),farmWeighbridgeKiosk=mat(0x46565b,.52,.3),farmWeighbridgeDisplay=mat(0x86a8a2,.28,.12);
    const farmIrrigationBed=mat(0x4b5145,.96,.01),farmIrrigationWater=mat(0x315d68,.24,.08);
    const farmPenRail=mat(0x765638,.88,.04),farmPenPost=mat(0x51402f,.92,.02),farmPenTrough=mat(0x59686a,.72,.24);
    const hayBaleMaterial=mat(0xb18b4e,.96,.01),hayPadMaterial=mat(0x625b4d,.94,.01);
    const farmSiloBodyGeometry=new THREE.CylinderGeometry(2.65,2.9,8.5,16),farmSiloRoofGeometry=new THREE.ConeGeometry(3.05,2.2,16);
    const farmTowerTankGeometry=new THREE.CylinderGeometry(1.75,1.9,3.2,16),farmTowerRoofGeometry=new THREE.ConeGeometry(2.05,1.2,16);
    const hayBaleGeometry=new THREE.BoxGeometry(1.55,.92,.92);
    const loadingDockConcrete=mat(0x62676a,.9,.04),loadingDockBumper=mat(0x252a2c,.82,.06),loadingDockSafety=mat(0xe2b84e,.78,.02);
    const serviceCanopyRoof=mat(0x4a555b,.62,.34),serviceCanopyFrame=mat(0x333d42,.58,.38),serviceCanopyTrim=mat(0xe0b64f,.72,.12);
    for(const cell of architectureLodCells){
      const detailGroup=new THREE.Group(),proxyGroup=new THREE.Group();
      detailGroup.name='open-world-architecture-detail-cell-'+cell.key;
      proxyGroup.name='open-world-architecture-proxy-cell-'+cell.key;
      proxyGroup.visible=false;
      buildOpenWorldArchitecture({
        plan:{buildings:cell.buildings,palette:architecturePlan.palette},
        addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(detailGroup,w,h,d,material,x,y,z,rx,ry,rz),
        mat,
        groundAt:(x,z)=>sampleOpenWorldGroundHeight(x,z)
      });
      const storefrontPlan=createOpenWorldCommercialStorefrontPlan(cell.buildings,{maxStorefronts:48});
      const awningPlan=createOpenWorldMarketAwningPlan(storefrontPlan.storefronts,{maxAwnings:96});
      for(const awning of awningPlan.awnings){
        const storefront=storefrontPlan.storefronts[awning.storefrontIndex];
        const ground=sampleOpenWorldGroundHeight(storefront.x,storefront.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(storefront.yaw),s=Math.sin(storefront.yaw);
        const point=(along,front)=>[storefront.x+along*s+front*c,storefront.z+along*c-front*s];
        const [ax,az]=point(awning.along,awning.frontOffset);
        for(let stripe=0;stripe<awning.stripeCount;stripe++){
          const stripeAlong=awning.along-awning.width*.5+(stripe+.5)*awning.width/awning.stripeCount;
          const [sx,sz]=point(stripeAlong,awning.frontOffset);
          addBox(detailGroup,awning.width/awning.stripeCount+.015,.12,awning.depth,
            stripe%2?awningFabricB:awningFabricA,sx,base+awning.centerY,sz,-awning.pitch,storefront.yaw,0);
        }
        for(const side of [-1,1]){
          const [supportX,supportZ]=point(awning.along+side*awning.width*.46,awning.frontOffset-.04);
          addBox(detailGroup,.1,awning.supportHeight,.1,awningSupport,
            supportX,base+awning.centerY-awning.supportHeight*.5,supportZ,0,storefront.yaw,0);
        }
      }
      const serviceCanopyPlan=createOpenWorldServiceCanopyPlan(cell.buildings,{maxCanopies:32});
      for(const canopy of serviceCanopyPlan.canopies){
        const ground=sampleOpenWorldGroundHeight(canopy.x,canopy.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(canopy.yaw),s=Math.sin(canopy.yaw);
        const point=(along,front)=>[canopy.x+along*s+front*c,canopy.z+along*c-front*s];
        const [roofX,roofZ]=point(0,canopy.frontOffset+canopy.depth*.5);
        addBox(detailGroup,canopy.width,.22,canopy.depth,serviceCanopyRoof,roofX,base+canopy.roofHeight,roofZ,0,canopy.yaw,0);
        addBox(detailGroup,canopy.width+.2,.32,.24,serviceCanopyTrim,roofX,base+canopy.roofHeight-.04,roofZ,0,canopy.yaw,0);
        for(const along of [-canopy.width*.46,canopy.width*.46]){
          for(const front of [canopy.frontOffset+.35,canopy.frontOffset+canopy.depth-.35]){
            const [px,pz]=point(along,front);
            addBox(detailGroup,.28,canopy.roofHeight-.45,.28,serviceCanopyFrame,px,base+(canopy.roofHeight-.45)*.5,pz,0,canopy.yaw,0);
          }
          const [bx,bz]=point(along,canopy.frontOffset+canopy.depth*.5);
          addBox(detailGroup,.2,.24,canopy.depth,serviceCanopyFrame,bx,base+canopy.roofHeight-.3,bz,0,canopy.yaw,0);
        }
        for(let rib=0;rib<canopy.ribCount;rib++){
          const along=-canopy.width*.44+(rib+.5)*canopy.width/canopy.ribCount;
          const [rx,rz]=point(along,canopy.frontOffset+canopy.depth*.5);
          addBox(detailGroup,.1,.08,canopy.depth*.94,serviceCanopyFrame,rx,base+canopy.roofHeight+.14,rz,0,canopy.yaw,0);
        }
      }
      const loadingDockPlan=createOpenWorldLoadingDockPlan(cell.buildings,{maxDocks:32});
      for(const dock of loadingDockPlan.docks){
        const ground=sampleOpenWorldGroundHeight(dock.x,dock.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(dock.yaw),s=Math.sin(dock.yaw);
        const point=(along,front)=>[dock.x+along*s+front*c,dock.z+along*c-front*s];
        const [platformX,platformZ]=point(0,dock.frontOffset+dock.depth*.5);
        addBox(detailGroup,dock.width,.42,dock.depth,loadingDockConcrete,platformX,base+dock.platformHeight*.5,platformZ,0,dock.yaw,0);
        const [rampX,rampZ]=point(0,dock.frontOffset+dock.depth+.8);
        addBox(detailGroup,dock.width*.82,.18,1.6,loadingDockConcrete,rampX,base+.09,rampZ,dock.rampPitch,dock.yaw,0);
        for(const side of [-1,1]){
          const [bumperX,bumperZ]=point(side*dock.bumperOffset,dock.frontOffset+.12);
          addBox(detailGroup,.28,.72,.24,loadingDockBumper,bumperX,base+dock.platformHeight*.5,bumperZ,0,dock.yaw,0);
          const [markX,markZ]=point(side*dock.width*.43,dock.frontOffset+dock.depth*.5);
          addBox(detailGroup,.18,.035,dock.depth*.78,loadingDockSafety,markX,base+dock.platformHeight+.025,markZ,0,dock.yaw,0);
        }
      }
      const hayStoragePlan=createOpenWorldHayStoragePlan(cell.buildings,{maxFarmsteads:8});
      if(hayStoragePlan.bales.length){
        const bales=new THREE.InstancedMesh(hayBaleGeometry,hayBaleMaterial,hayStoragePlan.bales.length);
        const transform=new THREE.Object3D(),padKeys=new Set();
        hayStoragePlan.bales.forEach((bale,index)=>{
          const ground=sampleOpenWorldGroundHeight(bale.x,bale.z),base=Number.isFinite(ground)?ground:0;
          const padKey=bale.buildingIndex+':'+bale.stackIndex;
          if(!padKeys.has(padKey)){padKeys.add(padKey);addBox(detailGroup,bale.padWidth,.16,bale.padDepth,hayPadMaterial,bale.padX,base+.08,bale.padZ,0,bale.yaw,0);}
          transform.position.set(bale.x,base+bale.y+.46,bale.z);
          transform.rotation.set(0,bale.yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();
          bales.setMatrixAt(index,transform.matrix);
        });
        bales.instanceMatrix.needsUpdate=true;bales.name='open-world-farmstead-hay-bales';
        bales.castShadow=false;bales.receiveShadow=true;detailGroup.add(bales);
      }
      const livestockPenPlan=createOpenWorldLivestockPenPlan(cell.buildings,{maxFarmsteads:8});
      for(const pen of livestockPenPlan.pens){
        const ground=sampleOpenWorldGroundHeight(pen.x,pen.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(pen.yaw),s=Math.sin(pen.yaw);
        const point=(along,side)=>[pen.x+along*s+side*c,pen.z+along*c-side*s];
        for(const post of pen.posts){
          const [px,pz]=point(post.along,post.side);
          addBox(detailGroup,.24,pen.railHeight,.24,farmPenPost,px,base+pen.railHeight*.5,pz,0,pen.yaw,0);
        }
        for(const rail of pen.rails){
          const [ax,az]=point(rail.aAlong,rail.aSide),[bx,bz]=point(rail.bAlong,rail.bSide);
          const cx=(ax+bx)*.5,cz=(az+bz)*.5,length=Math.hypot(bx-ax,bz-az);
          const alongAxis=Math.abs(rail.aAlong-rail.bAlong)>Math.abs(rail.aSide-rail.bSide);
          for(const level of pen.railLevels){
            addBox(detailGroup,alongAxis?.16:length,.14,alongAxis?length:.16,farmPenRail,
              cx,base+level,cz,0,pen.yaw,0);
          }
        }
        const [tx,tz]=point(pen.trough.along,pen.trough.side);
        addBox(detailGroup,pen.trough.width,pen.trough.height,pen.trough.depth,farmPenTrough,
          tx,base+pen.trough.height*.5,tz,0,pen.yaw,0);
        addBox(detailGroup,pen.trough.width*.88,.12,pen.trough.depth*.82,farmPenRail,
          tx,base+pen.trough.height*.92,tz,0,pen.yaw,0);
      }
      const greenhousePlan=createOpenWorldFarmGreenhousePlan(cell.buildings,{maxFarmsteads:8});
      for(const greenhouse of greenhousePlan.greenhouses){
        const ground=sampleOpenWorldGroundHeight(greenhouse.x,greenhouse.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(greenhouse.yaw),s=Math.sin(greenhouse.yaw);
        const point=(across,along)=>[greenhouse.x+across*c+along*s,greenhouse.z-across*s+along*c];
        addBox(detailGroup,greenhouse.width,.16,greenhouse.depth,greenhouseBase,greenhouse.x,base+.08,greenhouse.z,0,greenhouse.yaw,0);
        for(const across of [-greenhouse.width*.5,greenhouse.width*.5]){
          const [sx,sz]=point(across,0);
          addBox(detailGroup,.12,greenhouse.wallHeight,greenhouse.depth*.94,greenhouseGlass,sx,base+greenhouse.wallHeight*.5+.16,sz,0,greenhouse.yaw,0);
          addBox(detailGroup,.18,greenhouse.height,.18,greenhouseFrame,sx,base+greenhouse.height*.5,sz,0,greenhouse.yaw,0);
        }
        for(const along of [-greenhouse.depth*.5,greenhouse.depth*.5]){
          const [ex,ez]=point(0,along);
          addBox(detailGroup,greenhouse.width*.94,greenhouse.wallHeight,.12,greenhouseGlass,ex,base+greenhouse.wallHeight*.5+.16,ez,0,greenhouse.yaw,0);
          for(const across of [-greenhouse.width*.5,greenhouse.width*.5]){
            const [px,pz]=point(across,along);
            addBox(detailGroup,.16,greenhouse.height,.16,greenhouseFrame,px,base+greenhouse.height*.5,pz,0,greenhouse.yaw,0);
          }
        }
        const [doorX,doorZ]=point(0,greenhouse.depth*.5+.07);
        addBox(detailGroup,greenhouse.doorWidth,greenhouse.doorHeight,.1,greenhouseDoor,doorX,base+greenhouse.doorHeight*.5+.16,doorZ,0,greenhouse.yaw,0);
        for(const across of [-greenhouse.width*.25,0,greenhouse.width*.25]){
          const [beamX,beamZ]=point(across,0);
          addBox(detailGroup,.1,.12,greenhouse.depth,greenhouseFrame,beamX,base+greenhouse.ridgeHeight,beamZ,0,greenhouse.yaw,0);
        }
        for(const sign of [-1,1]){
          const [roofX,roofZ]=point(sign*greenhouse.width*.25,0);
          addBox(detailGroup,greenhouse.width*.56,.12,greenhouse.depth,greenhouseGlass,
            roofX,base+greenhouse.ridgeHeight-.18,roofZ,0,greenhouse.yaw,-sign*greenhouse.roofPitch);
        }
        const [ridgeX,ridgeZ]=point(0,0);
        addBox(detailGroup,.2,.18,greenhouse.depth,greenhouseFrame,ridgeX,base+greenhouse.ridgeHeight+.05,ridgeZ,0,greenhouse.yaw,0);
        for(let bay=1;bay<greenhouse.bayCount;bay++){
          const along=-greenhouse.depth*.44+bay*greenhouse.depth/greenhouse.bayCount;
          const [frameX,frameZ]=point(0,along);
          addBox(detailGroup,greenhouse.width,.1,.1,greenhouseFrame,frameX,base+greenhouse.ridgeHeight-.08,frameZ,0,greenhouse.yaw,0);
        }
      }
      const greenhouseCropPlan=createOpenWorldGreenhouseCropPlan(greenhousePlan.greenhouses,{rowsPerHouse:3,plantsPerRow:6});
      for(const bed of greenhouseCropPlan.beds){
        const greenhouse=greenhousePlan.greenhouses[bed.greenhouseIndex];
        if(!greenhouse)continue;
        const ground=sampleOpenWorldGroundHeight(greenhouse.x,greenhouse.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(greenhouse.yaw),s=Math.sin(greenhouse.yaw);
        const point=(across,along)=>[greenhouse.x+across*c+along*s,greenhouse.z-across*s+along*c];
        const [bedX,bedZ]=point(bed.across,0);
        addBox(detailGroup,bed.width,.2,bed.length,greenhouseSoil,bedX,base+.28,bedZ,0,greenhouse.yaw,0);
        for(const plant of bed.plants){
          const [px,pz]=point(bed.across,plant.along);
          addBox(detailGroup,.085,plant.stemHeight,.085,greenhouseFrame,px,base+.34+plant.stemHeight*.5,pz,0,greenhouse.yaw,0);
          addBox(detailGroup,plant.leafWidth,plant.leafHeight,plant.leafDepth,greenhouseCropLeaf,
            px,base+.48+plant.stemHeight*.5,pz,0,greenhouse.yaw+plant.leafYaw,0);
          addBox(detailGroup,plant.leafWidth*.72,plant.leafHeight*.72,plant.leafDepth*.82,greenhouseCropHighlight,
            px+.08,base+.5+plant.stemHeight*.5,pz-.06,0,greenhouse.yaw-plant.leafYaw,0);
        }
      }
      const farmFieldPlan=createOpenWorldFarmFieldPlan(cell.buildings,{maxFields:4,rowCount:8,plantsPerRow:5});
      let farmFieldCropCount=0;
      for(const field of farmFieldPlan.fields){
        const ground=sampleOpenWorldGroundHeight(field.x,field.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(field.yaw),s=Math.sin(field.yaw);
        const point=(across,along)=>[field.x+across*c+along*s,field.z-across*s+along*c];
        addBox(detailGroup,field.width,.16,field.depth,farmFieldSoil,field.x,base+.08,field.z,0,field.yaw,0);
        for(const row of field.rows){
          const [bedX,bedZ]=point(row.across,0);
          addBox(detailGroup,row.width,.18,row.length,farmFieldFurrow,bedX,base+.22,bedZ,0,field.yaw,0);
          for(const plant of row.plants){
            const [px,pz]=point(row.across,plant.along);
            addBox(detailGroup,plant.width,plant.height,plant.depth,farmFieldCrop,px,base+.28+plant.height*.5,pz,0,field.yaw+plant.yaw,0);
            addBox(detailGroup,plant.width*.68,plant.height*.48,plant.depth*.7,farmFieldCropTip,
              px+.08,base+.36+plant.height*.62,pz-.05,0,field.yaw-plant.yaw,0);
            farmFieldCropCount++;
          }
        }
      }
      getOpenWorldRuntimeState().farmFieldReport={
        fieldCount:farmFieldPlan.fieldCount,cropCount:farmFieldCropCount,truncated:farmFieldPlan.truncated
      };
      const farmIrrigationPlan=createOpenWorldFarmIrrigationPlan(farmFieldPlan.fields,{maxChannels:8});
      for(const channel of farmIrrigationPlan.channels){
        const c=Math.cos(channel.yaw),s=Math.sin(channel.yaw);
        const x=channel.x+channel.across*c,z=channel.z-channel.across*s;
        const ground=sampleOpenWorldGroundHeight(x,z),base=Number.isFinite(ground)?ground:0;
        addBox(detailGroup,channel.width,.2,channel.length,farmIrrigationBed,x,base+.1,z,0,channel.yaw,0);
        addBox(detailGroup,channel.waterWidth,.035,channel.length*.94,farmIrrigationWater,
          x,base+.215,z,0,channel.yaw,0);
      }
      getOpenWorldRuntimeState().farmIrrigationReport={
        channelCount:farmIrrigationPlan.channelCount,truncated:farmIrrigationPlan.truncated
      };
      const farmMachineryYardPlan=createOpenWorldFarmMachineryYardPlan(cell.buildings,{maxYards:4,bayCount:3});
      for(const yard of farmMachineryYardPlan.yards){
        const ground=sampleOpenWorldGroundHeight(yard.x,yard.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(yard.yaw),s=Math.sin(yard.yaw);
        const point=(across,along)=>[yard.x+across*c+along*s,yard.z-across*s+along*c];
        addBox(detailGroup,yard.width,.22,yard.depth,farmMachineryPad,yard.x,base+.11,yard.z,0,yard.yaw,0);
        for(const bay of yard.bays){
          const [markX,markZ]=point(bay.across,0);
          for(const edge of [-1,1]){
            const [lineX,lineZ]=point(bay.across+edge*(bay.width*.5-.12),0);
            addBox(detailGroup,.09,.025,bay.length,farmMachineryBayMarking,lineX,base+.235,lineZ,0,yard.yaw,0);
          }
          const [stopX,stopZ]=point(bay.across,-yard.depth*.5+.85);
          addBox(detailGroup,bay.width*.72,.22,.32,farmMachineryWheelStop,stopX,base+.34,stopZ,0,yard.yaw,0);
          const [numberX,numberZ]=point(bay.across,yard.depth*.5-.55);
          addBox(detailGroup,bay.width*.48,.025,.1,farmMachineryBayMarking,numberX,base+.235,numberZ,0,yard.yaw,0);
        }
        for(const across of [-1,1])for(const along of [-1,1]){
          const [bx,bz]=point(across*(yard.width*.5-.55),along*(yard.depth*.5-.55));
          addBox(detailGroup,.22,.9,.22,farmMachineryBollard,bx,base+.45,bz,0,yard.yaw,0);
        }
      }
      getOpenWorldRuntimeState().farmMachineryYardReport={
        yardCount:farmMachineryYardPlan.yardCount,bayCount:farmMachineryYardPlan.bayCount,
        truncated:farmMachineryYardPlan.truncated
      };
      const farmWeighbridgePlan=createOpenWorldFarmWeighbridgePlan(farmMachineryYardPlan.yards,{maxScales:4});
      for(const scale of farmWeighbridgePlan.scales){
        const ground=sampleOpenWorldGroundHeight(scale.x,scale.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(scale.yaw),s=Math.sin(scale.yaw);
        const point=(across,along)=>[scale.x+across*c+along*s,scale.z-across*s+along*c];
        addBox(detailGroup,scale.width,scale.deckHeight,scale.deckLength,farmWeighbridgeDeck,
          scale.x,base+scale.deckHeight*.5,scale.z,0,scale.yaw,0);
        for(const side of [-1,1]){
          const [railX,railZ]=point(side*(scale.width*.5-.12),0);
          addBox(detailGroup,.12,scale.railHeight,scale.deckLength*.92,farmWeighbridgeRail,
            railX,base+scale.deckHeight+scale.railHeight*.5,railZ,0,scale.yaw,0);
          const [stripeX,stripeZ]=point(side*(scale.width*.5-.24),0);
          addBox(detailGroup,.075,.025,scale.deckLength*.88,farmWeighbridgeMarking,
            stripeX,base+scale.deckHeight+.025,stripeZ,0,scale.yaw,0);
        }
        for(const side of [-1,1]){
          const along=side*(scale.deckLength*.5+scale.rampLength*.5);
          const [rampX,rampZ]=point(0,along);
          addBox(detailGroup,scale.width*.94,.14,scale.rampLength,farmWeighbridgeDeck,
            rampX,base+.07,rampZ,0,scale.yaw,0);
          const [endX,endZ]=point(0,side*(scale.deckLength*.5+scale.rampLength));
          addBox(detailGroup,scale.width*.9,.045,.18,farmWeighbridgeMarking,
            endX,base+.16,endZ,0,scale.yaw,0);
        }
        const [kioskX,kioskZ]=point(scale.kioskAcross,0);
        addBox(detailGroup,.78,1.12,.62,farmWeighbridgeKiosk,kioskX,base+.56,kioskZ,0,scale.yaw,0);
        addBox(detailGroup,.52,.34,.08,farmWeighbridgeDisplay,kioskX,base+1.02,kioskZ+.34,0,scale.yaw,0);
        addBox(detailGroup,.96,.12,.82,farmWeighbridgeKiosk,kioskX,base+1.18,kioskZ,0,scale.yaw,0);
      }
      getOpenWorldRuntimeState().farmWeighbridgeReport={
        scaleCount:farmWeighbridgePlan.scaleCount,truncated:farmWeighbridgePlan.truncated
      };
      const barnFacadePlan=createOpenWorldFarmBarnFacadePlan(cell.buildings,{maxFarmsteads:8});
      for(const barn of barnFacadePlan.facades){
        const ground=sampleOpenWorldGroundHeight(barn.x,barn.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(barn.yaw),s=Math.sin(barn.yaw);
        const point=(along,front)=>[barn.x+along*s+front*c,barn.z+along*c-front*s];
        for(const side of [-1,1]){
          const centerAlong=side*barn.doorWidth*.25;
          for(let plank=0;plank<barn.planksPerLeaf;plank++){
            const along=centerAlong-barn.doorWidth*.25+(plank+.5)*barn.doorWidth*.5/barn.planksPerLeaf;
            const [px,pz]=point(along,barn.frontOffset);
            addBox(detailGroup,barn.doorWidth*.5/barn.planksPerLeaf-.025,barn.doorHeight-.18,.12,barnDoorTimber,
              px,base+barn.doorHeight*.5,pz,0,barn.yaw,0);
          }
          for(const level of [.14,barn.doorHeight-.14]){
            const [rx,rz]=point(centerAlong,barn.frontOffset-.08);
            addBox(detailGroup,barn.doorWidth*.5+.12,.16,.18,barnDoorFrame,rx,base+level,rz,0,barn.yaw,0);
          }
        }
        for(const side of [-1,1]){
          const [jx,jz]=point(side*barn.doorWidth*.5,barn.frontOffset-.04);
          addBox(detailGroup,.22,barn.doorHeight+.32,.24,barnDoorFrame,jx,base+barn.doorHeight*.5,jz,0,barn.yaw,0);
          const [lx,lz]=point(side*(barn.doorWidth*.5+.55),barn.frontOffset-.16);
          addBox(detailGroup,.28,.38,.2,barnLanternGlass,lx,base+barn.lanternHeight,lz,0,barn.yaw,0);
          addBox(detailGroup,.42,.1,.28,barnDoorFrame,lx,base+barn.lanternHeight+.22,lz,0,barn.yaw,0);
        }
        const [vx,vz]=point(0,barn.frontOffset-.08);
        addBox(detailGroup,barn.ventWidth,barn.ventHeight,.18,barnVentMetal,vx,base+barn.ventY,vz,0,barn.yaw,0);
        for(let louver=0;louver<barn.louverCount;louver++){
          const along=-barn.ventWidth*.42+(louver+.5)*barn.ventWidth*.84/barn.louverCount;
          const [lx,lz]=point(along,barn.frontOffset-.19);
          addBox(detailGroup,.08,.07,.16,barnDoorFrame,lx,base+barn.ventY,lz,0,barn.yaw,0);
        }
      }
      const farmWaterTowerPlan=createOpenWorldFarmWaterTowerPlan(cell.buildings,{maxFarmsteads:8});
      if(farmWaterTowerPlan.towers.length){
        const tanks=new THREE.InstancedMesh(farmTowerTankGeometry,farmTowerTank,farmWaterTowerPlan.towers.length);
        const roofs=new THREE.InstancedMesh(farmTowerRoofGeometry,farmTowerRoof,farmWaterTowerPlan.towers.length);
        const transform=new THREE.Object3D();
        farmWaterTowerPlan.towers.forEach((tower,index)=>{
          const ground=sampleOpenWorldGroundHeight(tower.x,tower.z),base=Number.isFinite(ground)?ground:0;
          const c=Math.cos(tower.yaw),s=Math.sin(tower.yaw);
          const point=(along,side)=>[tower.x+along*s+side*c,tower.z+along*c-side*s];
          for(const along of [-tower.legSpread,tower.legSpread])for(const side of [-tower.legSpread,tower.legSpread]){
            const [lx,lz]=point(along,side);
            addBox(detailGroup,.24,tower.supportHeight,.24,farmTowerSteel,lx,base+tower.supportHeight*.5,lz,0,tower.yaw,0);
          }
          addBox(detailGroup,tower.platformSize,.24,tower.platformSize,farmTowerSteel,tower.x,base+tower.supportHeight,tower.z,0,tower.yaw,0);
          for(const level of [2.4,5.4]){
            addBox(detailGroup,tower.legSpread*2,.16,.16,farmTowerSteel,tower.x,base+level,tower.z,0,tower.yaw,0);
            addBox(detailGroup,.16,.16,tower.legSpread*2,farmTowerSteel,tower.x,base+level,tower.z,0,tower.yaw,0);
          }
          transform.position.set(tower.x,base+tower.supportHeight+tower.tankHeight*.5,tower.z);transform.rotation.set(0,tower.yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();tanks.setMatrixAt(index,transform.matrix);
          transform.position.set(tower.x,base+tower.supportHeight+tower.tankHeight+tower.roofHeight*.5,tower.z);transform.updateMatrix();roofs.setMatrixAt(index,transform.matrix);
        });
        tanks.instanceMatrix.needsUpdate=true;roofs.instanceMatrix.needsUpdate=true;
        tanks.name='open-world-farmstead-water-tower-tanks';roofs.name='open-world-farmstead-water-tower-roofs';
        tanks.castShadow=false;tanks.receiveShadow=true;roofs.castShadow=false;roofs.receiveShadow=true;
        detailGroup.add(tanks,roofs);
      }
      const farmSiloPlan=createOpenWorldFarmSiloPlan(cell.buildings,{maxFarmsteads:8});
      if(farmSiloPlan.silos.length){
        const bodies=new THREE.InstancedMesh(farmSiloBodyGeometry,farmSiloBody,farmSiloPlan.silos.length);
        const roofs=new THREE.InstancedMesh(farmSiloRoofGeometry,farmSiloRoof,farmSiloPlan.silos.length);
        const transform=new THREE.Object3D();
        farmSiloPlan.silos.forEach((silo,index)=>{
          const ground=sampleOpenWorldGroundHeight(silo.x,silo.z),base=Number.isFinite(ground)?ground:0;
          addBox(detailGroup,silo.padSize,.22,silo.padSize,farmSiloPad,silo.x,base+.11,silo.z,0,silo.yaw,0);
          transform.position.set(silo.x,base+silo.bodyHeight*.5,silo.z);transform.rotation.set(0,silo.yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();bodies.setMatrixAt(index,transform.matrix);
          transform.position.set(silo.x,base+silo.bodyHeight+silo.roofHeight*.5,silo.z);transform.updateMatrix();roofs.setMatrixAt(index,transform.matrix);
        });
        bodies.instanceMatrix.needsUpdate=true;roofs.instanceMatrix.needsUpdate=true;
        bodies.name='open-world-farmstead-grain-silo-bodies';roofs.name='open-world-farmstead-grain-silo-conical-roofs';
        bodies.castShadow=false;bodies.receiveShadow=true;roofs.castShadow=false;roofs.receiveShadow=true;
        detailGroup.add(bodies,roofs);
      }
      const roofPlantPlan=createOpenWorldRoofPlantPlan(cell.buildings,{maxBuildings:32});
      for(const plant of roofPlantPlan.plants){
        const ground=sampleOpenWorldGroundHeight(plant.x,plant.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(plant.yaw),s=Math.sin(plant.yaw);
        const point=(along,side)=>[plant.x+along*s+side*c,plant.z+along*c-side*s];
        for(const unit of plant.units){
          const [ux,uz]=point(unit.along,unit.side);
          addBox(detailGroup,unit.width,.22,unit.depth,roofPlantMetal,ux,base+plant.roofY+.11,uz,0,plant.yaw,0);
          addBox(detailGroup,unit.width*.92,unit.height,unit.depth*.9,roofPlantHousing,
            ux,base+plant.roofY+.22+unit.height*.5,uz,0,plant.yaw,0);
          addBox(detailGroup,unit.width*.72,.12,unit.depth*.72,roofPlantVent,
            ux,base+plant.roofY+.22+unit.height+.06,uz,0,plant.yaw,0);
        }
        const [ventX,ventZ]=point(plant.exhaust.along,plant.exhaust.side);
        addBox(detailGroup,plant.exhaust.width,plant.exhaust.height,plant.exhaust.depth,roofPlantMetal,
          ventX,base+plant.roofY+plant.exhaust.height*.5,ventZ,0,plant.yaw,0);
        addBox(detailGroup,plant.exhaust.width*1.5,.12,plant.exhaust.depth*1.5,roofPlantVent,
          ventX,base+plant.roofY+plant.exhaust.height,ventZ,0,plant.yaw,0);
      }
      const serviceApronPlan=createOpenWorldServiceBayApronPlan(cell.buildings,{maxAprons:48});
      for(const apron of serviceApronPlan.aprons){
        const ground=sampleOpenWorldGroundHeight(apron.x,apron.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(apron.yaw),s=Math.sin(apron.yaw);
        const point=(along,front)=>[apron.x+along*s+front*c,apron.z+along*c-front*s];
        const [padX,padZ]=point(0,apron.frontOffset+apron.depth*.5);
        addBox(detailGroup,apron.width,.16,apron.depth,serviceApronConcrete,padX,base+.08,padZ,0,apron.yaw,0);
        for(const side of [-1,1]){
          const [lineX,lineZ]=point(side*apron.guideOffset,apron.frontOffset+apron.depth*.5);
          addBox(detailGroup,.14,.035,apron.depth*.82,serviceApronMarking,lineX,base+.18,lineZ,0,apron.yaw,0);
          const [bollardX,bollardZ]=point(side*apron.bollardOffset,apron.frontOffset+.18);
          addBox(detailGroup,.24,apron.bollardHeight,.24,serviceApronBollard,
            bollardX,base+apron.bollardHeight*.5+.12,bollardZ,0,apron.yaw,0);
        }
      }
      for(const storefront of storefrontPlan.storefronts){
        const ground=sampleOpenWorldGroundHeight(storefront.x,storefront.z),base=Number.isFinite(ground)?ground:0;
        const c=Math.cos(storefront.yaw),s=Math.sin(storefront.yaw);
        const point=(along,front)=>[storefront.x+along*s+front*c,storefront.z+along*c-front*s];
        const [signX,signZ]=point(0,storefront.frontOffset+.22);
        addBox(detailGroup,storefront.signWidth,storefront.signHeight,.22,storefrontSign,
          signX,base+storefront.signY,signZ,0,storefront.yaw,0);
        addBox(detailGroup,storefront.signWidth+.28,.14,.28,storefrontTrim,
          signX,base+storefront.signY+storefront.signHeight*.5+.08,signZ,0,storefront.yaw,0);
        // Cached canvas lettering turns the existing sign fascia into a readable shop identity.
        let signFaceMaterial=storefrontSignMaterials.get(storefront.signText);
        if(!signFaceMaterial){
          const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;
          const signContext=signCanvas.getContext('2d');
          if(signContext){
            signContext.fillStyle='#293238';signContext.fillRect(0,0,512,128);
            signContext.strokeStyle='#d6b77b';signContext.lineWidth=7;signContext.strokeRect(8,8,496,112);
            signContext.fillStyle='#f4e7c9';signContext.font='700 42px Arial,sans-serif';
            signContext.textAlign='center';signContext.textBaseline='middle';
            signContext.fillText(storefront.signText,256,65,460);
            const signTexture=new THREE.CanvasTexture(signCanvas);
            signTexture.colorSpace=THREE.SRGBColorSpace;
            signFaceMaterial=new THREE.MeshStandardMaterial({map:signTexture,roughness:.72,metalness:.08});
            storefrontSignMaterials.set(storefront.signText,signFaceMaterial);
          }
        }
        if(signFaceMaterial){
          const signFace=new THREE.Mesh(new THREE.PlaneGeometry(storefront.signWidth*.9,storefront.signHeight*.72),signFaceMaterial);
          const [faceX,faceZ]=point(0,storefront.frontOffset+.345);
          signFace.position.set(faceX,base+storefront.signY,faceZ);
          signFace.rotation.y=storefront.yaw+Math.PI/2;
          signFace.castShadow=false;signFace.receiveShadow=true;
          signFace.name='commercial-storefront-readable-sign-face';detailGroup.add(signFace);
        }
        for(const display of storefront.displays){
          const [wx,wz]=point(display.along,storefront.frontOffset+.3);
          addBox(detailGroup,display.width,display.height,.16,storefrontGlass,
            wx,base+display.centerY,wz,0,storefront.yaw,0);
          for(const side of [-1,1]){
            const [px,pz]=point(display.along+side*(display.width*.5+.07),storefront.frontOffset+.31);
            addBox(detailGroup,.14,display.height+.18,.2,storefrontTrim,
              px,base+display.centerY,pz,0,storefront.yaw,0);
          }
          const [sillX,sillZ]=point(display.along,storefront.frontOffset+.32);
          addBox(detailGroup,display.width+.28,.14,.24,storefrontTrim,
            sillX,base+display.centerY-display.height*.5-.08,sillZ,0,storefront.yaw,0);
        }
        for(const pier of storefront.piers){
          const [px,pz]=point(pier.along,storefront.frontOffset+.18);
          addBox(detailGroup,.24,pier.height,.28,storefrontPier,
            px,base+pier.centerY,pz,0,storefront.yaw,0);
        }
      }
      for(const building of cell.buildings){
        addBox(proxyGroup,building.width*1.12,Math.max(2,building.height*.72),building.depth*1.12,
          architectureProxyMaterial,building.x,.7+building.height*.36+sampleOpenWorldGroundHeight(building.x,building.z),building.z,0,building.yaw,0);
      }
      scene.add(detailGroup,proxyGroup);
      getWorldEnvironmentState('vegetationVisibility')?.batches.push(createOpenWorldVisibilityBatch(detailGroup,
        {x:cell.x,z:cell.z},{cellSize:500,enterDistance:5700,exitDistance:6300,
          proxyMesh:proxyGroup,detailDistance:1800,detailExitDistance:2100}));
    }

    // Residential and farmstead boundary fencing adds readable property edges and clear drive entrances.
    const propertyFencePlan=createOpenWorldPropertyFencePlan(architecturePlan.buildings,{maxLots:180});
    const propertyFencePostMaterial=mat(0x514638,.9,.04);
    const propertyFenceRailMaterial=mat(0x765b40,.88,.03);
    for(const post of propertyFencePlan.posts){
      const ground=sampleOpenWorldGroundHeight(post.x,post.z),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,.18,post.height,.18,propertyFencePostMaterial,post.x,gy+post.height*.5,post.z,0,post.yaw,0);
    }
    for(const rail of propertyFencePlan.rails){
      const ground=sampleOpenWorldGroundHeight(rail.x,rail.z),gy=Number.isFinite(ground)?ground:0;
      for(const level of rail.levels)addBox(scene,rail.length,rail.height,.12,propertyFenceRailMaterial,
        rail.x,gy+level,rail.z,0,rail.yaw,0);
    }
    const propertyGateMaterial=mat(0x8b6b43,.86,.04);
    for(const gate of propertyFencePlan.gates){
      const ground=sampleOpenWorldGroundHeight(gate.leafX,gate.leafZ),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,gate.width,1.08,.16,propertyGateMaterial,gate.leafX,gy+.58,gate.leafZ,0,gate.leafYaw,0);
      for(const railY of [.38,.82])addBox(scene,gate.width*.94,.1,.2,propertyFencePostMaterial,
        gate.leafX,gy+railY,gate.leafZ,0,gate.leafYaw,0);
    }
    getOpenWorldRuntimeState().propertyFenceReport={
      lotCount:propertyFencePlan.lotCount,postCount:propertyFencePlan.postCount,
      railCount:propertyFencePlan.railCount,truncated:propertyFencePlan.truncated
    };

    // Short private drives bridge property entrances to the nearest suitable road edge.
    const propertyDrivewayPlan=createOpenWorldPropertyDrivewayPlan(architecturePlan.buildings,trackData.roads,{maxDriveways:140});
    const propertyDrivewayMaterial=mat(0x686965,.96,0);
    for(const driveway of propertyDrivewayPlan.driveways)for(const segment of driveway.segments){
      const ground=sampleOpenWorldGroundHeight(segment.x,segment.z),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,segment.width,.11,segment.length+.08,propertyDrivewayMaterial,
        segment.x,gy+.055,segment.z,0,segment.yaw,0);
    }
    getOpenWorldRuntimeState().propertyDrivewayReport={
      drivewayCount:propertyDrivewayPlan.drivewayCount,segmentCount:propertyDrivewayPlan.segmentCount,
      truncated:propertyDrivewayPlan.truncated
    };

    // Distinct civic landmarks make the eight remote settlement pockets individually recognisable.
    // Components are bounded static boxes, aligned to the settlement's feeder-road approach and sampled against live terrain.
    const outerSettlementLandmarkPlan=createOpenWorldOuterSettlementLandmarkPlan(openWorldLayout.outerSettlements||[]);
    const outerSettlementLandmarkMaterials=new Map(),outerSettlementSignMaterials=new Map();
    for(const landmarkPart of outerSettlementLandmarkPlan.components){
      const ground=sampleOpenWorldGroundHeight(landmarkPart.x,landmarkPart.z);
      const baseY=Number.isFinite(ground)?ground:0;
      let material,signFaceMaterial=null;
      if(landmarkPart.role==='sign'){
        const key='sign:'+landmarkPart.landmarkName;
        signFaceMaterial=outerSettlementSignMaterials.get(key);
        if(!signFaceMaterial){
          const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=256;
          const signContext=signCanvas.getContext('2d');
          signContext.fillStyle='#172329';signContext.fillRect(0,0,512,256);
          signContext.fillStyle='#d4ad62';signContext.fillRect(12,12,488,232);
          signContext.fillStyle='#26343a';signContext.fillRect(20,20,472,216);
          signContext.strokeStyle='#e5c47d';signContext.lineWidth=5;signContext.strokeRect(29,29,454,198);
          signContext.textAlign='center';signContext.textBaseline='middle';
          signContext.fillStyle='#f3e6c9';signContext.font='bold 39px Arial';
          signContext.fillText(landmarkPart.landmarkName,256,111,430);
          signContext.fillStyle='#d6b46f';signContext.font='bold 19px Arial';
          signContext.fillText('OUTER DISTRICT  /  DRIVE SAFE',256,166,430);
          const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;
          signTexture.anisotropy=Math.min(renderer?.capabilities?.getMaxAnisotropy?.()||4,8);
          signFaceMaterial=new THREE.MeshStandardMaterial({map:signTexture,roughness:.72,metalness:.16});
          outerSettlementSignMaterials.set(key,signFaceMaterial);
        }
        material=mat(0x26343a,.72,.12);
      }else{
        const key=landmarkPart.color;
        material=outerSettlementLandmarkMaterials.get(key);
        if(!material){material=mat(key,landmarkPart.role==='metal'?.48:.78,landmarkPart.role==='metal'?.62:.08);outerSettlementLandmarkMaterials.set(key,material);}
      }
      addBox(scene,landmarkPart.width,landmarkPart.height,landmarkPart.length,material,
        landmarkPart.x,baseY+landmarkPart.yOffset,landmarkPart.z,0,landmarkPart.yaw,0);
      // Keep lettering on one correctly oriented front plane instead of repeating a stretched canvas across all six box faces.
      if(signFaceMaterial){
        const face=new THREE.Mesh(new THREE.PlaneGeometry(landmarkPart.width*.94,landmarkPart.height*.9),signFaceMaterial);
        const faceOffset=landmarkPart.length*.5+.012;
        face.position.set(landmarkPart.x+Math.sin(landmarkPart.yaw)*faceOffset,
          baseY+landmarkPart.yOffset,landmarkPart.z+Math.cos(landmarkPart.yaw)*faceOffset);
        face.rotation.y=landmarkPart.yaw;face.castShadow=false;face.receiveShadow=true;
        face.name='outer-settlement-sign-face';scene.add(face);
      }
    }
    getOpenWorldRuntimeState().outerSettlementLandmarkReport={
      landmarkCount:outerSettlementLandmarkPlan.landmarkCount,
      componentCount:outerSettlementLandmarkPlan.componentCount
    };

    // Settlement pavements and zebra crossings extend the eight outer street fabrics.
    // Static boxes enter the existing material/parent batches; player-road collision is untouched.
    const settlementStreetscape=createOpenWorldSettlementStreetscape(openWorldLayout.settlementFabric?.paths||[]);
    const settlementPavementMaterial=mat(0x77766f,.94,0),settlementCrosswalkMaterial=mat(0xc6c2b5,.86,0);
    for(const pavement of settlementStreetscape.sidewalks){
      const ground=sampleOpenWorldGroundHeight(pavement.x,pavement.z);
      addBox(scene,pavement.width,pavement.height,pavement.length,settlementPavementMaterial,
        pavement.x,(Number.isFinite(ground)?ground:0)+pavement.height*.5,pavement.z,0,pavement.yaw,0);
    }
    const settlementCurbMaterial=mat(0xaaa79e,.88,0);
    for(const curb of settlementStreetscape.curbs){
      const ground=sampleOpenWorldGroundHeight(curb.x,curb.z);
      addBox(scene,curb.width,curb.height,curb.length,settlementCurbMaterial,
        curb.x,(Number.isFinite(ground)?ground:0)+curb.height*.5,curb.z,0,curb.yaw,0);
    }
    // Alternating, low-count emissive street lamps bring settlement streets to life at dusk.
    // All three fixture parts flow through the existing static box batches; no per-lamp point lights.
    const settlementLighting=createOpenWorldSettlementLightingPlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementLampPoleMaterial=mat(0x30343a,.72,.2),settlementLampArmMaterial=settlementLampPoleMaterial;
    const settlementLampHeadMaterial=new THREE.MeshStandardMaterial({
      color:0xffe0a5,emissive:0xffc66e,emissiveIntensity:.7,roughness:.38,metalness:.08
    });
    for(const lamp of settlementLighting.fixtures){
      const ground=sampleOpenWorldGroundHeight(lamp.x,lamp.z);
      const baseY=Number.isFinite(ground)?ground:0;
      addBox(scene,.16,lamp.poleHeight,.16,settlementLampPoleMaterial,
        lamp.x,baseY+lamp.poleHeight*.5,lamp.z,0,lamp.yaw,0);
      addBox(scene,lamp.armLength,.12,.14,settlementLampArmMaterial,
        lamp.armX,baseY+lamp.poleHeight-.28,lamp.armZ,0,lamp.yaw,0);
      addBox(scene,.58,.2,.44,settlementLampHeadMaterial,
        lamp.headX,baseY+lamp.poleHeight-.34,lamp.headZ,0,lamp.yaw,0);
    }
    getOpenWorldRuntimeState().settlementLightingReport={
      fixtureCount:settlementLighting.fixtureCount,truncated:settlementLighting.truncated
    };
    // Paired benches and litter bins add usable pedestrian-scale detail without dynamic scene objects.
    const settlementBusShelters=createOpenWorldSettlementBusShelterPlan(openWorldLayout.settlementFabric?.paths||[]);
    const transitInformation=createSettlementTransitInformationPlan(settlementBusShelters.shelters);
    const boardingPads=createOpenWorldBusBoardingPadPlan(settlementBusShelters.shelters);
    const boardingPadMaterial=mat(0x777a76,.92,.02),boardingTactileMaterial=mat(0xd2ad55,.82,.04);
    for(const pad of boardingPads.pads){
      const ground=sampleOpenWorldGroundHeight(pad.x,pad.z),base=Number.isFinite(ground)?ground:0;
      const c=Math.cos(pad.yaw),s=Math.sin(pad.yaw);
      const point=(across,along)=>[pad.x+across*c+along*s,pad.z-across*s+along*c];
      addBox(scene,pad.width,.14,pad.depth,boardingPadMaterial,pad.x,base+.07,pad.z,0,pad.yaw,0);
      const [tx,tz]=point(pad.tactileAcross,0);
      addBox(scene,pad.tactileDepth,.055,pad.depth*.92,boardingTactileMaterial,tx,base+.17,tz,0,pad.yaw,0);
      for(let rib=0;rib<pad.ribCount;rib++){
        const along=-pad.depth*.4+(rib+.5)*pad.depth*.8/pad.ribCount;
        const [gx,gz]=point(pad.tactileAcross,along);
        addBox(scene,pad.tactileDepth*.72,.025,.045,boardingPadMaterial,gx,base+.21,gz,0,pad.yaw,0);
      }
    }
    getOpenWorldRuntimeState().settlementBoardingPadReport={
      padCount:boardingPads.padCount,truncated:boardingPads.truncated
    };
    const settlementSignals=createOpenWorldSettlementSignalPlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementSignalPoleMaterial=mat(0x30363a,.68,.32),settlementSignalHousingMaterial=mat(0x171d20,.5,.4);
    const settlementSignalRedMaterial=new THREE.MeshStandardMaterial({color:0x7b1714,emissive:0xe32920,emissiveIntensity:.62,roughness:.38});
    const settlementSignalAmberMaterial=new THREE.MeshStandardMaterial({color:0x805017,emissive:0xe99a27,emissiveIntensity:.48,roughness:.38});
    const settlementSignalGreenMaterial=new THREE.MeshStandardMaterial({color:0x174d2b,emissive:0x27a95b,emissiveIntensity:.42,roughness:.38});
    const settlementSignalStopLineMaterial=mat(0xe8e4d8,.82,0);
    for(const signal of settlementSignals.signals){
      const ground=sampleOpenWorldGroundHeight(signal.x,signal.z),base=Number.isFinite(ground)?ground:0;
      addBox(scene,.16,signal.poleHeight,.16,settlementSignalPoleMaterial,signal.x,base+signal.poleHeight*.5,signal.z,0,signal.yaw,0);
      addBox(scene,.72,.12,.12,settlementSignalPoleMaterial,signal.x,base+signal.poleHeight-.2,signal.z,0,signal.yaw,0);
      const headY=base+signal.poleHeight-.78;
      addBox(scene,signal.headWidth,signal.headHeight,.24,settlementSignalHousingMaterial,signal.x,headY,signal.z,0,signal.yaw,0);
      const lensX=signal.x+Math.sin(signal.yaw)*.14,lensZ=signal.z+Math.cos(signal.yaw)*.14;
      for(const [index,material] of [settlementSignalRedMaterial,settlementSignalAmberMaterial,settlementSignalGreenMaterial].entries())
        addBox(scene,.19,.19,.045,material,lensX,headY+signal.headHeight*.31-index*signal.headHeight*.31,lensZ,0,signal.yaw,0);
    }
    for(const line of settlementSignals.stopLines){const ground=sampleOpenWorldGroundHeight(line.x,line.z);addBox(scene,line.width,line.height,line.length,settlementSignalStopLineMaterial,line.x,(Number.isFinite(ground)?ground:0)+.035,line.z,0,line.yaw,0);}
    getOpenWorldRuntimeState().settlementSignalReport={junctionCount:settlementSignals.junctionCount,signalCount:settlementSignals.signalCount,stopLineCount:settlementSignals.stopLineCount,truncated:settlementSignals.truncated};
    const busShelterRoof=mat(0x46565b,.58,.36),busShelterFrame=mat(0x343b3d,.62,.3);
    const busShelterGlass=mat(0x6c8c91,.22,.52),busShelterSeat=mat(0x70543a,.82,.08);
    // One atlas and one merged mesh keep all passenger panels to a single draw call.
    const transitAtlas=document.createElement('canvas');transitAtlas.width=512;transitAtlas.height=1536;
    const transitAtlasContext=transitAtlas.getContext('2d');
    const transitPanelPositions=[],transitPanelUvs=[],transitPanelIndices=[];
    let transitPanelVertexCount=0;
    for(const [shelterIndex,shelter] of settlementBusShelters.shelters.entries()){
      const ground=sampleOpenWorldGroundHeight(shelter.x,shelter.z),base=Number.isFinite(ground)?ground:0;
      const c=Math.cos(shelter.yaw),s=Math.sin(shelter.yaw);
      const point=(across,along)=>[shelter.x+across*c+along*s,shelter.z-across*s+along*c];
      const [roofX,roofZ]=point(0,0);
      addBox(scene,shelter.roofWidth,.18,shelter.roofDepth,busShelterRoof,roofX,base+shelter.poleHeight,roofZ,0,shelter.yaw,0);
      for(const across of [-shelter.roofWidth*.43,shelter.roofWidth*.43]){
        for(const along of [-shelter.roofDepth*.42,shelter.roofDepth*.42]){
          const [px,pz]=point(across,along);
          addBox(scene,.14,shelter.poleHeight-.18,.14,busShelterFrame,px,base+(shelter.poleHeight-.18)*.5,pz,0,shelter.yaw,0);
        }
      }
      const [backX,backZ]=point(0,-shelter.roofDepth*.42);
      addBox(scene,shelter.roofWidth*.82,shelter.poleHeight*.68,.08,busShelterGlass,
        backX,base+shelter.poleHeight*.53,backZ,0,shelter.yaw,0);
      const [seatX,seatZ]=point(0,shelter.roofDepth*.18);
      addBox(scene,shelter.seatLength,.12,.46,busShelterSeat,seatX,base+.5,seatZ,0,shelter.yaw,0);
      addBox(scene,shelter.seatLength,.42,.1,busShelterSeat,
        seatX-c*.18,base+.76,seatZ+s*.18,0,shelter.yaw,0);
      const [signX,signZ]=point(shelter.roofWidth*.38,-shelter.roofDepth*.44);
      addBox(scene,.72,.9,.12,busShelterFrame,signX,base+shelter.poleHeight-.55,signZ,0,shelter.yaw,0);
      const transitSign=transitInformation.signs.find(item=>item.shelterIndex===shelterIndex);
      if(transitSign){
        const column=transitSign.atlasIndex%4,row=Math.floor(transitSign.atlasIndex/4);
        transitAtlasContext.save();transitAtlasContext.translate(column*128,row*192);transitAtlasContext.scale(.5,.5);
        transitAtlasContext.fillStyle='#e8e4d8';transitAtlasContext.fillRect(0,0,256,384);
        transitAtlasContext.fillStyle='#23333a';transitAtlasContext.fillRect(0,0,256,82);
        transitAtlasContext.fillStyle='#ffffff';transitAtlasContext.font='bold 29px Arial';transitAtlasContext.textAlign='center';transitAtlasContext.fillText('BUS STOP',128,52);
        transitAtlasContext.fillStyle='#d5ad54';transitAtlasContext.fillRect(18,99,220,8);
        transitAtlasContext.fillStyle='#26363c';transitAtlasContext.font='bold 25px Arial';transitAtlasContext.fillText(transitSign.routeCode,128,150);
        transitAtlasContext.fillStyle='#35464a';transitAtlasContext.font='bold 18px Arial';transitAtlasContext.fillText(transitSign.destination,128,182);
        transitAtlasContext.fillStyle='#53666a';transitAtlasContext.font='16px Arial';transitAtlasContext.fillText(transitSign.stopCode,128,211);
        transitAtlasContext.strokeStyle='#3c535a';transitAtlasContext.lineWidth=8;transitAtlasContext.lineCap='round';transitAtlasContext.beginPath();transitAtlasContext.moveTo(64,260);transitAtlasContext.lineTo(192,260);transitAtlasContext.stroke();
        transitAtlasContext.fillStyle='#d5ad54';transitAtlasContext.beginPath();transitAtlasContext.arc(64,260,13,0,Math.PI*2);transitAtlasContext.fill();
        transitAtlasContext.fillStyle='#314e58';transitAtlasContext.beginPath();transitAtlasContext.arc(128,260,13,0,Math.PI*2);transitAtlasContext.fill();
        transitAtlasContext.fillStyle='#d5ad54';transitAtlasContext.beginPath();transitAtlasContext.arc(192,260,13,0,Math.PI*2);transitAtlasContext.fill();
        transitAtlasContext.fillStyle='#53666a';transitAtlasContext.font='13px Arial';transitAtlasContext.fillText('LOCAL ROUTE',128,305);
        transitAtlasContext.fillText('SERVICE INFORMATION',128,332);transitAtlasContext.restore();
        const halfWidth=transitSign.width*.5,halfHeight=transitSign.height*.5,localCorners=[[-halfWidth,-halfHeight],[halfWidth,-halfHeight],[halfWidth,halfHeight],[-halfWidth,halfHeight]];
        for(const [localX,localY] of localCorners)transitPanelPositions.push(transitSign.x+localX*c,base+transitSign.centerHeight+localY,transitSign.z-localX*s);
        const u0=column/4,u1=(column+1)/4,vTop=1-row/8,vBottom=1-(row+1)/8;
        transitPanelUvs.push(u0,vBottom,u1,vBottom,u1,vTop,u0,vTop);
        transitPanelIndices.push(transitPanelVertexCount,transitPanelVertexCount+1,transitPanelVertexCount+2,transitPanelVertexCount,transitPanelVertexCount+2,transitPanelVertexCount+3);
        transitPanelVertexCount+=4;
      }
    }
    if(transitPanelVertexCount){
      const transitPanelGeometry=new THREE.BufferGeometry();
      transitPanelGeometry.setAttribute('position',new THREE.Float32BufferAttribute(transitPanelPositions,3));
      transitPanelGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(transitPanelUvs,2));
      transitPanelGeometry.setIndex(transitPanelIndices);transitPanelGeometry.computeVertexNormals();
      const transitAtlasTexture=new THREE.CanvasTexture(transitAtlas);transitAtlasTexture.colorSpace=THREE.SRGBColorSpace;
      transitAtlasTexture.anisotropy=Math.min(renderer?.capabilities?.getMaxAnisotropy?.()||4,8);
      const transitPanelMaterial=new THREE.MeshStandardMaterial({map:transitAtlasTexture,roughness:.82,metalness:0,side:THREE.DoubleSide});
      const transitPanelMesh=new THREE.Mesh(transitPanelGeometry,transitPanelMaterial);
      transitPanelMesh.name='settlement-transit-information-panels';transitPanelMesh.castShadow=false;transitPanelMesh.receiveShadow=true;scene.add(transitPanelMesh);
    }
    getOpenWorldRuntimeState().settlementBusShelterReport={
      shelterCount:settlementBusShelters.shelterCount,truncated:settlementBusShelters.truncated
    };
    getOpenWorldRuntimeState().settlementTransitInformationReport={signCount:transitInformation.signCount,truncated:transitInformation.truncated};
    const settlementFurniture=createOpenWorldSettlementFurniturePlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementBenchMaterial=mat(0x594333,.78,.12),settlementBenchMetalMaterial=mat(0x30363a,.7,.35);
    const settlementBinMaterial=mat(0x46524b,.82,.08);
    for(const unit of settlementFurniture.units){
      const ground=sampleOpenWorldGroundHeight(unit.x,unit.z),baseY=Number.isFinite(ground)?ground:0;
      const c=Math.cos(unit.yaw),s=Math.sin(unit.yaw);
      const legOffset=unit.benchLength*.34;
      for(const side of [-1,1]){
        const lx=unit.x+c*legOffset*side,lz=unit.z-s*legOffset*side;
        const legGround=sampleOpenWorldGroundHeight(lx,lz);
        addBox(scene,.09,.43,.09,settlementBenchMetalMaterial,lx,(Number.isFinite(legGround)?legGround:baseY)+.215,lz,0,unit.yaw,0);
      }
      addBox(scene,unit.benchLength,.12,.52,settlementBenchMaterial,unit.x,baseY+.5,unit.z,0,unit.yaw,0);
      addBox(scene,unit.benchLength,.48,.1,settlementBenchMaterial,
        unit.x-c*.2,baseY+.79,unit.z+s*.2,0,unit.yaw,0);
      const binGround=sampleOpenWorldGroundHeight(unit.binX,unit.binZ),binY=Number.isFinite(binGround)?binGround:0;
      addBox(scene,.48,.82,.48,settlementBinMaterial,unit.binX,binY+.41,unit.binZ,0,unit.yaw,0);
      addBox(scene,.52,.08,.52,settlementBenchMetalMaterial,unit.binX,binY+.86,unit.binZ,0,unit.yaw,0);
    }
    getOpenWorldRuntimeState().settlementFurnitureReport={
      unitCount:settlementFurniture.unitCount,truncated:settlementFurniture.truncated
    };

    // Low-profile planted tubs bring greenery to the settlement sidewalk network.
    // Three bounded instance batches keep concrete, soil and foliage to three draw calls.
    const settlementPlanters=createOpenWorldSettlementPlanterPlan(openWorldLayout.settlementFabric?.paths||[]);
    if(settlementPlanters.planterCount>0){
      const settlementPlanterBodyBatch=new THREE.InstancedMesh(
        new THREE.BoxGeometry(1,1,1),mat(0x77756d,.9,0),settlementPlanters.planterCount
      );
      const settlementPlanterSoilBatch=new THREE.InstancedMesh(
        new THREE.BoxGeometry(1,1,1),mat(0x44372a,1,0),settlementPlanters.planterCount
      );
      const settlementPlanterFoliageBatch=new THREE.InstancedMesh(
        new THREE.SphereGeometry(1,7,5),mat(0x496b42,.92,0),settlementPlanters.planterCount*3
      );
      const planterPose=new THREE.Object3D();let foliageIndex=0;
      for(let planterIndex=0;planterIndex<settlementPlanters.planters.length;planterIndex++){
        const planter=settlementPlanters.planters[planterIndex];
        const ground=sampleOpenWorldGroundHeight(planter.x,planter.z),gy=Number.isFinite(ground)?ground:0;
        planterPose.position.set(planter.x,gy+planter.height*.5,planter.z);
        planterPose.rotation.set(0,planter.yaw,0);planterPose.scale.set(planter.width,planter.height,planter.length);
        planterPose.updateMatrix();settlementPlanterBodyBatch.setMatrixAt(planterIndex,planterPose.matrix);
        planterPose.position.set(planter.x,gy+planter.height-.035,planter.z);
        planterPose.scale.set(planter.width-.12,.07,planter.length-.12);
        planterPose.updateMatrix();settlementPlanterSoilBatch.setMatrixAt(planterIndex,planterPose.matrix);
        for(const along of [-.34,0,.34]){
          planterPose.position.set(
            planter.x+Math.sin(planter.yaw)*along,
            gy+.64,
            planter.z+Math.cos(planter.yaw)*along
          );
          planterPose.rotation.set(0,0,0);planterPose.scale.set(.24,.28,.24);
          planterPose.updateMatrix();settlementPlanterFoliageBatch.setMatrixAt(foliageIndex++,planterPose.matrix);
        }
      }
      for(const batch of [settlementPlanterBodyBatch,settlementPlanterSoilBatch,settlementPlanterFoliageBatch]){
        batch.instanceMatrix.needsUpdate=true;batch.castShadow=false;batch.receiveShadow=true;
      }
      settlementPlanterBodyBatch.name='settlement-street-planter-bodies';
      settlementPlanterSoilBatch.name='settlement-street-planter-soil';
      settlementPlanterFoliageBatch.name='settlement-street-planter-foliage';
      scene.add(settlementPlanterBodyBatch,settlementPlanterSoilBatch,settlementPlanterFoliageBatch);
    }
    getOpenWorldRuntimeState().settlementPlanterReport={
      planterCount:settlementPlanters.planterCount,truncated:settlementPlanters.truncated
    };
    // Curbside drainage grates add small-scale road infrastructure without changing collision.
    const settlementDrainage=createOpenWorldSettlementDrainagePlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementDrainageMaterial=mat(0x252b2b,.58,.62);
    const settlementDrainageRibMaterial=mat(0x65706c,.48,.72);
    if(settlementDrainage.grateCount>0){
      // The same unit box is instanced twice: one grate plate batch and one five-rib batch.
      // This replaces six scene meshes per grate with at most two draw calls per map.
      const settlementDrainageUnitBox=new THREE.BoxGeometry(1,1,1);
      const settlementDrainagePlateBatch=new THREE.InstancedMesh(
        settlementDrainageUnitBox,settlementDrainageMaterial,settlementDrainage.grateCount
      );
      const settlementDrainageRibBatch=new THREE.InstancedMesh(
        settlementDrainageUnitBox,settlementDrainageRibMaterial,settlementDrainage.grateCount*5
      );
      const settlementDrainageTransform=new THREE.Object3D();
      let settlementDrainageRibIndex=0;
      for(let grateIndex=0;grateIndex<settlementDrainage.grates.length;grateIndex++){
        const grate=settlementDrainage.grates[grateIndex];
        const ground=sampleOpenWorldGroundHeight(grate.x,grate.z),gy=Number.isFinite(ground)?ground:0;
        settlementDrainageTransform.position.set(grate.x,gy+.045,grate.z);
        settlementDrainageTransform.rotation.set(0,grate.yaw,0);
        settlementDrainageTransform.scale.set(grate.width,.045,grate.length);
        settlementDrainageTransform.updateMatrix();
        settlementDrainagePlateBatch.setMatrixAt(grateIndex,settlementDrainageTransform.matrix);
        for(let rib=-2;rib<=2;rib++){
          const offset=rib*.115;
          settlementDrainageTransform.position.set(
            grate.x+Math.cos(grate.yaw)*offset,gy+.072,
            grate.z-Math.sin(grate.yaw)*offset
          );
          settlementDrainageTransform.rotation.set(0,grate.yaw,0);
          settlementDrainageTransform.scale.set(.035,.052,grate.length*.88);
          settlementDrainageTransform.updateMatrix();
          settlementDrainageRibBatch.setMatrixAt(settlementDrainageRibIndex++,settlementDrainageTransform.matrix);
        }
      }
      settlementDrainagePlateBatch.instanceMatrix.needsUpdate=true;
      settlementDrainageRibBatch.instanceMatrix.needsUpdate=true;
      settlementDrainagePlateBatch.name='settlement-drainage-grate-plates';
      settlementDrainageRibBatch.name='settlement-drainage-grate-ribs';
      settlementDrainagePlateBatch.castShadow=false;settlementDrainagePlateBatch.receiveShadow=true;
      settlementDrainageRibBatch.castShadow=false;settlementDrainageRibBatch.receiveShadow=true;
      scene.add(settlementDrainagePlateBatch,settlementDrainageRibBatch);
    }
    getOpenWorldRuntimeState().settlementDrainageReport={
      grateCount:settlementDrainage.grateCount,truncated:settlementDrainage.truncated
    };
    // Marked curbside bays sit beyond the settlement pavement, outside the driving lane.
    const settlementParking=createOpenWorldSettlementParkingPlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementParkingPadMaterial=mat(0x777873,.94,0);
    const settlementParkingMarkingMaterial=mat(0xe6dfc8,.82,0);
    for(const stall of settlementParking.stalls){
      const ground=sampleOpenWorldGroundHeight(stall.x,stall.z),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,stall.width,.075,stall.length,settlementParkingPadMaterial,stall.x,gy+.038,stall.z,0,stall.yaw,0);
      for(const side of [-1,1]){
        const edgeX=stall.x+Math.cos(stall.yaw)*side*(stall.width*.5-.07);
        const edgeZ=stall.z-Math.sin(stall.yaw)*side*(stall.width*.5-.07);
        addBox(scene,.09,.025,stall.length-.12,settlementParkingMarkingMaterial,edgeX,gy+.09,edgeZ,0,stall.yaw,0);
      }
      addBox(scene,stall.width,.025,.09,settlementParkingMarkingMaterial,stall.x,gy+.09,stall.z+Math.cos(stall.yaw)*(stall.length*.5-.07),0,stall.yaw,0);
    }
    getOpenWorldRuntimeState().settlementParkingReport={stallCount:settlementParking.stallCount,truncated:settlementParking.truncated};
    for(const stripe of settlementStreetscape.crosswalks){
      const ground=sampleOpenWorldGroundHeight(stripe.x,stripe.z);
      addBox(scene,stripe.width,stripe.height,stripe.length,settlementCrosswalkMaterial,
        stripe.x,(Number.isFinite(ground)?ground:0)+.025,stripe.z,0,stripe.yaw,0);
    }
    // Tactile warning pads mark both curbside ends of each settlement zebra crossing.
    // Two shared instance batches keep the raised-stud surface bounded to two draw calls.
    if(settlementStreetscape.tactilePavingCount>0){
      const tactileTileMaterial=mat(0xb5a16c,.88,0);
      const tactileStudMaterial=mat(0xd0bc82,.82,0);
      const tactileTileBatch=new THREE.InstancedMesh(
        new THREE.BoxGeometry(1,1,1),tactileTileMaterial,settlementStreetscape.tactilePavingCount
      );
      const tactileStudBatch=new THREE.InstancedMesh(
        new THREE.SphereGeometry(1,6,4),tactileStudMaterial,settlementStreetscape.tactilePavingCount*12
      );
      const tactilePose=new THREE.Object3D();let tactileStudIndex=0;
      for(let tileIndex=0;tileIndex<settlementStreetscape.tactilePavings.length;tileIndex++){
        const tile=settlementStreetscape.tactilePavings[tileIndex];
        const ground=sampleOpenWorldGroundHeight(tile.x,tile.z),gy=Number.isFinite(ground)?ground:0;
        tactilePose.position.set(tile.x,gy+tile.height*.5,tile.z);
        tactilePose.rotation.set(0,tile.yaw,0);tactilePose.scale.set(tile.width,tile.height,tile.length);
        tactilePose.updateMatrix();tactileTileBatch.setMatrixAt(tileIndex,tactilePose.matrix);
        for(const localZ of [-.3,-.1,.1,.3])for(const localX of [-.21,0,.21]){
          tactilePose.position.set(
            tile.x+Math.cos(tile.yaw)*localX+Math.sin(tile.yaw)*localZ,
            gy+tile.height+.012,
            tile.z-Math.sin(tile.yaw)*localX+Math.cos(tile.yaw)*localZ
          );
          // A 12 mm hemispherical stud rests directly on the 25 mm plate top.
          tactilePose.rotation.set(0,0,0);tactilePose.scale.set(.038,.012,.038);
          tactilePose.updateMatrix();tactileStudBatch.setMatrixAt(tactileStudIndex++,tactilePose.matrix);
        }
      }
      tactileTileBatch.instanceMatrix.needsUpdate=true;tactileStudBatch.instanceMatrix.needsUpdate=true;
      tactileTileBatch.name='settlement-tactile-crossing-pads';tactileStudBatch.name='settlement-tactile-raised-studs';
      tactileTileBatch.castShadow=false;tactileTileBatch.receiveShadow=true;
      tactileStudBatch.castShadow=false;tactileStudBatch.receiveShadow=true;
      scene.add(tactileTileBatch,tactileStudBatch);
    }
    getOpenWorldRuntimeState().settlementStreetscapeReport={
      sidewalkCount:settlementStreetscape.sidewalkCount,
      curbCount:settlementStreetscape.curbCount,
      crosswalkStripeCount:settlementStreetscape.crosswalkStripeCount,
      tactilePavingCount:settlementStreetscape.tactilePavingCount,
      intersectionCount:settlementStreetscape.intersectionCount
    };

    // Small market stalls animate the settlement frontage with static, shared-material geometry.
    const settlementMarketStalls=createOpenWorldSettlementMarketStallPlan(openWorldLayout.settlementFabric?.paths||[]);
    const settlementMarketCounterMaterial=mat(0x76533a,.82,.08);
    const settlementMarketCanopyMaterial=mat(0xb7a06d,.76,.04);
    const settlementMarketTrimMaterial=mat(0x3d4741,.72,.12);
    for(let stallIndex=0;stallIndex<settlementMarketStalls.stalls.length;stallIndex++){
      const stall=settlementMarketStalls.stalls[stallIndex],c=Math.cos(stall.yaw),s=Math.sin(stall.yaw);
      const point=(along,side)=>({x:stall.x+along*c+side*s,z:stall.z+along*s-side*c});
      const counter=point(0,0),canopy=point(0,0);
      const ground=sampleOpenWorldGroundHeight(stall.x,stall.z),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,stall.width,stall.counterHeight,stall.depth,settlementMarketCounterMaterial,
        counter.x,gy+stall.counterHeight*.5,counter.z,0,stall.yaw,0);
      addBox(scene,stall.width+.28,.16,stall.depth+.3,settlementMarketCanopyMaterial,
        canopy.x,gy+stall.canopyHeight,canopy.z,0,stall.yaw,0);
      for(const side of [-1,1]){
        const post=point(side*(stall.width*.44),stall.depth*.38);
        const postGround=sampleOpenWorldGroundHeight(post.x,post.z),postY=Number.isFinite(postGround)?postGround:gy;
        addBox(scene,.12,stall.canopyHeight-.12,.12,settlementMarketTrimMaterial,
          post.x,postY+(stall.canopyHeight-.12)*.5,post.z,0,stall.yaw,0);
      }
      const valance=point(0,stall.depth*.5);
      addBox(scene,stall.width,.28,.12,settlementMarketTrimMaterial,
        valance.x,gy+stall.canopyHeight-.2,valance.z,0,stall.yaw,0);
      const sign=point(0,-stall.depth*.5-.08);
      addBox(scene,stall.width*.58,.42,.1,settlementMarketTrimMaterial,
        sign.x,gy+stall.counterHeight+.36,sign.z,0,stall.yaw,0);
    }
    getOpenWorldRuntimeState().settlementMarketStallReport={
      stallCount:settlementMarketStalls.stallCount,truncated:settlementMarketStalls.truncated
    };

    // Destination landmarks receive pedestrian forecourts, planted edges and a clear approach.
    const landmarkForecourts=createOpenWorldLandmarkForecourtPlan(architecturePlan.buildings);
    const landmarkMonuments=createOpenWorldLandmarkMonumentPlan(landmarkForecourts.forecourts);
    const landmarkSeating=createOpenWorldLandmarkSeatingPlan(landmarkForecourts.forecourts);
    const landmarkForecourtPavingMaterial=mat(0x77766e,.92,0);
    const landmarkForecourtApproachMaterial=mat(0x8c8980,.94,0);
    const landmarkForecourtPlanterMaterial=mat(0x514c3d,.9,0);
    const landmarkForecourtPlinthMaterial=mat(0x666b68,.72,.12);
    const landmarkForecourtBollardMaterial=mat(0x30383a,.68,.26);
    const landmarkForecourtMonumentMaterial=mat(0x8b8170,.72,.18);
    const landmarkSeatingWoodMaterial=mat(0x76583c,.72,.08);
    const landmarkSeatingMetalMaterial=mat(0x343b3d,.58,.52);
    for(let forecourtIndex=0;forecourtIndex<landmarkForecourts.forecourts.length;forecourtIndex++){
      const forecourt=landmarkForecourts.forecourts[forecourtIndex];
      const ground=sampleOpenWorldGroundHeight(forecourt.x,forecourt.z),gy=Number.isFinite(ground)?ground:0;
      addBox(scene,forecourt.width,forecourt.height,forecourt.depth,landmarkForecourtPavingMaterial,
        forecourt.x,gy+forecourt.height*.5,forecourt.z,0,forecourt.yaw,0);
      const approach=forecourt.approach,approachGround=sampleOpenWorldGroundHeight(approach.x,approach.z),ay=Number.isFinite(approachGround)?approachGround:gy;
      addBox(scene,approach.width,approach.height,approach.length,landmarkForecourtApproachMaterial,
        approach.x,ay+approach.height*.5,approach.z,0,approach.yaw,0);
      for(const planter of forecourt.planters){
        const planterGround=sampleOpenWorldGroundHeight(planter.x,planter.z),py=Number.isFinite(planterGround)?planterGround:gy;
        addBox(scene,planter.width,planter.height,planter.depth,landmarkForecourtPlanterMaterial,
          planter.x,py+planter.height*.5,planter.z,0,planter.yaw,0);
      }
      const plinth=forecourt.plinth,plinthGround=sampleOpenWorldGroundHeight(plinth.x,plinth.z),ply=Number.isFinite(plinthGround)?plinthGround:gy;
      addBox(scene,plinth.width,plinth.height,plinth.depth,landmarkForecourtPlinthMaterial,
        plinth.x,ply+plinth.height*.5,plinth.z,0,plinth.yaw,0);
      const monument=landmarkMonuments.monuments[forecourtIndex],monumentGround=sampleOpenWorldGroundHeight(monument.x,monument.z),my=Number.isFinite(monumentGround)?monumentGround:gy;
      addBox(scene,monument.baseWidth,monument.baseHeight,monument.baseDepth,landmarkForecourtPlinthMaterial,
        monument.x,my+monument.baseHeight*.5,monument.z,0,monument.yaw,0);
      addBox(scene,monument.slabWidth,monument.slabHeight,monument.slabDepth,landmarkForecourtMonumentMaterial,
        monument.x,my+monument.baseHeight+monument.slabHeight*.5,monument.z,0,monument.yaw,0);
      addBox(scene,monument.capWidth,monument.capHeight,monument.capDepth,landmarkForecourtBollardMaterial,
        monument.x,my+monument.baseHeight+monument.slabHeight+monument.capHeight*.5,monument.z,0,monument.yaw,0);
      for(const bench of landmarkSeating.benches.filter(item=>item.forecourtIndex===forecourtIndex)){
        const benchGround=sampleOpenWorldGroundHeight(bench.x,bench.z),benchY=Number.isFinite(benchGround)?benchGround:gy;
        const sideX=Math.cos(bench.yaw),sideZ=-Math.sin(bench.yaw);
        addBox(scene,bench.length,.16,bench.depth,landmarkSeatingWoodMaterial,
          bench.x,benchY+bench.seatHeight,bench.z,0,bench.yaw,0);
        addBox(scene,bench.length,.13,.12,landmarkSeatingWoodMaterial,
          bench.x+Math.sin(bench.yaw)*bench.depth*.42,benchY+bench.seatHeight+bench.backHeight*.5,bench.z+Math.cos(bench.yaw)*bench.depth*.42,0,bench.yaw,0);
        for(const side of [-1,1]){
          const legX=bench.x+Math.sin(bench.yaw)*side*bench.length*.38;
          const legZ=bench.z+Math.cos(bench.yaw)*side*bench.length*.38;
          const legGround=sampleOpenWorldGroundHeight(legX,legZ),legY=Number.isFinite(legGround)?legGround:benchY;
          addBox(scene,.14,bench.seatHeight,.14,landmarkSeatingMetalMaterial,
            legX,legY+bench.seatHeight*.5,legZ,0,bench.yaw,0);
        }
      }
      for(const bollard of forecourt.bollards){
        const bollardGround=sampleOpenWorldGroundHeight(bollard.x,bollard.z),by=Number.isFinite(bollardGround)?bollardGround:gy;
        addBox(scene,bollard.width,bollard.height,bollard.depth,landmarkForecourtBollardMaterial,
          bollard.x,by+bollard.height*.5,bollard.z,0,bollard.yaw,0);
      }
    }
    getOpenWorldRuntimeState().landmarkForecourtReport={
      forecourtCount:landmarkForecourts.forecourtCount,monumentCount:landmarkMonuments.monumentCount,benchCount:landmarkSeating.benchCount,truncated:landmarkForecourts.truncated
    };

    // Small ambient road traffic adds scale and life; it is gameplay scenery, not QA simulation.
    // Instanced batches keep the vehicle count bounded and preserve a separate player physics body.
    const trafficPlan=createOpenWorldTrafficPlan(openWorldLayout.ribbons.map(ribbon=>ribbon.points),{maxVehicles:pcGraphicsDevice?8:4,laneOffset:2.15,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+2101});
    if(trafficPlan.length){
      const count=trafficPlan.length;
      const bodyGeometry=new THREE.BoxGeometry(1.9,.68,4.1),cabinGeometry=new THREE.BoxGeometry(1.52,.68,2.05);
      const wheelGeometry=new THREE.CylinderGeometry(.34,.34,.22,12);wheelGeometry.rotateZ(Math.PI/2);
      const bodyMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.52,metalness:.28});
      const cabinMaterial=new THREE.MeshStandardMaterial({color:0x25343b,roughness:.3,metalness:.42});
      const wheelMaterial=new THREE.MeshStandardMaterial({color:0x171b20,roughness:.88,metalness:.08});
      const lampMaterial=new THREE.MeshStandardMaterial({color:0xffedc9,emissive:0xffd38c,emissiveIntensity:.2,transparent:true,opacity:.15,roughness:.25});
      const tailMaterial=new THREE.MeshStandardMaterial({color:0xb61f20,emissive:0x8d1014,emissiveIntensity:.55,transparent:true,opacity:.8,roughness:.35});
      const body=new THREE.InstancedMesh(bodyGeometry,bodyMaterial,count),cabin=new THREE.InstancedMesh(cabinGeometry,cabinMaterial,count);
      const wheels=new THREE.InstancedMesh(wheelGeometry,wheelMaterial,count*4);
      const headlights=new THREE.InstancedMesh(new THREE.BoxGeometry(.28,.16,.12),lampMaterial,count*2),taillights=new THREE.InstancedMesh(new THREE.BoxGeometry(.28,.16,.12),tailMaterial,count*2);
      const palette=[0x9d3430,0xc5c8c2,0x263b4b,0xb18b55,0x34383b];
      trafficPlan.forEach((vehicle,index)=>body.setColorAt(index,new THREE.Color(palette[vehicle.paint%palette.length])));
      if(body.instanceColor)body.instanceColor.needsUpdate=true;
      for(const batch of [body,cabin,wheels,headlights,taillights]){batch.castShadow=false;batch.receiveShadow=false;scene.add(batch);}
      setWorldEnvironmentState('ambientTraffic',{plan:trafficPlan,body,cabin,wheels,headlights,taillights,headlightMaterial:lampMaterial});
    }
    const windowPlan=createDestinationWindowGlowPlan(architecturePlan.buildings,{maxWindows:240,seed:Object.keys(ACTIVE_MAPS).indexOf(map.id)+1701});
    if(windowPlan.length){
      const windowGeometry=new THREE.BoxGeometry(1,1,.12);
      const windowMaterial=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffc98a,emissiveIntensity:.15,roughness:.3,metalness:.05,transparent:true,opacity:0,depthWrite:false});
      const windowMesh=new THREE.InstancedMesh(windowGeometry,windowMaterial,windowPlan.length),windowPose=new THREE.Object3D();
      windowPlan.forEach((window,index)=>{
        windowPose.position.set(window.x,window.y+sampleOpenWorldGroundHeight(window.x,window.z),window.z);windowPose.rotation.set(0,window.yaw,0);windowPose.scale.set(window.width,window.height,1);windowPose.updateMatrix();windowMesh.setMatrixAt(index,windowPose.matrix);
        const tint=new THREE.Color().setHSL(.105+window.warmth*.035,.42,.72+window.warmth*.12);windowMesh.setColorAt(index,tint);
      });
      windowMesh.instanceMatrix.needsUpdate=true;if(windowMesh.instanceColor)windowMesh.instanceColor.needsUpdate=true;
      windowMesh.name='destination-building-night-window-glow';windowMesh.castShadow=false;windowMesh.receiveShadow=false;scene.add(windowMesh);
      setWorldEnvironmentState('destinationWindowGlow',{mesh:windowMesh,material:windowMaterial});
    }
  }
  for(const road of trackData.roads)addBox(scene,road.width,.055,road.length,track,road.x,-.06,road.z,0,road.yaw,0);
  // Continuous shoulder ribbons are laid first; the asphalt ribbon sits slightly
  // higher, leaving a visible, textured verge without narrowing the drivable lane.
  const shoulderKind=openWorldLayout?'grass':map.offroad==='cloth'?'cloth':map.offroad==='cardboard'?'cardboard':map.offroad==='metal'?'brushed':(['wood','oak','floorboard'].includes(map.offroad)?'wood':'paper');
  const shoulderMaterial=texturedMaterial(map.paper,shoulderKind,.88,map.offroad==='metal'?.16:0,{bumpScale:.012});
  const earthworkMaterial=openWorldLayout?texturedMaterial(0x526544,'grass',.98,0,{bumpScale:.045}):texturedMaterial(map.paper,shoulderKind,.96,0,{bumpScale:.024});
  const hardShoulderMaterial=openWorldLayout?texturedMaterial(0x777a76,'concrete',.94,0,{bumpScale:.018}):null;
  const roadPaths=openWorldLayout?openWorldLayout.ribbons.map(ribbon=>({...ribbon})):[{points:map.route,width:map.laneWidth,closed:true}];
  const roadSurfaceElevation=getRoadSurfaceElevationProfile(openWorldLayout);
  for(let i=0;i<roadPaths.length;i++){
    const path=roadPaths[i];


    // Build 2.40: continuous edge guides and broken centre lines, batched per road.
    const markingPlan=createTrackMarkingPlan(path.points,path.width,path.closed);
    const addMarkingBatch=(name,items,color)=>{
      if(!items.length)return;
      const material=new THREE.MeshStandardMaterial({color,roughness:.82,metalness:.02});
      const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,items.length);
      mesh.name=name;mesh.receiveShadow=false;mesh.castShadow=false;
      const transform=new THREE.Object3D();
      items.forEach((item,index)=>{
        transform.position.set(item.x,-.008,item.z);transform.rotation.set(0,item.yaw,0);
        transform.scale.set(item.width,.012,item.length);transform.updateMatrix();mesh.setMatrixAt(index,transform.matrix);
      });
      mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
    };
    addMarkingBatch('visual-road-centre-dashes-'+i,markingPlan.centre,0xe9b85b);
    addMarkingBatch('visual-road-edge-lines-'+i,markingPlan.edges,0xd9d9d1);
    // Build 2.41: low alternating kerbs trace the inside of meaningful bends.
    // Two instanced batches keep kilometre-scale maps inexpensive to render.
    const kerbs=createCornerKerbPlan(path.points,path.width,path.closed);
    for(const accent of [true,false]){
      const batch=kerbs.filter(item=>item.accent===accent);if(!batch.length)continue;
      const material=new THREE.MeshStandardMaterial({color:accent?map.accent:0xe5dfd1,roughness:.78,metalness:.025});
      const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,batch.length);
      mesh.name=(accent?'visual-apex-kerbs-accent-':'visual-apex-kerbs-light-')+i;mesh.castShadow=false;mesh.receiveShadow=true;
      const transform=new THREE.Object3D();
      batch.forEach((item,index)=>{transform.position.set(item.x,.015,item.z);transform.rotation.set(0,item.yaw,0);transform.scale.set(item.width,item.height,item.length);transform.updateMatrix();mesh.setMatrixAt(index,transform.matrix);});
      mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
    }

    // A second, wider natural verge grades the road into the surrounding landscape.
    // It is a continuous low-profile ribbon, not a raised platform or artificial track edge.
    if(openWorldLayout){
      const earthwork=createRoadEarthworkPlan([{points:path.points,width:path.width,closed:path.closed}])[0];
      if(earthwork){
        const outer=buildTrackRibbon(path.points,earthwork.outerWidth,path.closed);
        const terrainHeightAt=getOpenWorldRuntimeState().terrainHeightSampler;
        if(typeof terrainHeightAt!=='function')throw new Error('Authoritative open-world terrain sampler is unavailable for road earthworks.');
        const conformed=conformRoadEarthworkRibbon(outer.positions,terrainHeightAt,{offset:-.105});
        const outerGeometry=new THREE.BufferGeometry();
        outerGeometry.setAttribute('position',new THREE.Float32BufferAttribute(conformed.positions,3));
        outerGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(outer.uvs,2));
        outerGeometry.setIndex(outer.indices);outerGeometry.computeVertexNormals();outerGeometry.computeBoundingSphere();
        const earth= new THREE.Mesh(outerGeometry,earthworkMaterial);
        earth.name='full-scale-road-earthwork-verge-'+i;earth.position.y=0;earth.receiveShadow=true;earth.castShadow=false;scene.add(earth);
      }
    }
    // Wide paved emergency shoulders give the full-scale routes a believable roadside recovery zone.
    if(openWorldLayout){
      const emergency=createEmergencyShoulderPlan([{points:path.points,width:path.width,closed:path.closed}],{extraWidth:6.4,minRoadWidth:6,maxRoads:1})[0];
      if(emergency){
        const paved=buildTrackRibbon(emergency.points,emergency.shoulderWidth,emergency.closed);
        const pavedGeometry=new THREE.BufferGeometry();
        pavedGeometry.setAttribute('position',new THREE.Float32BufferAttribute(paved.positions,3));
        pavedGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(paved.uvs,2));
        pavedGeometry.setIndex(paved.indices);pavedGeometry.computeVertexNormals();pavedGeometry.computeBoundingSphere();
        const hardShoulder=new THREE.Mesh(pavedGeometry,hardShoulderMaterial);
        hardShoulder.name='full-scale-paved-emergency-shoulder-'+i;hardShoulder.position.y=roadSurfaceElevation.emergencyShoulder;hardShoulder.receiveShadow=true;hardShoulder.castShadow=false;scene.add(hardShoulder);
      }
    }
    const shoulder=buildTrackRibbon(path.points,path.width+2.4,path.closed);
    const shoulderGeometry=new THREE.BufferGeometry();
    shoulderGeometry.setAttribute('position',new THREE.Float32BufferAttribute(shoulder.positions,3));
    shoulderGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(shoulder.uvs,2));
    shoulderGeometry.setIndex(shoulder.indices);shoulderGeometry.computeVertexNormals();shoulderGeometry.computeBoundingSphere();
    const verge=new THREE.Mesh(shoulderGeometry,shoulderMaterial);verge.name='continuous-road-shoulder-'+i;
    verge.position.y=roadSurfaceElevation.shoulder;verge.receiveShadow=true;verge.castShadow=false;scene.add(verge);
    const asphalt=buildTrackRibbon(path.points,path.width,path.closed);
    const roadGeometry=new THREE.BufferGeometry();
    roadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(asphalt.positions,3));
    roadGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(asphalt.uvs,2));
    roadGeometry.setIndex(asphalt.indices);roadGeometry.computeVertexNormals();roadGeometry.computeBoundingSphere();
    const roadMaterial=track.clone();roadMaterial.side=THREE.DoubleSide;if(getWorldEnvironmentState('weatherProfile')){registerWeatherMaterial(roadMaterial);registerOpenWorldRoadWetnessMaterial(roadMaterial);}const roadMesh=new THREE.Mesh(roadGeometry,roadMaterial);
    roadMesh.name=openWorldLayout?'continuous-open-world-street-ribbon-'+i:'continuous-racing-road-ribbon';
    roadMesh.position.y=roadSurfaceElevation.asphalt;roadMesh.receiveShadow=true;roadMesh.castShadow=false;scene.add(roadMesh);
  }
  // Two lightweight overhead bridge portals per destination create a readable
  // sense of built infrastructure. Their piers sit beyond the shoulder and
  // The overhead portal clears vehicles while its support piers remain solid.
  const bridgePlan=buildBridgePlan(trackData.roads,{maxStructures:2,minLength:24,minSpacing:34,shoulder:1.35,clearance:5.2});
  getOpenWorldCollisionRegistries().OPEN_WORLD_BRIDGE_COLLIDERS=openWorldLayout?createOpenWorldBridgeColliders(bridgePlan):{segments:[],circles:[]};
  // Build 2.38: route-relative road-level lighting, set well beyond the shoulder.
  // Lamps are visual scenery only; no collision bodies or driving obstacles are added.
  const roadsideLampPlan=createRoadsideLightingPlan(trackData.roads);
  getOpenWorldCollisionRegistries().OPEN_WORLD_ROADSIDE_LAMP_COLLIDERS=createOpenWorldRoadsideLampColliders(roadsideLampPlan);
  buildRoadsideLighting({roads:trackData.roads,plan:roadsideLampPlan,addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  // Build 2.39: reflective route-edge delineators improve corner/road readability.
  // Reuse one deterministic plan for visible meshes and open-world collision proxies.
  const delineatorPlan=createRoadDelineatorPlan(trackData.roads);
  if(openWorldLayout)getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS=createOpenWorldRoadReflectorColliders({posts:delineatorPlan},{radius:.24,maxPosts:160});
  buildRoadDelineators({roads:trackData.roads,plan:delineatorPlan,accent:map.accent,addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  // Build 382: rural roadside utility poles and sagged overhead distribution wires.
  // The bounded plan stays outside the shoulder; structural pieces are instanced and all wires share one line batch.
  if(openWorldLayout){
    const utilityPlan=createOpenWorldUtilityLinePlan(trackData.roads,{maxPoles:144,spacing:42,minRoadLength:72,roadsideOffset:3.1,endClearance:10,seed:Number.isFinite(map.seed)?map.seed:1});
    if(utilityPlan.poleCount){
      const poleWood=mat(0x594735,.92,.02),poleSteel=mat(0x485158,.58,.42),poleInsulator=mat(0x9ca5a2,.28,.36),poleTransformer=mat(0x596166,.52,.42);
      const shaftMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.26,8.25,.26),poleWood,utilityPlan.poleCount);
      const armMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(2.55,.16,.2),poleSteel,utilityPlan.poleCount);
      const braceMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.11,.82,.11),poleSteel,utilityPlan.poleCount*2);
      const insulatorMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.19,.3,.19),poleInsulator,utilityPlan.poleCount*3);
      const transformerPoles=utilityPlan.poles.map((pole,index)=>({pole,index})).filter(item=>item.index%7===3);
      const transformerMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.38,.42,1.05,10),poleTransformer,transformerPoles.length);
      const transform=new THREE.Object3D();
      const poleGrounds=utilityPlan.poles.map(pole=>{const y=sampleOpenWorldGroundHeight(pole.x,pole.z);return Number.isFinite(y)?y:0;});
      utilityPlan.poles.forEach((pole,index)=>{
        const base=poleGrounds[index],yaw=pole.yaw;
        transform.position.set(pole.x,base+4.125,pole.z);transform.rotation.set(0,0,0);transform.scale.set(1,1,1);transform.updateMatrix();shaftMesh.setMatrixAt(index,transform.matrix);
        transform.position.set(pole.x,base+7.55,pole.z);transform.rotation.set(0,yaw,0);transform.updateMatrix();armMesh.setMatrixAt(index,transform.matrix);
        for(const side of [-1,1]){const across=side*.78,c=Math.cos(yaw),s=Math.sin(yaw);transform.position.set(pole.x+across*c,base+7.18,pole.z-across*s);transform.rotation.set(0,yaw,side*.48);transform.updateMatrix();braceMesh.setMatrixAt(index*2+(side>0?1:0),transform.matrix);}
        for(let cable=0;cable<3;cable++){const across=(cable-1)*.82,c=Math.cos(yaw),s=Math.sin(yaw);transform.position.set(pole.x+across*c,base+7.82,pole.z-across*s);transform.rotation.set(0,yaw,0);transform.updateMatrix();insulatorMesh.setMatrixAt(index*3+cable,transform.matrix);}
      });
      transformerPoles.forEach(({pole,index},i)=>{const base=poleGrounds[index],yaw=pole.yaw,across=.55,c=Math.cos(yaw),s=Math.sin(yaw);transform.position.set(pole.x+across*c,base+6.65,pole.z-across*s);transform.rotation.set(0,yaw,0);transform.scale.set(1,1,1);transform.updateMatrix();transformerMesh.setMatrixAt(i,transform.matrix);});
      for(const [name,mesh] of [['open-world-utility-pole-shafts',shaftMesh],['open-world-utility-crossarms',armMesh],['open-world-utility-braces',braceMesh],['open-world-utility-insulators',insulatorMesh],['open-world-utility-transformers',transformerMesh]]){mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;if(mesh.count)scene.add(mesh);}
      const wirePositions=[];
      for(const span of utilityPlan.spans){
        const from=utilityPlan.poles[span.from],to=utilityPlan.poles[span.to],fromBase=poleGrounds[span.from],toBase=poleGrounds[span.to];
        for(let cable=0;cable<3;cable++){
          const across=(cable-1)*.82,fromC=Math.cos(from.yaw),fromS=Math.sin(from.yaw),toC=Math.cos(to.yaw),toS=Math.sin(to.yaw);
          const ax=from.x+across*fromC,az=from.z-across*fromS,bx=to.x+across*toC,bz=to.z-across*toS;let previous=null;
          for(let sample=0;sample<=8;sample++){const t=sample/8,point=[ax+(bx-ax)*t,fromBase+(toBase-fromBase)*t+7.97-1.05*4*t*(1-t),az+(bz-az)*t];if(previous)wirePositions.push(...previous,...point);previous=point;}
        }
      }
      if(wirePositions.length){const wireGeometry=new THREE.BufferGeometry();wireGeometry.setAttribute('position',new THREE.Float32BufferAttribute(wirePositions,3));wireGeometry.computeBoundingSphere();const wireMesh=new THREE.LineSegments(wireGeometry,new THREE.LineBasicMaterial({color:0x24292b,transparent:true,opacity:.92}));wireMesh.name='open-world-utility-overhead-wires';wireMesh.frustumCulled=true;scene.add(wireMesh);}
      getOpenWorldRuntimeState().utilityLineReport={poleCount:utilityPlan.poleCount,spanCount:utilityPlan.spanCount,transformerCount:transformerPoles.length};
    }else getOpenWorldRuntimeState().utilityLineReport={poleCount:0,spanCount:0,transformerCount:0};
  }

  // Full-scale free-drive roads receive restrained steel safety barriers on
  // selected longer stretches; their steel rails are physical roadside boundaries.
  if(openWorldLayout){
    const barrierOptions={maxSegments:120,segmentLength:14,offset:1.8};
    const barrierPlan=createRoadBarrierPlan(trackData.roads,barrierOptions);
    getOpenWorldCollisionRegistries().OPEN_WORLD_BARRIER_COLLIDERS=createOpenWorldBarrierColliders(barrierPlan);
    buildRoadBarriers({
      roads:trackData.roads,plan:barrierPlan,accent:map.accent,...barrierOptions,
      addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),
      mat
    });
  }

  const bridgeMetal=mat(map.id==='watch'||map.id==='mechanic'||map.id==='vinyl'?0x77736b:map.id==='attic'||map.id==='domino'?0x8a6442:0x6c6255,.52,.48);
  const bridgeAccent=mat(map.accent,.4,.32);
  for(let i=0;i<bridgePlan.length;i++){
    const bridge=bridgePlan[i],yaw=bridge.yaw,rx=Math.cos(yaw),rz=-Math.sin(yaw);
    for(const side of [-1,1]){
      const x=bridge.x+rx*bridge.supportOffset*side,z=bridge.z+rz*bridge.supportOffset*side;
      addBox(scene,.42,5.15,.48,bridgeMetal,x,2.575,z,0,yaw,0);
      addBox(scene,.58,.22,.62,bridgeAccent,x,4.72,z,0,yaw,0);
      addBox(scene,.2,2.2,.2,bridgeAccent,x-rx*.18,2.35,z-rz*.18,0,yaw,side*.24);
    }
    addBox(scene,bridge.span,.48,.72,bridgeMetal,bridge.x,5.02,bridge.z,0,yaw,0);
    addBox(scene,bridge.span*.82,.1,.78,bridgeAccent,bridge.x,5.31,bridge.z,0,yaw,0);
    for(let j=-2;j<=2;j++){
      const offset=j*bridge.span*.13,x=bridge.x+rx*offset,z=bridge.z+rz*offset;
      addBox(scene,.12,.52,.12,bridgeAccent,x,5.02,z,0,yaw,0);
    }
  }
  buildBridgePortalDetails({bridges:bridgePlan,clearance:5.2,accent:map.accent,addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  // Stage 4: legacy circuit surfacing. Raised edge rumble strips, broken
  // centre dashes and inset reflector studs clarify the racing line at speed.
  // These are visual-only static batches; they do not alter collision or grip.
  const stripeMat=mat(map.id==='mechanic'?0xe6c34b:0xe8dfc7,.72,.08);
  const edgeMat=mat(map.accent,.38,.36);
  const reflectorMat=new THREE.MeshStandardMaterial({color:0xe4d6a6,roughness:.24,metalness:.42,emissive:0x44351b,emissiveIntensity:.16});
  for(const road of trackData.roads){
    const yaw=road.yaw||0,half=Math.max(.5,road.width*.5-.16);
    const count=Math.max(0,Math.floor((road.length-1.2)/4.2));
    for(let i=0;i<count;i++){
      const along=-road.length*.5+1.1+i*4.2;
      const x=road.x+Math.sin(yaw)*along,z=road.z+Math.cos(yaw)*along;
      addBox(scene,.075,.012,1.65,stripeMat,x,-.025,z,0,yaw,0);
      for(const side of [-1,1]){
        const ex=x+Math.cos(yaw)*half*side,ez=z-Math.sin(yaw)*half*side;
        addBox(scene,.11,.026,.58,edgeMat,ex,-.019,ez,0,yaw,0);
      }
    }
  }
  // Reflectors are a single bounded instance batch, not hundreds of separate draws.
  const reflectorStuds=[];
  for(const road of trackData.roads){
    const yaw=road.yaw||0,studs=Math.max(1,Math.floor(road.length/8));
    for(let i=0;i<=studs;i++){
      const along=-road.length*.5+i*(road.length/studs);
      for(const side of [-1,1]){
        const x=road.x+Math.sin(yaw)*along+Math.cos(yaw)*(road.width*.5-.08)*side;
        const z=road.z+Math.cos(yaw)*along-Math.sin(yaw)*(road.width*.5-.08)*side;
        reflectorStuds.push({x,z,yaw});
      }
    }
  }
  if(reflectorStuds.length){
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.035,.22),reflectorMat,reflectorStuds.length);
    mesh.name='track-edge-reflectors';mesh.castShadow=false;mesh.receiveShadow=false;
    const transform=new THREE.Object3D();
    reflectorStuds.forEach((item,index)=>{transform.position.set(item.x,-.005,item.z);transform.rotation.set(0,item.yaw,0);transform.updateMatrix();mesh.setMatrixAt(index,transform.matrix);});
    mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
  }
  for(const barrier of trackData.rails)addBox(scene,barrier.width,.22,barrier.length,rail,barrier.x,.055,barrier.z,0,barrier.yaw,0);
  // Stage 5: static tyre scuffs and chipped road-edge finish, batched by material.
  // These visual-only marks never enter vehicle collision or surface-grip systems.
  const surfaceDetails=createTrackSurfaceDetails(map);
  const makeWearBatch=(name,items,material)=>{
    if(!items.length)return;
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,items.length);
    mesh.name=name;mesh.receiveShadow=false;mesh.castShadow=false;
    const transform=new THREE.Object3D();
    items.forEach((item,index)=>{
      transform.position.set(item.x,-.028+index*.0000001,item.z);
      transform.rotation.set(0,item.yaw,0);
      transform.scale.set(item.width,.003,item.length);
      transform.updateMatrix();mesh.setMatrixAt(index,transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
  };
  makeWearBatch('visual-tyre-scuffs',surfaceDetails.scuffs,
    new THREE.MeshStandardMaterial({color:map.id==='mechanic'?0x111719:0x242321,roughness:.99,transparent:true,opacity:.25,depthWrite:false}));
  makeWearBatch('visual-road-edge-chips',surfaceDetails.edgeChips,
    new THREE.MeshStandardMaterial({color:map.accent,roughness:.88,metalness:.04,transparent:true,opacity:.42,depthWrite:false}));

  // Material discs are both visible PBR surface patches and share the same
  // surfaceType tags consumed by the unified vehicle friction table.
  const surfaceLooks={
    grass:[0x54734b,.96,0],dirt:[0x76583e,.98,0],gravel:[0x77766e,.92,0],rock:[0x686b69,.94,0],
    sand:[0xb49a6a,.98,0],mud:[0x554638,.99,0],snow:[0xe1e8eb,.96,0],ice:[0x9ebec9,.22,.08],
    asphalt:[0x343a3d,.9,0],wetAsphalt:[0x26343a,.28,.06],concrete:[0x92928a,.92,0],
    varnished:[0x68452d,.24,0],notebook:[0xe8e0c9,.94,0],eraser:[0xc77f91,.96,0],
    sandpaper:[0x242424,.95,.12],blueprint:[0x174d82,.78,0],file:[0x555b5e,.45,.88],
    oak:[0x66513c,.56,0],cloth:[0x536d80,.94,0],honey:[0xc98a20,.03,0],
    floorboard:[0x795638,.8,0],cardboard:[0x9a6d42,.88,0],plastic:[0xd64a32,.2,0],trainwood:[0xd5b17a,.62,0]
  };
  if(getOpenWorldRuntimeState().terrainPlan){
    const blendPlan=createOpenWorldTerrainBlendPlan({terrainPlan:getOpenWorldRuntimeState().terrainPlan,palettes:Object.fromEntries(Object.entries(surfaceLooks).map(([key,value])=>[key,value[0]])),subdivisionsPerTile:openWorldLayout?4:8,blendWidth:72});
    const groundGeometry=new THREE.BufferGeometry();
    groundGeometry.setAttribute('position',new THREE.Float32BufferAttribute(blendPlan.positions,3));
    groundGeometry.setAttribute('color',new THREE.Float32BufferAttribute(blendPlan.colors,3));
    const groundUvs=new Float32Array(blendPlan.positions.length/3*2);
    for(let vertex=0;vertex<blendPlan.positions.length/3;vertex++){groundUvs[vertex*2]=blendPlan.positions[vertex*3]/55;groundUvs[vertex*2+1]=blendPlan.positions[vertex*3+2]/55;}
    groundGeometry.setAttribute('uv',new THREE.BufferAttribute(groundUvs,2));
    groundGeometry.setIndex(blendPlan.indices);
    groundGeometry.computeVertexNormals();
    const groundDetail=createOpenWorldGroundDetailConfig({destinationId:map.id,pc:pcGraphicsDevice}),groundProfile=getOpenWorldGroundMaterialProfile(map.id),groundMaps=createSurfaceDetailMaps(groundProfile.surface);
    const groundMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:getSurfaceMaps()[groundProfile.surface],normalMap:groundMaps.normalMap,normalScale:new THREE.Vector2(groundProfile.normalStrength,groundProfile.normalStrength),roughnessMap:groundMaps.roughnessMap,vertexColors:true,roughness:groundProfile.roughness,metalness:0});
    groundMaterial.userData.destinationGroundProfile=groundProfile;
    setWorldEnvironmentState('groundDetailMaterial',groundMaterial);
    groundMaterial.onBeforeCompile=shader=>{
     shader.uniforms.uGroundMacroScale={value:groundDetail.macroScale};
     shader.uniforms.uGroundMesoScale={value:groundDetail.mesoScale};
     shader.uniforms.uGroundMicroScale={value:groundDetail.microScale};
     shader.uniforms.uGroundMacroVariation={value:groundProfile.macroVariation};
     shader.uniforms.uGroundErosionStrength={value:groundProfile.erosionStrength};
     shader.uniforms.uGroundBiomeTint={value:new THREE.Color(groundProfile.tint)};
     shader.uniforms.uGroundBiomeTintStrength={value:groundProfile.tintStrength};
     shader.uniforms.uGroundWetness={value:0};
     shader.uniforms.uGroundPuddleIntensity={value:0};
     shader.uniforms.uGroundSheen={value:0};
     groundMaterial.userData.groundDetailShader=shader;
     shader.vertexShader='varying vec3 vMacroGroundWorld;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 macroGroundWorldPosition = modelMatrix * vec4(transformed, 1.0);\nvMacroGroundWorld = macroGroundWorldPosition.xyz;');
     shader.fragmentShader='varying vec3 vMacroGroundWorld;\nuniform float uGroundMacroScale;\nuniform float uGroundMesoScale;\nuniform float uGroundMicroScale;\nuniform float uGroundMacroVariation;\nuniform float uGroundErosionStrength;\nuniform vec3 uGroundBiomeTint;\nuniform float uGroundBiomeTintStrength;\nuniform float uGroundWetness;\nuniform float uGroundPuddleIntensity;\nuniform float uGroundSheen;\n'+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nfloat macroGroundHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat macroGroundNoise(vec3 p){\n vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);\n float n000=macroGroundHash(i),n100=macroGroundHash(i+vec3(1.0,0.0,0.0));\n float n010=macroGroundHash(i+vec3(0.0,1.0,0.0)),n110=macroGroundHash(i+vec3(1.0,1.0,0.0));\n float n001=macroGroundHash(i+vec3(0.0,0.0,1.0)),n101=macroGroundHash(i+vec3(1.0,0.0,1.0));\n float n011=macroGroundHash(i+vec3(0.0,1.0,1.0)),n111=macroGroundHash(i+vec3(1.0,1.0,1.0));\n return mix(mix(mix(n000,n100,f.x),mix(n010,n110,f.x),f.y),mix(mix(n001,n101,f.x),mix(n011,n111,f.x),f.y),f.z);\n}');
     const groundNoiseInputs=`float groundMacro = macroGroundNoise(vMacroGroundWorld * uGroundMacroScale);
float groundMeso = macroGroundNoise(vMacroGroundWorld * uGroundMesoScale);
float groundMicro = macroGroundNoise(vMacroGroundWorld * uGroundMicroScale);
float groundGrain = macroGroundNoise(vMacroGroundWorld * 3.7);
float puddleNoise = macroGroundNoise(vMacroGroundWorld * vec3(0.055,0.018,0.055) + vec3(13.7,0.0,4.2));
float puddleMask = smoothstep(0.58,0.76,puddleNoise) * uGroundPuddleIntensity;
float groundFlowField = macroGroundNoise(vMacroGroundWorld * vec3(0.00135,0.0,0.00135) + vec3(17.3,0.0,9.1));
float groundFlowAngle = (groundFlowField - 0.5) * 1.15;
vec2 groundFlowAxis = vec2(cos(groundFlowAngle),sin(groundFlowAngle));
vec2 groundFlowCoords = vec2(dot(vMacroGroundWorld.xz,groundFlowAxis),dot(vMacroGroundWorld.xz,vec2(-groundFlowAxis.y,groundFlowAxis.x)));
float groundErosionWarp = macroGroundNoise(vMacroGroundWorld * vec3(0.0027,0.0,0.0027) + vec3(3.7,0.0,21.4));
float groundErosionField = macroGroundNoise(vec3(groundFlowCoords.x*0.026+(groundErosionWarp-0.5)*2.4,0.0,groundFlowCoords.y*0.0045));
float groundErosionRill = 1.0-smoothstep(0.012,0.065,abs(groundErosionField-0.53));
float groundErosionShoulder = 1.0-smoothstep(0.055,0.17,abs(groundErosionField-0.53));`;
     // Three.js r168 evaluates color_fragment before roughnessmap_fragment.
     // Declare shared terrain noise inputs at the colour stage so both stages can use them.
     shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+groundNoiseInputs+'\nfloat groundTone = 1.0 + ((groundMacro - 0.5) * 0.18 + (groundMeso - 0.5) * 0.09 + (groundMicro - 0.5) * 0.035 + (groundGrain - 0.5) * 0.018) * uGroundMacroVariation;\ndiffuseColor.rgb *= groundTone;\ndiffuseColor.rgb *= 1.0-groundErosionRill*uGroundErosionStrength*0.17;\ndiffuseColor.rgb *= 1.0+max(0.0,groundErosionShoulder-groundErosionRill)*uGroundErosionStrength*0.025;\ndiffuseColor.rgb *= mix(vec3(1.0),uGroundBiomeTint,uGroundBiomeTintStrength);\nfloat groundDampTint = clamp(uGroundWetness * 0.12 + puddleMask * 0.18, 0.0, 0.28);\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.82,0.90,0.96), groundDampTint);');
     shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (groundMeso - 0.5) * 0.07 + (groundMicro - 0.5) * 0.045 + groundErosionRill*uGroundErosionStrength*0.1 - uGroundSheen * (0.2 + puddleMask * 0.34), 0.32, 1.0);');
    };
    groundMaterial.customProgramCacheKey=()=> 'macro-drift-ground-detail-moisture-biome-tint-erosion-pbr-6';
    const blendedGround=new THREE.Mesh(groundGeometry,groundMaterial);
    blendedGround.name='open-world-blended-natural-ground';
    blendedGround.receiveShadow=false;blendedGround.castShadow=false;
    blendedGround.userData.surfaceBlendWidth=blendPlan.blendWidth;
    scene.add(blendedGround);
  }
  for(const zone of (openWorldLayout?[]:(map.specialZones||[]))){
    const look=surfaceLooks[zone.surface];if(!look)continue;
    const patch=new THREE.Mesh(new THREE.CylinderGeometry(zone.radius,zone.radius,.045,48),mat(...look));
    patch.position.set(zone.x*MAP_WORLD_SCALE,-.005,zone.z*MAP_WORLD_SCALE);patch.receiveShadow=true;patch.userData.surfaceType=zone.surface;scene.add(patch);
  }
  // One optional jump ramp sits on the opening straight of every destination.
  // It is a stunt surface, not a blocking obstacle; the launch is visual and
  // leaves the ground vehicle dynamics and player steering untouched.
  const rampA=map.route[0],rampB=map.route[1],rampDx=rampB[0]-rampA[0],rampDz=rampB[1]-rampA[1];
  const rampYaw=openWorldLayout?openWorldLayout.stunt.yaw:Math.atan2(rampDx,rampDz),rampT=.56;
  stuntRamp=openWorldLayout?{...openWorldLayout.stunt,radius:2.8}:{x:rampA[0]+rampDx*rampT,z:rampA[1]+rampDz*rampT,yaw:rampYaw,radius:2.5};
  const rampMat=mat(map.accent,.42,.34);
  stuntRamps=openWorldLayout?createOpenWorldStuntPlan(openWorldLayout.districts):[stuntRamp];
  if(openWorldLayout){
    for(const pad of stuntRamps){
      const rampBase=mat(map.accent,.42,.34),rampTop=mat(0xf2d69b,.32,.24),trim=mat(0x26323b,.38,.62);
      addBox(scene,pad.width+.45,.18,pad.length+.4,trim,pad.x,-.015,pad.z,0,pad.yaw,0);
      addBox(scene,pad.width,pad.height,pad.length,rampBase,pad.x,pad.height*.43,pad.z,-.19,pad.yaw,0);
      addBox(scene,pad.width*.82,.055,.38,rampTop,pad.x,pad.height*.82,pad.z+Math.cos(pad.yaw)*pad.length*.34, -.19,pad.yaw,0);
      for(const side of [-1,1])addBox(scene,.12,.16,pad.length*.78,trim,pad.x+Math.cos(pad.yaw)*side*pad.width*.46,.08,pad.z-Math.sin(pad.yaw)*side*pad.width*.46,0,pad.yaw,0);
    }
  }else{
    addBox(scene,map.laneWidth*.76,.62,4.8,rampMat,stuntRamp.x,.24,stuntRamp.z,-.18,rampYaw,0);
    addBox(scene,map.laneWidth*.7,.045,.42,mat(0xf2d69b,.32,.24),stuntRamp.x,.53,stuntRamp.z+.45*Math.cos(rampYaw),-.18,rampYaw,0);
  }
  TRACK_COLLIDERS=openWorldLayout?{segments:[],circles:[]}:{...trackData.colliders,circles:[...(trackData.colliders.circles||[]),...obstacleCirclesForMap(activeMapId)]};
  // A visible start stripe and checkpoint studs make each route legible.
  const start=map.route[0],next=map.route[1],dx=next[0]-start[0],dz=next[1]-start[1];
  startYaw=openWorldLayout?openWorldLayout.start.yaw:Math.atan2(dx,dz);
  if(openWorldLayout)START_POS.set(openWorldLayout.start.x,0,openWorldLayout.start.z);else START_POS.set(start[0],0,start[1]);
  if(!openWorldLayout){const gateMat=mat(map.accent,.38,.3);addBox(scene,map.laneWidth,.1,.14,gateMat,start[0],.08,start[1],0,startYaw,0);for(let i=1;i<map.route.length;i++){const p=map.route[i];addBox(scene,.34,.035,.34,edge,p[0],-.012,p[1]);}}
  // Each map keeps its signature scenery, but landmark props are filtered
  // against the actual route corridor so no decorative object blocks the road.
  sceneryPlacement=true;
  // Map-authored scenery positions are in local layout units. Convert only
  // their X/Z placement into world metres; leave prop dimensions car-relative.
  const addSceneryBox=(parent,w,h,d,material,x,y,z,...rotation)=>addBox(parent,w,h,d,material,Number.isFinite(x)?x*MAP_WORLD_SCALE:x,y,Number.isFinite(z)?z*MAP_WORLD_SCALE:z,...rotation);
  // Open-world destinations use full-size civic architecture, not oversized desk objects.
  // Keep the legacy themed prop assemblies isolated from open-world free drive.
  if(!openWorldLayout){
  // Destination-authentic structural dressing: layered furniture, shelves,
  // support frames and signature props stay car-sized across kilometre routes.
  const landmarkSpec=getDestinationLandmarkSpec(activeMapId);
  buildDestinationLandmarks({id:activeMapId,scene,addBox:addSceneryBox,mat});
  buildMapStructures({id:activeMapId,route:map.route,laneWidth:map.laneWidth,addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  // Five coherent destination districts add street-scale architecture around the route.
  // Build 2.42 adds street furniture, tactile crossings, paving joints and drainage detail per district.
  buildMapDistricts({id:activeMapId,route:map.route,laneWidth:map.laneWidth,architectureSites:createStructurePlan(map.route,map.laneWidth),addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  // Reference-led circuit landmark assemblies: all pieces pass the same route-clearance filter.
  buildReferenceProps({id:activeMapId,addBox:(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>addSceneryBox(scene,w,h,d,material,x,y,z,rx,ry,rz),mat});
  if(activeMapId==='desk'){
    addSceneryBox(scene,4,.62,5,book,-11,-.05,-8,0,-.12,0);
    addSceneryBox(scene,4.1,.12,5.1,edge,-11,.32,-8,0,-.12,0);
    addSceneryBox(scene,7,.09,.22,brass,10,-.05,5.8,0,0,.02);
    for(let i=0;i<5;i++)addSceneryBox(scene,.22,.8,.14,edge,-3.2+i*.8,.35,-2.2+(i%2)*.35,0,0,(i%2?-.08:.08));
  }else if(activeMapId==='pencil'){
    addSceneryBox(scene,8,.16,.22,book,13,.05,-5.8,0,0,-.035);
    addSceneryBox(scene,1.4,.35,1.4,brass,-11,.08,-5.5);
    addSceneryBox(scene,2.6,.18,.32,edge,-11,.3,-5.5);
    for(let i=0;i<7;i++)addSceneryBox(scene,.16,.16,.16,brass,11.5,.02,-6+i*1.5);
  }else{
    for(let i=0;i<8;i++)addSceneryBox(scene,.22,.82,.14,i%2?edge:book,-12+i*.72,.36,-5.8+(i%2)*.3,0,0,(i%2?-.1:.1));
    addSceneryBox(scene,3,.42,2.5,book,12,.08,-7.5,-.12,.1,0);
    addSceneryBox(scene,2.8,.08,.16,brass,12,.34,-7.5);
  }
  // Large signature landmarks scale each course into a full-scale circuit environment.
  if(activeMapId==='watch'){
    for(let i=0;i<3;i++){const x=-28+i*28,z=-18+(i%2)*36;addSceneryBox(scene,13,.55,13,brass,x,-.02,z);for(let j=0;j<12;j++)addSceneryBox(scene,1.3,.38,.55,edge,x+Math.cos(j*Math.PI/6)*5.5,.38,z+Math.sin(j*Math.PI/6)*5.5,0,j*Math.PI/6,0);}
    addSceneryBox(scene,2,.8,32,rail,0,.4,0,0,.35,0);
  }else if(activeMapId==='painter'){
    for(let i=0;i<6;i++)addSceneryBox(scene,14,.14,4,mat([0x2359b8,0xe0b52d,0xb72f47,0x2e8a67,0x7d43a8,0xe27c32][i],.22),-30+i*12,-.04,-2+(i%2)*14);
    for(let i=0;i<8;i++)addSceneryBox(scene,.6,.6,8,edge,-22+i*6,.3,30+(i%2)*2,0,0,(i%2?-.1:.1));
  }else if(activeMapId==='vinyl'){
    const record=new THREE.Mesh(new THREE.CylinderGeometry(19,19,.35,64),mat(0x111216,.2,.28));record.position.set(0,.1,-2);record.receiveShadow=true;scene.add(record);
    const label=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,.38,48),mat(0xc17b3f,.38,.35));label.position.set(0,.3,-2);scene.add(label);
    for(let i=0;i<12;i++)addSceneryBox(scene,3,.7,4,edge,-34+i*6,.3,27+(i%3)*2,0,(i%2)*.08,0);
  }else if(activeMapId==='carpenter'){
    const shavings=mat(0xb98545,.94);for(let i=0;i<30;i++)addSceneryBox(scene,1.2,.45,4,shavings,-36+(i%10)*8,-.04,-30+Math.floor(i/10)*8,0,(i%2)*.16,(i%3)*.08);
    addSceneryBox(scene,3,.8,38,rail,30,.35,0,0,.28,0);addSceneryBox(scene,8,2,3,book,-28,.8,25);addSceneryBox(scene,8,2,3,book,28,.8,25);
  }else if(activeMapId!=='domino'&&activeMapId!=='scholar'){
    for(let i=0;i<14;i++)addSceneryBox(scene,.7,1.8,.42,i%2?edge:book,-35+i*5,.9,-28+(i%3)*3,0,0,(i%2?-.12:.12));
    addSceneryBox(scene,14,.22,.35,brass,0,.2,28,0,.12,0);
  }
  if(activeMapId==='scholar'){
    // Dual-tone eraser kicker, book stack, ruler rails, domino chain and glass marbles.
    addSceneryBox(scene,11,.9,5,mat(0xc57c91,.96),-2,.38,-20,0,0,-.22);
    addSceneryBox(scene,11,.9,5,mat(0x718ca8,.96),-2,.38,-20,0,0,-.22);
    for(let i=0;i<4;i++)addSceneryBox(scene,9,.85,5,book,25+i*.12,-.05,-34+i*.9,0,.02,0);
    for(let i=0;i<15;i++)addSceneryBox(scene,.48,1.5,.22,mat(0x171719,.72),-45+i*1.45,.75,5+(i%2)*.18,0,0,(i%3-1)*.08);
    for(let i=0;i<7;i++){const marble=new THREE.Mesh(new THREE.SphereGeometry(.65,20,16),new THREE.MeshPhysicalMaterial({color:i%2?0x4a9b78:0xd6a34d,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.04}));marble.position.set(-34+i*2.2,.65,-13+(i%2)*1.1);marble.castShadow=true;scene.add(marble);}
    addSceneryBox(scene,.35,1.1,42,brass,-57,.55,0,0,0,0);addSceneryBox(scene,.35,1.1,42,edge,57,.55,0,0,0,0);
  }else if(activeMapId==='mechanic'){
    for(let i=0;i<7;i++)addSceneryBox(scene,12,.12,5,mat(0x282a2b,.95,.12),-36+i*12,-.02,-4+(i%2)*10);
    addSceneryBox(scene,16,1.2,10,mat(0x9d3028,.42,.58),28,.6,30);
    addSceneryBox(scene,1.2,.35,18,mat(0x555b5e,.45,.88),20,.8,24,0,0,.18);
    addSceneryBox(scene,1.2,.35,18,mat(0x555b5e,.45,.88),36,.8,24,0,0,-.18);
    for(let i=0;i<8;i++){const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.34,6),mat(0x747b7d,.35,.9));bolt.position.set(-38+i*10,.2,-32+(i%2)*3);bolt.rotation.x=Math.PI/2;scene.add(bolt);}
    const pipe=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,16,20,1,true),mat(0x956447,.4,.82));pipe.rotation.z=Math.PI/2;pipe.position.set(0,2.3,-40);scene.add(pipe);
    // Stage 3: performance workshop set dressing.
    // Instanced props add a readable garage environment without multiplying draw calls.
    const cabinetMat=texturedMaterial(0x34393c,'brushed',.48,.72,{bumpScale:.004});
    const panelMat=mat(0x202528,.72,.18),lightMat=new THREE.MeshBasicMaterial({color:0xffedcf});
    const boltMat=mat(0xb6bdc0,.32,.9),yellow=mat(0xd3a52e,.48,.48);
    const dummy=new THREE.Object3D();
    const addInstances=(geometry,material,items,cast=true)=>{
      const mesh=new THREE.InstancedMesh(geometry,material,items.length);
      items.forEach((item,i)=>{dummy.position.set(item[0]*MAP_WORLD_SCALE,item[1],item[2]*MAP_WORLD_SCALE);dummy.rotation.set(item[3]||0,item[4]||0,item[5]||0);dummy.scale.set(item[6]||1,item[7]||1,item[8]||1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
      mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh;
    };
    // Wall-mounted tool cabinets and drawers along the rear work zone.
    const cabinetRows=[];for(let i=0;i<6;i++){const x=-32+i*12;cabinetRows.push([x,2.2,-43,0,0,0,1,1,1],[x,1.05,-43,0,0,0,1,.72,1]);}
    addInstances(new THREE.BoxGeometry(5.1,1.05,.75),cabinetMat,cabinetRows);
    const drawerFaces=[];for(let i=0;i<6;i++)for(let j=0;j<3;j++)drawerFaces.push([-32+i*12,1.55-j*.28,-42.58,0,0,0,.76,.045,.025]);
    addInstances(new THREE.BoxGeometry(4.2,1,.1),panelMat,drawerFaces,false);
    const handles=[];for(let i=0;i<6;i++)for(let j=0;j<3;j++)handles.push([-32+i*12,1.55-j*.28,-42.48,0,0,0,.48,.025,.035]);
    addInstances(new THREE.BoxGeometry(.34,.035,.045),boltMat,handles,false);
    // Overhead fluorescent housings and structural gantry beams.
    const fixtures=[];for(let i=0;i<5;i++)fixtures.push([-30+i*15,7,-24,0,0,0,1,1,1]);
    addInstances(new THREE.BoxGeometry(8,.24,2.2),panelMat,fixtures);
    const luminous=[];for(let i=0;i<5;i++)luminous.push([-30+i*15,6.86,-24,0,0,0,1,1,1]);
    addInstances(new THREE.BoxGeometry(7.2,.035,1.55),lightMat,luminous,false);
    const beams=[];for(const x of [-42,42])beams.push([x,4.1,-22,0,0,0,1,1,1],[x,4.1,-4,0,0,0,1,1,1]);
    addInstances(new THREE.BoxGeometry(.42,.42,22),cabinetMat,beams);
    const cross=[];for(let z=-22;z<=-4;z+=18)cross.push([0,7,z,0,0,0,84,.32,.32]);
    addInstances(new THREE.BoxGeometry(1,1,1),cabinetMat,cross);
    // Hydraulic lift posts with yellow safety bands, kept outside the racing line.
    const liftPosts=[];for(const x of [-25,25])for(const z of [-12,12])liftPosts.push([x,1.8,z,0,0,0,1,1,1]);
    addInstances(new THREE.BoxGeometry(.72,3.6,.72),yellow,liftPosts);
    const liftPads=[];for(const x of [-25,25])for(const z of [-12,12])liftPads.push([x+(x<0?1.3:-1.3),.32,z,0,0,0,3.4,.18,.8]);
    addInstances(new THREE.BoxGeometry(1,1,1),cabinetMat,liftPads);
    // Tyre stacks, a workbench and wall-mounted parts board.
    const tyres=[];for(let i=0;i<8;i++){const x=34+(i%4)*3.2,z=-36+Math.floor(i/4)*4;tyres.push([x,.48,z,Math.PI/2,0,0,1,1,1],[x,1.42,z,Math.PI/2,0,0,1,1,1]);}
    const workshopTyreRubber=texturedMaterial(0x222222,'rubber',.86,.02,{bumpScale:.035});
    addInstances(new THREE.TorusGeometry(.55,.22,8,20),workshopTyreRubber,tyres);
    const bench=[];for(const x of [-34,34])bench.push([x,1.15,-30,0,0,0,1,1,1]);
    addInstances(new THREE.BoxGeometry(9,.28,2.2),cabinetMat,bench);
    const benchLegs=[];for(const x of [-34,34])for(const z of [-30.7,-29.3])benchLegs.push([x-3.8,.48,z,0,0,0,.22,1.3,.22],[x+3.8,.48,z,0,0,0,.22,1.3,.22]);
    addInstances(new THREE.BoxGeometry(1,1,1),panelMat,benchLegs);
    const toolBoard=[];for(let i=0;i<18;i++)toolBoard.push([-38+i*4.4,3.35,-42.35,0,0,(i%3-1)*.04,.18,.55,.08]);
    addInstances(new THREE.BoxGeometry(1,1,1),boltMat,toolBoard,false);
  }else if(activeMapId==='breakfast'){
    for(let i=0;i<20;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.16,8,14),mat(0xc49a50,.98));ring.position.set(-38+(i%10)*7,.2,-34+Math.floor(i/10)*4);ring.rotation.x=Math.PI/2;scene.add(ring);}
    for(let i=0;i<3;i++){const spoon=new THREE.Mesh(new THREE.CapsuleGeometry(.42,12,4,8),mat(0xc4c8c8,.18,.95));spoon.rotation.z=Math.PI/2;spoon.position.set(-20+i*20,.3,15+(i%2)*5);scene.add(spoon);}
    const honey=new THREE.Mesh(new THREE.CylinderGeometry(7,7,.07,48),new THREE.MeshPhysicalMaterial({color:0xd99a28,roughness:.025,metalness:0,clearcoat:1,clearcoatRoughness:.02,transmission:.22}));honey.position.set(24,.05,-20);scene.add(honey);
    addSceneryBox(scene,8,5,3,mat(0xc69b53,.9),-34,2,30,0,0,.1);
    const mug=new THREE.Mesh(new THREE.CylinderGeometry(3,2.7,5,24),mat(0xe8e0d0,.24));mug.position.set(42,2.5,24);scene.add(mug);
  }else if(activeMapId==='attic'){
    const brickColors=[0xd83b32,0xe5c23a,0x3269bb,0x3c9860];
    for(let i=0;i<24;i++){const color=brickColors[i%4],x=-42+(i%8)*12,z=-30+Math.floor(i/8)*7;addSceneryBox(scene,5,.75,3,mat(color,.2),x,.35,z);for(let j=0;j<3;j++){const stud=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(color,.2));stud.position.set(x-1.4+j*1.4,.84,z);scene.add(stud);}}
    for(let i=0;i<12;i++)addSceneryBox(scene,1.2,.4,18,mat(0xd1ad78,.62),-30+i*5,.65,30,0,(i-6)*.018,0);
    addSceneryBox(scene,14,4,5,mat(0x9a6c43,.88),0,2,-38);
    addSceneryBox(scene,14,.3,4,mat(0xd5b17a,.62),0,4.2,-38);
    for(let i=0;i<6;i++)addSceneryBox(scene,4,.35,4,mat(0x9a744f,.8),-25+i*10,-.02,42);
  }
  // Open-world destinations: four deliberately separated POIs sit between
  // the six connected streets. All props are visual-only and remain outside
  // road corridors; no hidden collision bodies are added.
  // Reference-led destination structures. These are scenery-only assemblies:
  // all positions follow the kilometre-scale map layout while their dimensions
  // stay in metres, preserving the full-size vehicle scale.
  const addSceneryMesh=(geometry,material,x,y,z,footprint=3)=>{
    if(sceneryOverlapsDriveLine(x*MAP_WORLD_SCALE,z*MAP_WORLD_SCALE,footprint,footprint))return null;
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
  };
  if(activeMapId==='breakfast'){
    const ceramic=new THREE.MeshStandardMaterial({color:0xe9e4d8,roughness:.24});
    const plateGeo=new THREE.CylinderGeometry(5.4,5.4,.22,40);
    for(let i=0;i<3;i++)addSceneryMesh(plateGeo,ceramic,50,-.02+i*.25,-42,11);
    addSceneryMesh(new THREE.CylinderGeometry(3.4,2.6,2.8,24),ceramic,-48,1.4,-34,7);
    addSceneryBox(scene,10,.22,7,mat(0x5d7480,.96),-48,-.03,-34);
    addSceneryBox(scene,5,7,4,mat(0xc49a55,.84),-52,3.5,38);
    addSceneryBox(scene,4.4,.18,3.4,mat(0xe7d9b8,.92),-52,7.1,38);
    addSceneryBox(scene,.18,.12,5,mat(0xb8a98e,.9),-46,-.02,38,0,.1,0);
  }else if(activeMapId==='attic'){
    const cardboardMat=texturedMaterial(0xb78a5b,'cardboard',.92,0,{bumpScale:.025});
    const brickMat=mat(0x3269bb,.24);
    // A box tunnel and toy-brick trestles echo the elevated cardboard circuit reference.
    addSceneryBox(scene,18,5.2,9,cardboardMat,50,2.6,-50);
    addSceneryBox(scene,19,.28,9.4,mat(0x8d623d,.88),50,5.25,-50);
    for(const x of [42,58])for(const z of [-53,-47]){
      addSceneryBox(scene,3.2,5.2,3.2,brickMat,x,2.6,z);
      for(let k=0;k<3;k++)addSceneryBox(scene,.62,.22,.62,mat([0xe2bd39,0x3d9a60,0xd94739][k],.25),x-0.8+k*.8,5.35,z);
    }
    addSceneryBox(scene,22,.24,5.5,mat(0xd2ae7c,.7),-50,.18,-50,0,.08,0);
    addSceneryBox(scene,22,.18,5.5,cardboardMat,-50,.38,-50,0,.08,0);
  }else if(activeMapId==='scholar'){
    const paperStack=mat(0xe8dfca,.96),walnut=mat(0x68442f,.62);
    for(let i=0;i<5;i++)addSceneryBox(scene,12,.34,8,paperStack,-50,.18+i*.36,-50,0,(i%2)*.015,0);
    addSceneryBox(scene,12,.42,8,walnut,-50,2.05,-50);
    addSceneryBox(scene,1.2,8,.8,brass,-43,4,-50,0,0,.12);
    addSceneryBox(scene,8,.18,1.2,mat(0x9c784c,.48,.45),-43,8,-50);
    const ink=mat(0x263b4d,.28,.35);
    for(let i=0;i<4;i++)addSceneryBox(scene,.24,2.8,.24,ink,-54+i*1.3,.9,-40,0,0,(i-1.5)*.08);
    addSceneryMesh(new THREE.SphereGeometry(2.1,20,16),new THREE.MeshPhysicalMaterial({color:0x4d8e9d,roughness:.22,metalness:.12}),-40,2.1,-50,5);
  }else if(activeMapId==='mechanic'){
    const redToolbox=mat(0x9e3029,.42,.55),steel=mat(0x70787b,.38,.82),darkRubber=mat(0x202224,.92);
    addSceneryBox(scene,16,4.2,5.2,redToolbox,50,2.1,-50);
    for(let i=0;i<4;i++){
      addSceneryBox(scene,13,.12,.12,steel,50,1+i*.88,-47.35);
      for(let j=0;j<3;j++)addSceneryBox(scene,.42,.22,.2,steel,45+j*4.5,1.05+i*.88,-47.18);
    }
    addSceneryBox(scene,18,7,.5,mat(0x343b3e,.7,.28),50,8,-54);
    for(let i=0;i<12;i++)addSceneryBox(scene,.28,2.6,.18,steel,42+i*1.45,8,-53.65,0,0,(i%3-1)*.08);
    for(let i=0;i<4;i++)addSceneryMesh(new THREE.TorusGeometry(1.2,.42,8,22),darkRubber,42+i*4,1.25,-40,3);
  }else if(activeMapId==='carpenter'){
    const timber=mat(0xa87945,.86),iron=mat(0x41494b,.38,.82);
    for(let i=0;i<6;i++)addSceneryBox(scene,18,.42,2.2,timber,-50,.35,-48+i*2.8,0,.025,0);
    addSceneryBox(scene,20,1.4,4.2,mat(0x6f4b2f,.74),-50,1.1,-58);
    addSceneryBox(scene,2.2,5,.9,iron,-58,3.2,-58);
    addSceneryBox(scene,2.2,5,.9,iron,-42,3.2,-58);
    addSceneryBox(scene,19,.42,1.2,iron,-50,5.8,-58);
    addSceneryMesh(new THREE.CylinderGeometry(3.8,3.8,.42,40),iron,-50,.25,-38,8);
  }else if(activeMapId==='watch'){
    const brassGear=new THREE.MeshStandardMaterial({color:0xb58b4b,roughness:.28,metalness:.78});
    for(const [x,z,r] of [[-50,-48,7],[48,-48,5],[-50,48,4]]){
      addSceneryMesh(new THREE.CylinderGeometry(r,r,.5,48),brassGear,x,.3,z,r*2);
      addSceneryMesh(new THREE.CylinderGeometry(r*.18,r*.18,.7,24),mat(0x4a3b27,.3,.7),x,.6,z,r*.5);
      for(let tooth=0;tooth<12;tooth++){
        const a=tooth*Math.PI/6;
        addSceneryBox(scene,1.1,.55,2.1,brassGear,x+Math.cos(a)*(r+.55),.42,z+Math.sin(a)*(r+.55),0,a,0);
      }
    }
    addSceneryBox(scene,16,8,2.2,mat(0x263c32,.58),0,4,-58);
    addSceneryBox(scene,14,.24,2.5,brassGear,0,8.1,-58);
  }else if(activeMapId==='painter'){
    const paintCan=mat(0x7c8d9b,.32,.42);
    for(let i=0;i<6;i++){
      const x=-50+i*4.2,z=-50+(i%2)*3;
      addSceneryMesh(new THREE.CylinderGeometry(1.25,1.25,3.4,20),paintCan,x,1.7,z,3);
      addSceneryMesh(new THREE.CylinderGeometry(1.32,1.32,.22,20),mat([0x2359b8,0xe0b52d,0xb72f47,0x2e8a67,0x7d43a8,0xe27c32][i],.28),x,3.48,z,3);
    }
    addSceneryBox(scene,20,.38,14,mat(0xd4c5a8,.92),50,.2,-50);
    addSceneryBox(scene,18,.18,12,mat(0x3d3934,.72),50,.48,-50);
    for(let i=0;i<5;i++)addSceneryBox(scene,1.2,.22,8,mat([0x2359b8,0xe0b52d,0xb72f47,0x2e8a67,0x7d43a8][i],.24),43+i*3.2,.62,-50,0,0,(i-2)*.035);
  }else if(activeMapId==='vinyl'){
    const speaker=mat(0x252528,.48,.2),cone=mat(0x111316,.26,.42);
    for(const x of [-50,50]){
      addSceneryBox(scene,12,20,8,speaker,x,10,-50);
      for(const y of [5,14])addSceneryMesh(new THREE.CylinderGeometry(3.2,3.2,.42,32),cone,x,y,-45.7,7);
      addSceneryMesh(new THREE.CylinderGeometry(.8,.8,.5,24),brass,x,5.1,-45.4,2);
    }
    for(let i=0;i<8;i++)addSceneryBox(scene,8,.45,7,mat(0x6a4938,.72),-52+i*14,.24,-28+(i%2)*4,0,(i%2)*.03,0);
    addSceneryBox(scene,14,.28,12,mat(0x3a2925,.62),0,.2,-58);
  }else if(activeMapId==='pencil'){
    const pencilWood=mat(0xd2a34c,.64),graphite=mat(0x343638,.28,.28);
    for(let i=0;i<7;i++){
      const x=-50+i*16;
      addSceneryBox(scene,2.4,2.4,26,pencilWood,x,1.2,-50,0,(i%2)*.08,0);
      addSceneryBox(scene,2.5,.12,2.2,mat(0xd14c3e,.35),x,2.45,-63);
      addSceneryMesh(new THREE.ConeGeometry(1.2,3.5,8),graphite,x,3.4,-37,2.5);
    }
    addSceneryBox(scene,16,3.2,10,mat(0x8a8c88,.62,.35),50,1.6,50);
    addSceneryBox(scene,12,.5,8,mat(0xb4b6b2,.35,.52),50,3.4,50);
  }else if(activeMapId==='domino'){
    const ivory=mat(0xe4d8c5,.86),blackPips=mat(0x202020,.72);
    for(let row=0;row<4;row++)for(let col=0;col<10;col++){
      const x=-54+col*2.4,z=-50+row*3.2;
      addSceneryBox(scene,.62,2.6,.32,ivory,x,1.3,z,0,(col%2)*.08,(row%2)*.06);
      addSceneryBox(scene,.12,.12,.08,blackPips,x-.14,1.8,z-.18);
      addSceneryBox(scene,.12,.12,.08,blackPips,x+.14,.8,z-.18);
    }
    addSceneryBox(scene,28,.42,8,mat(0xb58c62,.86),50,.2,-50);
    addSceneryBox(scene,24,.22,6,mat(0x6a4a34,.82),50,.52,-50);
  }else{
    const lamp=mat(0xb18a4e,.34,.68);
    addSceneryBox(scene,14,.55,10,book,-50,.28,-50);
    addSceneryBox(scene,13,.24,9,edge,-50,.68,-50);
    addSceneryBox(scene,.5,7,.5,lamp,-45,4,-50);
    addSceneryBox(scene,8,.35,6,lamp,-42,7.5,-50);
    addSceneryBox(scene,18,.3,10,book,50,.15,-50);
  }
  }
  sceneryPlacement=false;
  if(openWorldLayout){
    const districtBase=mat(map.paper,.88,0),districtTrim=mat(map.accent,.46,.28);
    const concrete=mat(0x77736b,.92,0),glass=mat(0x9bb8c1,.2,.42);
    const addDistrictBase=(x,z)=>addBox(scene,17,.12,16,districtBase,x,-.055,z);
    for(const district of trackData.districts){
      const {x,z,kind}=district;addDistrictBase(x,z);
      if(kind==='garage'){
        const wall=mat(0x4b5558,.72,.24),door=mat(0x20272a,.38,.55);
        addBox(scene,8,3.8,6,wall,x,.0,z);addBox(scene,5.6,2.5,.16,door,x,.65,z+3.08);
        addBox(scene,8,.28,6.3,districtTrim,x,.2,z-3.1);
        for(const dx of [-3.5,3.5])addBox(scene,.24,4,.24,districtTrim,x+dx,1.9,z-3.2);
        addBox(scene,2.8,.12,.35,glass,x,3.1,z-3.3);
      }else if(kind==='tower'){
        addBox(scene,4.4,7.5,4.4,concrete,x,3.7,z);addBox(scene,5.2,.45,5.2,districtTrim,x,7.45,z);
        addBox(scene,3.4,1.1,3.4,glass,x,8.1,z);
        for(const dx of [-2.6,2.6])for(const dz of [-2.6,2.6])addBox(scene,.32,7.8,.32,districtTrim,x+dx,3.9,z+dz);
        addBox(scene,1.1,2.4,.22,glass,x,4.8,z+2.32);
      }else if(kind==='garden'){
        addBox(scene,10,.08,10,mat(0x53664a,.98,0),x,-.005,z);
        for(const [dx,dz] of [[-3,-2],[3,-2],[-2,3],[3,3]]){
          const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,2.4,7),mat(0x60442e,.95));trunk.position.set(x+dx,1.15,z+dz);trunk.castShadow=true;scene.add(trunk);
          const crown=new THREE.Mesh(new THREE.SphereGeometry(1.55,9,7),mat(0x526d45,.96));crown.position.set(x+dx,2.8,z+dz);crown.scale.y=.86;crown.castShadow=true;scene.add(crown);
        }
        addBox(scene,5,.42,.8,districtTrim,x,.22,z+5.4);
      }else if(kind==='stunt'){
        addBox(scene,12,.12,10,mat(0x373a3c,.84,.18),x,-.005,z);
        addBox(scene,7,.62,3.4,districtTrim,x,.32,z-2.4,-.2,0,0);
        addBox(scene,7,.08,1.1,mat(0xf0d7a2,.32,.24),x,.66,z-3.5,-.2,0,0);
        for(let i=0;i<5;i++)addBox(scene,.24,.42,.24,glass,x-4+i*2,.22,z+3.7);
      }
      addBox(scene,2.8,.22,.28,districtTrim,x,1.15,z-6.1);
      addBox(scene,.18,1.8,.18,concrete,x-1.25,.9,z-6.1);addBox(scene,.18,1.8,.18,concrete,x+1.25,.9,z-6.1);
    }
  }
  // Domino chains are removed from playable routes; they remain a source
  // of visual clutter and false obstacle expectations rather than useful scenery.
  car=makeCar(selectedVehicleId);car.position.set(START_POS.x,.08,START_POS.z);car.rotation.y=startYaw;scene.add(car);if(pcGraphicsDevice)setWorldEnvironmentState('pcTyreContactShadowState',createPCTyreContactShadows({THREE,scene,profile:pcGraphicsProfile.id}));car.userData.referenceModelPromise=loadReferenceVehicleModel(car,selectedVehicleId,{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics});
  if(mobileGraphics){const mobileFinishTarget=car;applyMobileMetallicFlakes(mobileFinishTarget,mobilePerformanceState.qualityTier);applyMobileVehicleReflectionGrade(mobileFinishTarget,mobilePerformanceState.qualityTier);Promise.resolve(mobileFinishTarget.userData.referenceModelPromise).then(()=>{if(car===mobileFinishTarget){applyMobileMetallicFlakes(mobileFinishTarget,mobilePerformanceState.qualityTier);applyMobileVehicleReflectionGrade(mobileFinishTarget,mobilePerformanceState.qualityTier);}}).catch(()=>{});}
  if(pcGraphicsDevice)applyPCMetallicFlakes(car,pcGraphicsProfile);
  if(pcGraphicsDevice)applyPCTextureFiltering(renderer,scene,pcGraphicsProfile);
  if(pcGraphicsDevice)configurePCVehicleReflections(getWorldEnvironmentState('pcVehicleReflectionState'),{THREE,renderer,scene,car,profile:pcVehicleReflectionProfile});
  const display=createGarageDisplayRig();garageDisplayRig=display.rig;garageTurntable=display.turntable;
  camera.position.set(START_POS.x,5.4,START_POS.z+10.5);camera.lookAt(START_POS.x,.55,START_POS.z+5.5);
  Object.values(cameraControllers).forEach(controller=>controller.reset());
  flushBoxBatches();
  if(!openWorldLayout){const rivalCar=createRivalCar();scene.add(rivalCar);const rivalEngine=new MacroDriftEngine();rivalEngine.reset({x:START_POS.x+1.05,z:START_POS.z,yaw:startYaw});const rivalRoute=map.route.map(p=>({x:p[0],z:p[1]}));const pilot=createRivalPilot(rivalRoute);rivalDrivers.push({car:rivalCar,engine:rivalEngine,pilot});
    const gates=createRouteGatePlan(map.route,3);routeCheckpoints=gates.map(gate=>new THREE.Vector3(gate.x,0,gate.z));
    const gateMaterial=mat(map.accent,.34,.42),gateTrim=mat(0xe9d8b4,.38,.24);
    for(const gate of gates){const c=Math.cos(gate.yaw),s=Math.sin(gate.yaw),half=map.laneWidth*.48;for(const side of [-1,1]){const x=gate.x+side*half*c,z=gate.z-side*half*s;addBox(scene,.42,3.2,.42,gateMaterial,x,1.6,z);}addBox(scene,map.laneWidth*.98,.34,.42,gateTrim,gate.x,3.15,gate.z,0,gate.yaw,0);addBox(scene,.18,.12,.46,gateTrim,gate.x,2.65,gate.z,0,gate.yaw,0);}
  }else routeCheckpoints=[];
  // Build the static broadphase once after the destination geometry and colliders exist.
  // Dynamic ambient traffic is kept in a separate small per-frame layer.
  const collisionBundle=createWorldCollisionBundle({
    mapId:map.id,
    segments:[
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROADSIDE_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_RETAINING_WALL_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_CUT_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_DRAINAGE_HEADWALL_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_SCENIC_STOP_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ARCHITECTURE_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_BARRIER_COLLIDERS.segments,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_STREAM_BANK_COLLIDERS.segments
    ],
    circles:[
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_SCENERY_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROADSIDE_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_RETAINING_WALL_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_REFLECTOR_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROAD_DELINEATOR_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_SCENIC_STOP_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_ROADSIDE_LAMP_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_BARRIER_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_BRIDGE_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_NIGHT_MARKER_COLLIDERS.circles,
      ...getOpenWorldCollisionRegistries().OPEN_WORLD_STREAM_ROCK_COLLIDERS.circles
    ],
    dynamicSegments:getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS.segments,dynamicCircles:getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS.circles,
    createSpatialGrid:createCollisionSpatialGrid,createQueryView:createCollisionSpatialGridQueryView
  });
  Object.assign(OPEN_WORLD_COLLISION_QUERY,collisionBundle.query);
  worldBuildContext.set('collision',collisionBundle);
  [
    {dispose:()=>environmentBundle.getState('pcComposerState')?.dispose()},
    {dispose:()=>environmentBundle.getState('pcHeightFogState')?.dispose()},
    {dispose:()=>environmentBundle.getState('pcCascadedShadowState')?.dispose()},
    {dispose:()=>environmentBundle.getState('pcTyreContactShadowState')?.dispose()},
    {dispose:()=>disposePCVehicleReflections(environmentBundle.getState('pcVehicleReflectionState'))},
    {dispose:()=>disposePCVolumetricClouds(environmentBundle.getState('pcCloudState'))},
    {dispose:()=>disposeMobileHeatHazeState(environmentBundle.getState('mobileHeatHazeState'))}
  ].forEach(resource=>environmentBundle.own(resource));
  activeWorldRuntimeBundle=createWorldRuntimeBundle({
    mapId:map.id,scene,terrain:terrainBundle,collision:collisionBundle,
    resources:[environmentBundle]
  });
  if(!activeWorldRuntimeBundle.ready)throw new Error('World runtime bundle failed destination readiness validation');
  worldBuildContext.set('runtime',activeWorldRuntimeBundle);
  activeWorldRuntimeBundle.activate({activateScene:stagedScene=>worldSceneScope.activate(stagedScene)});
  activeWorldBuildContext=worldBuildContextRegistry.commit(worldBuildContext).current;
  }

function placeCarAt(x,z,yaw){
  state.throttle=0;const s=engine.reset({x,z,yaw});
  car.position.set(s.x,.08,s.z);car.rotation.set(0,s.yaw,0);
  state.speed=0;state.yaw=s.yaw;state.rpm=s.rpm;state.gear=s.gear;state.charge=0;
  state.brake=false;state.handbrake=false;state.reverse=false;state.drift=false;
  state.boostRequested=false;state.boostActive=false;updateHud();
}
function setPhotoMode(enabled){
 if(enabled&&(!state.started||activeGameMode!=='openWorld')){showToast('PHOTO MODE · ENTER AN OPEN-WORLD MAP FIRST');return;}
 const entering=Boolean(enabled)&&!photoMode;
 if(entering){photoOriginalFov=camera.fov;photoLensMm=35;photoRollDegrees=0;const lighting=getWorldEnvironmentState('dayNightLighting'),environment=getActiveWorldResource('environment');photoSunHour=lighting?.profile?photoElapsedToHour(lighting.profile,environment?.elapsedSeconds??0):null;}
 photoMode=Boolean(enabled);photoMoveKeys.clear();keys.clear();
 if(photoMode){state.throttle=0;state.steer=0;state.brake=false;state.handbrake=false;state.boostRequested=false;state.reverse=false;state.drift=false;state.driveStickInput={active:false,source:'photo-mode',x:0,y:0,throttle:0,reverse:false,steer:0};}
 const panel=$('photoModePanel'),button=$('photoModeBtn'),hud=$('hud');
 if(photoMode){const direction=camera.getWorldDirection(new THREE.Vector3()).normalize();photoYaw=Math.atan2(direction.x,direction.z);photoPitch=Math.asin(THREE.MathUtils.clamp(direction.y,-.98,.98));photoDrag=null;hud?.classList.add('photo-mode');panel?.classList.remove('hidden');button?.classList.add('active');button?.setAttribute('aria-pressed','true');if(button)button.textContent='EXIT PHOTO';const lens=$('photoLensSelect'),roll=$('photoRoll'),sun=$('photoSunHour');if(lens)lens.value=String(photoLensMm);if(roll)roll.value=String(photoRollDegrees);if(sun&&Number.isFinite(photoSunHour))sun.value=String(photoSunHour);updatePhotoReadouts();showToast('PHOTO MODE · FREE CAMERA · DRIVING PHYSICS PAUSED');}
 else{photoSunHour=null;photoRollDegrees=0;hud?.classList.remove('photo-mode');panel?.classList.add('hidden');button?.classList.remove('active');button?.setAttribute('aria-pressed','false');if(button)button.textContent='PHOTO MODE';camera.fov=photoOriginalFov;camera.rotation.z=0;camera.updateProjectionMatrix();cameraTransition=null;lastRaceCameraPose=null;Object.values(cameraControllers).forEach(controller=>controller.reset());showToast('PHOTO MODE OFF · RESUMING DRIVE');}
}
function updatePhotoReadouts(){const roll=$('photoRollValue'),sun=$('photoSunHourValue'),lens=$('photoLensValue');if(roll)roll.textContent=(photoRollDegrees>0?'+':'')+photoRollDegrees+'°';if(sun&&Number.isFinite(photoSunHour)){const h=Math.floor(photoSunHour)%24,minutes=Math.round((photoSunHour-h)*60);sun.textContent=String(h).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}if(lens)lens.textContent=photoLensMm+' MM';}
function setPhotoLens(value){photoLensMm=[24,35,50,85].includes(Number(value))?Number(value):35;if(camera){camera.fov=photoLensFov(photoLensMm);camera.updateProjectionMatrix();}updatePhotoReadouts();}
function renderFrameForPhotoCapture(){if(pcGraphicsDevice&&pcComposerState?.render)pcComposerState.render(0);else renderer.render(scene,camera);}
function capturePhoto(){if(!photoMode||!renderer?.domElement){showToast('PHOTO CAPTURE · CAMERA NOT READY');return;}try{renderFrameForPhotoCapture();const url=renderer.domElement.toDataURL('image/png'),link=document.createElement('a');link.href=url;link.download='macro-drift-photo-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';document.body.appendChild(link);link.click();link.remove();showToast('PHOTO SAVED · PNG');}catch(error){console.warn('MACRO DRIFT photo capture failed:',error);showToast('PHOTO CAPTURE FAILED · CHECK BROWSER GRAPHICS PERMISSIONS');}}
function updatePhotoCamera(dt){
 const forward=new THREE.Vector3(Math.sin(photoYaw)*Math.cos(photoPitch),Math.sin(photoPitch),Math.cos(photoYaw)*Math.cos(photoPitch)),right=new THREE.Vector3(Math.cos(photoYaw),0,-Math.sin(photoYaw)),movement=new THREE.Vector3();
 if(photoMoveKeys.has('w'))movement.add(forward);if(photoMoveKeys.has('s'))movement.sub(forward);if(photoMoveKeys.has('d'))movement.add(right);if(photoMoveKeys.has('a'))movement.sub(right);if(photoMoveKeys.has('e'))movement.y+=1;if(photoMoveKeys.has('q'))movement.y-=1;
 if(movement.lengthSq()>0)camera.position.addScaledVector(movement.normalize(),photoSpeed*(photoMoveKeys.has('shift')?3:1)*dt);
 camera.lookAt(camera.position.clone().add(forward));camera.rotateZ(photoRollRadians(photoRollDegrees));const targetFov=photoLensFov(photoLensMm);if(Math.abs(camera.fov-targetFov)>.001){camera.fov=targetFov;camera.updateProjectionMatrix();}
}

function bindPhotoMode(){
 $('photoModeBtn')?.addEventListener('click',()=>setPhotoMode(!photoMode));const canvas=$('world');
 $('photoLensSelect')?.addEventListener('change',event=>setPhotoLens(event.target.value));$('photoRoll')?.addEventListener('input',event=>{photoRollDegrees=THREE.MathUtils.clamp(Number(event.target.value)||0,-15,15);updatePhotoReadouts();});$('photoSunHour')?.addEventListener('input',event=>{const value=Number(event.target.value);if(Number.isFinite(value))photoSunHour=THREE.MathUtils.clamp(value,0,24);updatePhotoReadouts();});$('photoShutter')?.addEventListener('click',capturePhoto);$('photoRollReset')?.addEventListener('click',()=>{photoRollDegrees=0;const input=$('photoRoll');if(input)input.value='0';updatePhotoReadouts();});
 // Listen during document capture so HUD overlays cannot swallow drag-to-look input.
 // Interactive Photo Mode controls remain independently clickable.
 document.addEventListener('pointerdown',e=>{
  if(!photoMode||e.button!==0||e.target?.closest?.('#photoModePanel,#photoModeBtn,#pauseBtn,button,[data-photo-key]'))return;
  const rect=canvas?.getBoundingClientRect();if(!rect||e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
  photoDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
  try{e.target?.setPointerCapture?.(e.pointerId);}catch{}
  e.preventDefault();
 },{capture:true});
 document.addEventListener('pointermove',e=>{
  if(!photoMode||!photoDrag||photoDrag.id!==e.pointerId)return;
  const dx=e.clientX-photoDrag.x,dy=e.clientY-photoDrag.y;photoDrag.x=e.clientX;photoDrag.y=e.clientY;
  photoYaw-=dx*.004;photoPitch=THREE.MathUtils.clamp(photoPitch-dy*.004,-Math.PI/2+.01,Math.PI/2-.01);e.preventDefault();
 },{capture:true});
 const release=e=>{if(photoDrag&&(!e||e.pointerId===photoDrag.id))photoDrag=null;};
 document.addEventListener('pointerup',release,true);document.addEventListener('pointercancel',release,true);
 canvas?.addEventListener('wheel',e=>{if(!photoMode)return;photoSpeed=THREE.MathUtils.clamp(photoSpeed*(e.deltaY>0?.88:1.14),3,180);e.preventDefault();},{passive:false});
 document.querySelectorAll('[data-photo-key]').forEach(button=>{const key=button.dataset.photoKey;let activePointer=null;const down=e=>{if(!photoMode||activePointer!==null)return;e.preventDefault();e.stopPropagation();activePointer=e.pointerId;button.setPointerCapture?.(e.pointerId);photoMoveKeys.add(key);button.classList.add('engaged');},up=e=>{if(activePointer===null||(e&&e.pointerId!==activePointer))return;activePointer=null;photoMoveKeys.delete(key);button.classList.remove('engaged');};button.addEventListener('pointerdown',down);button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);});
}
function resetCar(){
  cameraTransition=null;lastRaceCameraPose=null;placeCarAt(START_POS.x,START_POS.z,startYaw);Object.values(cameraControllers).forEach(controller=>controller.reset());lastImpactCount=engine.snapshot().collisionCount;impactShake=0;impactFlash=0;$('hud')?.style.setProperty('--impact-flash','0');}
function recoverCar(){
  if(activeGameMode==='openWorld'){resetCar();return;}
  // Race recovery returns to the last cleared sector, set back from its gate.
  // It deliberately leaves lap, timer and next-gate progress untouched.
  const pose=activeGameMode==='race'
    ?checkpointRecoveryPose(ACTIVE_MAPS[activeMapId].route,routeCheckpoints,routeProgressIndex,{x:START_POS.x,z:START_POS.z,yaw:startYaw},8)
    :nearestRouteRecoveryPose(ACTIVE_MAPS[activeMapId].route,engine.x,engine.z,2.8);
  if(!pose){resetCar();return;}
  placeCarAt(pose.x,pose.z,pose.yaw);if(activeGameMode==='race'){raceFinishArmed=false;racePreviousPosition={x:pose.x,z:pose.z};}
}
function formatTime(seconds){const m=Math.floor(seconds/60),ss=Math.floor(seconds%60),cs=Math.floor((seconds%1)*100);return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+String(cs).padStart(2,'0');}


const simBot=createSimBot({
  getState:()=>state,
  getEngine:()=>engine,
  getCar:()=>car,
  getScene:()=>scene,
  getCamera:()=>camera,
  getRenderer:()=>renderer,
  getWheels:()=>wheels,
  getWindupKey:()=>windupKey,
  getVegetationVisibility:()=>snapshotOpenWorldVegetationVisibility(getWorldEnvironmentState('vegetationVisibility')),
  getBounds:()=>({minX:-560,maxX:560,minZ:-560,maxZ:560}),
  getCheckpoints:()=>routeCheckpoints,
  getStartPos:()=>({x:START_POS.x,z:START_POS.z}),
  resetCar:()=>{
    resetRaceProgress();
    resetCar();
  },
  startGame:()=>{
    $('menu')?.classList.add('hidden');$('hud')?.classList.remove('hidden');
    $('pausePanel')?.classList.add('hidden');$('finishPanel')?.classList.add('hidden');
    setDrivingSession(true,'sim-bot');clock?.getDelta();
  },
  applyInput:inp=>{
    state.throttle=inp.throttle??0;
    state.brake=Boolean(inp.brake);
    state.steer=inp.steer??0;
    state.handbrake=Boolean(inp.handbrake);
    state.boostRequested=Boolean(inp.boost);
  }
});

function setGameMode(mode){
  if(!['openWorld','race'].includes(mode)||mode===activeGameMode)return;
  activeGameMode=mode;startupDiagnostics.record('game-mode-selected',{gameMode:mode});persistPreferences({gameMode:mode});
  trackGameEvent('game_mode_selected',{game_mode:mode});
  if(mode==='openWorld'){raceCountdown=0;raceGoTimer=0;const countdown=$('raceCountdown');countdown?.classList.add('hidden');if(countdown)countdown.textContent='';}
  // The selected mode owns its world layout. Rebuild once when the mode changes,
  // not again when the player presses Start.
  if(scene&&!state.started){buildWorld();resetRaceProgress();resetCar();updateHud();}
  document.querySelectorAll('[data-game-mode]').forEach(button=>{const active=button.dataset.gameMode===mode;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  const launch=$('startRaceBtn');if(launch)launch.innerHTML=mode==='openWorld'?'START FREE DRIVE <span>↗</span>':'START RACE <span>↗</span>';
  const garageLaunch=$('garageStartBtn');if(garageLaunch)garageLaunch.textContent=mode==='openWorld'?'START FREE DRIVE':'START RACE';
  const hud=$('hud');if(hud)hud.classList.toggle('open-world-mode',mode==='openWorld');
  const lapLabel=$('raceLapLabel'),checkpointLabel=$('raceCheckpointLabel');
  if(lapLabel)lapLabel.textContent=mode==='openWorld'?'MODE':'LAP';
  if(checkpointLabel)checkpointLabel.textContent=mode==='openWorld'?'DRIVE':'CHECKPOINT';
  const lap=$('raceLap'),checkpoint=$('raceCheckpoint');
  if(lap)lap.textContent=mode==='openWorld'?'FREE DRIVE':Math.min(state.lap,3)+' / 3';
  if(checkpoint)checkpoint.textContent=mode==='openWorld'?'—':Math.min(state.checkpoint,3)+' / 3';
  const stats=$('raceStats');if(stats)stats.textContent=mode==='openWorld'?ACTIVE_MAPS[activeMapId].name.toUpperCase()+' · OPEN WORLD':ACTIVE_MAPS[activeMapId].name.toUpperCase()+' · LAP '+Math.min(state.lap,3)+'/3';
}
function resetRaceProgress(){
  // Public race contract is fixed at lap 1–3 and checkpoint 0–3.
  // routeProgressIndex separately tracks the selected map's variable route length.
  routeProgressIndex=0;raceFinishArmed=false;racePreviousPosition=null;state.lap=1;state.checkpoint=0;state.raceTime=0;state.finished=false;
}
function updateRace(){
  if(activeGameMode!=='race'||state.finished)return;
  const result=advanceRaceProgress({gates:routeCheckpoints.map(g=>({x:g.x,z:g.z})),progress:routeProgressIndex,position:{x:car.position.x,z:car.position.z},start:{x:START_POS.x,z:START_POS.z},finishArmed:raceFinishArmed,previousPosition:racePreviousPosition,lap:state.lap,maxLaps:3,radius:2.2});
  racePreviousPosition={x:car.position.x,z:car.position.z};routeProgressIndex=result.progress;raceFinishArmed=result.finishArmed;state.checkpoint=result.checkpoint;state.lap=result.lap;
  if(result.finished){
    state.lap=3;state.checkpoint=3;state.finished=true;setDrivingSession(false,'finished');
     trackGameEvent('race_completed',{map_id:activeMapId,game_mode:activeGameMode,race_duration_seconds:Number(state.raceTime.toFixed(1)),race_laps:3,completion_type:'finished'});
    $('finishTitle').textContent='STAGE COMPLETE';$('finishTime').textContent='TIME  '+formatTime(state.raceTime);$('finishPanel').classList.remove('hidden');
  }
}
function blackWhite(){return mat(0x171512,.8);}
function updateHud(){
  const speedKmh=Math.round(state.speed*3.6);
  $('speed').textContent=String(speedKmh).padStart(3,'0');
  const needle=$('speedNeedle');if(needle)needle.style.setProperty('--needle-angle',(-132+Math.min(220,speedKmh)/220*264)+'deg');
  $('boostFill').style.width=state.charge+'%';
  const rpmRatio=THREE.MathUtils.clamp((state.rpm-900)/7100,0,1);
  const rpm=$('macroRpm'),gear=$('macroGear'),rpmFill=$('macroRpmFill'),boostValue=$('macroBoostValue'),boostFill=$('macroBoostFill');
  if(rpm)rpm.textContent=Math.round(state.rpm).toLocaleString();
  if(gear)gear.textContent=state.reverse?'R':state.neutral?'N':String(state.gear);
  if(rpmFill)rpmFill.style.width=(rpmRatio*100).toFixed(1)+'%';
  if(boostValue)boostValue.textContent=Math.round(state.charge)+'%';
  if(boostFill)boostFill.style.width=THREE.MathUtils.clamp(state.charge,0,100)+'%';
  const slip=Math.abs(latestSim?.slipAngle||0)*180/Math.PI;
  const drifting=!!latestSim?.drifting||state.drift||state.handbrake&&state.speed>2&&slip>12;
  const driftCallout=$('macroDriftCallout');
  if(driftCallout)driftCallout.classList.toggle('visible',drifting&&slip>8);
  const driftAngle=$('macroDriftAngle');if(driftAngle)driftAngle.textContent=Math.round(slip)+'°';
  const driftSurface=$('macroDriftSurface');if(driftSurface)driftSurface.textContent=(surfaceAt(engine.x,engine.z)||'TRACK').toString().replace(/[-_]/g,' ').toUpperCase()+' · SLIP ANGLE';
  const boostButton=$('boostBtn');if(boostButton){boostButton.textContent=state.boostActive?'BOOST ACTIVE':state.boostRequested?`ARMED ${Math.round(state.charge)}%`:`BOOST ${Math.round(state.charge)}%`;boostButton.setAttribute('aria-label',state.boostActive?'Boost active':state.boostRequested?'Boost armed at '+Math.round(state.charge)+' percent':'Boost charge '+Math.round(state.charge)+' percent');boostButton.setAttribute('aria-pressed',String(state.boostRequested));boostButton.classList.toggle('ready',state.charge>=5);}
  const brakeLabel=$('brakeHint');if(brakeLabel)brakeLabel.textContent=state.reverse?'REVERSE · PULL DOWN TO DRIVE BACK':state.brake?'BRAKING':state.handbrake?'HANDBRAKE':'UP · ACCELERATE | DOWN · BRAKE / REVERSE';
  const debug=$('driveDebug');
  if(debug){const stick=state.driveStickInput;debug.textContent=stick?.active?'STICK '+stick.source+' · FWD '+Math.round(stick.throttle*100)+'% · REV '+(stick.reverse?'ON':'OFF')+' · STEER '+(stick.steer<-.08?'L ':stick.steer>.08?'R ':'— ')+Math.round(Math.abs(stick.steer)*100)+'%':'ENGINE '+Math.round(state.rpm)+' RPM · GEAR '+state.gear+' · INPUT '+Math.round(state.throttle*100)+'% · SPEED '+(state.speed*3.6).toFixed(1)+' KM/H';}
  const race=$('raceStats');if(race)race.textContent=activeGameMode==='openWorld'?ACTIVE_MAPS[activeMapId].name.toUpperCase()+'  ·  OPEN WORLD  ·  '+formatTime(state.raceTime):ACTIVE_MAPS[activeMapId].name.toUpperCase()+'  ·  LAP '+Math.min(state.lap,3)+'/3  ·  '+formatTime(state.raceTime);
  const stage=$('raceStageName');if(stage)stage.textContent=ACTIVE_MAPS[activeMapId].name.toUpperCase();
  const lap=$('raceLap');if(lap)lap.textContent=activeGameMode==='openWorld'?'FREE DRIVE':Math.min(state.lap,3)+' / 3';
  const timer=$('raceTimer');if(timer)timer.textContent=formatTime(state.raceTime);
  const checkpoint=$('raceCheckpoint');if(checkpoint)checkpoint.textContent=activeGameMode==='openWorld'?'—':Math.min(state.checkpoint,3)+' / 3';
  const finalLap=$('raceFinalLap');if(finalLap)finalLap.classList.toggle('hidden',state.lap!==3||state.finished);
  const hint=$('driveHint');if(hint)hint.textContent=state.boostActive?'WIND-UP BOOST ACTIVE':state.drift?'DRIFTING · CHARGING BOOST':motionReady?'TILT STEERING':'TOUCH STEERING';
}
function renderModificationStudio(){
  const categories=['bodyKit','engine','frontAero','rearWing','exhaust','tires','wheels','suspension','brakes','finish','rollCage'];
  for(const category of categories){
    const select=$('mod-'+category);if(!select)continue;
    const options=modSystem.getPartOptions(category);
    select.replaceChildren(...options.map(option=>{const node=document.createElement('option');node.value=option.id;node.textContent=option.label;return node;}));
    select.value=activeBuild[category];
  }
  const result=modResult;
  for(const key of ['wheelDiam','offset','rideHeight','frontCamber','rearCamber']){const control=$('mod-'+key),output=$( 'mod-'+key+'Value');if(control){control.value=activeBuild[key];if(output)output.textContent=activeBuild[key]+(key==='wheelDiam'?' in':key==='frontCamber'||key==='rearCamber'?'°':' mm');}}
  $('modPower').textContent=result.stats.powerIndex.toFixed(2);
  $('modGrip').textContent=result.stats.grip.toFixed(2);
  $('modMass').textContent=result.stats.massKg.toFixed(3)+' kg';
  $('modAero').textContent=result.stats.aeroIndex.toFixed(2);
  $('modZero').textContent=result.stats.zeroTo60.toFixed(2)+' s';
  $('modHandling').textContent=result.stats.handlingScore+'/99';
  if($('garageStudio')&&!$('garageStudio').classList.contains('hidden'))syncGarageStats();
  const warning=$('modWarnings');
  if(warning){
    warning.textContent=result.warnings.length?result.warnings.join(' · '):'BUILD CHECK PASSED · ALL SELECTED PARTS COMPATIBLE';
    warning.classList.toggle('has-warning',result.warnings.length>0);
  }
  const fixes=$('modAutoFix');
  if(fixes)fixes.textContent=result.autoFixed.length?('OPTIMISED · '+result.autoFixed.join(' · ')):'NO AUTOMATIC CHANGES REQUIRED';
}
function syncVehiclePhysics(){
  const config=modSystem.getEngineConfig(modResult);
  // Update the active powertrain in place: preserve velocity, RPM, gear,
  // boost charge, collision state and race progress during a live car swap.
  engine.config={...engine.config,...config};
  engine.suspension.forEach(wheel=>{wheel.travel=Math.min(wheel.travel,engine.config.suspensionTravel*.84);});
}
function applyModificationBuild(){
  modResult=modSystem.validateAndOptimise(activeBuild,true);
  activeBuild={...modResult.state};savedVehicleBuilds[selectedVehicleId]={...activeBuild};
  syncVehiclePhysics();saveGarageProgress();
  renderModificationStudio();
}
function replaceLiveVehicle(){
  if(!scene||!car||car.parent!==scene)return;
  const oldCar=car,position=oldCar.position.clone(),rotation=oldCar.rotation.clone();
  resetVehicleWheelEntries(wheels);
  const nextCar=makeCar(selectedVehicleId);nextCar.position.copy(position);nextCar.rotation.copy(rotation);
  scene.remove(oldCar);
  disposeSceneResources(oldCar);
  car=nextCar;scene.add(car);car.userData.referenceModelPromise=loadReferenceVehicleModel(car,selectedVehicleId,{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics});if(mobileGraphics){const mobileFinishTarget=car;applyMobileMetallicFlakes(mobileFinishTarget,mobilePerformanceState.qualityTier);applyMobileVehicleReflectionGrade(mobileFinishTarget,mobilePerformanceState.qualityTier);Promise.resolve(mobileFinishTarget.userData.referenceModelPromise).then(()=>{if(car===mobileFinishTarget){applyMobileMetallicFlakes(mobileFinishTarget,mobilePerformanceState.qualityTier);applyMobileVehicleReflectionGrade(mobileFinishTarget,mobilePerformanceState.qualityTier);}}).catch(()=>{});}if(pcGraphicsDevice)applyPCMetallicFlakes(car,pcGraphicsProfile);if(pcGraphicsDevice)applyPCTextureFiltering(renderer,car,pcGraphicsProfile);if(pcGraphicsDevice)bindPCVehicleReflectionMaterials(pcVehicleReflectionState,car);
}
function selectVehicle(id){
  if(!VEHICLES[id]||id===selectedVehicleId)return;
  savedVehicleBuilds[selectedVehicleId]={...activeBuild};savedTireConditions[selectedVehicleId]=[...engine.tireCondition];savedTireTemperatures[selectedVehicleId]=[...engine.tireTemperature];saveGarageProgress();
  selectedVehicleId=id;persistPreferences({vehicle:id});modSystem.setCar(id);
  trackGameEvent('vehicle_selected',{vehicle_id:id});
  activeBuild={...savedVehicleBuilds[id]};
  modResult=modSystem.validateAndOptimise(activeBuild,true);activeBuild={...modResult.state};savedVehicleBuilds[id]={...activeBuild};
  engine.tireCondition=[...savedTireConditions[id]];engine.tireTemperature=[...savedTireTemperatures[id]];
  syncVehiclePhysics();
  document.querySelectorAll('[data-vehicle]').forEach(button=>{
    const selected=button.dataset.vehicle===id;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  document.querySelectorAll('[data-live-car]').forEach(button=>{
    const selected=button.dataset.liveCar===id;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));
  });
  const spec=VEHICLES[id];for(const [label,value] of [['selectedVehicleName',spec.name],['selectedVehicleDescription',spec.subtitle],['selectedVehicleHeading',spec.name],['modsVehicleLabel',spec.name]]){const node=$(label);if(node)node.textContent=value;}
  replaceLiveVehicle();
  renderModificationStudio();
  const modsLabel=$('modsVehicleLabel');if(modsLabel)modsLabel.textContent=spec.name;
  if(state.started)showToast('Loaded: '+spec.name);
}
function renderSelectedMapSurvey(id){
  const target=$('selectedMapStats');if(!target)return;
  const report=surveyRoute(ACTIVE_MAPS[id].route,3);
  const leg=DESTINATION_LOOP.getLeg(id),next=leg?IMPORTED_MAPS[leg.to]:null;
  target.innerHTML='<div><b>'+formatRouteKm(report.lapMetres)+'</b><small>ONE LAP</small></div><div><b>'+formatRouteKm(report.totalMetres)+'</b><small>3-LAP DISTANCE</small></div><div><b>'+report.segments+'</b><small>ROUTE SECTIONS</small></div><div><b>'+(leg?String(leg.index+1).padStart(2,'0')+' / '+DESTINATION_LOOP.snapshot.legCount:'—')+'</b><small>WORLD LOOP LEG</small></div>';
  target.setAttribute('aria-label','One lap '+formatRouteKm(report.lapMetres)+', three lap race '+formatRouteKm(report.totalMetres)+', '+report.segments+' route sections, world loop leg '+(leg?leg.index+1+' of '+DESTINATION_LOOP.snapshot.legCount:'unavailable')+(next?', next destination '+next.name:''));
}
function selectMap(id){
  if(!ACTIVE_MAPS[id]||id===activeMapId)return;
  activeMapId=id;startupDiagnostics.record('map-selected',{mapId:id});persistPreferences({map:id});
  trackGameEvent('map_selected',{map_id:id});
  document.querySelectorAll('[data-map]').forEach(button=>{
    const selected=button.dataset.map===id;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  $('selectedMapName').textContent=ACTIVE_MAPS[id].name;const loopNext=IMPORTED_MAPS[DESTINATION_LOOP.getNext(id)];$('selectedMapDescription').textContent=ACTIVE_MAPS[id].description+(loopNext?' NEXT LOOP DESTINATION: '+loopNext.name+'.':'');
  renderSelectedMapSurvey(id);
  const resume=$('menuResumeBtn');if(resume&&menuReturnToRace)resume.textContent=builtWorldMapId===id?'RESUME RACE ↗':'LOAD MAP & RESUME ↗';
  showMenuTab('maps');
}
renderSelectedMapSurvey(activeMapId);
function showMenuTab(tab){
  if(!['maps','garage','mods','settings'].includes(tab))return;
  $('garageStudio').classList.add('hidden');$('menu').classList.remove('hidden');
  document.querySelectorAll('[data-menu-tab]').forEach(button=>{const active=button.dataset.menuTab===tab;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
  document.querySelectorAll('[data-menu-view]').forEach(view=>view.classList.toggle('active',view.dataset.menuView===tab));
  const modsVehicleLabel=$('modsVehicleLabel');if(modsVehicleLabel)modsVehicleLabel.textContent=VEHICLES[selectedVehicleId].name;
  syncGarageDisplay();
  if(!$('garageStudio').classList.contains('hidden'))syncGarageStats();
}
let garageView='hero';
function setRaceCameraMode(mode){
  if(!CAMERA_IDS.includes(mode))return;
  const changed=mode!==raceCameraMode;
  if(changed){
    cameraTransition=lastRaceCameraPose?{from:lastRaceCameraPose,elapsed:0,duration:.32}:null;
    raceCameraMode=mode;persistPreferences({camera:mode});
    trackGameEvent('camera_mode_selected',{camera_mode:mode});
    // Reset only the newly selected controller. The car, engine and live input stay untouched.
    cameraControllers[mode].reset();
  }
  const index=CAMERA_IDS.indexOf(mode)+1;
  const label=$('raceCameraLabel');if(label)label.textContent='F'+index+' · '+CAMERA_LABELS[mode];
  document.body.classList.toggle('cinematic-camera-active',mode==='cinematic');
  const pill=$('raceCameraPill');if(pill)pill.textContent='F'+index+' · '+(mode==='cinematic'?'CINEMATIC':CAMERA_LABELS[mode]);
  const description=$('raceCameraDescription');if(description)description.textContent=CAMERA_DESCRIPTIONS[mode];
  document.querySelectorAll('[data-race-camera]').forEach(button=>{const active=button.dataset.raceCamera===mode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
}
function setGarageTuneTab(tab){
  if(!['paint','body','stance','engine','tread'].includes(tab))return;
  document.querySelectorAll('[data-tune-tab]').forEach(button=>{const active=button.dataset.tuneTab===tab;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-tune-group]').forEach(control=>control.classList.toggle('tune-hidden',control.dataset.tuneGroup!==tab));
}
function setTirePressureSetup(axle,value){
 if(axle!=='front'&&axle!=='rear')return;
 selectedTirePressureSetup=normalizeTirePressureSetup({...selectedTirePressureSetup,[axle]:Number(value)});
 engine.config.tirePressures=[...selectedTirePressureSetup.wheelPressures];engine.tirePressure=[...selectedTirePressureSetup.wheelPressures];
 try{localStorage.setItem('macro-drift.tire-pressure-setup.v1',JSON.stringify({front:selectedTirePressureSetup.front,rear:selectedTirePressureSetup.rear}));}catch{}
 syncGarageStats();
}
function serviceTires(action){
 const current={condition:engine.tireCondition,temperature:engine.tireTemperature};
 const next=action==='rotate'?rotateTireWearState(current):replaceTireWearState(current,action);
 if(!['rotate','front','rear','all'].includes(action))return;
 engine.tireCondition=[...next.condition];engine.tireTemperature=[...next.temperature];
 trackGameEvent('tire_service_performed',{service:action});
 syncGarageStats();
 const labels={rotate:'TYRES ROTATED',front:'FRONT PAIR REPLACED',rear:'REAR PAIR REPLACED',all:'FULL TYRE SET REPLACED'};
 showToast(labels[action]);
}
function setTireTreadPattern(pattern){
  if(!TIRE_TREAD_PATTERN_IDS.includes(pattern)||pattern===selectedTireTreadPattern)return;
  selectedTireTreadPattern=pattern;
  engine.config.tireTreadPattern=pattern;
  try{localStorage.setItem('macro-drift.tire-tread-pattern.v1',pattern);}catch{}
  trackGameEvent('tire_tread_pattern_selected',{pattern});
  syncGarageStats();
  showToast('TYRE SETUP · '+pattern.replace(/([A-Z])/g,' $1').toUpperCase());
}
function syncGarageStats(){
  const stats=modResult.stats,spec=VEHICLES[selectedVehicleId];
  $('garageRpm').textContent=Math.round(state.rpm).toLocaleString();
  $('garageHp').textContent=Math.round(742*stats.powerIndex);
  $('garageBoost').textContent=(state.boostActive?1.2:0).toFixed(1)+' PSI';
  const engineLayout=$('garageEngineLayout');if(engineLayout)engineLayout.textContent=modSystem.car.engineDisplacementLitres.toFixed(1)+'L V8';
  $('garageWeight').textContent=(stats.massKg*2.20462).toFixed(0)+' lbs';
  $('garageTopSpeed').textContent=Math.round(188*stats.powerIndex)+' mph';
  $('garagePower').textContent=Math.round(742*stats.powerIndex)+' hp';
  $('garageTorque').textContent=Math.round(615*stats.torqueIndex)+' lb-ft';
  $('garageGrip').textContent=stats.grip.toFixed(2);
  const averageCondition=engine.tireCondition.reduce((sum,v)=>sum+v,0)/4;const tyreLife=$('garageTyreLife');if(tyreLife)tyreLife.textContent=Math.round(averageCondition*100)+'%';
  const tyreWheels=$('garageTyreWheels');if(tyreWheels)tyreWheels.textContent='RL '+Math.round(engine.tireCondition[0]*100)+'% · FL '+Math.round(engine.tireCondition[1]*100)+'% · RR '+Math.round(engine.tireCondition[2]*100)+'% · FR '+Math.round(engine.tireCondition[3]*100)+'%';
  const tyreTemp=$('garageTyreTemp');if(tyreTemp)tyreTemp.textContent=Math.round(engine.tireTemperature.reduce((sum,v)=>sum+v,0)/4)+'°C AVG';
  const tyreTemps=$('garageTyreTemps');if(tyreTemps)tyreTemps.textContent='RL '+Math.round(engine.tireTemperature[0])+'° · FL '+Math.round(engine.tireTemperature[1])+'° · RR '+Math.round(engine.tireTemperature[2])+'° · FR '+Math.round(engine.tireTemperature[3])+'°';
  const compound=$('garageTyreCompound');if(compound)compound.textContent=({street:'STREET',semiSlick:'SEMI-SLICK',slick:'SLICK',drift:'DRIFT'})[activeBuild.tires]||'STREET';
  const treadLabels={road:'ROAD',allTerrain:'ALL-TERRAIN',mudTerrain:'MUD-TERRAIN',snowTerrain:'SNOW'};
  const treadName=treadLabels[selectedTireTreadPattern]||'ALL-TERRAIN';
  const treadLabel=$('garageTreadSetup');if(treadLabel)treadLabel.textContent=treadName;
  const treadResponses=Array.isArray(engine.tireTreadResponses)?engine.tireTreadResponses:[];
  const averageTread=treadResponses.length?treadResponses.reduce((sum,item)=>sum+(Number.isFinite(item?.tractionFactor)?item.tractionFactor:1),0)/treadResponses.length:1;
  const treadGrip=$('garageTreadGrip');if(treadGrip)treadGrip.textContent=averageTread.toFixed(2)+'×';
  const treadSurface=$('garageTreadSurface');if(treadSurface)treadSurface.textContent=treadResponses[0]?.surface||'ASPHALT';
  document.querySelectorAll('[data-tread-pattern]').forEach(button=>{const active=button.dataset.treadPattern===selectedTireTreadPattern;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  const fp=$('garageFrontPressure'),rp=$('garageRearPressure');
  if(fp&&document.activeElement!==fp)fp.value=String(selectedTirePressureSetup.front);
  if(rp&&document.activeElement!==rp)rp.value=String(selectedTirePressureSetup.rear);
  const fpv=$('garageFrontPressureValue'),rpv=$('garageRearPressureValue');
  if(fpv)fpv.textContent=selectedTirePressureSetup.front.toFixed(1)+' PSI';
  if(rpv)rpv.textContent=selectedTirePressureSetup.rear.toFixed(1)+' PSI';
  const rows=sampleGarageTireDiagnostics({pressures:engine.tirePressure,temperatures:engine.tireTemperature,condition:engine.tireCondition,patches:engine.tireContactPatches,treadResponses:engine.tireTreadResponses,surfaces:engine.suspension?.map(w=>w.surface)});
  rows.forEach(row=>{const id=row.wheel.toLowerCase(),put=(suffix,value)=>{const el=$('garageTire'+id+suffix);if(el)el.textContent=value;};
   put('Pressure',row.pressure.toFixed(1)+' PSI');put('Temp',Math.round(row.temperature)+'°C');put('Wear',Math.round(row.condition*100)+'%');
   put('Patch',row.patchArea>0?(row.patchWidth*100).toFixed(1)+' × '+(row.patchLength*100).toFixed(1)+' cm':'—');
   put('Grip',row.grip.toFixed(2)+'×');put('Surface',row.surface.toUpperCase());});


  $('garageValidationTitle').textContent=modResult.warnings.length?'FITMENT NEEDS ATTENTION':'BUILD CHECK PASSED';
  $('garageViewLabel').textContent='VIEW: '+garageView.toUpperCase().replace('HERO','FRONT 3/4 HERO');
  const title=$('garageSpecTitle');if(title)title.textContent=spec.name;
}
function syncGarageDisplay(){
  if(!garageDisplayRig)return;
  const studioOpen=!$('garageStudio').classList.contains('hidden');
  const garageTabOpen=!$('menu').classList.contains('hidden')&&$('menu').querySelector('[data-menu-view="garage"]')?.classList.contains('active');
  garageDisplayRig.visible=studioOpen||garageTabOpen;
}
function openGarageStudio(){ trackGameEvent('garage_opened',{vehicle_id:selectedVehicleId});$('menu').classList.add('hidden');$('garageStudio').classList.remove('hidden');setGarageTuneTab('body');syncGarageStats();syncGarageDisplay(); }
function closeGarageStudio(){ $('garageStudio').classList.add('hidden');$('menu').classList.remove('hidden');showMenuTab('mods');}
function showMapSelection(){
  startupDiagnostics.record('map-selection-shown');
  $('welcomePanel').classList.add('hidden');
  $('mapSelectionPanel').classList.remove('hidden');
  $('error').classList.add('hidden');
  showMenuTab('maps');
}
function bindLaunchControls(){
  if(launchControlsBound)return;
  for(const id of ['startRaceBtn','garageStartBtn']){
    const button=$(id);
    if(button&&button.dataset.launchHandlerBound!=='true'){
      button.dataset.launchHandlerBound='true';
      button.addEventListener('click',launchSelectedGame);
    }
  }
  launchControlsBound=true;
}
function getWorldReadiness(){
  return {...getWorldReadinessSnapshot({worldReady,scene,renderer,car,clock}),stage:worldInitializationStage,bootError:worldInitializationError};
}
let launchInFlight=false;
async function launchSelectedGame(){
  // A GLB preparation can take several seconds. Ignore duplicate taps while
  // the same launch is awaiting that single preparation promise.
  if(launchInFlight)return;
  launchInFlight=true;
  startupDiagnostics.record('launch-button-clicked',{gameMode:activeGameMode,mapId:activeMapId});
  const error=$('error');
  startupDiagnostics.attempt();
  try{
    if(builtWorldMapId!==activeMapId){
      worldInitializationStage='map-switch-build';
      startupDiagnostics.record('map-switch-build-started',{from:builtWorldMapId,to:activeMapId});
      buildWorld();builtWorldMapId=activeMapId;
      startupDiagnostics.record('map-switch-build-complete',{mapId:activeMapId});
    }
    const readiness=getWorldReadiness();
    if(!readiness.ready){
      const cause=readiness.bootError?.message||readiness.bootError||'World initialization has not completed';
      throw new Error('Driving world unavailable at '+readiness.stage+'; missing: '+(readiness.missing.join(', ')||'world-ready confirmation')+'. Boot failure: '+String(cause));
    }
    let launchCar=car;
    let vehicleResult=null;
    for(let attempt=0;attempt<2;attempt++){
      // A world rebuild can detach the current player root while an asset
      // request is pending. Reattach only the still-selected player root.
      if(launchCar!==car)launchCar=car;
      if(!launchCar.parent)scene.add(launchCar);
      let vehicleLoad=launchCar.userData.referenceModelPromise;
      if(!vehicleLoad)throw new Error('The selected original GLB vehicle has not started loading.');
      try{
        vehicleResult=await vehicleLoad;
      }catch(vehicleLoadError){
        vehicleResult={loaded:false,reason:'load-rejected',error:String(vehicleLoadError?.stack||vehicleLoadError?.message||vehicleLoadError)};
      }
      if(vehicleResult?.loaded&&launchCar.userData.referenceModelLoaded)break;
      if(vehicleResult?.reason==='stale'&&attempt===0&&launchCar===car){
        launchCar.userData.referenceModelPromise=loadReferenceVehicleModel(launchCar,selectedVehicleId,{THREE,enableWheelSegmentation:true,mobileOptimized:mobileGraphics});
        continue;
      }
      break;
    }
    if(launchCar!==car)throw new Error('The selected vehicle changed during startup. Please launch again.');
    if(!vehicleResult?.loaded||!launchCar.userData.referenceModelLoaded){
      // Asset delivery or parsing failures must not make the entire game unlaunchable.
      // makeCar() remains a complete, drivable procedural fallback until the GLB is available.
      const fallbackReason=String(vehicleResult?.error||vehicleResult?.reason||'unknown loading failure');
      launchCar.userData.referenceModelFallbackReason=fallbackReason;
      console.error('Original vehicle GLB unavailable; starting with the complete procedural vehicle fallback.',fallbackReason);
      showToast('ORIGINAL CAR UNAVAILABLE · BACKUP VEHICLE ACTIVE · DETAILS IN RUNTIME DIAGNOSTICS');
    }else{
      delete launchCar.userData.referenceModelFallbackReason;
    }
    resetRaceProgress();
    // startGame owns the single vehicle reset; avoid resetting the powertrain twice.
    startGame();
    if(!state.started)throw new Error('The game could not enter the driving session.');
    trackGameEvent('game_started',{game_mode:activeGameMode,map_id:activeMapId,vehicle_id:selectedVehicleId});
    startupDiagnostics.success();
    error?.classList.add('hidden');
  }catch(err){
    setDrivingSession(false,'launch-failed');
    startupDiagnostics.failure(err);
    console.error('Macro Drift launch failed:',err);
    if(error){lastRuntimeError=String(err?.message||'Unknown startup error');lastRuntimeErrorStack=String(err?.stack||'');error.textContent='GAME START FAILED: '+lastRuntimeError;error.classList.remove('hidden');}
    showToast('START FAILED · '+(err?.message||'CHECK ERROR PANEL'));
  }finally{
    launchInFlight=false;
  }
}
function startGame(){
  v8EngineAudio.unlock();
  gameSfx.unlock().then(ready=>{if(ready)gameSfx.play('start',{gain:.7});});
  if(!renderer){$('error').textContent='3D ENGINE IS NOT READY — '+($('error').textContent||'Please reload the page.');$('error').classList.remove('hidden');return;}
  // Enter the race synchronously on the tap. Sensor permission is optional
  // and must never hold the player on the START ENGINE screen.
  frameClearHeldControls?.();motionReady=false;tiltZero=null;setDrivingSession(true,'launch');
  $('menu').classList.add('hidden');$('garageStudio').classList.add('hidden');$('hud').classList.remove('hidden');syncGarageDisplay();
  resetCar();clock.getDelta();
  raceCountdown=activeGameMode==='race'?3:0;raceGoTimer=0;
  const countdown=$('raceCountdown');countdown?.classList.add('hidden');if(activeGameMode==='race'&&countdown){countdown.textContent='3';countdown.classList.remove('hidden');countdown.setAttribute('aria-label','Race starts in three seconds');}else if(countdown){countdown.textContent='';}
  $('steeringWheel').classList.remove('hidden');
  $('motionStatus').textContent=steeringMode==='tilt'?'TILT UNAVAILABLE · TOUCH WHEEL ENABLED':'TOUCH WHEEL ACTIVE';
  if(steeringMode==='tilt'&&typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
    try{
      Promise.resolve(DeviceOrientationEvent.requestPermission()).then(permission=>{
        if(permission==='granted')$('motionStatus').textContent='TILT PERMISSION GRANTED · MOVE PHONE';
        else $('motionStatus').textContent='TILT DENIED · TOUCH WHEEL ENABLED';
      }).catch(()=>{$('motionStatus').textContent='TILT UNAVAILABLE · TOUCH WHEEL ENABLED';});
    }catch{$('motionStatus').textContent='TILT UNAVAILABLE · TOUCH WHEEL ENABLED';}
  }
}
function togglePause(trigger={source:'unknown'}){if(!state.started)return;lastPauseAction={at:performance.now(),source:String(trigger.source||'unknown'),trusted:trigger.trusted??null,detail:Number(trigger.detail)||0,pointerType:trigger.pointerType||'unknown',key:trigger.key||null,targetId:trigger.targetId||'',targetTag:trigger.targetTag||''};setDrivingSession(false,'paused');frameClearHeldControls();state.throttle=0;state.brake=false;state.reverse=false;state.handbrake=false;state.boostRequested=false;frameClearBoostRequest();
  const track=$('pauseTrackName');if(track)track.textContent=ACTIVE_MAPS[activeMapId].name.toUpperCase();
  const lap=$('pauseLap');if(lap)lap.textContent=Math.min(state.lap,3)+' / 3';
  const timer=$('pauseRaceTime');if(timer)timer.textContent=formatTime(state.raceTime);
  $('pauseDiscoveriesBtn')?.classList.toggle('hidden',activeGameMode!=='openWorld');
  $('pausePanel').classList.remove('hidden');
}
function resume(){v8EngineAudio.unlock();gameSfx.unlock();setDrivingSession(true,'resume');$('pausePanel').classList.add('hidden');}
let driftSmoke=null,smokeClock=0,tireSpray=null,roadRippleState=null;
const smokePoolSize=48;
function createDriftSparks(){
  if(!scene)return;
  const material=new THREE.MeshBasicMaterial({color:0xff8a32,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending});
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,sparkCapacity);
  mesh.name='pooled-drift-wheel-sparks';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const particles=Array.from({length:sparkCapacity},()=>({life:1,maxLife:.28,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,length:.12}));
  for(let i=0;i<sparkCapacity;i++){sparkTransform.scale.set(0,0,0);sparkTransform.updateMatrix();mesh.setMatrixAt(i,sparkTransform.matrix);}
  mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);driftSparks={mesh,particles,index:0};
}
function emitDriftSpark(sim,side,speed){
  if(!driftSparks)return;
  const p=driftSparks.particles[driftSparks.index++%sparkCapacity],c=Math.cos(sim.yaw),sn=Math.sin(sim.yaw);
  p.x=sim.x+c*(side*.48)+sn*(-.72);p.y=.045;p.z=sim.z-sn*(side*.48)+c*(-.72);
  p.vx=(Math.random()-.5)*1.8-sn*(.25+speed*.018);
  p.vz=(Math.random()-.5)*1.8-c*(.25+speed*.018);
  p.vy=.45+Math.random()*1.1;p.life=0;p.maxLife=.2+Math.random()*.2;p.yaw=sim.yaw+(Math.random()-.5)*.7;p.length=.08+Math.random()*.12;
}
function updateDriftSparks(dt,sim,active,slip,speed){
  if(!driftSparks)return;
  if(active&&speed>6&&slip>.3){
    sparkClock+=dt;
    while(sparkClock>=.085){sparkClock-=.085;emitDriftSpark(sim,-1,speed);emitDriftSpark(sim,1,speed);}
  }else sparkClock=0;
  driftSparks.particles.forEach((p,i)=>{
    if(p.life<p.maxLife&&p.maxLife>0){
      p.life+=dt;p.x+=p.vx*dt;p.y=Math.max(.018,p.y+p.vy*dt);p.z+=p.vz*dt;
      p.vy-=4.8*dt;p.vx*=Math.exp(-1.1*dt);p.vz*=Math.exp(-1.1*dt);
    }
    const fade=p.life<p.maxLife?1-p.life/p.maxLife:0;
    sparkTransform.position.set(p.x,p.y,p.z);sparkTransform.rotation.set(0,p.yaw,0);
    sparkTransform.scale.set(fade>0?.018*fade:0,fade>0?.018*fade:0,fade>0?p.length*fade:0);
    sparkTransform.updateMatrix();driftSparks.mesh.setMatrixAt(i,sparkTransform.matrix);
  });
  driftSparks.mesh.instanceMatrix.needsUpdate=true;
}
function createOpenWorldTireSpray(){
 if(!scene)return;
 const state=createOpenWorldTireSprayState({capacity:64,seed:Object.keys(ACTIVE_MAPS).indexOf(activeMapId)+2701});
 const positions=new Float32Array(state.capacity*3),colors=new Float32Array(state.capacity*3);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage));
 const spriteCanvas=document.createElement('canvas');spriteCanvas.width=64;spriteCanvas.height=64;
 const spriteContext=spriteCanvas.getContext('2d');
 const spriteGradient=spriteContext.createRadialGradient(32,32,2,32,32,31);
 spriteGradient.addColorStop(0,'rgba(255,255,255,1)');
 spriteGradient.addColorStop(.42,'rgba(255,255,255,.82)');
 spriteGradient.addColorStop(.78,'rgba(255,255,255,.2)');
 spriteGradient.addColorStop(1,'rgba(255,255,255,0)');
 spriteContext.fillStyle=spriteGradient;spriteContext.fillRect(0,0,64,64);
 const spriteTexture=new THREE.CanvasTexture(spriteCanvas);spriteTexture.generateMipmaps=false;
 spriteTexture.minFilter=THREE.LinearFilter;spriteTexture.magFilter=THREE.LinearFilter;
 const material=new THREE.PointsMaterial({map:spriteTexture,color:0xffffff,size:.24,sizeAttenuation:true,vertexColors:true,transparent:true,alphaTest:.015,opacity:.56,depthWrite:false});
 const points=new THREE.Points(geometry,material);points.name='pooled-weather-driven-four-wheel-tire-spray';points.frustumCulled=false;points.renderOrder=3;scene.add(points);
 tireSpray={state,positions,colors,geometry,points};
}
function updateOpenWorldTireSpray(dt,sim){
 if(!tireSpray)return;
 const weather=getWorldEnvironmentState('weatherProfile')?sampleOpenWorldWeather(getWorldEnvironmentState('weatherProfile'),getWorldEnvironmentTime()):{wetness:0,rainIntensity:0,windX:0,windZ:0};
 stepOpenWorldTireSpray(tireSpray.state,dt,{x:sim?.x,z:sim?.z,yaw:sim?.yaw,speed:Math.abs(sim?.speed||0),wetness:weather.wetness,rainIntensity:weather.rainIntensity,windX:weather.windX,windZ:weather.windZ,terrainHeightAt:sampleOpenWorldGroundHeight});
 const {positions,colors,geometry,state:pool}=tireSpray;
 for(let i=0;i<pool.capacity;i++){
  const particle=pool.particles[i],offset=i*3,fade=particle.fade;
  positions[offset]=fade>0?particle.x:0;positions[offset+1]=fade>0?particle.y:-100;positions[offset+2]=fade>0?particle.z:0;
  colors[offset]=.58*fade;colors[offset+1]=.72*fade;colors[offset+2]=.8*fade;
 }
 geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;
}
function updateOpenWorldRoadRipples(dt,sim){
 if(!roadRippleState)roadRippleState=createOpenWorldRoadRippleState({capacity:8});
 const weather=getWorldEnvironmentState('weatherProfile')?sampleOpenWorldWeather(getWorldEnvironmentState('weatherProfile'),getWorldEnvironmentTime()):{wetness:0,rainIntensity:0};
 stepOpenWorldRoadRipples(roadRippleState,dt,{x:sim?.x,z:sim?.z,yaw:sim?.yaw,speed:Math.abs(sim?.speed||0),wetness:weather.wetness,rainIntensity:weather.rainIntensity});
 for(const material of getWorldEnvironmentState('roadWetnessMaterials')??[]){
  const events=material.userData.roadWetnessUniforms?.uRoadRippleEvents?.value;
  if(!events)continue;
  for(let i=0;i<events.length;i++){
   const event=roadRippleState.events[i],vector=events[i];
   vector.set(event.x,event.z,event.age,event.intensity);
  }
 }
}
function createDriftSmoke(){
  if(!scene)return;
  const geometry=new THREE.BufferGeometry();
  const positions=new Float32Array(smokePoolSize*3),colors=new Float32Array(smokePoolSize*3);
  const ages=new Float32Array(smokePoolSize),seeds=new Float32Array(smokePoolSize),scales=new Float32Array(smokePoolSize);
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aSmokeAge',new THREE.BufferAttribute(ages,1).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aSmokeSeed',new THREE.BufferAttribute(seeds,1).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aSmokeScale',new THREE.BufferAttribute(scales,1).setUsage(THREE.DynamicDrawUsage));
  const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=64;
  const smokeContext=smokeCanvas.getContext('2d');
  const smokeGradient=smokeContext.createRadialGradient(32,32,3,32,32,31);
  smokeGradient.addColorStop(0,'rgba(255,255,255,.88)');
  smokeGradient.addColorStop(.38,'rgba(255,255,255,.68)');
  smokeGradient.addColorStop(.72,'rgba(255,255,255,.24)');
  smokeGradient.addColorStop(1,'rgba(255,255,255,0)');
  smokeContext.fillStyle=smokeGradient;smokeContext.fillRect(0,0,64,64);
  const smokeTexture=new THREE.CanvasTexture(smokeCanvas);smokeTexture.generateMipmaps=false;
  smokeTexture.minFilter=THREE.LinearFilter;smokeTexture.magFilter=THREE.LinearFilter;
  const material=new THREE.PointsMaterial({map:smokeTexture,size:.34,sizeAttenuation:true,vertexColors:true,transparent:true,alphaTest:.012,opacity:.38,depthWrite:false,blending:THREE.NormalBlending});
  if(pcGraphicsDevice)configurePCVolumetricSmoke(material,pcGraphicsProfile);else if(mobileGraphics)configureMobileVolumetricSmoke(material,mobilePerformanceState.qualityTier);
  const points=new THREE.Points(geometry,material);points.name='pooled-drift-tyre-smoke';points.frustumCulled=false;scene.add(points);
  driftSmoke={geometry,points,material,smokeTexture,positions,colors,ages,seeds,scales,particles:Array.from({length:smokePoolSize},()=>({life:0,maxLife:1.25,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.34,g:.36,b:.38,seed:Math.random(),size:1}))};
  smokeClock=0;
}
function emitDriftSmoke(x,z,yaw,side,speed,wetness=0){
  if(!driftSmoke)return;
  const p=driftSmoke.particles[emitDriftSmoke.index++%smokePoolSize];
  const c=Math.cos(yaw),sn=Math.sin(yaw),localX=side*.56,localZ=-.7;
  p.x=x+c*localX+sn*localZ;p.y=.12;p.z=z-sn*localX+c*localZ;
  const fx=sampleOpenWorldDriftFx(surfaceAt(p.x,p.z),{wetness});
  p.r=fx.color[0];p.g=fx.color[1];p.b=fx.color[2];p.maxLife=fx.lifetime;
  p.seed=Math.random();p.size=THREE.MathUtils.clamp(.9+speed*.008+fx.spread*.2,.9,2.1);
  p.vx=-sn*(.25+speed*.035)+(Math.random()-.5)*fx.spread;
  p.vz=-c*(.25+speed*.035)+(Math.random()-.5)*fx.spread;
  p.vy=fx.lift+Math.random()*.24;p.life=.001;
}
emitDriftSmoke.index=0;
function updateDriftSmoke(dt,sim){
  if(!driftSmoke)return;
  const slip=Math.abs(sim?.slipAngle||0),speed=Math.abs(sim?.speed||0);
  const active=state.started&&speed>3&&slip>.16&&(!!sim?.drifting||state.handbrake||state.clutchKick||slip>.28);
  const wetness=getWorldEnvironmentState('weatherProfile')?sampleOpenWorldWeather(getWorldEnvironmentState('weatherProfile'),getWorldEnvironmentTime()).wetness:0;
  const driftSurfaceFx=sampleOpenWorldDriftFx(surfaceAt(sim?.x||0,sim?.z||0),{wetness});
  if(active){
    smokeClock+=dt;
    const interval=THREE.MathUtils.lerp(.09,.035,THREE.MathUtils.clamp((slip-.16)/.65,0,1))*driftSurfaceFx.emissionInterval;
    while(smokeClock>=interval){smokeClock-=interval;emitDriftSmoke(sim.x,sim.z,sim.yaw,-1,speed,wetness);emitDriftSmoke(sim.x,sim.z,sim.yaw,1,speed,wetness);}
  }else smokeClock=0;
  const pos=driftSmoke.positions,col=driftSmoke.colors,age=driftSmoke.ages,seed=driftSmoke.seeds,size=driftSmoke.scales;
  driftSmoke.particles.forEach((p,i)=>{
    if(p.life>0){
      p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      p.vx*=Math.exp(-1.5*dt);p.vz*=Math.exp(-1.5*dt);p.vy+=.18*dt;
      if(p.life>p.maxLife)p.life=0;
    }
    const fade=p.life>0?Math.min(1,p.life*5)*(1-p.life/p.maxLife):0;
    const normalizedAge=p.life>0?THREE.MathUtils.clamp(p.life/p.maxLife,0,1):1;
    pos[i*3]=p.life>0?p.x:0;pos[i*3+1]=p.life>0?p.y:-100;pos[i*3+2]=p.life>0?p.z:0;
    age[i]=normalizedAge;seed[i]=p.seed;size[i]=p.life>0?p.size*(.85+normalizedAge*1.45):0;
    const intensity=.55+fade*.45;
    col[i*3]=p.r*intensity;col[i*3+1]=p.g*intensity;col[i*3+2]=p.b*intensity;
  });
  driftSmoke.geometry.attributes.position.needsUpdate=true;
  driftSmoke.geometry.attributes.color.needsUpdate=true;
  driftSmoke.geometry.attributes.aSmokeAge.needsUpdate=true;
  driftSmoke.geometry.attributes.aSmokeSeed.needsUpdate=true;
  driftSmoke.geometry.attributes.aSmokeScale.needsUpdate=true;
  if(pcGraphicsDevice)updatePCVolumetricSmoke(driftSmoke.material,{profile:pcGraphicsProfile,lightDirection:foliageSunDirection,lightIntensity:getLeafSunTransmissionIntensity(getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??3.4)});else if(mobileGraphics)updateMobileVolumetricSmoke(driftSmoke.material,{qualityTier:mobilePerformanceState.qualityTier,lightIntensity:getLeafSunTransmissionIntensity(getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??3.4)});
  updateDriftSparks(dt,sim,active,slip,speed);
}
let exhaustShiftPulse=0,lastExhaustGear=state.gear,exhaustFxClock=0;
function updateExhaustEffects(dt,sim){
  if(state.gear!==lastExhaustGear&&state.started&&Math.abs(sim?.speed||0)>1){
    exhaustShiftPulse=.16;lastExhaustGear=state.gear;
  }
  exhaustShiftPulse=Math.max(0,exhaustShiftPulse-dt);exhaustFxClock+=dt;
  const active=state.started&&(state.boostActive||exhaustShiftPulse>0);
  const flames=car?.userData?.exhaustFlames||[];
  flames.forEach(({flame,core,phase})=>{
    flame.visible=active;core.visible=active;
    if(active){
      const boost=state.boostActive?1:.45,pulse=.78+.22*Math.sin(exhaustFxClock*42+phase);
      const intensity=boost*pulse+(exhaustShiftPulse>0?.35:0);
      flame.scale.setScalar(intensity);core.scale.setScalar(intensity*.82);
      flame.material.opacity=state.boostActive?.82:.48;core.material.opacity=state.boostActive?.92:.55;
    }
  });
}
let impactShake=0,impactFlash=0,lastImpactCount=0;
// bind() owns the live input closures; publish safe module-scope hooks for frame() and pause.
let frameSyncInputs=()=>{},frameClearHeldControls=()=>{},frameClearBoostRequest=()=>{};
function showToast(message){
  if(typeof document==='undefined')return;
  let el=document.getElementById('gameToast');
  if(!el){el=document.createElement('div');el.id='gameToast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:40;padding:8px 14px;border-radius:8px;background:#141516e8;color:#f0d19a;font:800 11px Arial,sans-serif;letter-spacing:.08em;pointer-events:none;opacity:0;transition:opacity .15s';document.body.appendChild(el);}
  el.textContent=String(message||'');el.style.opacity='1';
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>{el.style.opacity='0';},1400);
}
function setPCGraphicsMode(mode){
  pcGraphicsMode=normalizePCGraphicsMode(mode);
  pcGraphicsProfile=getPCGraphicsProfile(pcGraphicsMode,{hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory});
  try{localStorage.setItem('macro-drift.pc-graphics.v1',pcGraphicsMode);}catch{}
  const control=$('pcGraphicsMode');if(control)control.value=pcGraphicsMode;
  if(pcGraphicsDevice&&renderer)applyPCGraphicsProfile(renderer,null,pcGraphicsProfile,devicePixelRatio||1);if(pcGraphicsDevice&&renderer){resetPCResolutionState(pcResolutionState,Math.min(devicePixelRatio||1,pcGraphicsProfile.maxPixelRatio));pcAppliedResolutionScale=1;}if(pcGraphicsDevice)getWorldEnvironmentState('pcCascadedShadowState')?.setProfile(pcGraphicsProfile);if(pcGraphicsDevice){const shadowRig=getWorldEnvironmentState('shadowRig');if(shadowRig)shadowRig.fitState.elapsed=shadowRig.fitState.interval;}if(pcGraphicsDevice){pcVehicleReflectionProfile=getPCVehicleReflectionProfile(pcGraphicsProfile.id);const reflectionState=getWorldEnvironmentState('pcVehicleReflectionState');if(reflectionState?.scene)configurePCVehicleReflections(reflectionState,{THREE,renderer,scene,car,profile:pcVehicleReflectionProfile});}if(pcGraphicsDevice&&getWorldEnvironmentState('weatherProfile')&&scene&&camera){const cloudState=getWorldEnvironmentState('pcCloudState');if(cloudState)cloudState.setProfile(pcGraphicsProfile.id);else setWorldEnvironmentState('pcCloudState',createPCVolumetricClouds(THREE,scene,camera,{profile:pcGraphicsProfile.id}));}
  if(pcGraphicsDevice&&car)applyPCMetallicFlakes(car,pcGraphicsProfile);
  if(pcGraphicsDevice&&scene)applyPCTextureFiltering(renderer,scene,pcGraphicsProfile);
  if(pcGraphicsDevice&&scene)applyPCParallaxOcclusion(scene,pcGraphicsProfile);
  if(pcGraphicsDevice&&driftSmoke?.material)updatePCVolumetricSmoke(driftSmoke.material,{profile:pcGraphicsProfile,lightDirection:foliageSunDirection,lightIntensity:getLeafSunTransmissionIntensity(getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??3.4)});
  showToast('PC GRAPHICS · '+pcGraphicsProfile.label.toUpperCase());
}
function bind(){
  if($('pcGraphicsMode')){$('pcGraphicsMode').closest('.setting-row').hidden=!pcGraphicsDevice;$('pcGraphicsMode').value=pcGraphicsMode;$('pcGraphicsMode').addEventListener('change',event=>setPCGraphicsMode(event.currentTarget.value));}
  $('openGarageStudio').addEventListener('click',openGarageStudio);
  $('garageBackBtn').addEventListener('click',closeGarageStudio);
  // Launch controls are bound independently before optional UI setup can fail.
  document.querySelectorAll('[data-game-mode]').forEach(button=>button.addEventListener('click',()=>setGameMode(button.dataset.gameMode)));
  $('garageCollapseBtn').addEventListener('click',()=>{$('garageTuningPanel').classList.add('collapsed');$('garageExpandBtn').classList.remove('hidden');});
  $('garageExpandBtn').addEventListener('click',()=>{$('garageTuningPanel').classList.remove('collapsed');$('garageExpandBtn').classList.add('hidden');});
  document.querySelectorAll('[data-tune-tab]').forEach(button=>button.addEventListener('click',()=>setGarageTuneTab(button.dataset.tuneTab)));
  document.querySelectorAll('[data-tread-pattern]').forEach(button=>button.addEventListener('click',()=>setTireTreadPattern(button.dataset.treadPattern)));
  $('garageFrontPressure')?.addEventListener('input',event=>setTirePressureSetup('front',event.currentTarget.value));
  $('garageRearPressure')?.addEventListener('input',event=>setTirePressureSetup('rear',event.currentTarget.value));
  document.querySelectorAll('[data-tire-service]').forEach(button=>button.addEventListener('click',()=>serviceTires(button.dataset.tireService)));
  document.querySelectorAll('[data-garage-view]').forEach(button=>button.addEventListener('click',()=>{garageView=button.dataset.garageView;syncGarageStats();document.querySelectorAll('[data-garage-view]').forEach(item=>item.classList.toggle('active',item===button));}));
  $('garagePhotoBtn').addEventListener('click',()=>{$('garageStudio').classList.toggle('photo-mode');$('garagePhotoBtn').classList.toggle('active');});
  $('garageOptionsBtn').addEventListener('click',()=>{closeGarageStudio();showMenuTab('settings');});

  document.querySelectorAll('[data-menu-tab]').forEach(button=>button.addEventListener('click',()=>showMenuTab(button.dataset.menuTab)));
  document.querySelectorAll('[data-open-tab]').forEach(button=>button.addEventListener('click',()=>showMenuTab(button.dataset.openTab)));
  // Launch controls are bound independently before optional UI setup can fail.
  $('engineAudioToggle')?.addEventListener('click',()=>{engineAudioEnabled=!engineAudioEnabled;saveEngineAudioPreferences();});
  $('engineAudioVolume')?.addEventListener('input',event=>{engineAudioVolume=THREE.MathUtils.clamp(Number(event.currentTarget.value)||0,0,1);saveEngineAudioPreferences();});
  syncEngineAudioControls();
  document.querySelectorAll('[data-hud-option]').forEach(input=>input.addEventListener('change',()=>setHudOption(input.dataset.hudOption,input.checked)));
  $('hudResetBtn').addEventListener('click',()=>{hudOptions={...HUD_OPTION_DEFAULTS};try{localStorage.removeItem('macro-drift.hud-options.v1');}catch{}applyHudOptions();});
  $('runDriveDiagnosticsBtn')?.addEventListener('click',()=>{
    const output=$('driveDiagnosticsResult');if(!output)return;
    output.textContent='RUNNING ISOLATED ENGINE TEST…';
    try{
      const probe=new MacroDriftEngine(engine.config);
      const bounds={...WORLD_PHYSICS_BOUNDS};
      const forward=readDriveStick(0,-42);
      const forwardControls=composeGestureControls({leftJoystick:forward});
      probe.reset({x:0,z:0,yaw:-Math.PI/2});
      for(let i=0;i<180;i++)probe.step(1/60,{throttle:forwardControls.throttle,brake:forwardControls.brake,reverse:forwardControls.reverse,steer:forwardControls.steer,autoSequential:true},bounds);
      const forwardDistance=Math.hypot(probe.x,probe.z);
      const forwardPass=forwardDistance>2&&probe.speed>1;
      const reverse=readDriveStick(0,42),reverseControls=composeGestureControls({leftJoystick:reverse});
      probe.reset({x:0,z:0,yaw:-Math.PI/2});
      for(let i=0;i<120;i++)probe.step(1/60,{throttle:reverseControls.throttle,brake:reverseControls.brake,reverse:reverseControls.reverse,steer:reverseControls.steer,autoSequential:true},bounds);
      const reversePass=reverseControls.reverse&&probe.x>1&&probe.speed>1;
      const turning=readDriveStick(-42,-42),turnControls=composeGestureControls({leftJoystick:turning});
      probe.reset({x:0,z:0,yaw:-Math.PI/2});
      for(let i=0;i<120;i++)probe.step(1/60,{throttle:turnControls.throttle,brake:turnControls.brake,reverse:turnControls.reverse,steer:turnControls.steer,autoSequential:true},bounds);
      const steeringPass=Math.abs(probe.yaw+Math.PI/2)>.1;
      const driftControls=composeGestureControls({rightDriftGesture:{active:true,drift:1}});
      const driftPass=driftControls.handbrake&&driftControls.steer===0;
      const checks=[['FORWARD',forwardPass],['REVERSE',reversePass],['STEERING',steeringPass],['RIGHT-PULL DRIFT',driftPass]];
      const passed=checks.filter(([,ok])=>ok).length;
      output.textContent=checks.map(([name,ok])=>(ok?'✓ ':'✕ ')+name).join('  ·  ')+`  |  ${passed}/4 PASS · ${forwardDistance.toFixed(1)}m forward`;
      output.dataset.status=passed===4?'pass':'fail';
    }catch(error){output.textContent='TEST ERROR · '+(error?.message||'Unknown error');output.dataset.status='fail';}
  });
  const runtimeReport=()=>{const snap=window.__macroDriftRuntime?.snapshot?.();if(!snap)throw new Error('Runtime snapshot API unavailable');const now=performance.now();return {capturedAt:new Date().toISOString(),...selectRuntimeRepairDiagnostics(snap),startup:snap.startup,menuExit:snap.lastMenuExitAction,pauseAction:lastPauseAction,renderDiagnostics:snap.renderDiagnostics||null,sessionTransitions:snap.sessionTransitions,session:{started:snap.started,paused:snap.paused,status:snap.started?(snap.lastPhysicsStepAt&&now-snap.lastPhysicsStepAt<1000?'LIVE':'STALLED'):'IDLE',reason:snap.sessionReason,transitionAgeMs:Math.round(now-snap.sessionChangedAt),frames:snap.frames,physicsSteps:snap.physicsSteps,frameAgeMs:snap.lastFrameAt?Math.round(now-snap.lastFrameAt):null,physicsAgeMs:snap.lastPhysicsStepAt?Math.round(now-snap.lastPhysicsStepAt):null},input:{lastEvent:snap.lastInputEvent,lastInputAgeMs:snap.lastInputAt?Math.round(now-snap.lastInputAt):null,stick:snap.stick,throttle:snap.throttle,brake:snap.brake,reverse:snap.reverse,steer:snap.steer,handbrake:snap.handbrake,boostRequested:snap.boostRequested},vehicle:{speed:snap.speed,speedKmh:snap.speedKmh,boostCharge:snap.boostCharge,boostActive:snap.boostActive,engine:snap.engine,renderedCar:snap.car},error:snap.lastRuntimeError,errorStack:snap.lastRuntimeErrorStack};};
  const renderRuntimeReport=()=>{const report=runtimeReport();const output=$('runtimeDiagnosticsReport');const health=$('runtimeHealth');if(output)output.textContent=JSON.stringify(report,null,2);if(health){const active=report.session.status==='LIVE';const stalled=report.session.status==='STALLED';health.textContent=report.error?'ERROR':stalled?'PHYSICS STALLED':active?'LIVE':'IDLE · MENU';health.dataset.status=report.error?'fail':stalled?'warn':active?'pass':'idle';}return report;};

  const copyDiagnosticsPacket=async(packet)=>{const output=$('runtimeDiagnosticsReport');try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(packet);$('diagnosticsManualCopy')?.remove();return true;}}catch{}let field=$('diagnosticsManualCopy');if(!field){field=document.createElement('textarea');field.id='diagnosticsManualCopy';field.readOnly=true;field.setAttribute('aria-label','Diagnostics report for manual copying');field.style.cssText='display:block;box-sizing:border-box;width:100%;min-height:220px;margin-top:12px;padding:12px;border:1px solid #d18b45;border-radius:8px;background:#111;color:#fff;font:12px/1.45 monospace;white-space:pre;user-select:text;-webkit-user-select:text;';(output?.parentElement||$('runtimeHealth')?.parentElement||document.body).append(field);}field.value=packet;field.focus();field.select();field.setSelectionRange(0,field.value.length);try{if(document.execCommand('copy')){field.remove();return true;}}catch{}field.focus();field.setSelectionRange(0,field.value.length);return false;};
  $('copyDriveDiagnosticsBtn')?.addEventListener('click',async()=>{try{const test=$('driveDiagnosticsResult')?.textContent||'NO DRIVE TEST RUN YET';const packet='MACRO DRIFT DRIVE TEST RESULTS\n'+test+'\n\nLIVE SESSION\n'+JSON.stringify(runtimeReport(),null,2);const copied=await copyDiagnosticsPacket(packet);$('runtimeHealth').textContent=copied?'TEST RESULTS COPIED':'SELECT TEXT BELOW · PRESS AND HOLD TO COPY';}catch(error){showToast('COPY FAILED · '+(error?.message||'DIAGNOSTICS UNAVAILABLE'));}});
  $('refreshRuntimeDiagnosticsBtn')?.addEventListener('click',()=>{try{renderRuntimeReport();}catch(error){$('runtimeDiagnosticsReport').textContent='SNAPSHOT ERROR · '+(error?.message||String(error));}});
  $('copyRuntimeDiagnosticsBtn')?.addEventListener('click',async()=>{try{const report=renderRuntimeReport();const packet='MACRO DRIFT LIVE REPAIR PACKET\n'+JSON.stringify(report,null,2);const copied=await copyDiagnosticsPacket(packet);$('runtimeHealth').textContent=copied?'COPIED':'SELECT TEXT BELOW · PRESS AND HOLD TO COPY';}catch(error){$('runtimeHealth').textContent='REPORT ERROR · '+(error?.message||String(error));}});
  $('exportRuntimeDiagnosticsBtn')?.addEventListener('click',()=>{try{const report=renderRuntimeReport();const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='macro-drift-runtime-repair-packet.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(error){$('runtimeDiagnosticsReport').textContent='EXPORT ERROR · '+(error?.message||String(error));}});
  applyHudOptions();
  setGameMode(activeGameMode);
  const sensitivity=$('steeringSensitivity'),sensitivityValue=$('steeringSensitivityValue');
  const syncSensitivity=()=>{if(sensitivity)sensitivity.value=String(steeringSensitivity);if(sensitivityValue)sensitivityValue.textContent=Math.round(steeringSensitivity*100)+'%';};
  sensitivity?.addEventListener('input',()=>{steeringSensitivity=THREE.MathUtils.clamp(Number(sensitivity.value)||.78,.35,1);persistPreferences({steeringSensitivity});syncSensitivity();});syncSensitivity();
  $('menuBtn').addEventListener('pointerdown',event=>{lastMenuPointerType=event.pointerType||'unknown';});
  $('menuBtn').addEventListener('click',event=>{if(!event.isTrusted){event.preventDefault();event.stopImmediatePropagation();lastMenuExitAction={at:performance.now(),trusted:false,detail:Number(event.detail)||0,pointerType:lastMenuPointerType,targetId:event.target?.id||'',targetTag:event.target?.tagName||'',x:Number(event.clientX)||0,y:Number(event.clientY)||0,blocked:true};return;}lastMenuExitAction={at:performance.now(),trusted:Boolean(event.isTrusted),detail:Number(event.detail)||0,pointerType:lastMenuPointerType,targetId:event.target?.id||'',targetTag:event.target?.tagName||'',x:Number(event.clientX)||0,y:Number(event.clientY)||0};menuReturnToRace=state.started;setDrivingSession(false,'menu');clearHeldControls();$('hud').classList.add('hidden');$('pausePanel').classList.add('hidden');$('menu').classList.remove('hidden');$('garageStudio').classList.add('hidden');$('welcomePanel').classList.add('hidden');$('mapSelectionPanel').classList.remove('hidden');$('menuResumeBtn').classList.toggle('hidden',!menuReturnToRace);showMenuTab('maps');});
  $('menuResumeBtn').addEventListener('click',()=>{if(!menuReturnToRace)return;if(builtWorldMapId!==activeMapId){$('menu').classList.add('hidden');launchSelectedGame();return;}$('menu').classList.add('hidden');$('hud').classList.remove('hidden');$('pausePanel').classList.add('hidden');setDrivingSession(true,'menu-resume');menuReturnToRace=false;});

  document.querySelectorAll('[data-vehicle]').forEach(button=>button.addEventListener('click',()=>selectVehicle(button.dataset.vehicle)));
  document.querySelectorAll('[data-live-car]').forEach(button=>button.addEventListener('click',()=>selectVehicle(button.dataset.liveCar)));
  for(const key of ['wheelDiam','offset','rideHeight','frontCamber','rearCamber']){
    $('mod-'+key)?.addEventListener('input',event=>{activeBuild[key]=Number(event.target.value);applyModificationBuild();});
  }
  for(const category of ['bodyKit','engine','frontAero','rearWing','exhaust','tires','wheels','suspension','brakes','finish','rollCage']){
    $('mod-'+category)?.addEventListener('change',event=>{const previous=activeBuild[category];activeBuild[category]=event.target.value;applyModificationBuild();if(category==='tires'&&previous!==event.target.value){engine.serviceTires();savedTireConditions[selectedVehicleId]=[...engine.tireCondition];savedTireTemperatures[selectedVehicleId]=[...engine.tireTemperature];saveGarageProgress();}trackGameEvent('garage_modification_changed',{vehicle_id:selectedVehicleId,modification_category:category,modification_id:event.target.value});});
  }
  // Map cards are bound by bindCriticalMapSelection before optional UI setup.
  document.querySelectorAll('[data-race-camera]').forEach(button=>button.addEventListener('click',()=>setRaceCameraMode(button.dataset.raceCamera)));
  $('raceCameraPill')?.addEventListener('click',()=>setRaceCameraMode(CAMERA_IDS[(CAMERA_IDS.indexOf(raceCameraMode)+1)%CAMERA_IDS.length]));

  $('pauseBtn').addEventListener('pointerdown',event=>{lastPausePointerType=event.pointerType||'unknown';});$('pauseBtn').addEventListener('click',event=>{if(photoMode)setPhotoMode(false);togglePause({source:'pause-button',trusted:event.isTrusted,detail:event.detail,pointerType:lastPausePointerType,targetId:event.target?.id||'',targetTag:event.target?.tagName||''});});
  $('pauseDiscoveriesBtn')?.addEventListener('click',()=>{renderOpenWorldDiscoveryJournal();$('pausePanel').classList.add('hidden');$('discoveryJournalPanel').classList.remove('hidden');});
  $('closeDiscoveryJournalBtn')?.addEventListener('click',()=>{$('discoveryJournalPanel').classList.add('hidden');$('pausePanel').classList.remove('hidden');});
  $('resumeBtn').addEventListener('click',resume);
  $('pauseSettingsBtn').addEventListener('click',()=>{menuReturnToRace=true;clearHeldControls();$('pausePanel').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');$('garageStudio').classList.add('hidden');$('welcomePanel').classList.add('hidden');$('mapSelectionPanel').classList.remove('hidden');$('menuResumeBtn').classList.remove('hidden');showMenuTab('settings');});
  $('pauseGarageBtn').addEventListener('click',()=>{$('pausePanel').classList.add('hidden');$('menuBtn').click();});

  $('restartBtn').addEventListener('click',()=>{clearHeldControls();resetRaceProgress();$('finishPanel').classList.add('hidden');resetCar();resume();window.dispatchEvent(new CustomEvent('macrodrift:restart'));});
  $('stageAgainBtn').addEventListener('click',()=>{clearHeldControls();resetRaceProgress();$('finishPanel').classList.add('hidden');resetCar();setDrivingSession(true,'restart');window.dispatchEvent(new CustomEvent('macrodrift:restart'));});
  $('recoverBtn').addEventListener('click',()=>{clearHeldControls();recoverCar();$('recoverBtn').textContent='RECOVERED';setTimeout(()=>{$('recoverBtn').textContent='RECOVER';},1100);});
  const touchHeld={throttle:0,brake:false,handbrake:false,boostRequested:false,reverse:false};
  const heldPointerReleases=[];
  const gesturePointers=new Map();
  let leftJoystick={throttle:0,brake:0,reverse:false,steer:0},rightDriftGesture={active:false,drift:0},driveStickPointer=null,driveTouchId=null;
  const gearPositions=[-1,0,1,2,3,4,5];
  const syncGearMode=()=>{
    const button=$('gearModeBtn');
    if(button){button.textContent=state.autoSequential?'AUTO-SEQ':'MANUAL';button.classList.toggle('active',state.autoSequential);button.setAttribute('aria-pressed',String(state.autoSequential));}
  };
  const shiftGear=direction=>{
    if(state.autoSequential){state.autoSequential=false;state.manualGear=engine.gear||1;showToast('MANUAL GEARBOX');}
    const index=gearPositions.indexOf(state.manualGear);
    state.manualGear=gearPositions[Math.max(0,Math.min(gearPositions.length-1,index+(direction>0?1:-1)))];
    state.neutral=state.manualGear===0;state.reverse=state.manualGear===-1;
    engine.gear=state.manualGear<1?1:state.manualGear;engine.shiftTimer=.16;engine.lastShift=direction>0?1:-1;
    syncGearMode();updateHud();
  };
  function clearHeldControls(){
    keys.clear();gesturePointers.clear();leftJoystick={throttle:0,brake:0,reverse:false,steer:0};rightDriftGesture={active:false,drift:0};
    for(const key of Object.keys(touchHeld))touchHeld[key]=key==='throttle'?0:false;
    state.throttle=0;state.brake=0;state.steer=0;state.reverse=false;state.handbrake=false;state.launchControl=false;state.clutchKick=false;state.driveStickInput={active:false,source:'—',x:0,y:0,throttle:0,reverse:false,steer:0};state.lookSide=0;state.lookBack=false;steeringPointer=null;
    for(const release of heldPointerReleases)release();syncInputs();
  }
  const syncInputs=()=>{
    const liveStick=state.driveStickInput;
    const stick=liveStick?.active&&(liveStick.throttle>.01||liveStick.reverse||Math.abs(liveStick.steer)>.01)?liveStick:leftJoystick;
    const controls=composeGestureControls({keys,leftJoystick:stick,rightDriftGesture,handbrakeHeld:touchHeld.handbrake,launchControl:state.launchControl,manualGear:state.manualGear,autoSequential:state.autoSequential,boostHeld:touchHeld.boostRequested});
    const pad=gamepadController.poll(state.speed);
    const merged=pad.active?{...controls,throttle:Math.max(controls.throttle,pad.throttle),brake:Math.max(controls.brake,pad.brake),steer:Math.abs(pad.steer)>Math.abs(controls.steer)?pad.steer:controls.steer,handbrake:controls.handbrake||pad.handbrake,boostRequested:controls.boostRequested||pad.boost,reverse:controls.reverse||pad.reverse}:controls;
    state.throttle=merged.throttle;state.brake=Math.max(merged.brake,touchHeld.brake?1:0);state.reverse=merged.reverse;state.neutral=merged.neutral;state.steer=merged.steer;state.handbrake=merged.handbrake;state.boostRequested=merged.boostRequested;state.clutchKick=controls.clutchKick;
  };
  frameSyncInputs=syncInputs;frameClearHeldControls=clearHeldControls;frameClearBoostRequest=()=>{touchHeld.boostRequested=false;$('boostBtn')?.classList.remove('engaged');};
  const releaseGesture=e=>{
    if(!e||e.pointerId===undefined||!gesturePointers.has(e.pointerId))return;const pointer=gesturePointers.get(e.pointerId);if(!pointer)return;gesturePointers.delete(e.pointerId);
    rightDriftGesture={active:false,drift:0};syncInputs();updateHud();
  };
  const gestureStart=e=>{
    if(e.pointerType!=='touch'||!state.started||state.paused||$('hud').classList.contains('hidden'))return;
    if(e.target.closest('button,a,input,select,textarea,[role="button"],#leftDriveStick'))return;
    const side=e.clientX<innerWidth*.5?'left':'right';if(side==='left'||[...gesturePointers.values()].some(p=>p.side===side))return;
    e.preventDefault();const record={side,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,lastT:performance.now()};gesturePointers.set(e.pointerId,record);try{$('hud').setPointerCapture?.(e.pointerId);}catch{}
    rightDriftGesture={active:false,drift:0};syncInputs();updateHud();
  };
  const gestureMove=e=>{
    const p=gesturePointers.get(e.pointerId);if(!p)return;e.preventDefault();
    const pullY=e.clientY-p.startY,drift=THREE.MathUtils.clamp((pullY-10)/44,0,1);rightDriftGesture={active:drift>.12,drift};
    p.lastX=e.clientX;p.lastY=e.clientY;p.lastT=performance.now();syncInputs();
  };
  $('hud').addEventListener('pointerdown',gestureStart,{passive:false});addEventListener('pointermove',gestureMove,{passive:false});addEventListener('pointerup',releaseGesture);addEventListener('pointercancel',releaseGesture);addEventListener('blur',()=>{for(const id of [...gesturePointers.keys()])releaseGesture({pointerId:id});});
  // leftDriftGesture removed: the right-side downward pull is the only gesture drift input.
  // Left 2D Joystick: Forward, Backward & Turning.
  const driveStick=$('leftDriveStick'),driveKnob=$('leftDriveKnob');
  if(driveStick){driveStick.style.touchAction='none';driveStick.style.pointerEvents='auto';}
  if(driveStick&&driveKnob){
    const maxTravel=42;
    const updateDriveStick=(clientX,clientY)=>{
      const rect=driveStick.getBoundingClientRect(),centerX=rect.left+rect.width*.5,centerY=rect.top+rect.height*.5;
      const input=readDriveStick(clientX-centerX,clientY-centerY,{maxTravel});
      driveKnob.style.transform=`translate3d(calc(-50% + ${input.x}px), calc(-50% + ${input.y}px), 0)`;
      leftJoystick={throttle:input.throttle,brake:input.brake,reverse:input.reverse,steer:input.steer};
      state.driveStickInput={active:true,source:typeof driveStickPointer==='string'?'TOUCH':'POINTER',x:input.x,y:input.y,throttle:input.throttle,reverse:input.reverse,steer:input.steer};
      lastInputEvent=state.driveStickInput.source+'_MOVE';lastInputAt=performance.now();
      driveStick.classList.toggle('engaged-fwd',input.throttle>0&&!input.reverse);driveStick.classList.toggle('engaged-rev',input.reverse);driveStick.classList.toggle('engaged-steer',Math.abs(input.steer)>.08);syncInputs();updateHud();
    };
    const resetDriveStick=()=>{
      driveStickPointer=null;driveTouchId=null;lastInputEvent='RELEASE';lastInputAt=performance.now();driveStick.classList.remove('engaged');leftJoystick={throttle:0,brake:0,reverse:false,steer:0};
      state.driveStickInput={active:false,source:'—',x:0,y:0,throttle:0,reverse:false,steer:0};
      driveKnob.style.transform='translate(-50%, -50%)';driveStick.classList.remove('engaged-fwd','engaged-rev','engaged-steer');syncInputs();updateHud();
    };
    const beginDriveStick=(x,y,token)=>{
      if(driveStickPointer!==null||!state.started||state.paused||$('hud').classList.contains('hidden'))return false;
      driveStickPointer=token;driveStick.classList.add('engaged');updateDriveStick(x,y);return true;
    };
    // Mouse/pen uses Pointer Events directly on the visible pad. Touch is handled
    // separately because iOS Safari can cancel pointer capture when the page has
    // competing window-level touch handlers.
    // Touch input is owned exclusively by touchstart/touchmove below. Do not
    // claim a touch in pointerdown: on iOS that prevents touchstart from saving
    // its identifier, so subsequent touchmove samples never reach the throttle.
    driveStick.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'||!beginDriveStick(e.clientX,e.clientY,e.pointerId))return;
      e.preventDefault();try{driveStick.setPointerCapture(e.pointerId);}catch{}
    },{passive:false});
    addEventListener('pointermove',e=>{if(typeof driveStickPointer==='number'&&e.pointerId===driveStickPointer)updateDriveStick(e.clientX,e.clientY);},{passive:false});
    const releaseDrivePointer=e=>{
      if(typeof driveStickPointer!=='number'||(e&&e.pointerId!==undefined&&e.pointerId!==driveStickPointer))return;
      resetDriveStick();
    };
    addEventListener('pointerup',releaseDrivePointer);addEventListener('pointercancel',releaseDrivePointer);
    driveStick.addEventListener('lostpointercapture',releaseDrivePointer);
    // iPhone/iPad: begin only when the actual joystick receives the touch;
    // keep the touch identifier until that same finger is released.
    addEventListener('touchstart',e=>{
      if(driveTouchId!==null||driveStickPointer!==null||!state.started||state.paused||$('hud').classList.contains('hidden'))return;
      const touch=e.changedTouches[0];if(!touch)return;
      const rect=driveStick.getBoundingClientRect(),path=e.composedPath?.()||[];
      const hit=path.includes(driveStick)||driveStick.contains(e.target)||(touch.clientX>=rect.left&&touch.clientX<=rect.right&&touch.clientY>=rect.top&&touch.clientY<=rect.bottom);
      if(!hit)return;
      driveTouchId=touch.identifier;driveStickPointer='touch:'+touch.identifier;lastInputEvent='TOUCH_START';lastInputAt=performance.now();
      driveStick.classList.add('engaged');updateDriveStick(touch.clientX,touch.clientY);e.preventDefault();
    },{capture:true,passive:false});
    addEventListener('touchmove',e=>{
      if(driveTouchId===null)return;
      const touch=[...e.touches,...e.changedTouches].find(item=>item.identifier===driveTouchId);
      if(touch){e.preventDefault();updateDriveStick(touch.clientX,touch.clientY);}
    },{capture:true,passive:false});
    const releaseDriveTouch=e=>{
      if(driveTouchId===null)return;
      if(e?.changedTouches&&![...e.changedTouches].some(t=>t.identifier===driveTouchId))return;
      resetDriveStick();
    };
    addEventListener('touchend',releaseDriveTouch,{passive:true});addEventListener('touchcancel',releaseDriveTouch,{passive:true});
    addEventListener('blur',()=>{if(driveStickPointer!==null)resetDriveStick();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&driveStickPointer!==null)resetDriveStick();});
    addEventListener('pagehide',()=>{if(driveStickPointer!==null)resetDriveStick();});
    heldPointerReleases.push(()=>{if(driveStickPointer!==null)resetDriveStick();});
  }
  const hold=(id,key,onVal,offVal)=>{
    const el=$(id);if(!el)return;let activePointer=null;
    const down=e=>{if(activePointer!==null)return;e.preventDefault();activePointer=e.pointerId;capturePointer(el,e.pointerId);touchHeld[key]=onVal;syncInputs();el.classList.add('engaged');updateHud();};
    const up=e=>{if(activePointer===null||(e&&e.pointerId!==activePointer))return;activePointer=null;touchHeld[key]=offVal;syncInputs();el.classList.remove('engaged');updateHud();};
    el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
    addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',()=>up());document.addEventListener('visibilitychange',()=>{if(document.hidden)up();});heldPointerReleases.push(()=>up());
  };
  hold('handbrakeBtn','handbrake',true,false);
  const toggleBoostRequest=()=>{touchHeld.boostRequested=!touchHeld.boostRequested;syncInputs();$('boostBtn').classList.toggle('engaged',touchHeld.boostRequested);updateHud();showToast(touchHeld.boostRequested?(state.charge>=5?'BOOST ARMED':'BOOST ARMED · CHARGING WHILE DRIVING'):'BOOST OFF');};
  // Pointer input is independent of the joystick's active pointer, so a second
  // finger can arm boost while the first continues to drive. Suppress the
  // synthetic click after pointerdown to avoid toggling twice on touch devices.
  // Capture boost presses before the HUD's gesture routing. This keeps a second
  // finger on BOOST independent from the joystick pointer and its pointer capture.
  document.addEventListener('pointerdown',e=>{if(!e.target?.closest?.('#boostBtn'))return;e.preventDefault();toggleBoostRequest();},{capture:true,passive:false});
  $('boostBtn').addEventListener('click',e=>{if(e.detail===0)toggleBoostRequest();});
  $('gearModeBtn').addEventListener('click',()=>{state.autoSequential=!state.autoSequential;if(state.autoSequential){state.manualGear=1;state.neutral=false;state.reverse=false;}else{state.manualGear=Math.max(1,engine.gear||1);}syncGearMode();syncInputs();showToast(state.autoSequential?'AUTO-SEQUENTIAL ON':'MANUAL · E/Q OR GEAR FLICKS');});
  const reverseButton=$('reverseBtn');
  bindPhotoMode();
  reverseButton?.addEventListener('click',()=>{const reverse=state.manualGear!==-1;state.autoSequential=false;state.manualGear=reverse?-1:1;state.neutral=false;engine.gear=1;syncGearMode();syncInputs();reverseButton.classList.toggle('engaged',reverse);reverseButton.setAttribute('aria-pressed',String(reverse));showToast(reverse?'REVERSE SELECTED · HOLD DRIVE TO BACK UP':'FORWARD SELECTED');});
  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    const target=e.target;
    if(photoMode){if(k==='escape'||k==='p'){e.preventDefault();setPhotoMode(false);return;}if(['w','a','s','d','q','e','shift'].includes(k)){e.preventDefault();photoMoveKeys.add(k);}return;}
    if(k==='p'&&!target?.isContentEditable&&!target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]')){setPhotoMode(true);return;}
    // Keep global driving shortcuts out of text, numeric, and accessibility editor fields.
    if(target?.isContentEditable||target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]'))return;
    if(k==='escape'&&!state.finished){if(state.started)togglePause({source:'escape-key',trusted:event.isTrusted,key:e.key,targetId:e.target?.id||'',targetTag:e.target?.tagName||''});else if(!$('menu').classList.contains('hidden'))return;else resume();return;}
    if(['arrowleft','arrowright',' '].includes(k))e.preventDefault();
    if(['e','shift'].includes(k)){if(!keys.has(k))shiftGear(1);keys.add(k);return;}
    if(['q','control'].includes(k)){if(!keys.has(k))shiftGear(-1);keys.add(k);return;}
    if(k==='f'&&!keys.has(k)){state.boostRequested=true;if(state.charge<5)showToast('DRIFT TO CHARGE BOOST');}
    if(k==='1'||k==='2'||k==='3'||k==='4'){setRaceCameraMode(CAMERA_IDS[Number(k)-1]);return;}
    if(k==='c'&&!keys.has(k)){setRaceCameraMode(CAMERA_IDS[(CAMERA_IDS.indexOf(raceCameraMode)+1)%CAMERA_IDS.length]);return;}
    keys.add(k);syncInputs();
  });
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();photoMoveKeys.delete(k);keys.delete(k);if(k==='f')state.boostRequested=false;syncInputs();});
  addEventListener('blur',()=>{keys.clear();photoMoveKeys.clear();photoDrag=null;syncInputs();state.steer=0;steeringPointer=null;});
  syncGearMode();
  $('steeringModeBtn').addEventListener('click',async()=>{
    steeringMode=steeringMode==='tilt'?'touch':'tilt';persistPreferences({steeringMode});state.steer=0;tiltZero=null;motionReady=false;
    if(steeringMode==='tilt'&&typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){try{await DeviceOrientationEvent.requestPermission();}catch{motionReady=false;}}
    $('steeringWheel').classList.remove('hidden');
    $('steeringModeBtn').textContent=steeringMode==='tilt'?'TOUCH WHEEL':'TILT STEER';
    $('motionStatus').textContent=steeringMode==='tilt'?'WAITING FOR GYROSCOPE · TOUCH WHEEL AVAILABLE':'TOUCH WHEEL ACTIVE';
  });
  setRaceCameraMode(raceCameraMode);
  document.querySelectorAll('[data-map]').forEach(button=>{const active=button.dataset.map===activeMapId;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-vehicle]').forEach(button=>{const active=button.dataset.vehicle===selectedVehicleId;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-live-car]').forEach(button=>{const active=button.dataset.liveCar===selectedVehicleId;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearHeldControls();});
  // Back-forward cache restores can resume a page with stale pointer/key state.
  // Reset controls on both lifecycle edges; this never changes the driving session.
  addEventListener('pagehide',()=>clearHeldControls());
  addEventListener('pageshow',()=>clearHeldControls());
  // Window blur can occur without a visibilitychange (for example, switching desktop windows).
  addEventListener('blur',()=>clearHeldControls());
  const resizeGameViewport=()=>{const viewport=getGameViewportSize();camera.aspect=viewport.width/viewport.height;camera.updateProjectionMatrix();getWorldEnvironmentState('pcCascadedShadowState')?.resize();renderer.setPixelRatio(pcGraphicsDevice?Math.min(devicePixelRatio||1,pcGraphicsProfile.maxPixelRatio):mobilePerformanceState.basePixelRatio*mobilePerformanceState.scale);renderer.setSize(viewport.width,viewport.height);getWorldEnvironmentState('pcComposerState')?.resize(viewport.width,viewport.height);};addEventListener('resize',resizeGameViewport);if(window.visualViewport){visualViewport.addEventListener('resize',resizeGameViewport);visualViewport.addEventListener('scroll',resizeGameViewport);}if(typeof ResizeObserver!=='undefined'){const viewportObserver=new ResizeObserver(resizeGameViewport);viewportObserver.observe($('game'));}
}
function drawRearMirror(){
  const canvas=$('rearMirror');if(!canvas||!car)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  const steerShift=THREE.MathUtils.clamp(-(state.steer||0)*22,-22,22),horizonY=h*.54;
  const sky=ctx.createLinearGradient(0,0,0,horizonY);sky.addColorStop(0,'#8ea3b5');sky.addColorStop(1,'#cfd5cc');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,horizonY);
  const road=ctx.createLinearGradient(0,horizonY,0,h);road.addColorStop(0,'#464946');road.addColorStop(1,'#242625');
  ctx.fillStyle=road;ctx.fillRect(0,horizonY,w,h-horizonY);
  const vanishX=w*.5+steerShift;
  ctx.fillStyle='#3a3d3b';ctx.beginPath();ctx.moveTo(vanishX-22,horizonY);ctx.lineTo(vanishX+22,horizonY);ctx.lineTo(w*.92,h);ctx.lineTo(w*.08,h);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(244,234,216,.55)';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(vanishX,horizonY+2);ctx.lineTo(w*.5,h);ctx.stroke();ctx.setLineDash([]);
  const trafficSamples=getWorldEnvironmentState('ambientTraffic')?.lastSamples??[];
  const contacts=collectRearMirrorContacts({playerX:engine.x,playerZ:engine.z,playerVx:engine.vx,playerVz:engine.vz,yaw:state.yaw,rivals:rivalDrivers,traffic:trafficSamples,maxDistance:110});
  for(const contact of contacts){
    const depth=Math.max(2.2,Math.abs(contact.behind)),scale=THREE.MathUtils.clamp(38/depth,.22,1.25);
    const x=THREE.MathUtils.clamp(vanishX-contact.lateral*(48/depth)*1.8,22,w-22),y=horizonY+(h-horizonY)*THREE.MathUtils.clamp(12/depth,.08,.76);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.fillStyle='#1f2326';ctx.beginPath();ctx.moveTo(-22,8);ctx.lineTo(-17,-6);ctx.lineTo(-10,-13);ctx.lineTo(10,-13);ctx.lineTo(17,-6);ctx.lineTo(22,8);ctx.closePath();ctx.fill();
    ctx.fillStyle='#a8bfc6';ctx.fillRect(-10,-10,20,6);ctx.fillStyle=contact.closing?'#ff654f':contact.accent;ctx.fillRect(-19,1,6,3);ctx.fillRect(13,1,6,3);ctx.restore();
  }
  const status=$('mirrorStatus'),closest=contacts[contacts.length-1];
  if(status)status.textContent=closest?`${closest.label} BEHIND · ${Math.round(Math.abs(closest.behind)*10)/10} M${closest.closing?' · CLOSING':''}`:'ROAD CLEAR';
  ctx.strokeStyle='rgba(244,234,216,.75)';ctx.lineWidth=4;ctx.strokeRect(2,2,w-4,h-4);
}
function drawTrackMap(){
  const canvas=$('trackMap');if(!canvas||!scene)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const size=240;if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size;}
  ctx.clearRect(0,0,size,size);ctx.fillStyle='rgba(15,14,12,.78)';ctx.fillRect(0,0,size,size);
  const map=ACTIVE_MAPS[activeMapId],extent=66,margin=18,scale=(size-margin*2)/(extent*2);
  const point=(x,z)=>({x:size/2+x*scale,y:size/2+z*scale});
  ctx.strokeStyle='rgba(245,224,190,.13)';ctx.lineWidth=1;
  for(let i=1;i<4;i++){const p=margin+i*(size-margin*2)/4;ctx.beginPath();ctx.moveTo(p,margin);ctx.lineTo(p,size-margin);ctx.moveTo(margin,p);ctx.lineTo(size-margin,p);ctx.stroke();}
  ctx.beginPath();map.route.forEach((p,i)=>{const q=point(p[0],p[1]);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});ctx.closePath();
  ctx.strokeStyle='rgba(226,207,174,.28)';ctx.lineWidth=map.laneWidth*scale+5;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  ctx.strokeStyle='#d8bd8e';ctx.lineWidth=2;ctx.stroke();
  const start=point(map.route[0][0],map.route[0][1]);ctx.fillStyle='#e6ad59';ctx.beginPath();ctx.arc(start.x,start.y,4,0,Math.PI*2);ctx.fill();
  const checkpoint=routeCheckpoints[state.checkpoint];if(checkpoint){const p=point(checkpoint.x,checkpoint.z);ctx.strokeStyle='#f5df9c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.stroke();}
  for(const rival of rivalDrivers){const p=point(rival.engine.x,rival.engine.z);ctx.fillStyle='#75b8db';ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();}
  const player=point(engine.x,engine.z);ctx.save();ctx.translate(player.x,player.y);ctx.rotate(-engine.yaw);
  ctx.fillStyle='#ef5942';ctx.strokeStyle='#fff0d9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle='rgba(245,232,211,.78)';ctx.font='9px monospace';ctx.fillText('TRACK RADAR',9,13);
}

function registerWeatherMaterial(material){
  if(!material||!material.color)return;
  getWorldEnvironmentState('weatherMaterials')?.push({material,baseColor:material.color.clone(),baseRoughness:Number.isFinite(material.roughness)?material.roughness:.9});
}
function registerOpenWorldRoadWetnessMaterial(material){
  if(!material||!material.isMeshStandardMaterial)return;
  const uniforms={uRoadWetness:{value:0},uRoadRoughness:{value:.86},uRoadReflection:{value:0},uRoadPuddleContrast:{value:0},uRoadNight:{value:0},uRoadRippleEvents:{value:Array.from({length:8},()=>new THREE.Vector4())}};
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    if(typeof previousCompile==='function')previousCompile(shader);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 vMacroRoadWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 macroRoadWorldPosition = modelMatrix * vec4(transformed, 1.0);\nvMacroRoadWorld = macroRoadWorldPosition.xyz;');
    shader.fragmentShader='varying vec3 vMacroRoadWorld;\nuniform float uRoadWetness;\nuniform float uRoadRoughness;\nuniform float uRoadReflection;\nuniform float uRoadPuddleContrast;\nuniform float uRoadNight;\nuniform vec4 uRoadRippleEvents[8];\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float macroRoadPattern = 0.5 + 0.5 * sin(vMacroRoadWorld.x * 0.19 + sin(vMacroRoadWorld.z * 0.13) * 1.7) * cos(vMacroRoadWorld.z * 0.23);
float macroRoadPuddle = smoothstep(0.42, 0.86, macroRoadPattern) * uRoadPuddleContrast;
float macroRoadWetMask = clamp(uRoadWetness * (0.76 + macroRoadPuddle * 0.24), 0.0, 1.0);
float macroRoadRipple = 0.0;
for (int rippleIndex = 0; rippleIndex < 8; rippleIndex++) {
 vec4 rippleEvent = uRoadRippleEvents[rippleIndex];
 float rippleAge = rippleEvent.z;
 float rippleRadius = rippleAge * 3.4;
 float rippleWidth = 0.12 + rippleAge * 0.10;
 float rippleDistance = length(vMacroRoadWorld.xz - rippleEvent.xy);
 float rippleRing = 1.0 - smoothstep(rippleWidth, rippleWidth + 0.18, abs(rippleDistance - rippleRadius));
 float rippleEnvelope = exp(-rippleAge * 1.8) * rippleEvent.w * step(0.0, 1.45 - rippleAge);
 macroRoadRipple = max(macroRoadRipple, rippleRing * rippleEnvelope);
}
roughnessFactor = mix(roughnessFactor, uRoadRoughness - macroRoadPuddle * 0.08 - macroRoadRipple * 0.12, macroRoadWetMask);
`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',`float macroRoadFresnel = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 2.0);
vec3 macroRoadReflectTint = mix(vec3(0.32, 0.42, 0.49), vec3(0.52, 0.43, 0.31), uRoadNight);
outgoingLight += macroRoadReflectTint * uRoadReflection * (0.22 + macroRoadFresnel * 0.62 + macroRoadPuddle * 0.16);
outgoingLight += macroRoadReflectTint * macroRoadRipple * macroRoadWetMask * (0.12 + macroRoadFresnel * 0.34);
#include <output_fragment>`);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>((previousKey?previousKey():'')+'|macro-open-world-wet-road-reflections-1');
  material.userData.roadWetnessUniforms=uniforms;
  getWorldEnvironmentState('roadWetnessMaterials')?.push(material);
}
function createOpenWorldWeatherVisuals(){
  if(!getWorldEnvironmentState('weatherProfile')||!scene)return;
  const mistPlan=createOpenWorldMistPlan({count:48,seed:Object.keys(ACTIVE_MAPS).indexOf(activeMapId)+1});
  const mistPositions=new Float32Array(mistPlan.count*3);
  const mistGeometry=new THREE.BufferGeometry();mistGeometry.setAttribute('position',new THREE.BufferAttribute(mistPositions,3).setUsage(THREE.DynamicDrawUsage));mistGeometry.setDrawRange(0,0);
  const mistCanvas=document.createElement('canvas');mistCanvas.width=mistCanvas.height=64;
  const mistContext=mistCanvas.getContext('2d');const mistGradient=mistContext.createRadialGradient(32,32,2,32,32,31);
  mistGradient.addColorStop(0,'rgba(255,255,255,.42)');mistGradient.addColorStop(.42,'rgba(255,255,255,.2)');mistGradient.addColorStop(1,'rgba(255,255,255,0)');mistContext.fillStyle=mistGradient;mistContext.fillRect(0,0,64,64);
  const mistTexture=new THREE.CanvasTexture(mistCanvas);mistTexture.colorSpace=THREE.SRGBColorSpace;
  const mistMaterial=new THREE.PointsMaterial({color:0xdce6ec,map:mistTexture,size:48,transparent:true,opacity:0,depthWrite:false,alphaTest:.005,sizeAttenuation:true});
  const mistPoints=new THREE.Points(mistGeometry,mistMaterial);mistPoints.name='open-world-low-lying-mist';mistPoints.frustumCulled=false;mistPoints.renderOrder=2;scene.add(mistPoints);
  setWorldEnvironmentState('weatherMist',{plan:mistPlan,positions:mistPositions,geometry:mistGeometry,points:mistPoints,material:mistMaterial,texture:mistTexture});
  if(getWorldEnvironmentState('weatherProfile').rain<=.02)return;
  const count=420,positions=new Float32Array(count*6),particles=[];
  let seed=(Object.keys(ACTIVE_MAPS).indexOf(activeMapId)+1)*7919;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<count;i++){
    const particle={x:(random()-.5)*38,y:random()*24-8,z:(random()-.5)*42,speed:15+random()*8,length:.42+random()*.32};
    particles.push(particle);
    const offset=i*6;positions[offset]=particle.x;positions[offset+1]=particle.y;positions[offset+2]=particle.z;
    positions[offset+3]=particle.x;positions[offset+4]=particle.y-particle.length;positions[offset+5]=particle.z;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setDrawRange(0,0);
  const material=new THREE.LineBasicMaterial({color:0xc6dce5,transparent:true,opacity:.22,depthWrite:false});
  const lines=new THREE.LineSegments(geometry,material);
  lines.name='open-world-rain-streak-field';lines.frustumCulled=false;lines.renderOrder=5;scene.add(lines);
  setWorldEnvironmentState('weatherRain',{lines,geometry,positions,particles,count});
  const impactState=createOpenWorldRainImpactState({capacity:128,seed:Object.keys(ACTIVE_MAPS).indexOf(activeMapId)+9137,radius:25});
  const impactGeometry=new THREE.RingGeometry(.22,.48,12);impactGeometry.rotateX(-Math.PI/2);
  const impactMaterial=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide});
  const impactMesh=new THREE.InstancedMesh(impactGeometry,impactMaterial,impactState.capacity);
  impactMesh.name='open-world-rain-ground-impact-rings';impactMesh.frustumCulled=false;impactMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const impactTransform=new THREE.Object3D(),impactColor=new THREE.Color();
  for(let i=0;i<impactState.capacity;i++){impactTransform.scale.setScalar(0);impactTransform.updateMatrix();impactMesh.setMatrixAt(i,impactTransform.matrix);impactMesh.setColorAt(i,impactColor.setRGB(0,0,0));}
  impactMesh.instanceMatrix.needsUpdate=true;if(impactMesh.instanceColor)impactMesh.instanceColor.needsUpdate=true;scene.add(impactMesh);
  setWorldEnvironmentState('weatherRainImpacts',{state:impactState,mesh:impactMesh,transform:impactTransform,color:impactColor});
}
function createOpenWorldNightSkyVisuals(){
  if(!getWorldEnvironmentState('dayNightLighting')||!scene)return;
  const plan=createOpenWorldNightSkyPlan({count:220,radius:1900,seed:Object.keys(ACTIVE_MAPS).indexOf(activeMapId)+1});
  const positions=new Float32Array(plan.stars.length*3);
  plan.stars.forEach((star,index)=>{const offset=index*3;positions[offset]=star.x;positions[offset+1]=star.y;positions[offset+2]=star.z;});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const material=new THREE.PointsMaterial({color:0xe7efff,size:3.8,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,fog:false});
  const stars=new THREE.Points(geometry,material);stars.name='open-world-night-stars';stars.frustumCulled=false;stars.renderOrder=-1;
  const group=new THREE.Group();group.name='open-world-night-sky';group.add(stars);
  const moonGeometry=new THREE.SphereGeometry(34,16,12);
  const moonMaterial=new THREE.MeshBasicMaterial({color:0xd8e2ee,transparent:true,opacity:0,depthWrite:false,fog:false});
  const moon=new THREE.Mesh(moonGeometry,moonMaterial);
  moon.position.set(plan.moonDirection.x*plan.radius,plan.moonDirection.y*plan.radius,plan.moonDirection.z*plan.radius);
  moon.name='open-world-moon';group.add(moon);scene.add(group);
  setWorldEnvironmentState('nightSky',{group,stars,moon,plan});
}
function updateOpenWorldWeather(dt){
  if(!getWorldEnvironmentState('weatherProfile')||!scene)return;
  getActiveWorldResource('environment')?.advance(dt);
  const weather=sampleOpenWorldWeather(getWorldEnvironmentState('weatherProfile'),getWorldEnvironmentTime());const weatherPalette=getWorldEnvironmentState('weatherPalette'),weatherBaseBackground=getWorldEnvironmentState('weatherBaseBackground'),weatherBaseFog=getWorldEnvironmentState('weatherBaseFog');const climateFogBlend=Math.max(0,Math.min(.62,.12+weather.cloudCover*.2+weather.rainIntensity*.2+weather.mistIntensity*.12)),climateSkyBlend=Math.max(0,Math.min(.48,.08+weather.cloudCover*.22+weather.rainIntensity*.16));
  const ambientTraffic=getWorldEnvironmentState('ambientTraffic');
  if(ambientTraffic){
    const player=car?{x:car.position.x,z:car.position.z,yaw:state.yaw,speed:Math.abs(state.speed)}:null;
    const samples=sampleOpenWorldTraffic(ambientTraffic.plan,getWorldEnvironmentTime(),player),pose=new THREE.Object3D();ambientTraffic.lastSamples=samples;
    getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS=createOpenWorldTrafficColliders(samples);
    getActiveWorldResource('collision')?.setDynamic(getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS);
    const light=getWorldEnvironmentState('dayNightLighting')?sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime()):{nightBlend:0};
    const headlightResponse=sampleTrafficHeadlightResponse({nightBlend:light.nightBlend,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity});
    ambientTraffic.headlightMaterial.opacity=headlightResponse.opacity;
    ambientTraffic.headlightMaterial.emissiveIntensity=headlightResponse.emissiveIntensity;
    const bodyScales=[[1,1,1],[1.04,1.02,1.12],[1.08,1.16,1.04]],cabinScales=[[1,1,1],[1.02,1.08,1.04],[1.12,1.16,1.12]];
    samples.forEach((vehicle,index)=>{
      const style=vehicle.bodyStyle||0,bodyScale=bodyScales[style],cabinScale=cabinScales[style];
      pose.position.set(vehicle.x,.72,vehicle.z);pose.rotation.set(0,vehicle.yaw,0);pose.scale.set(...bodyScale);pose.updateMatrix();ambientTraffic.body.setMatrixAt(index,pose.matrix);
      pose.position.y=1.28+(style===2 ? .08 : 0);pose.position.z=vehicle.z-Math.cos(vehicle.yaw)*.18;pose.position.x=vehicle.x-Math.sin(vehicle.yaw)*.18;pose.scale.set(...cabinScale);pose.updateMatrix();ambientTraffic.cabin.setMatrixAt(index,pose.matrix);
      for(let wheel=0;wheel<4;wheel++){
        const localX=wheel%2===0?-.82:.82,localZ=wheel<2?1.22:-1.22;
        pose.position.set(vehicle.x+Math.cos(vehicle.yaw)*localX+Math.sin(vehicle.yaw)*localZ,.42,vehicle.z-Math.sin(vehicle.yaw)*localX+Math.cos(vehicle.yaw)*localZ);
        pose.rotation.set(0,vehicle.yaw,0);pose.rotateX(vehicle.wheelRotation||0);pose.scale.setScalar(style===2 ? .96 : 1);pose.updateMatrix();ambientTraffic.wheels.setMatrixAt(index*4+wheel,pose.matrix);
      }
      for(let side=0;side<2;side++){
        const localX=side===0?-.62:.62;
        pose.position.set(vehicle.x+Math.cos(vehicle.yaw)*localX+Math.sin(vehicle.yaw)*1.94,.76,vehicle.z-Math.sin(vehicle.yaw)*localX+Math.cos(vehicle.yaw)*1.94);pose.rotation.set(0,vehicle.yaw,0);pose.scale.set(1,1,1);pose.updateMatrix();ambientTraffic.headlights.setMatrixAt(index*2+side,pose.matrix);
        pose.position.set(vehicle.x+Math.cos(vehicle.yaw)*localX-Math.sin(vehicle.yaw)*1.94,.76,vehicle.z-Math.sin(vehicle.yaw)*localX-Math.cos(vehicle.yaw)*1.94);pose.updateMatrix();ambientTraffic.taillights.setMatrixAt(index*2+side,pose.matrix);
        const indicatorActive=vehicle.turnSignal&&((side===0?-1:1)===vehicle.signalSide);
        const tailColor=indicatorActive?0xffa52f:(vehicle.brake?0xff3438:0x76151b);
        const tailTint=new THREE.Color(tailColor);if(!indicatorActive)tailTint.multiplyScalar(vehicle.brakeLightIntensity??.45);ambientTraffic.taillights.setColorAt(index*2+side,tailTint);
      }
    });
    for(const batch of [ambientTraffic.body,ambientTraffic.cabin,ambientTraffic.wheels,ambientTraffic.headlights,ambientTraffic.taillights])batch.instanceMatrix.needsUpdate=true;
    if(ambientTraffic.taillights.instanceColor)ambientTraffic.taillights.instanceColor.needsUpdate=true;
  }else{getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS={segments:[],circles:[]};getActiveWorldResource('collision')?.setDynamic(getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS);}
  const foliageWind=sampleOpenWorldWindDynamics(getWorldEnvironmentState('weatherProfile'),getWorldEnvironmentTime(),weather);
  for(const flow of getWorldEnvironmentState('mountainStreamFlowMaterials')??[]){flow.uniforms.wind.value.set(foliageWind.x,foliageWind.z);flow.uniforms.turbulence.value=foliageWind.turbulence;}
  for(const ripple of getWorldEnvironmentState('poolRippleMaterials')??[]){ripple.uniforms.wind.value.set(foliageWind.x,foliageWind.z);ripple.uniforms.turbulence.value=foliageWind.turbulence;}
  for(const flow of getWorldEnvironmentState('waterfallFlowMaterials')??[]){flow.uniforms.wind.value.set(foliageWind.x,foliageWind.z);flow.uniforms.turbulence.value=foliageWind.turbulence;}
  const weatherMist=getWorldEnvironmentState('weatherMist');if(weatherMist){
    const mistState=sampleOpenWorldMistOpacity(weather.mistIntensity);
    const anchor=car?.position||camera?.position;
    if(anchor)weatherMist.points.position.set(anchor.x,Math.max(0,anchor.y-1.2),anchor.z);
    const samples=sampleOpenWorldMistField(weatherMist.plan,getWorldEnvironmentTime(),foliageWind);
    for(let i=0;i<samples.length;i++){const p=samples[i],offset=i*3;weatherMist.positions[offset]=p.x;weatherMist.positions[offset+1]=p.y;weatherMist.positions[offset+2]=p.z;}
    weatherMist.geometry.attributes.position.needsUpdate=true;weatherMist.geometry.setDrawRange(0,mistState.activeCount);
    weatherMist.material.opacity=mistState.opacity;weatherMist.material.color.setHex(weather.mistColor);weatherMist.points.visible=mistState.visible;
  }
  if(getWorldEnvironmentState('dayNightLighting')&&car?.userData?.headlights){
    const lamps=sampleOpenWorldHeadlights(sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime()).nightBlend,weather.rainIntensity,weather.mistIntensity);
    const rig=car.userData.headlights;
    rig.material.emissiveIntensity=lamps.emissiveIntensity;
    for(const spot of rig.spots){spot.intensity=lamps.spotIntensity;spot.distance=lamps.range;spot.visible=lamps.enabled;}
    for(const beam of rig.beams){beam.visible=lamps.enabled;beam.material.opacity=lamps.beamOpacity;}
  }
  let roadMarkingNightBlend=0;
  if(getWorldEnvironmentState('dayNightLighting')){
    const light=sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime());
    roadMarkingNightBlend=light.nightBlend;
    const nightSky=getWorldEnvironmentState('nightSky');if(nightSky){const sky=sampleOpenWorldNightSky(light.nightBlend,getWorldEnvironmentTime());nightSky.group.position.copy(camera?.position||car?.position||new THREE.Vector3());nightSky.group.rotation.y=sky.rotation;nightSky.stars.material.opacity=sky.opacity;nightSky.moon.material.opacity=sky.moonOpacity;nightSky.stars.visible=sky.visible;nightSky.moon.visible=sky.visible;}
    getWorldEnvironmentState('dayNightLighting').sun.intensity=light.sunIntensity;
    getWorldEnvironmentState('dayNightLighting').sun.color.setHex(light.sunColor);
    getWorldEnvironmentState('dayNightLighting').sun.position.set(light.sunX,Math.max(8,light.sunHeight*520),light.sunZ);getWorldEnvironmentState('dayNightLighting').sun.userData.pcShadowDirection={x:light.sunX,y:Math.max(8,light.sunHeight*520),z:light.sunZ};
    getWorldEnvironmentState('dayNightLighting').hemisphere.intensity=light.ambientIntensity;
    getWorldEnvironmentState('dayNightLighting').hemisphere.color.setHex(light.skyColor);
    getWorldEnvironmentState('dayNightLighting').hemisphere.groundColor.setHex(light.groundColor);
    getWorldEnvironmentState('dayNightLighting').fill.intensity=light.fillIntensity;
    getWorldEnvironmentState('dayNightLighting').fill.color.setHex(light.fillColor);
    getWorldEnvironmentState('dayNightLighting').fill.position.set(-light.sunX*.55,Math.max(5,light.sunHeight*180),-light.sunZ*.55);
    if(pcGraphicsDevice&&renderer){
      const atmosphere=samplePCAtmosphereGrade({sunHeight:light.sunHeight,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity});
      const cinematic=samplePCCinematicLighting({profile:pcGraphicsProfile.id,sunHeight:light.sunHeight,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity,sunColor:light.sunColor,fillColor:light.fillColor});
      const shadowRig=getWorldEnvironmentState('shadowRig');if(shadowRig)shadowRig.cinematicSoftness=cinematic.shadowSoftness;
      getWorldEnvironmentState('dayNightLighting').sun.intensity=light.sunIntensity*cinematic.keyScale;
      getWorldEnvironmentState('dayNightLighting').sun.color.setHex(cinematic.sunColor);
      getWorldEnvironmentState('dayNightLighting').hemisphere.intensity=light.ambientIntensity*cinematic.ambientScale;
      getWorldEnvironmentState('dayNightLighting').fill.intensity=light.fillIntensity*cinematic.fillScale;
      getWorldEnvironmentState('dayNightLighting').fill.color.setHex(cinematic.fillColor);
      renderer.toneMappingExposure=atmosphere.exposure;
      if(scene.fog?.color){scene.fog.color.setHex(atmosphere.fogColor);if(weatherPalette)scene.fog.color.lerp(weatherPalette.fog,climateFogBlend*.72);}
      const heightFog=samplePCHeightFog({profile:pcGraphicsProfile.id,sunHeight:light.sunHeight,nightBlend:light.nightBlend,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity,baseHeight:(car?.position.y??0)-.5});
      getWorldEnvironmentState('pcHeightFogState')?.update({cameraPosition:camera.position,sunPosition:getWorldEnvironmentState('dayNightLighting').sun.position,sunTarget:getWorldEnvironmentState('dayNightLighting').sun.target.position,fogColor:atmosphere.fogColor,sunColor:cinematic.sunColor,...heightFog});
    }else if(mobileGraphics&&renderer){
      // Mobile gets the same cinematic lighting behaviour at its adaptive quality tier,
      // while retaining the lightweight forward renderer and existing mobile shadow path.
      const mobileProfile=mobilePerformanceState.qualityTier>=2?'standard':mobilePerformanceState.qualityTier===1?'high':'ultra';
      const cinematic=samplePCCinematicLighting({profile:mobileProfile,sunHeight:light.sunHeight,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity,sunColor:light.sunColor,fillColor:light.fillColor});
      getWorldEnvironmentState('dayNightLighting').sun.intensity=light.sunIntensity*cinematic.keyScale;
      getWorldEnvironmentState('dayNightLighting').sun.color.setHex(cinematic.sunColor);
      getWorldEnvironmentState('dayNightLighting').hemisphere.intensity=light.ambientIntensity*cinematic.ambientScale;
      getWorldEnvironmentState('dayNightLighting').fill.intensity=light.fillIntensity*cinematic.fillScale;
      getWorldEnvironmentState('dayNightLighting').fill.color.setHex(cinematic.fillColor);
      const shadowRig=getWorldEnvironmentState('shadowRig');if(shadowRig?.mobileLight)shadowRig.mobileLight.shadow.radius=cinematic.shadowSoftness;
    }
    const nightRoadMarkers=getWorldEnvironmentState('nightRoadMarkers');if(nightRoadMarkers){const glow=sampleNightRoadMarkerGlow(light.nightBlend,weather.rainIntensity);nightRoadMarkers.material.opacity=glow.opacity;nightRoadMarkers.material.emissiveIntensity=glow.emissiveIntensity;nightRoadMarkers.mesh.visible=glow.opacity>.005;}
    const roadsideLuminaires=getWorldEnvironmentState('roadsideLuminaires');if(roadsideLuminaires){const state=sampleRoadsideLuminaireState(light.nightBlend,weather.rainIntensity);roadsideLuminaires.material.opacity=state.opacity;roadsideLuminaires.material.emissiveIntensity=state.emissiveIntensity;for(const lamp of roadsideLuminaires.lights)lamp.intensity=state.lightIntensity;}
    const destinationWindowGlow=getWorldEnvironmentState('destinationWindowGlow');if(destinationWindowGlow){const glow=sampleDestinationWindowGlow(light.nightBlend);destinationWindowGlow.material.opacity=glow.opacity;destinationWindowGlow.material.emissiveIntensity=glow.emissiveIntensity;destinationWindowGlow.mesh.visible=glow.visible;}
  }
  if(weatherPalette){if(scene.background?.isColor&&weatherBaseBackground)scene.background.copy(weatherBaseBackground).lerp(weatherPalette.sky,climateSkyBlend);if(!pcGraphicsDevice&&scene.fog?.color&&weatherBaseFog?.color)scene.fog.color.copy(weatherBaseFog.color).lerp(weatherPalette.fog,climateFogBlend);}
  const pcCloudState=getWorldEnvironmentState('pcCloudState');if(pcGraphicsDevice&&pcCloudState)updatePCVolumetricClouds(pcCloudState,{
    dt,weather,wind:{x:weather.windX,z:weather.windZ},elapsedSeconds:getWorldEnvironmentTime(),
    sunDirection:getWorldEnvironmentState('dayNightLighting')?.sun?.position,
    sunColor:getWorldEnvironmentState('dayNightLighting')?.sun?.color,
    ambientColor:getWorldEnvironmentState('dayNightLighting')?.hemisphere?.color,
    sunIntensity:getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??2.4,
    ambientIntensity:getWorldEnvironmentState('dayNightLighting')?.hemisphere?.intensity??.8
  });
  if(getWorldEnvironmentState('dayNightLighting')?.sun&&camera){camera.updateMatrixWorld();getWorldEnvironmentState('dayNightLighting').sun.getWorldDirection(foliageSunDirection).negate();foliageSunDirection.transformDirection(camera.matrixWorldInverse);}
  for(const material of getWorldEnvironmentState('foliageWindMaterials')??[]){
    const shader=material.userData.foliageWindShader;
    if(!shader)continue;
    updateFoliageWindShader(shader,{
      time:getWorldEnvironmentTime(),windX:foliageWind.x,windZ:foliageWind.z,sway:foliageWind.sway,turbulence:foliageWind.turbulence,
      sunDirection:foliageSunDirection,
      sunIntensity:getLeafSunTransmissionIntensity(getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??3.4)
    });
  }
  const weatherRain=getWorldEnvironmentState('weatherRain');if(weatherRain){
    const anchor=car?.position||camera?.position;
    if(anchor)weatherRain.lines.position.set(anchor.x,anchor.y+6,anchor.z);
    const {positions,particles,count,geometry,lines}=weatherRain;
    for(let i=0;i<count;i++){
      const p=particles[i];p.y-=p.speed*dt;p.x+=weather.windX*dt;p.z+=weather.windZ*dt;
      if(p.y< -9){p.y=15;p.x=((p.x+19)%38+38)%38-19;p.z=((p.z+21)%42+42)%42-21;}
      const offset=i*6;positions[offset]=p.x;positions[offset+1]=p.y;positions[offset+2]=p.z;
      positions[offset+3]=p.x+weather.windX*.035;positions[offset+4]=p.y-p.length;positions[offset+5]=p.z+weather.windZ*.035;
    }
    geometry.attributes.position.needsUpdate=true;
    geometry.setDrawRange(0,Math.floor(count*weather.rainIntensity)*2);
    lines.visible=weather.rainIntensity>.025;lines.material.color.setHex(weather.rainColor);lines.material.opacity=.12+weather.rainIntensity*.28;
  }
  const weatherRainImpacts=getWorldEnvironmentState('weatherRainImpacts');if(weatherRainImpacts){
    const anchor=car?.position||camera?.position;
    const splash=stepOpenWorldRainImpacts(weatherRainImpacts.state,dt,{
      rainIntensity:weather.rainIntensity,anchorX:anchor?.x??0,anchorZ:anchor?.z??0,
      windX:weather.windX,windZ:weather.windZ,surfaceAt:sampleOpenWorldGroundHeight
    });
    const {mesh,transform,color}=weatherRainImpacts;
    for(let i=0;i<weatherRainImpacts.state.capacity;i++){
      const particle=splash.particles[i];
      if(particle.active){
        transform.position.set(particle.x,particle.y,particle.z);
        transform.scale.set(particle.scale,particle.scale,1);
        color.setRGB(particle.fade*.52,particle.fade*.72,particle.fade*.84);
      }else{
        transform.scale.setScalar(0);color.setRGB(0,0,0);
      }
      transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);mesh.setColorAt(i,color);
    }
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    mesh.visible=splash.activeCount>0;
  }
  const wetness=weather.wetness;
  const groundMoisture=sampleOpenWorldGroundMoisture(weather);
  const groundShader=getWorldEnvironmentState('groundDetailMaterial')?.userData.groundDetailShader;
  if(groundShader){
    groundShader.uniforms.uGroundWetness.value=groundMoisture.wetness;
    groundShader.uniforms.uGroundPuddleIntensity.value=groundMoisture.puddleIntensity;
    groundShader.uniforms.uGroundSheen.value=groundMoisture.sheen;
  }
  const wetTint=getWorldEnvironmentState('weatherColorScratch').wetTint;
  for(const entry of getWorldEnvironmentState('weatherMaterials')??[]){
    entry.material.color.copy(entry.baseColor).lerp(wetTint,wetness*.16);
    entry.material.roughness=entry.baseRoughness+(0.38-entry.baseRoughness)*wetness;
  }
  const roadResponse=sampleOpenWorldRoadWetnessResponse({wetness:weather.wetness,rainIntensity:weather.rainIntensity,nightBlend:roadMarkingNightBlend});
  for(const material of getWorldEnvironmentState('roadWetnessMaterials')??[]){
    const uniforms=material.userData.roadWetnessUniforms;
    if(!uniforms)continue;
    uniforms.uRoadWetness.value=roadResponse.wetness;
    uniforms.uRoadRoughness.value=roadResponse.roughness;
    uniforms.uRoadReflection.value=roadResponse.reflectionStrength;
    uniforms.uRoadPuddleContrast.value=roadResponse.puddleContrast;
    uniforms.uRoadNight.value=roadResponse.nightBlend;
  }
  const roadMarkingMaterials=getWorldEnvironmentState('roadMarkingMaterials')??[];if(roadMarkingMaterials.length){
    const response=sampleOpenWorldRoadMarkingResponse({nightBlend:roadMarkingNightBlend,wetness:weather.wetness,rainIntensity:weather.rainIntensity});
    const wetTint=getWorldEnvironmentState('weatherColorScratch').wetTint;
    for(const entry of roadMarkingMaterials){entry.material.color.setHex(0xffffff).lerp(wetTint,response.wetTint);entry.material.emissive.copy(entry.baseColor);entry.material.emissiveIntensity=response.emissiveIntensity;entry.material.roughness=response.roughness;}
  }
  if(scene.fog&&weatherBaseFog){
    let nightBlend=0;
    if(getWorldEnvironmentState('dayNightLighting')){const light=sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime());nightBlend=light.nightBlend;scene.fog.color.copy(weatherBaseFog.color).lerp(getWorldEnvironmentState('weatherColorScratch').mistFog,weather.mistIntensity*.2).lerp(getWorldEnvironmentState('weatherColorScratch').nightFog.setHex(light.fogColor),nightBlend*.78);}
    else scene.fog.color.copy(weatherBaseFog.color).lerp(getWorldEnvironmentState('weatherColorScratch').mistFog,weather.mistIntensity*.2);
    if(pcGraphicsDevice){
      const atmosphere=samplePCAtmosphereGrade({sunHeight:getWorldEnvironmentState('dayNightLighting')?sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime()).sunHeight:0,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity});
      const fogTint=getWorldEnvironmentState('pcAtmosphereFogTint');if(fogTint&&atmosphere.fogTintStrength>0){fogTint.setHex(atmosphere.fogColor);scene.fog.color.lerp(fogTint,atmosphere.fogTintStrength);}
      const range=applyPCAtmosphereFogRange({near:weatherBaseFog.near,far:weatherBaseFog.far,mistIntensity:weather.mistIntensity,nightBlend,fogDensityScale:atmosphere.fogDensityScale});
      scene.fog.near=range.near;scene.fog.far=range.far;
    }else if(mobileGraphics){
      const mobileAtmosphere=sampleMobileAtmosphereGrade({baseFogColor:weatherBaseFog.color.getHex(),baseBackgroundColor:weatherBaseBackground?.getHex?.()??0x344b5c,near:weatherBaseFog.near,far:weatherBaseFog.far,sunHeight:getWorldEnvironmentState('dayNightLighting')?sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime()).sunHeight:0,nightBlend,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity,qualityTier:mobilePerformanceState.qualityTier});
      scene.fog.near=mobileAtmosphere.near;scene.fog.far=mobileAtmosphere.far;scene.fog.color.setHex(mobileAtmosphere.fogColor);
      renderer.toneMappingExposure=mobileAtmosphere.exposure;
    }else{
      scene.fog.near=weatherBaseFog.near*(1-weather.mistIntensity*.1)*(1+nightBlend*.08);
      scene.fog.far=weatherBaseFog.far*(1-weather.mistIntensity*.22)*(1+nightBlend*.12);
    }
  }
  if(weatherBaseBackground&&scene.background?.isColor){
    if(mobileGraphics){
      const light=getWorldEnvironmentState('dayNightLighting')?sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime()):{sunHeight:0,nightBlend:0};
      const mobileAtmosphere=sampleMobileAtmosphereGrade({baseFogColor:weatherBaseFog?.color?.getHex?.()??0x74828a,baseBackgroundColor:weatherBaseBackground.getHex(),near:weatherBaseFog?.near??650,far:weatherBaseFog?.far??1180,sunHeight:light.sunHeight,nightBlend:light.nightBlend,rainIntensity:weather.rainIntensity,mistIntensity:weather.mistIntensity,qualityTier:mobilePerformanceState.qualityTier});
      scene.background.setHex(mobileAtmosphere.backgroundColor);
    }else{
      scene.background.copy(weatherBaseBackground).lerp(getWorldEnvironmentState('weatherColorScratch').backgroundMist,weather.mistIntensity*.12);
      if(getWorldEnvironmentState('dayNightLighting')){const light=sampleOpenWorldLighting(getWorldEnvironmentState('dayNightLighting').profile,getWorldEnvironmentTime());scene.background.lerp(getWorldEnvironmentState('weatherColorScratch').nightBackground.setHex(light.backgroundColor),light.nightBlend*.88);}
    }
  }
}
const SOFT_RUT_COLORS=Object.freeze({grass:0x374a2d,dirt:0x493526,gravel:0x444541,sand:0x756044,mud:0x30281e,snow:0x9aa8ad});
const softRutTransform=new THREE.Object3D(),softRutColor=new THREE.Color();
function updateSoftGroundRutVisuals(){
  const mesh=getWorldEnvironmentState('softGroundRutVisuals')?.mesh,stateRuts=engine?.softGroundRutState?.events;
  if(!mesh||!Array.isArray(stateRuts))return;
  let count=0;
  for(const rut of stateRuts){
    if(!Number.isFinite(rut.age)||rut.age<0||rut.age>=rut.life||!(rut.depth>0)||count>=SOFT_GROUND_RUT_VISUAL_CAPACITY)continue;
    const fade=THREE.MathUtils.clamp(1-rut.age/rut.life,0,1);
    const groundY=sampleTerrainHeight(rut.x,rut.z,rut.surface);
    softRutTransform.position.set(rut.x,groundY+.012+rut.depth*.08,rut.z);
    softRutTransform.rotation.set(0,Number.isFinite(rut.heading)?rut.heading:0,0);
    softRutTransform.scale.set(.2,1,.82);softRutTransform.updateMatrix();
    mesh.setMatrixAt(count,softRutTransform.matrix);
    softRutColor.setHex(SOFT_RUT_COLORS[rut.surface]??0x423a30).multiplyScalar(.38+.62*fade);
    mesh.setColorAt(count,softRutColor);count++;
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
}
function surfaceAt(x,z){const map=ACTIVE_MAPS[activeMapId];if(activeGameMode==='openWorld'&&getOpenWorldRuntimeState().terrainPlan)return openWorldSurfaceAt(x,z,getOpenWorldRuntimeState().terrainPlan);const zone=map.specialZones?.find(item=>Math.hypot(x-item.x,z-item.z)<=item.radius);return zone?.surface||(isOnTrack(x,z,map)?'asphalt':map.offroad||'paper');}
const sampleOpenWorldGroundHeight=createOpenWorldGroundContactSampler({
  terrainHeightAt:(x,z)=>typeof getOpenWorldRuntimeState().terrainHeightSampler==='function'?getOpenWorldRuntimeState().terrainHeightSampler(x,z):0,
  surfaceAt,
  isOpenWorld:()=>activeGameMode==='openWorld'
});
const frameScheduler=createFrameScheduler({requestFrame:callback=>requestAnimationFrame(callback),getDelta:()=>clock.getDelta(),onFrame:dt=>runFrameBody(dt)});
function frame(){frameScheduler.start();}
function runFrameBody(dt){
  runtimeFrameCount++;lastFrameAt=performance.now();
  if(pcGraphicsDevice&&pcGpuFrameTimer?.supported){const gpuMs=pcGpuFrameTimer.poll();if(Number.isFinite(gpuMs)){stepPCResolutionBudget(pcResolutionState,gpuMs);if(Math.abs(pcResolutionState.scale-pcAppliedResolutionScale)>=.01){renderer.setPixelRatio(pcResolutionState.basePixelRatio*pcResolutionState.scale);pcAppliedResolutionScale=pcResolutionState.scale;}}}
  if(mobileGraphics){const previousScale=mobilePerformanceState.scale,previousTier=mobilePerformanceState.qualityTier;stepMobilePerformanceBudget(mobilePerformanceState,dt);if(mobilePerformanceState.scale!==previousScale)renderer.setPixelRatio(mobilePerformanceState.basePixelRatio*mobilePerformanceState.scale);if(mobilePerformanceState.qualityTier!==previousTier){const shadowRig=getWorldEnvironmentState('shadowRig');if(shadowRig?.mobileLight){const size=mobileShadowMapSize(mobilePerformanceState.qualityTier);shadowRig.mobileLight.shadow.map?.dispose();shadowRig.mobileLight.shadow.map=null;shadowRig.mobileLight.shadow.mapSize.set(size,size);renderer.shadowMap.needsUpdate=true;}if(car)applyMobileMetallicFlakes(car,mobilePerformanceState.qualityTier);if(car)applyMobileVehicleReflectionGrade(car,mobilePerformanceState.qualityTier);if(driftSmoke?.material)updateMobileVolumetricSmoke(driftSmoke.material,{qualityTier:mobilePerformanceState.qualityTier,lightIntensity:getLeafSunTransmissionIntensity(getWorldEnvironmentState('dayNightLighting')?.sun?.intensity??3.4)});}}
  runNonCriticalFrameTask(()=>updateOpenWorldWeather(dt),error=>{
    lastRuntimeError='Non-critical weather update: '+String(error?.message||error);
    lastRuntimeErrorStack=String(error?.stack||'');
  });
  for(const flow of getWorldEnvironmentState('waterfallFlowMaterials')??[])flow.uniforms.time.value=(flow.uniforms.time.value+dt*flow.speed)%10000;
  for(const ripple of getWorldEnvironmentState('poolRippleMaterials')??[])ripple.uniforms.time.value=(ripple.uniforms.time.value+dt*ripple.speed)%10000;
  for(const current of getWorldEnvironmentState('mountainStreamFlowMaterials')??[])current.uniforms.time.value=(current.uniforms.time.value+dt*current.speed)%10000;
  if(state.started&&!photoMode){
    // Countdown is presentation only: never gate the player physics/input loop.
    // The player can drive immediately, including during the 3-2-1 display.
    if(activeGameMode==='race'&&raceCountdown>0){
      raceCountdown=Math.max(0,raceCountdown-dt);
      if(raceCountdown>0){const count=Math.ceil(raceCountdown);$('raceCountdown').textContent=String(count);$('raceCountdown').setAttribute('aria-label','Race starts in '+count+' seconds');}
      else{$('raceCountdown').textContent='GO!';$('raceCountdown').setAttribute('aria-label','Go');raceGoTimer=.85;}
    }
    if(activeGameMode==='race'&&raceGoTimer>0){
      raceGoTimer=Math.max(0,raceGoTimer-dt);
      if(raceGoTimer===0)$('raceCountdown').classList.add('hidden');
    }
    for(const rival of rivalDrivers){
      const playerTrafficState=engine.snapshot();
      const rivalState=rival.pilot.step(rival.engine,dt,{traffic:[playerTrafficState]});
      rival.car.position.set(rivalState.x,.08,rivalState.z);
      rival.car.rotation.set(rivalState.bodyPitch,rivalState.yaw,rivalState.bodyRoll);
      for(const wheel of rival.car.userData.wheels){
        wheel.pivot.rotation.x+=rivalState.speed*dt/.27;
        wheel.pivot.rotation.y=wheel.front?Math.max(-.35,Math.min(.35,rivalState.steer*.48)):0;
        const suspension=rivalState.suspension[wheel.front?1:0];
        wheel.pivot.position.y=.3+(rival.engine.config.suspensionTravel*.42-suspension.travel);
      }
    }
    frameSyncInputs();
    // The live physics step consumes the exact active thumbstick sample, not only the UI's composed state.
    // This prevents a stale control snapshot or neutral/manual gearbox state from swallowing player throttle.
    const liveStick=state.driveStickInput;
    if(liveStick?.active&&(liveStick.throttle>.01||liveStick.reverse||Math.abs(liveStick.steer)>.01)){
      state.throttle=THREE.MathUtils.clamp(Number(liveStick.throttle)||0,0,1);
      state.reverse=Boolean(liveStick.reverse);
      state.steer=THREE.MathUtils.clamp(Number(liveStick.steer)||0,-1,1);
      state.brake=0;
      if(state.throttle>.04){state.neutral=false;if(!state.reverse&&!state.autoSequential&&state.manualGear<=0){state.manualGear=1;state.autoSequential=true;}}
    }
    simBot.beforeStep(dt);
    const raceInputLocked=activeGameMode==='race'&&raceCountdown>0; // release driving input on the exact GO transition
    const sim=engine.step(dt,{
      ramps:activeGameMode==='openWorld'?stuntRamps:(stuntRamp?[stuntRamp]:[]),
      throttle:raceInputLocked?0:(state.brake?0:state.throttle),
      brake:raceInputLocked?0:(state.brake?1:0),
      reverse:raceInputLocked?false:state.reverse,
      neutral:raceInputLocked?false:state.neutral,
      gearOverride:raceInputLocked?null:(state.autoSequential?null:state.manualGear),
      autoSequential:state.autoSequential,
      launchControl:raceInputLocked?false:state.launchControl,
      clutchKick:raceInputLocked?false:state.clutchKick,
      steer:raceInputLocked?0:state.steer*steeringSensitivity,
      handbrake:raceInputLocked?false:state.handbrake,
      driftRatio:raceInputLocked?0:(state.driftRatio??0),
      boost:raceInputLocked?false:state.boostRequested,
      surface:surfaceAt(engine.x,engine.z),
      surfaceAt:(x,z)=>surfaceAt(x,z),
      terrainHeightAt:sampleOpenWorldGroundHeight,
      terrainGradeAt:activeGameMode==='openWorld'?getOpenWorldRuntimeState().terrainHeightSampler:null
    },{...(activeGameMode==='openWorld'?OPEN_WORLD_PHYSICS_BOUNDS:WORLD_PHYSICS_BOUNDS),colliders:activeGameMode==='openWorld'?OPEN_WORLD_COLLISION_QUERY:TRACK_COLLIDERS});

    runtimePhysicsStepCount++;lastPhysicsStepAt=performance.now();
    latestSim=sim;
    if(activeGameMode==='openWorld'&&getOpenWorldRuntimeState().loopGates?.outbound){const event=destinationLoopGateDetector.update({mapId:activeMapId,nextMapId:getOpenWorldRuntimeState().loopGates.nextMapId,outboundGate:getOpenWorldRuntimeState().loopGates.outbound.position,position:{x:sim.x,z:sim.z},now:performance.now()});if(event){lastDestinationLoopGateEvent=event;startupDiagnostics.record('destination-loop-gate-crossed',{from:event.fromMapId,to:event.toMapId,outwardAlignment:event.outwardAlignment});showToast('LOOP GATE REACHED · NEXT DESTINATION: '+(IMPORTED_MAPS[event.toMapId]?.name||event.toMapId).toUpperCase());}}
    if(activeGameMode==='openWorld'&&getOpenWorldRuntimeState().terrainLod&&getOpenWorldRuntimeState().terrainLodApply){const changedTerrainChunks=getOpenWorldRuntimeState().terrainLod.updateBudgeted(sim.x,sim.z,OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET);if(getOpenWorldRuntimeState().terrainLifecycle)getOpenWorldRuntimeState().terrainLifecycle.applyChanged(changedTerrainChunks);else for(const chunk of changedTerrainChunks)getOpenWorldRuntimeState().terrainLodApply(chunk);}
    if(activeGameMode==='openWorld'){const visibility=getWorldEnvironmentState('vegetationVisibility');if(visibility?.batches.length){const visibilityNow=performance.now();if(visibility.gate.shouldRun(sim.x,sim.z,visibilityNow,visibility.cursor)){const visibilitySweep=updateOpenWorldVisibilityBatchesBudgeted(visibility.batches,sim.x,sim.z,{maxUpdates:128,maxMillisecondsPerTick:.75,cursor:visibility.cursor});visibility.cursor=visibilitySweep.nextCursor;visibility.lastUpdate=visibilitySweep;if(visibilitySweep.nextCursor===0)visibility.gate.markComplete(sim.x,sim.z,visibilityNow);}}}
    if(activeGameMode==='openWorld'){const rutVisuals=getWorldEnvironmentState('softGroundRutVisuals');if(rutVisuals?.mesh){rutVisuals.clock+=dt;if(rutVisuals.clock>=.12){rutVisuals.clock%=.12;updateSoftGroundRutVisuals();}}}
    if(activeGameMode==='openWorld'){const wildlifeState=getWorldEnvironmentState('discoveryWildlife');if(wildlifeState?.instance?.birdCount){wildlifeState.time+=dt;wildlifeState.clock+=dt;if(wildlifeState.clock>=.1){wildlifeState.clock%=.1;wildlifeState.instance.update(wildlifeState.time);}}}
    if(activeGameMode==='openWorld'&&getOpenWorldRuntimeState().discoveries.length){
      getOpenWorldRuntimeState().discoveryScanClock+=dt;
      if(getOpenWorldRuntimeState().discoveryScanClock>=.35){
        getOpenWorldRuntimeState().discoveryScanClock=0;
        const nearby=findNearbyOpenWorldDiscovery({discoveries:getOpenWorldRuntimeState().discoveries,position:{x:sim.x,z:sim.z},discoveredIds:[...discoveredOpenWorldIds],radius:52});
        if(nearby){discoveredOpenWorldIds.add(nearby.discovery.id);try{localStorage.setItem(OPEN_WORLD_DISCOVERY_KEY,JSON.stringify([...discoveredOpenWorldIds]));}catch{}announceOpenWorldDiscovery(nearby.discovery);}
      }
    }savedTireConditions[selectedVehicleId]=[...engine.tireCondition];savedTireTemperatures[selectedVehicleId]=[...engine.tireTemperature];garageSaveRefresh+=dt;if(garageSaveRefresh>=2){saveGarageProgress();garageSaveRefresh%=2;}
    // The engine model is the single source of truth for every vehicle variable.
    const boostJustDepleted=state.boostActive&&sim.boostCharge<=0;
    state.speed=sim.speed;state.charge=sim.boostCharge;state.boostActive=sim.boostActive;
    if(boostJustDepleted){state.boostRequested=false;frameClearBoostRequest();}
    state.yaw=sim.yaw;
    state.rpm=sim.rpm;
    state.gear=sim.gear;
    state.charge=sim.boostCharge;
    state.drift=sim.drifting;
    state.boostActive=sim.boostActive;
    updateExhaustEffects(dt,sim);
    $('boostBtn')?.classList.toggle('engaged',state.boostRequested);
    state.collisionCount=sim.collisionCount;
    state.impactSpeed=sim.impactSpeed;
    updateDriftSmoke(dt,sim);
    updateOpenWorldTireSpray(dt,sim);
    updateOpenWorldRoadRipples(dt,sim);
    updateDominoChain(dt,sim.x,sim.z,sim.speed);
    skidMarkClock+=dt;
    if(shouldEmitSkidMarks(sim,skidMarkClock)&&skidMarkMesh){
      const c=Math.cos(sim.yaw),sn=Math.sin(sim.yaw);
      for(const side of [-1,1]){
        const localX=side*.66,localZ=-.68;
        skidMarkTransform.position.set(sim.x+c*localX+sn*localZ,-.105,sim.z-sn*localX+c*localZ);
        skidMarkTransform.rotation.set(0,sim.yaw,0);
        skidMarkTransform.scale.set(.115,.006,.42);skidMarkTransform.updateMatrix();
        skidMarkMesh.setMatrixAt(skidMarkIndex,skidMarkTransform.matrix);
        skidMarkIndex=(skidMarkIndex+1)%skidMarkCapacity;
      }
      skidMarkMesh.count=Math.min(skidMarkCapacity,skidMarkMesh.count+2);
      skidMarkMesh.instanceMatrix.needsUpdate=true;skidMarkClock=0;
    }
    const newImpacts=Math.max(0,sim.collisionCount-lastImpactCount);
    if(newImpacts>0&&sim.lastImpact>.65){
      impactShake=Math.max(impactShake,Math.min(.48,.045+sim.lastImpact*.035));
      impactFlash=Math.max(impactFlash,Math.min(.62,.08+sim.lastImpact*.055));
      cameraControllers[raceCameraMode]?.triggerImpact(Math.min(.85,.12+sim.lastImpact*.06));
    }
    lastImpactCount=sim.collisionCount;
    if(sim.landingImpact>0){impactShake=Math.max(impactShake,.18+Math.min(.28,sim.landingImpact*.018));cameraControllers[raceCameraMode]?.triggerImpact(Math.min(.7,.22+sim.landingImpact*.025));}
    impactShake*=Math.exp(-10*dt);
    impactFlash*=Math.exp(-12*dt);
    $('hud').style.setProperty('--impact-flash',impactFlash.toFixed(3));
    const stuntHud=$('stuntScoreHud'),stuntAward=$('stuntScoreAward'),stuntLabel=$('stuntScoreLabel'),stuntTotal=$('stuntScoreTotal');
    if(stuntHud&&sim.stuntScore){stuntHud.classList.toggle('visible',sim.stuntScore.popupTimer>0);if(sim.stuntScore.popupTimer>0){stuntAward.textContent='+'+sim.stuntScore.lastAward.toLocaleString();stuntLabel.textContent=sim.stuntScore.lastLabel;}stuntTotal.textContent='STUNT SCORE · '+sim.stuntScore.totalScore.toLocaleString();}
    const groundHeight=sampleOpenWorldGroundHeight(sim.x,sim.z);
    car.position.set(sim.x,.08+sim.height+groundHeight+sampleVehicleVisualGroundOffset(sim,groundHeight),sim.z);
    car.rotation.set(sim.bodyPitch,sim.yaw,sim.bodyRoll);
    const pcTyreContactShadowState=getWorldEnvironmentState('pcTyreContactShadowState');if(pcGraphicsDevice&&pcTyreContactShadowState)pcTyreContactShadowState.update({x:sim.x,z:sim.z,yaw:sim.yaw,airborne:!!sim.airborne,suspension:sim.suspension,profile:pcGraphicsProfile.id});
    const steerVisual=THREE.MathUtils.clamp(state.steer,-1,1);

    updateRace();
    state.raceTime+=dt;
    updateVehicleWheelPresentation({wheels,sim,state,dt,steerVisual,suspensionTravel:engine.config.suspensionTravel,tailLampMaterial:car.userData.tailLampMaterial});
    updateHud();
    trackMapRefresh+=dt;
    if(trackMapRefresh>=.1){drawTrackMap();drawRearMirror();trackMapRefresh%=.1;}
    simBot.afterStep(sim);
  }
  const studioOpen=!$('garageStudio').classList.contains('hidden');const garageTabOpen=!$('menu').classList.contains('hidden')&&$('menu').querySelector('[data-menu-view="garage"]')?.classList.contains('active');if(photoMode){updatePhotoCamera(dt);}else{if(studioOpen||garageTabOpen){cameraTransition=null;lastRaceCameraPose=null;const offsets={hero:new THREE.Vector3(-3.6,2.2,3.9),rear:new THREE.Vector3(3.4,1.8,-3.8),engine:new THREE.Vector3(-.15,1.45,2.25),dyno:new THREE.Vector3(0,4.8,1.2),top:new THREE.Vector3(0,7.5,.01)};const heroOffset=studioOpen?(offsets[garageView]||offsets.hero):offsets.hero;camera.position.lerp(car.position.clone().add(heroOffset),1-Math.pow(.001,dt));camera.lookAt(car.position.x,.48,car.position.z);if(camera.fov!==48){camera.fov=48;camera.updateProjectionMatrix()}if(garageTurntable?.visible)garageTurntable.rotation.y+=dt*.22;if(studioOpen){garageStatsRefresh+=dt;if(garageStatsRefresh>=.2){syncGarageStats();garageStatsRefresh%=.2;}}}else{const targetPose=cameraControllers[raceCameraMode].update(dt,{x:car.position.x,y:car.position.y,z:car.position.z,yaw:state.yaw,speed:Math.abs(state.speed),vx:latestSim?.vx??engine.vx,vz:latestSim?.vz??engine.vz,slipAngle:latestSim?.slipAngle??0,bodyRoll:latestSim?.bodyRoll??0,bodyPitch:latestSim?.bodyPitch??0,verticalVelocity:latestSim?.verticalVelocity??0,airborne:!!latestSim?.airborne,steer:state.steer,throttle:state.throttle,brake:state.brake,reverse:state.reverse,handbrake:state.handbrake,boost:state.boostActive});let pose=targetPose;if(cameraTransition){cameraTransition.elapsed+=dt;const t=THREE.MathUtils.clamp(cameraTransition.elapsed/cameraTransition.duration,0,1);pose=blendCameraPoses(cameraTransition.from,targetPose,t*t*(3-2*t));if(t>=1)cameraTransition=null;}pose=anchorThirdPersonCameraPose(pose,car.position,raceCameraMode);camera.position.set(pose.position.x,pose.position.y,pose.position.z);camera.up.set(pose.up.x,pose.up.y,pose.up.z);camera.lookAt(pose.target.x,pose.target.y,pose.target.z);if(camera.fov!==pose.fov){camera.fov=pose.fov;camera.updateProjectionMatrix();}lastRaceCameraPose=pose;if(windupKey)windupKey.rotation.z+=state.boostActive?dt*9:dt*1.2}}
  // Lightweight speed-reactive screen-space blur: restrained at cruising speed,
  // stronger during high-speed runs and boost, and disabled in menus/garage.
  const speedRatio=THREE.MathUtils.clamp(Math.abs(state.speed)/48,0,1);
  const cameraFactor=raceCameraMode==='cockpit'?.58:1;
  const blurIntensity=state.started&&!studioOpen?THREE.MathUtils.clamp((speedRatio*speedRatio*.82+(state.boostActive?.16:0))*cameraFactor,0,.9):0;
  if(Math.abs(blurIntensity-lastSpeedBlurIntensity)>.018){
    const streak=$('speedBlur');
    if(streak){
      streak.style.opacity=String(blurIntensity*.48);
      canvas.style.setProperty('--speed-blur',(blurIntensity*.52).toFixed(3)+'px');
    }
    lastSpeedBlurIntensity=blurIntensity;
  }
  if(state.started&&!photoMode)gamepadController.updateHaptics(dt,{slipAngle:engine?.slipAngle??0,surface:engine?.surface??'asphalt',boost:state.boostActive,airborne:latestSim?.airborne??false});else gamepadController.stopRumble();
  gameSfx.setWindLevel?.(THREE.MathUtils.clamp(Math.abs(state.speed)/52,0,1),state.started&&!photoMode);
  v8EngineAudio.update({active:state.started&&!photoMode,rpm:engine?.rpm??900,throttle:state.started?state.throttle:0,speed:state.speed,gear:engine?.gear??1,boost:state.boostActive,slipAngle:latestSim?.slipAngle??engine?.slipAngle??0,wheelSlipRatio:engine?.wheelSlipRatio??0,surface:engine?.surface??'asphalt',vehicleId:selectedVehicleId});
  if(state.started){
    const gear=Math.round(engine?.gear??state.gear??1);
    if(state.boostActive&&!lastSfxBoost)gameSfx.play('wheelspin',{gain:.22,rate:1.12,cooldown:.8});
    const drifting=Boolean(latestSim?.drifting??state.drift);
    if(drifting&&!lastSfxDrifting)gameSfx.play('drift',{gain:.25,rate:.92,cooldown:1.1});
    const impacts=latestSim?.collisionCount??state.collisionCount??0;
    if(impacts>lastSfxImpactCount&&latestSim?.lastImpact>.65)gameSfx.play('pothole',{gain:.32,cooldown:.45});
    if((latestSim?.landingImpact??0)>.1)gameSfx.play('landing',{gain:.45,cooldown:1.2});
    lastSfxGear=gear;lastSfxHandbrake=Boolean(state.handbrake);lastSfxBoost=Boolean(state.boostActive);lastSfxDrifting=drifting;lastSfxImpactCount=impacts;
  }else{lastSfxHandbrake=false;lastSfxBoost=false;lastSfxDrifting=false;lastSfxImpactCount=latestSim?.collisionCount??state.collisionCount??0;}
  const pcCascadedShadowState=getWorldEnvironmentState('pcCascadedShadowState');if(pcGraphicsDevice&&pcCascadedShadowState)pcCascadedShadowState.update({shadowSoftness:getWorldEnvironmentState('shadowRig')?.cinematicSoftness??1});
  const shadowRig=getWorldEnvironmentState('shadowRig');if(pcGraphicsDevice&&shadowRig?.pcLight&&camera)stepPCShadowFit(shadowRig.fitState,{camera,light:shadowRig.pcLight,profile:pcGraphicsProfile,dt});
  if(pcGraphicsDevice)stepPCVehicleReflections(getWorldEnvironmentState('pcVehicleReflectionState'),{dt,renderer,car});
  if(pcGraphicsDevice&&pcGpuFrameTimer?.supported)pcGpuFrameTimer.begin();
  const pcComposerState=getWorldEnvironmentState('pcComposerState');if(pcGraphicsDevice&&pcComposerState){
    const heatIntensity=getPCHeatHazeIntensity({active:state.started&&!state.paused,speed:state.speed,throttle:state.throttle,boost:state.boostActive,studio:studioOpen||garageTabOpen});
    const motionIntensity=state.started&&!state.paused&&!studioOpen&&!garageTabOpen?Math.min(1,Math.max(0,Math.abs(state.speed)/58)*(state.boostActive?1:.72)):0;
    const size=renderer.getDrawingBufferSize(new THREE.Vector2());
    updatePCHeatHazeEffect(pcComposerState.heatHazeEffect,{THREE,car,camera,time:performance.now()*.001,intensity:heatIntensity,profile:getPCHeatHazeProfile(pcGraphicsProfile.id),velocity:{x:latestSim?.vx??engine.vx??0,z:latestSim?.vz??engine.vz??0},motionIntensity,width:size.x,height:size.y});
    if(getWorldEnvironmentState('pcBloomSelectionCar')!==car){
      const emissive=[];
      car?.traverse?.(object=>{if(!object.isMesh)return;const materials=Array.isArray(object.material)?object.material:[object.material];if(materials.some(material=>material?.emissive&&((material.emissive.r+material.emissive.g+material.emissive.b)>.12||Number(material.emissiveIntensity)>.8)))emissive.push(object);});
      pcComposerState.setBloomMeshes(emissive);setWorldEnvironmentState('pcBloomSelectionCar',car);
    }
    pcComposerState.render(dt);
  }else{const mobileHeatHazeState=getWorldEnvironmentState('mobileHeatHazeState');if(mobileGraphics&&mobileHeatHazeState){const heatIntensity=getMobileHeatHazeIntensity({active:state.started&&!state.paused,speed:state.speed,throttle:state.throttle,boost:state.boostActive,studio:studioOpen||garageTabOpen});updateMobileHeatHaze(mobileHeatHazeState,{camera,car,time:performance.now()*.001,intensity:heatIntensity,qualityTier:mobilePerformanceState.qualityTier});}renderer.render(scene,camera);}
  if(pcGraphicsDevice&&pcGpuFrameTimer?.supported)pcGpuFrameTimer.end();
}
function bindCriticalMapSelection(){
  // Map selection must remain available even if an unrelated optional menu
  // control fails to bind. Persisted ids from the retired catalogue are
  // normalized before world construction above.
  document.querySelectorAll('[data-map]').forEach(button=>{
    if(button.dataset.mapSelectionBound==='true')return;
    button.dataset.mapSelectionBound='true';
    button.addEventListener('click',event=>{
      event.preventDefault();
      const mapId=button.dataset.map;
      pageLifecycleDiagnostics.record('map-card-click',{mapId,pointerType:event.pointerType||'unknown'});
      try{
        selectMap(mapId);
        pageLifecycleDiagnostics.record('map-card-handler-complete',{mapId,activeMapId});
      }catch(err){
        pageLifecycleDiagnostics.record('map-card-handler-failed',{mapId,error:String(err?.message||err)});
        console.error('Macro Drift map selection failed:',err);
        const error=$('error');
        if(error){error.textContent='MAP LOAD FAILED: '+(err?.message||'Unable to load selected destination.');error.classList.remove('hidden');}
      }
    });
  });
}
function bindCriticalWorldEntry(){
  const button=$('startBtn');
  if(!button||button.dataset.worldEntryBound==='true')return;
  button.dataset.worldEntryBound='true';
  button.addEventListener('click',()=>{
    try{
      startupDiagnostics.record('enter-world-clicked');
      showMapSelection();
    }catch(err){
      console.error('Macro Drift world entry failed:',err);
      const error=$('error');
      if(error){error.textContent='WORLD ENTRY FAILED: '+(err?.message||'Unable to open destination selection.');error.classList.remove('hidden');}
      showToast('WORLD ENTRY FAILED · CHECK ERROR PANEL');
    }
  });
}
async function init(){
  const boot=await runRuntimeBootSequence([
    {name:'critical-entry-bindings',run:()=>{bindCriticalWorldEntry();bindCriticalMapSelection();}},
    {name:'world-build',critical:true,run:()=>{
      worldInitializationStage='world-build';
      startupDiagnostics.record('world-build-started',{mapId:activeMapId,gameMode:activeGameMode});
      buildWorld();builtWorldMapId=activeMapId;
      worldInitializationStage='simulation-clock';clock=new THREE.Clock();
      const readiness=getWorldReadiness();
      if(!scene||!renderer||!car||!clock)throw new Error('Core world construction returned incomplete resources: '+readiness.missing.join(', '));
      worldReady=true;worldInitializationError=null;worldInitializationStage='world-ready';
      startupDiagnostics.record('world-ready',{mapId:activeMapId,gameMode:activeGameMode});
    }},
    {name:'launch-controls',run:bindLaunchControls},
    {name:'ui-bindings',run:()=>{bind();startupDiagnostics.record('ui-bind-complete');}},
    {name:'garage-studio',run:()=>renderModificationStudio()},
    {name:'simulation-bot-ui',run:()=>simBot.mountUi()},
    {name:'initial-hud',run:()=>{
      $('selectedMapName').textContent=ACTIVE_MAPS[activeMapId].name;
      $('selectedMapDescription').textContent=ACTIVE_MAPS[activeMapId].description;
      $('selectedVehicleName').textContent=VEHICLES[selectedVehicleId].name;
      $('selectedVehicleDescription').textContent=VEHICLES[selectedVehicleId].description;
      updateHud();
    }},
    {name:'start-frame-loop',run:()=>{window.__macroBooted=true;frame();}}
  ],{
    onStage:stage=>startupDiagnostics.record('boot-stage-'+stage.status,{stage:stage.name}),
    onFailure:(stage,err)=>{
      const message=String(err?.message||err);
      startupDiagnostics.record('boot-stage-failed',{stage:stage.name,message});
      console.error('Macro Drift boot stage failed:',stage.name,err);
      if(stage.name==='world-build'){
        worldReady=false;worldInitializationError=err;worldInitializationStage='world-build-failed';
        startupDiagnostics.failure(err);lastRuntimeError=message;lastRuntimeErrorStack=String(err?.stack||'');
        const error=$('error');
        if(error){error.textContent='3D START ERROR: '+message;error.classList.remove('hidden');}
        bindLaunchControls();
      }else{
        lastRuntimeError='Optional '+stage.name+' stage failed: '+message;
        lastRuntimeErrorStack=String(err?.stack||'');
      }
    }
  });
  if(!boot.ok)return;
}
init();