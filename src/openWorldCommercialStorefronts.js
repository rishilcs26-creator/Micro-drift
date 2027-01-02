// Deterministic commercial shopfront facade details for market buildings.
const finite=Number.isFinite;
const SHOP_NAMES=Object.freeze(['RIDGE SUPPLY','VALLEY MARKET','ROADHOUSE GOODS','SUMMIT PROVISIONS','CANYON CORNER','NORTHBOUND STORE','TRAILSIDE TRADING','MILESTONE MERCANTILE','PIT LANE PARTS','HIGH PASS HARDWARE','CROSSROADS SHOP','FRONTIER GOODS']);
const stableHash=value=>{let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);return hash>>>0;};
export function createOpenWorldCommercialStorefrontPlan(buildings,{maxStorefronts=48,frontInset=.3}={}){
 if(!Array.isArray(buildings)||!Number.isInteger(maxStorefronts)||maxStorefronts<0||maxStorefronts>160||!finite(frontInset)||frontInset<.1||frontInset>1)throw new RangeError('Commercial storefront settings are invalid');
 const storefronts=[];
 for(let index=0;index<buildings.length&&storefronts.length<maxStorefronts;index++){
  const b=buildings[index];
  if(!b||b.kind!=='market'||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<10||b.depth<10||b.height<5)continue;
  const signWidth=Math.min(b.width*.72,13),signHeight=Math.min(1.25,b.height*.13);
  const displayWidth=Math.min(b.width*.25,4.1),displayHeight=Math.min(b.height*.38,3.1);
  storefronts.push(Object.freeze({
   buildingIndex:index,buildingId:b.districtId||'market-district-'+index,signText:SHOP_NAMES[(index+stableHash(b.districtId||String(index)))%SHOP_NAMES.length],
   x:b.x,z:b.z,yaw:b.yaw,width:b.width,depth:b.depth,
   signWidth,signHeight,signY:Math.min(b.height*.76,b.height-signHeight*.7),frontOffset:b.depth*.5+frontInset,
   displays:Object.freeze([-1,1].map(side=>Object.freeze({
    along:side*b.width*.235,width:displayWidth,height:displayHeight,
    centerY:Math.max(2.1,b.height*.39)
   }))),
   piers:Object.freeze([-1,0,1].map(side=>Object.freeze({
    along:side*b.width*.34,height:Math.min(b.height*.62,5.2),
    centerY:Math.min(b.height*.34,2.9)
   }))),
   kind:'commercial-storefront'
  }));
 }
 return Object.freeze({storefronts:Object.freeze(storefronts),storefrontCount:storefronts.length,
  truncated:storefronts.length===maxStorefronts&&buildings.filter(b=>b?.kind==='market').length>storefronts.length});
}
