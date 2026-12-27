// Opens from the cache at once, then refreshes the cached copy in the background when online.
const CACHE='fiendish-v5',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('fiendish-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  const fresh=fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque'){const copy=r.clone();await (await caches.open(CACHE)).put(e.request,copy)}return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(e.request,{ignoreSearch:u.origin===location.origin}).then(hit=>hit||fresh));
});
