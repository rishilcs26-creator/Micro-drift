// Road mesh layers must sit above the authoritative terrain LOD surface.
// Open-world terrain is rendered at heightAt(x,z), which is zero inside the
// generated road-clearance corridor. Legacy circuit offsets remain unchanged.
const OPEN_WORLD=Object.freeze({
 earthwork:.002,
 emergencyShoulder:.008,
 shoulder:.014,
 asphalt:.022
});
const LEGACY=Object.freeze({
 earthwork:-.052,
 emergencyShoulder:-.039,
 shoulder:-.034,
 asphalt:-.026
});
export function getRoadSurfaceElevationProfile(openWorld=false){
 return openWorld?OPEN_WORLD:LEGACY;
}
