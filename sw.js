// Menyimpan aplikasi di HP agar bisa dibuka tanpa internet
var CACHE='pjok-v6';
var INTI=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(INTI)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('pjok-')===0&&n!==CACHE}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);
  var sendiri=u.origin===self.location.origin;
  var pustaka=u.hostname==='cdnjs.cloudflare.com'||u.hostname==='cdn.jsdelivr.net';
  if(!sendiri&&!pustaka)return; // Google Sheets selalu langsung ke internet
  // Ambil versi terbaru dulu; kalau tidak ada internet, pakai simpanan
  e.respondWith(fetch(e.request).then(function(r){
    if(r.ok||r.type==='opaque'){var salin=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,salin)})}
    if(!r.ok&&sendiri)return caches.match(e.request,{ignoreSearch:true}).then(function(c){return c||r}); // situs bermasalah: pakai simpanan
    return r;
  }).catch(function(){return caches.match(e.request,{ignoreSearch:sendiri}).then(function(r){return r||Response.error()})}));
});
