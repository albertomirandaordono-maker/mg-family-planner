// Guarda la app en el móvil para que abra rápido y funcione sin conexión.
const V='mgfp-v22';
const FILES=['./','index.html','manifest.json','icon.svg','icons/ajustes.png','icons/arrastrar.png','icons/avion.png','icons/bebe.png','icons/calendario.png','icons/casa.png','icons/completado.png','icons/compra.png','icons/cumpleanos.png','icons/documentos.png','icons/punto.png','icons/toddler.png','icons/todos.png','icons/trabajo.png','icons/ubicacion.png','icon-180.png','icon-192.png','icon-512.png','pdfjs/pdf.min.mjs','pdfjs/pdf.worker.min.mjs'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res})));
});

// Aviso diario: lo manda GitHub Actions desde el repo privado (Web Push).
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  const show=self.registration.showNotification(d.title||'MG Family Planner',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:'mgfp-daily',data:{url:d.url||'./#todos'}});
  const badge=self.navigator&&self.navigator.setAppBadge&&d.badge?self.navigator.setAppBadge(d.badge).catch(()=>{}):null;
  e.waitUntil(Promise.all([show,badge]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./#todos',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}));
});
