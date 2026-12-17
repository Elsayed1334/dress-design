const CACHE='dress-v65';
const ASSETS=[
  'fonts/cairo-400.woff2','fonts/cairo-700.woff2','./','index.html','style.css?v=54','qrcode.js?v=44','app.js?v=44','features.js?v=44','pipeline.js?v=44','cloud.js?v=52','i18n.js?v=53','auth2.js?v=60','ops.js?v=61','jsbarcode.js?v=53','sync2.js?v=62','parts.js?v=44','wa.js?v=1','models/base-model.jpg','models/base-model-hijab.jpg','manifest.json','img/icon-192.png','img/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();n.ok?caches.open(CACHE).then(c=>c.put(e.request,cp)):null;return n}).catch(()=>r)))});
