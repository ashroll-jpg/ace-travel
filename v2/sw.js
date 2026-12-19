/* Ace Travel v2 service worker: the app works with no signal; updates arrive when online. */
const CACHE='ace2-v12';
const CORE=['./','./index.html','./app.js?v=12','./manifest.webmanifest','../icon-180.png','../icon-192.png'];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{}))); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ace2-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs|unpkg\.com\/leaflet/.test(url.href))return;   // APIs: straight to the network
  if(/\.gs$/.test(url.pathname))return;
  const fresh=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('index.html')||url.pathname.endsWith('app.js');
  if(fresh){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{ const c=res.clone(); caches.open(CACHE).then(x=>x.put(req,c)); return res; })
      .catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>{ const net=fetch(req).then(res=>{ const c=res.clone(); caches.open(CACHE).then(x=>x.put(req,c)); return res; }).catch(()=>hit); return hit||net; }));
});
