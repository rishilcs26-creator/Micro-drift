export function updateFoliageWindShader(shader,{time=0,windX=0,windZ=0,sway=0,sunDirection=null,sunIntensity=1}={}) {
 const uniforms=shader?.uniforms;
 if(!uniforms)return false;
 if(uniforms.uFoliageTime)uniforms.uFoliageTime.value=time;
 if(uniforms.uFoliageWind?.value?.set)uniforms.uFoliageWind.value.set(windX,windZ);
 if(uniforms.uFoliageSway)uniforms.uFoliageSway.value=sway;
 if(sunDirection&&uniforms.uLeafSunDirection?.value?.copy)uniforms.uLeafSunDirection.value.copy(sunDirection);
 if(uniforms.uLeafSunIntensity)uniforms.uLeafSunIntensity.value=sunIntensity;
 return true;
}
