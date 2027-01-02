const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const AUDIO_FILES=Object.freeze({
 start:'macro_drift_game_sfx/engine/engine_start_mixkit_1566.mp3',
 drift:'macro_drift_game_sfx/tyres/tyre_drift_slide_zapsplat.mp3',
 wheelspin:'macro_drift_game_sfx/tyres/tyre_wheelspin_launch_zapsplat.mp3',
 landing:'macro_drift_game_sfx/impacts/impact_suspension_landing_soft.mp3',
 pothole:'macro_drift_game_sfx/impacts/impact_pothole_bp.mp3',
 wind:'macro_drift_game_sfx/environment/env_wind_open_road_loop.mp3',
 menu:'macro_drift_game_sfx/ui/ui_menu_confirm.mp3'
});
export function readZipDirectory(bytes){
 const view=new DataView(bytes),u8=new Uint8Array(bytes);let end=-1;
 for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){end=i;break;}
 if(end<0)throw new Error('SFX archive directory missing');
 const count=view.getUint16(end+10,true),offset=view.getUint32(end+16,true),entries=new Map();let p=offset;
 for(let i=0;i<count;i++){
  if(view.getUint32(p,true)!==0x02014b50)throw new Error('Invalid SFX archive entry');
  const method=view.getUint16(p+10,true),compressedSize=view.getUint32(p+20,true),nameLength=view.getUint16(p+28,true),extraLength=view.getUint16(p+30,true),commentLength=view.getUint16(p+32,true),localOffset=view.getUint32(p+42,true);
  const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nameLength));
  entries.set(name,{method,compressedSize,localOffset});p+=46+nameLength+extraLength+commentLength;
 }
 return entries;
}
async function extractZipEntry(bytes,entry){
 const view=new DataView(bytes),u8=new Uint8Array(bytes),p=entry.localOffset;
 if(view.getUint32(p,true)!==0x04034b50)throw new Error('Invalid SFX local header');
 const nameLength=view.getUint16(p+26,true),extraLength=view.getUint16(p+28,true),start=p+30+nameLength+extraLength;
 const compressed=u8.slice(start,start+entry.compressedSize);
 if(entry.method===0)return compressed.buffer;
 if(entry.method!==8||typeof DecompressionStream!=='function')throw new Error('Unsupported SFX compression');
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 return await new Response(stream).arrayBuffer();
}
export function createGameSfx({AudioContextClass=globalThis.AudioContext??globalThis.webkitAudioContext,fetchImpl=globalThis.fetch,archiveUrl=new URL('../macro_drift_game_sfx.zip',import.meta.url)}={}){
 let context=null,master=null,loading=null,loaded=false,enabled=true,volume=.55;
 const buffers=new Map(),lastPlayed=new Map();let voices=0,windNode=null,windGain=null,windStopping=false;
 const build=()=>{if(context)return true;if(typeof AudioContextClass!=='function')return false;try{context=new AudioContextClass();master=context.createGain();master.gain.value=volume;master.connect(context.destination);return true;}catch{context=null;master=null;return false;}};
 const load=()=>{
  if(loading)return loading;
  if(!build()||typeof fetchImpl!=='function')return Promise.resolve(false);
  loading=(async()=>{try{
   const response=await fetchImpl(archiveUrl);if(!response.ok)throw new Error('SFX archive request failed');
   const bytes=await response.arrayBuffer(),entries=readZipDirectory(bytes);
   await Promise.all(Object.entries(AUDIO_FILES).map(async([key,path])=>{
    const entry=entries.get(path);if(!entry)return;
    const data=await extractZipEntry(bytes,entry);buffers.set(key,await context.decodeAudioData(data.slice(0)));
   }));
   loaded=buffers.size>0;return loaded;
  }catch(error){loading=null;return false;}})();return loading;
 };
 const unlock=()=>{if(!build())return Promise.resolve(false);if(context.state==='suspended')context.resume().catch(()=>{});return load();};
 const play=(name,{gain=1,rate=1,cooldown=0,loop=false}={})=>{
  if(!enabled||!context||!master||!loaded)return false;
  const buffer=buffers.get(name);if(!buffer||voices>=12)return false;
  const now=context.currentTime;if(now-(lastPlayed.get(name)??-Infinity)<cooldown)return false;lastPlayed.set(name,now);
  try{const source=context.createBufferSource(),level=context.createGain();source.buffer=buffer;source.playbackRate.value=clamp(rate,.65,1.5);source.loop=loop;level.gain.value=clamp(gain,0,1);source.connect(level);level.connect(master);voices++;source.onended=()=>{voices=Math.max(0,voices-1);source.disconnect();level.disconnect();};source.start();return true;}catch{return false;}
 };
 const stopLoops=()=>{if(windNode){try{windNode.stop();}catch{}try{windNode.disconnect();}catch{}windNode=null;}if(windGain){try{windGain.disconnect();}catch{}windGain=null;}windStopping=false;};
 const fadeWindOut=()=>{
  if(!windNode||windStopping||!context)return;
  const source=windNode,now=context.currentTime;
  try{windGain?.gain.cancelScheduledValues?.(now);windGain?.gain.setTargetAtTime(0,now,.08);source.stop(now+.48);windStopping=true;}catch{stopLoops();}
 };
 const setWindLevel=(speedRatio=0,active=true)=>{
  const target=active?clamp(speedRatio*speedRatio*.18,0,.18):0;
  if(!enabled||!context||!master||!loaded||target<=.004){fadeWindOut();return;}
  if(!windNode||windStopping){
   const buffer=buffers.get('wind');if(!buffer)return;
   try{
    const source=context.createBufferSource(),level=context.createGain();
    source.buffer=buffer;source.loop=true;level.gain.value=0;
    source.connect(level);level.connect(master);
    source.onended=()=>{try{source.disconnect();level.disconnect();}catch{}if(windNode===source){windNode=null;windGain=null;windStopping=false;}};
    windNode=source;windGain=level;windStopping=false;source.start();
   }catch{stopLoops();return;}
  }
  if(windGain)windGain.gain.setTargetAtTime(target,context.currentTime,.12);
 };
 const setEnabled=value=>{enabled=Boolean(value);if(master&&context)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.04);if(!enabled)fadeWindOut();};
 const setVolume=value=>{volume=clamp(Number.isFinite(Number(value))?Number(value):volume,0,1);if(master&&context)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.04);return volume;};
 const dispose=()=>{stopLoops();try{context?.close();}catch{}context=null;master=null;buffers.clear();loaded=false;loading=null;};
 return Object.freeze({unlock,load,play,setWindLevel,stopLoops,setEnabled,setVolume,dispose,get loaded(){return loaded;},get enabled(){return enabled;},get volume(){return volume;}});
}
