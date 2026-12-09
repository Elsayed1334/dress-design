const CACHE='dress-v42';
const ASSETS=['./','index.html','style.css?v=42','qrcode.js?v=42','app.js?v=42','features.js?v=42','pipeline.js?v=42','i18n.js?v=42','parts.js?v=42','models/base-model.jpg','models/base-model-hijab.jpg','manifest.json','img/icon-192.png','img/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return n}).catch(()=>r)))});
