// Offline support: newest version when online, saved copy when offline or slow.
const C="routine-app-1.5.1", FILES=["./","cloud.js","inter.woff2","vazirmatn.woff2","manifest.webmanifest","icon-192.png","icon-512.png"], MORE=["lang.js","cyr-inter.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(FILES),...MORE.map(x=>c.add(x).catch(()=>{}))])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("routine-app-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const q=e.request, u=new URL(q.url);
  if(q.method!=="GET") return;
  if(u.origin!==location.origin) return;           // Gemini calls are never touched or stored
  const key=q.mode==="navigate"?"./":q;
  e.respondWith((async()=>{
    const c=await caches.open(C), hit=await c.match(key);
    const net=fetch(q).then(async r=>{ if(r.ok) await c.put(key,r.clone()); return r; });
    if(!hit) return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))]);
  })());
});
// tapping a reminder opens its note
self.addEventListener("notificationclick",e=>{ e.notification.close(); const id=e.notification.data;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(async l=>{ if(l.length){ await l[0].focus(); l[0].postMessage({note:id}); } else await self.clients.openWindow("./?note="+encodeURIComponent(id)); })); });
