import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root='assets/imported-worlds';
const manifest=JSON.parse(readFileSync(root+'/manifest.json','utf8'));
const ids=['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07'];
if(manifest.maps?.length!==ids.length)throw new Error('Imported map manifest must contain exactly nine maps');
for(const id of ids){
 const file=root+'/'+id+'.glb',bytes=readFileSync(file),entry=manifest.maps.find(map=>map.id===id);
 if(!entry)throw new Error('Missing manifest entry: '+id);
 if(bytes.toString('ascii',0,4)!=='glTF')throw new Error('Invalid GLB magic: '+file);
 if(bytes.readUInt32LE(4)!==2)throw new Error('Unsupported GLB version: '+file);
 if(bytes.readUInt32LE(8)!==bytes.length||statSync(file).size!==bytes.length)throw new Error('GLB length mismatch: '+file);
 const hash=createHash('sha256').update(bytes).digest('hex');
 if(hash!==entry.sha256)throw new Error('GLB checksum mismatch: '+file);
 if(!Number.isSafeInteger(entry.triangles)||entry.triangles<=0)throw new Error('Invalid triangle count: '+id);
 console.log(id+': '+entry.triangles.toLocaleString()+' triangles, '+(bytes.length/1048576).toFixed(2)+' MiB');
}
console.log('Verified all nine imported map GLBs.');
