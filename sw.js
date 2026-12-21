const KEY='hyguard-field-pilot-v1.1.10';
const paths=['./','./index.html','./assets/panel-industrial-detail.jpg','./assets/hyguard-logo.png','./assets/panel-ag.jpg','./assets/panel-comm.jpg','./assets/panel-industrial.jpg','./assets/panel-ss.jpg','./assets/field.css','./assets/app-icon-192.png','./assets/app-icon-512.png','./assets/home.js','./assets/job-pdf.js','./assets/vendor/jspdf-4.2.1.min.js','./assets/job.js','./assets/tool.js','./manifest.webmanifest','./tools/pest-blok/','./tools/pest-blok/index.html','./tools/chimney-caps/','./tools/chimney-caps/index.html'];
const urls=paths.map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(KEY);await c.addAll(urls.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('hyguard-field-pilot-')&&k!==KEY)await caches.delete(k);await self.clients.claim();})()));
const livePaths=['./','./index.html','./assets/field.css','./assets/home.js','./assets/job-pdf.js','./assets/job.js','./assets/tool.js','./manifest.webmanifest','./tools/pest-blok/','./tools/pest-blok/index.html','./tools/chimney-caps/','./tools/chimney-caps/index.html'];
const liveUrls=new Set(livePaths.map(path=>new URL(path,self.registration.scope).href));

async function freshOrOffline(request,url,cache){
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),2500);
  let response;
  try{
    response=await fetch(request,{cache:'no-cache',signal:controller.signal});
  }catch{}finally{clearTimeout(deadline);}
  if(response?.ok && !response.redirected){
    try{await cache.put(url,response.clone());}catch{}
    return response;
  }
  return await cache.match(url) || response || Response.error();
}

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';
  if(!urls.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(KEY);
    if(liveUrls.has(url.href))return freshOrOffline(event.request,url.href,cache);
    return await cache.match(url.href) || fetch(event.request);
  })());
});
