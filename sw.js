const CACHE_VERSION = '2026-12-27.1'; // bump on every release
const CACHE = `islam-${CACHE_VERSION}`;
const ASSETS=[
  "./js/app.js",
  "./assets/app.css",
  "./archive.html","./","./index.html","./names.js","./duas.js","./articles.js","./hadith.js","./fiqh.js","./history.js","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  if(e.request.mode==="navigate"||e.request.url.endsWith("index.html")){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cc=>cc.put("./index.html",c));return r;}).catch(()=>caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cc=>cc.put(e.request,c));return r;})));
});
