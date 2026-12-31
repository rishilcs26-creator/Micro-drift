const CACHE_PREFIX='macro-drift-pwa-';
const CACHE_NAME=CACHE_PREFIX+'shell-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.svg','./icons/icon-512.svg'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.headers.has('range'))return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 // Large world/vehicle binaries stay network-backed; never fill phone storage with map archives.
 if(/\.(?:glb|gltf|3mf|zip|ktx2|basis|mp4|webm|ogg|mp3)(?:$|\?)/i.test(url.pathname))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE_NAME);cache.put('./index.html',response.clone());}
    return response;
   }catch{
    return (await caches.match('./index.html'))||Response.error();
   }
  })());
  return;
 }
 if(/\.(?:js|css|json|webmanifest|svg|png|woff2?)(?:$|\?)/i.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   const cached=await cache.match(request);
   const network=fetch(request).then(response=>{
    if(response.ok)cache.put(request,response.clone());
    return response;
   });
   if(cached){event.waitUntil(network.catch(()=>{}));return cached;}
   try{return await network;}catch{return Response.error();}
  })());
 }
});
