// Funciona sin conexión. Sube el número en cada cambio (leche-vN).
const V='leche-v1',FILES=['./','manifest.json','leche-180.png','leche-192.png','leche-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
// El almacén es común a todas las apps del dominio: borra solo las versiones viejas de esta.
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('leche-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const store=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request.mode==='navigate'?'./':e.request,c)))}return r};
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(store).catch(()=>caches.open(V).then(c=>c.match('./'))));return}
  e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(r=>r||fetch(e.request).then(store)));
});
