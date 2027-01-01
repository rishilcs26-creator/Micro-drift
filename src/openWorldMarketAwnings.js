// Deterministic shade awnings for planned market display windows.
const finite=Number.isFinite;
export function createOpenWorldMarketAwningPlan(storefronts,{maxAwnings=96,depth=1.05,frontProjection=.72,stripeCount=5,pitch=.12}={}){
 if(!Array.isArray(storefronts)||!Number.isInteger(maxAwnings)||maxAwnings<0||maxAwnings>320||
  !finite(depth)||depth<.5||depth>2||!finite(frontProjection)||frontProjection<.3||frontProjection>1.5||
  !Number.isInteger(stripeCount)||stripeCount<3||stripeCount>9||!finite(pitch)||pitch<0||pitch>.35)
  throw new RangeError('Market awning settings are invalid');
 const awnings=[];
 for(let storefrontIndex=0;storefrontIndex<storefronts.length&&awnings.length<maxAwnings;storefrontIndex++){
  const storefront=storefronts[storefrontIndex];
  if(!storefront||![storefront.yaw,storefront.frontOffset].every(finite)||!Array.isArray(storefront.displays))continue;
  for(const display of storefront.displays){
   if(awnings.length>=maxAwnings)break;
   if(!display||![display.along,display.width,display.height,display.centerY].every(finite)||display.width<1||display.height<.5)continue;
   const width=display.width+.5;
   awnings.push(Object.freeze({
    storefrontIndex,along:display.along,width,depth,
    frontOffset:storefront.frontOffset+frontProjection,
    centerY:display.centerY+display.height*.5+.42,
    supportHeight:.48,pitch,stripeCount,kind:'market-window-awning'
   }));
  }
 }
 return Object.freeze({awnings:Object.freeze(awnings),awningCount:awnings.length,
  truncated:awnings.length===maxAwnings&&storefronts.reduce((sum,s)=>sum+(Array.isArray(s?.displays)?s.displays.length:0),0)>awnings.length});
}
