/**
 * Derives restrained tangent-space normal and roughness detail from an
 * imported vehicle's base-colour texture when the GLB has no PBR detail maps.
 * Pixel derivation is pure/testable; browser canvas and Three.js objects are
 * created only by createVehiclePBRDetailMaps at runtime.
 */
export function deriveVehiclePBRDetailPixels(rgba,width,height,{normalStrength=1.35,roughnessBase=.88,roughnessRange=.12}={}){
 if(!rgba||!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||rgba.length<width*height*4)return null;
 const normal=new Uint8Array(width*height*4);
 const roughness=new Uint8Array(width*height*4);
 const luminance=new Float32Array(width*height);
 for(let i=0,p=0;i<width*height;i++,p+=4)luminance[i]=(rgba[p]*.2126+rgba[p+1]*.7152+rgba[p+2]*.0722)/255;
 const sample=(x,y)=>luminance[Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x))];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x,p=i*4;
  const dx=(sample(x-1,y)-sample(x+1,y))*normalStrength;
  const dy=(sample(x,y-1)-sample(x,y+1))*normalStrength;
  let nx=dx,ny=dy,nz=1;
  const length=Math.hypot(nx,ny,nz)||1;
  nx/=length;ny/=length;nz/=length;
  normal[p]=Math.round((nx*.5+.5)*255);
  normal[p+1]=Math.round((ny*.5+.5)*255);
  normal[p+2]=Math.round((nz*.5+.5)*255);
  normal[p+3]=255;
  const localContrast=Math.abs(sample(x-1,y)-sample(x+1,y))+Math.abs(sample(x,y-1)-sample(x,y+1));
  const r=Math.max(.68,Math.min(.98,roughnessBase-Math.min(roughnessRange,localContrast*.12)));
  const encoded=Math.round(r*255);
  roughness[p]=encoded;roughness[p+1]=encoded;roughness[p+2]=encoded;roughness[p+3]=255;
 }
 return {normal,roughness,width,height};
}

function readTexturePixels(image,width,height){
 let canvas;
 if(typeof OffscreenCanvas!=='undefined')canvas=new OffscreenCanvas(width,height);
 else if(typeof document!=='undefined'){canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;}
 else return null;
 const context=canvas.getContext('2d',{willReadFrequently:true});
 if(!context)return null;
 try{
  context.drawImage(image,0,0,width,height);
  return context.getImageData(0,0,width,height).data;
 }catch{return null;}
}

/** Build two capped 1024px maps so source 2K textures do not double VRAM use. */
export function createVehiclePBRDetailMaps(baseColorTexture,THREE){
 const image=baseColorTexture?.image;
 const sourceWidth=Number(image?.naturalWidth||image?.videoWidth||image?.width)||0;
 const sourceHeight=Number(image?.naturalHeight||image?.videoHeight||image?.height)||0;
 if(!sourceWidth||!sourceHeight||!THREE?.DataTexture||!THREE?.RGBAFormat)return null;
 const scale=Math.min(1,1024/Math.max(sourceWidth,sourceHeight));
 const width=Math.max(2,Math.round(sourceWidth*scale)),height=Math.max(2,Math.round(sourceHeight*scale));
 const pixels=readTexturePixels(image,width,height);
 const maps=deriveVehiclePBRDetailPixels(pixels,width,height);
 if(!maps)return null;
 const makeTexture=(data)=>{
  const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
  texture.wrapS=baseColorTexture.wrapS;
  texture.wrapT=baseColorTexture.wrapT;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter||THREE.LinearFilter;
  texture.generateMipmaps=true;
  texture.colorSpace=THREE.NoColorSpace;
  texture.needsUpdate=true;
  return texture;
 };
 return {normalMap:makeTexture(maps.normal),roughnessMap:makeTexture(maps.roughness),width,height};
}
