// Shared shader timing settings for low-cost animated mountain waterfall highlights.
export function createWaterfallFlowConfig({speed=1.15,intensity=.14}={}){
 if(!Number.isFinite(speed)||speed<.1||speed>4||!Number.isFinite(intensity)||intensity<0||intensity>.35)throw new RangeError('Waterfall flow settings are invalid');
 return Object.freeze({speed,intensity});
}
