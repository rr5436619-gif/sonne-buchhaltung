const CACHE='sonne-bh-v35';
const SHELL=['./','./index.html','./app.html','./lager.js','./plus.js','./service.js','./team.js','./team.html','./install.html','./apple-touch-icon.png','./partner.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./gdpdu-01-08-2002.dtd'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./app.html'))));});
