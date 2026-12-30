const WHEEL_OFFSETS=Object.freeze([[-.66,.68],[.66,.68],[-.66,-.68],[.66,-.68]]);
export function getPCTyreContactShadowOpacity({airborne=false,suspensionTravel=0,profile='high',baseOpacity=.34}={}){
 const strength=profile==='ultra'?1:profile==='high'?.88:profile==='standard'?.72:0;
 if(airborne||strength<=0)return 0;
 const travel=Number.isFinite(suspensionTravel)?Math.max(0,Math.min(1,Math.abs(suspensionTravel))):0;
 return Math.max(0,Math.min(.48,baseOpacity*strength*(1-travel*.32)));
}
export function createPCTyreContactShadows({THREE,scene,profile='high'}){
 if(!THREE?.Mesh||!THREE?.CircleGeometry||!THREE?.ShaderMaterial||!scene?.add)throw new TypeError('Three.js and scene are required');
 const geometry=new THREE.CircleGeometry(1,32),worldPosition=THREE.Vector3?new THREE.Vector3():{x:0,y:0,z:0};
 const spots=WHEEL_OFFSETS.map(()=>{const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,toneMapped:false,uniforms:{uOpacity:{value:.3}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform float uOpacity;void main(){vec2 p=(vUv-.5)*2.0;float r=dot(p,p);float alpha=exp(-r*4.6)*(1.0-smoothstep(.18,1.0,r))*uOpacity;gl_FragColor=vec4(0.012,0.016,0.02,alpha);}'});const mesh=new THREE.Mesh(geometry,material);mesh.name='pc-tyre-ground-contact-shadow';mesh.rotation.x=-Math.PI/2;mesh.position.y=-.092;mesh.scale.set(.46,.23,1);mesh.renderOrder=2;scene.add(mesh);return mesh;});
 function update({x=0,z=0,yaw=0,airborne=false,suspension=[],wheelEntries=null,wheelPositions=null,groundHeightAt=null,profile:nextProfile=profile}={}){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=0;i<spots.length;i++){const [lx,lz]=WHEEL_OFFSETS[i],mesh=spots[i],travel=suspension[i]?.travel??0,wheelName=['frontLeft','frontRight','rearLeft','rearRight'][i],contact=wheelPositions?.[wheelName],entry=wheelEntries?.find?.(item=>item?.mesh?.name===wheelName+'WheelPivot');if(contact&&Number.isFinite(contact.x)&&Number.isFinite(contact.z)){mesh.position.x=contact.x;mesh.position.z=contact.z;}else if(entry?.mesh?.getWorldPosition){entry.mesh.getWorldPosition(worldPosition);mesh.position.x=worldPosition.x;mesh.position.z=worldPosition.z;}else{mesh.position.x=x+c*lx+s*lz;mesh.position.z=z-s*lx+c*lz;}const sampleGround=typeof groundHeightAt==='function'?groundHeightAt:null,groundY=sampleGround?sampleGround(mesh.position.x,mesh.position.z):NaN;mesh.position.y=Number.isFinite(groundY)?groundY+.018:-.092;if(sampleGround){const delta=.25,hx0=sampleGround(mesh.position.x-delta,mesh.position.z),hx1=sampleGround(mesh.position.x+delta,mesh.position.z),hz0=sampleGround(mesh.position.x,mesh.position.z-delta),hz1=sampleGround(mesh.position.x,mesh.position.z+delta);if([hx0,hx1,hz0,hz1].every(Number.isFinite)){const nx=-(hx1-hx0)/(2*delta),nz=-(hz1-hz0)/(2*delta);if(mesh.quaternion?.setFromUnitVectors&&THREE.Vector3){const normal=new THREE.Vector3(nx,1,nz);normal.normalize?.();mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);}else{mesh.rotation.z=Math.atan(nx);mesh.rotation.x=-Math.PI/2-Math.atan(nz);}}}mesh.material.uniforms.uOpacity.value=getPCTyreContactShadowOpacity({airborne,suspensionTravel:travel,profile:nextProfile});}
 }
 function dispose(){for(const mesh of spots){scene.remove(mesh);mesh.material.dispose();}geometry.dispose();}
 update({profile});return {spots,update,dispose};
}
