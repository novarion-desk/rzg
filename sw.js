// Netz zuerst, Zwischenspeicher nur ohne Verbindung
const VERSION='rzg-e0549a8d42';
const FILES=["./", "index.html", "lehrer.html", "geografie/naturphaenomene.html", "geografie/plattengrenzen.html", "geschichte/weg-in-den-ersten-weltkrieg.html", "geschichte/zeitstrahl.html", "stil.css", "fonts/outfit-400.woff2", "fonts/outfit-500.woff2", "fonts/outfit-700.woff2", "rzg.js", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/favicon-48.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png", "vendor/firebase-app-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-firestore-compat.js", "vendor/three.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rzg-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(r,copy));}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())));
});
