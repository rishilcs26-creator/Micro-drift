// Destination-specific ecology density profiles for the eleven open-world regions.
// Counts are placement budgets, not guaranteed spawned totals; safety filters can reduce them.
import {IMPORTED_MAPS} from './maps.js?v=build-595-lookout-route-integration-1';
const PROFILES=Object.freeze({
 desk:Object.freeze({trees:5200,grass:4600,shrubs:420,flowers:200,rocks:700,relief:86}),
 pencil:Object.freeze({trees:1800,grass:3500,shrubs:220,flowers:180,rocks:500,relief:34}),
 domino:Object.freeze({trees:2600,grass:2800,shrubs:260,flowers:140,rocks:1500,relief:118}),
 watch:Object.freeze({trees:9000,grass:6500,shrubs:900,flowers:240,rocks:500,relief:64}),
 painter:Object.freeze({trees:5400,grass:5600,shrubs:520,flowers:240,rocks:900,relief:92}),
 vinyl:Object.freeze({trees:2200,grass:4200,shrubs:260,flowers:220,rocks:650,relief:38}),
 carpenter:Object.freeze({trees:9500,grass:6800,shrubs:1000,flowers:240,rocks:650,relief:82}),
 scholar:Object.freeze({trees:1200,grass:2600,shrubs:220,flowers:120,rocks:320,relief:18}),
 mechanic:Object.freeze({trees:700,grass:1600,shrubs:120,flowers:80,rocks:600,relief:12}),
 breakfast:Object.freeze({trees:1400,grass:7000,shrubs:260,flowers:240,rocks:260,relief:22}),
 attic:Object.freeze({trees:5200,grass:5000,shrubs:480,flowers:160,rocks:1500,relief:132})
});
export const OPEN_WORLD_BIOME_IDS=Object.freeze(Object.keys(PROFILES));
export function getOpenWorldBiomeProfile(destinationId){
 const profileId=PROFILES[destinationId]?destinationId:(IMPORTED_MAPS[destinationId]?.openWorldTemplate||destinationId);
 return PROFILES[profileId]||PROFILES.desk;
}
