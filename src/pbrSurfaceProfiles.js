// Physically based surface response presets for shared, procedural texture families.
const PROFILES=Object.freeze({
 carbon:{roughness:.34,roughnessVariation:.08,normalStrength:.18},rubber:{roughness:.91,roughnessVariation:.06,normalStrength:.36},
 brushed:{roughness:.42,roughnessVariation:.14,normalStrength:.22},wood:{roughness:.76,roughnessVariation:.1,normalStrength:.42},
 asphalt:{roughness:.88,roughnessVariation:.12,normalStrength:.48},grass:{roughness:.97,roughnessVariation:.08,normalStrength:.58},
 dirt:{roughness:.98,roughnessVariation:.1,normalStrength:.62},gravel:{roughness:.96,roughnessVariation:.13,normalStrength:.72},
 rock:{roughness:.94,roughnessVariation:.1,normalStrength:.78},sand:{roughness:.99,roughnessVariation:.06,normalStrength:.34},
 mud:{roughness:.99,roughnessVariation:.08,normalStrength:.46},snow:{roughness:.96,roughnessVariation:.04,normalStrength:.16},
 concrete:{roughness:.91,roughnessVariation:.1,normalStrength:.36},paper:{roughness:.94,roughnessVariation:.035,normalStrength:.12},
 cloth:{roughness:.93,roughnessVariation:.04,normalStrength:.2},cardboard:{roughness:.9,roughnessVariation:.07,normalStrength:.28},
 plastic:{roughness:.43,roughnessVariation:.08,normalStrength:.12},paint:{roughness:.34,roughnessVariation:.06,normalStrength:.08}
});
export function getPbrSurfaceProfile(kind){return PROFILES[kind]||PROFILES.paint;}
export function listPbrSurfaceProfiles(){return Object.keys(PROFILES);}
