export function getWorldBuildResource(registry,key){
 if(!registry||typeof key!=='string'||!key.trim())return null;
 const staged=registry.staging?.get(key);
 if(staged!==undefined&&staged!==null)return staged;
 const current=registry.current?.get(key);
 return current===undefined?null:current;
}
