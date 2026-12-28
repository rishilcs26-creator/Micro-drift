// Surface-aware tyre smoke and dust for full-scale drifting.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const PROFILES=Object.freeze({
 asphalt:{color:[.34,.36,.38],lifetime:1.22,lift:.34,spread:.22,emissionInterval:1},
 wetAsphalt:{color:[.57,.66,.7],lifetime:.78,lift:.68,spread:.16,emissionInterval:1.28},
 concrete:{color:[.48,.47,.43],lifetime:.92,lift:.38,spread:.32,emissionInterval:1.08},
 dirt:{color:[.48,.36,.24],lifetime:1.08,lift:.28,spread:.48,emissionInterval:.94},
 gravel:{color:[.57,.49,.37],lifetime:1.02,lift:.36,spread:.56,emissionInterval:.88},
 sand:{color:[.69,.57,.38],lifetime:1.28,lift:.48,spread:.72,emissionInterval:.82},
 mud:{color:[.31,.25,.19],lifetime:.82,lift:.2,spread:.24,emissionInterval:1.12},
 grass:{color:[.39,.43,.31],lifetime:.9,lift:.32,spread:.4,emissionInterval:1.02},
 rock:{color:[.48,.46,.42],lifetime:.94,lift:.34,spread:.38,emissionInterval:1.04},
 snow:{color:[.72,.77,.8],lifetime:1.12,lift:.58,spread:.44,emissionInterval:.96}
});
export function sampleOpenWorldDriftFx(surface='asphalt',{wetness=0}={}){
 const kind=PROFILES[surface]?surface:surface==='wet-asphalt'?'wetAsphalt':surface==='paper'||surface==='wood'?'dirt':'asphalt';
 const p=PROFILES[kind],wet=clamp(Number.isFinite(wetness)?wetness:0,0,1);
 const color=p.color.map((channel,index)=>clamp(channel+(kind==='asphalt'?wet*[.18,.2,.22][index]:0),0,1));
 return Object.freeze({surface:kind,color:Object.freeze(color),lifetime:clamp(p.lifetime*(1-wet*(kind==='asphalt'?.28:.08)),.55,1.5),lift:clamp(p.lift+wet*(kind==='asphalt'?.34:.08),.12,1),spread:clamp(p.spread*(1-wet*.28),.12,.8),emissionInterval:clamp(p.emissionInterval*(1+wet*.22),.7,1.6)});
}
