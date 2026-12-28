// Bounded shader settings for subtle moving highlights on mountain stream ribbons.
export function createMountainStreamFlowConfig({speed=1.2,intensity=.12,scale=.42}={}){
 if(!Number.isFinite(speed)||speed<.1||speed>3.5||!Number.isFinite(intensity)||intensity<0||intensity>.24||!Number.isFinite(scale)||scale<.08||scale>.9)throw new RangeError('Mountain stream flow settings are invalid');
 return Object.freeze({speed,intensity,scale});
}
