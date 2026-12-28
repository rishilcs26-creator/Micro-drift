// Bounded, low-amplitude shader settings for subtle mountain pool surface ripples.
export function createMountainPoolRippleConfig({speed=1.05,intensity=.11,scale=.34}={}){
 if(!Number.isFinite(speed)||speed<.1||speed>3||!Number.isFinite(intensity)||intensity<0||intensity>.25||!Number.isFinite(scale)||scale<.08||scale>.8)throw new RangeError('Mountain pool ripple settings are invalid');
 return Object.freeze({speed,intensity,scale});
}
