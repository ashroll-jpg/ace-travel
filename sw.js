/* Ace Travel service worker — bulletproof offline */
const CACHE='ace-travel-v11';
const CORE=[
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  // the map library, so the Map tab works with no signal (map tiles still need a connection)
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,700&display=swap'
];

// Install: pre-cache the app shell
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{})));
});

// Activate: clean old caches
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

// Fetch strategy:
//  - Navigations & the app itself: network-first (revalidating past the HTTP cache), fall back to cache (so you get updates online, but it works offline)
//  - Fonts, the map library & other GET assets: cache-first, update in background
//  - API calls (anthropic, firebase, github sync, openstreetmap, wikipedia, open-meteo, holidays, exchange rates): network-only (never cache; fail gracefully offline)
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);

  // never intercept API / tile / photo calls — let them hit network (and fail cleanly offline)
  if(/api\.anthropic\.com|api\.github\.com|githubusercontent\.com|nominatim\.openstreetmap|tile\.openstreetmap|basemaps\.cartocdn|wikipedia\.org|open-meteo\.com|date\.nager\.at|frankfurter\.app|cloudflare|firestore\.googleapis|identitytoolkit|securetoken|firebaseapp\.com|firebaseinstallations|googleapis\.com\/(?!css)/.test(url.href)){
    return; // default browser handling
  }

  // app document: network-first
  if(req.mode==='navigate' || url.pathname.endsWith('index.html') || url.pathname.endsWith('/')){
    e.respondWith(
      fetch(req,{cache:'no-cache'}).then(res=>{
        const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
        return res;
      }).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html')))
    );
    return;
  }

  // other GET assets (fonts, etc.): cache-first, refresh in background
  e.respondWith(
    caches.match(req).then(cached=>{
      const network=fetch(req).then(res=>{
        const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
        return res;
      }).catch(()=>cached);
      return cached||network;
    })
  );
});
