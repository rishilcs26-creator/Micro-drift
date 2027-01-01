// Deterministic lichen colonies on exposed roadside rock faces.
const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
const unit=n=>(hash(n)>>>0)/4294967296;
const PALETTES=Object.freeze({desk:[0x65745b,0x77816a,0x8b8b70],pencil:[0x6d795d,0x85846b,0x9a9073],domino:[0x777c59,0x92906b,0xa39a76],watch:[0x526f59,0x68806a,0x849078],painter:[0x6e7859,0x8b8968,0xa19a78],vinyl:[0x68745e,0x82836a,0x999078],carpenter:[0x657054,0x7f8060,0x958c6d],scholar:[0x6b765f,0x858571,0x9a967e],mechanic:[0x66766d,0x7e8980,0x969a8a],breakfast:[0x777b55,0x92906a,0xa69c76],attic:[0x6d735e,0x85816c,0x9a9079]});
export function createOpenWorldRockLichenPlan({rocks=[],seed=1,destinationId='desk',maxCount=1800,coverage=.58}={}){
 if(!Array.isArray(rocks))throw new TypeError('Lichen rocks must be an array');
 if(!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>4000||!Number.isFinite(coverage)||coverage<0||coverage>1)throw new RangeError('Lichen settings are invalid');
 const palette=PALETTES[destinationId]||PALETTES.desk,colonies=[];
 for(let i=0;i<rocks.length&&colonies.length<maxCount;i++){
  const rock=rocks[i];if(!rock||![rock.x,rock.y,rock.z,rock.scaleX,rock.scaleY,rock.scaleZ].every(Number.isFinite))continue;
  const count=2+(hash(seed+i*97)%3);
  for(let j=0;j<count&&colonies.length<maxCount;j++){
   const h=hash(seed+i*977+j*131),angle=unit(h)*Math.PI*2,radius=Math.sqrt(unit(h^0x9e3779b9))*coverage;
   // Outcrop instances are centred at ground + 0.72 * scaleY. Place colonies
   // on the upper exposed face in parent-local space, then apply the exact
   // XYZ Euler transform used by the parent InstancedMesh.
   const localAngle=angle;
   const localHeight=.29+unit(h^0x85ebca6b)*.16*coverage;
   const ly=rock.scaleY*localHeight;
   // Match the tapered upper profile of the shared outcrop mesh (0.67 at
   // local y=0.23 to 0.38 at local y=0.47); seed just outside that surface.
   const surfaceRadius=.67+((localHeight-.23)/(.47-.23))*(.38-.67);
   const localRadius=surfaceRadius*(.96+unit(h^0x27d4eb2d)*.035);
   const lx=Math.cos(localAngle)*rock.scaleX*localRadius;
   const lz=Math.sin(localAngle)*rock.scaleZ*localRadius;
   const tiltX=rock.tiltX||0,tiltZ=rock.tiltZ||0,yaw=rock.rotation||0;
   const sx=Math.sin(tiltX),cx=Math.cos(tiltX),sy=Math.sin(yaw),cy=Math.cos(yaw),sz=Math.sin(tiltZ),cz=Math.cos(tiltZ);
   // Match THREE.Euler('XYZ'): R = Rx * Ry * Rz.
   const x3=cy*cz*lx-cy*sz*ly+sy*lz;
   const y3=(sx*sy*cz+cx*sz)*lx+(-sx*sy*sz+cx*cz)*ly-sx*cy*lz;
   const z3=(-cx*sy*cz+sx*sz)*lx+(cx*sy*sz+sx*cz)*ly+cx*cy*lz;
   const x=rock.x+x3,z=rock.z+z3;
   const y=rock.y+rock.scaleY*.72+y3+rock.scaleY*.018;
   const localNx=Math.cos(localAngle)/rock.scaleX,localNy=1.2083333333333333/rock.scaleY,localNz=Math.sin(localAngle)/rock.scaleZ;
   const normalX=cy*cz*localNx-cy*sz*localNy+sy*localNz;
   const normalY=(sx*sy*cz+cx*sz)*localNx+(-sx*sy*sz+cx*cz)*localNy-sx*cy*localNz;
   const normalZ=(-cx*sy*cz+sx*sz)*localNx+(cx*sy*sz+sx*cz)*localNy+cx*cy*localNz;
   const normalLength=Math.hypot(normalX,normalY,normalZ)||1;
   const size=.12+unit(h^0x27d4eb2d)*.24;
   colonies.push(Object.freeze({x,y,z,scaleX:size*(1.1+unit(h^0xc2b2ae35)*.8),scaleY:.025+size*.12,scaleZ:size*(.8+unit(h^0x165667b1)*.7),rotation:unit(h^0x51ed270b)*Math.PI*2,normalX:normalX/normalLength,normalY:normalY/normalLength,normalZ:normalZ/normalLength,tiltX,tiltZ,color:palette[h%palette.length],parentIndex:i}));
  }
 }
 return Object.freeze({colonies:Object.freeze(colonies),count:colonies.length,rockCount:rocks.length,seed,destinationId});
}
