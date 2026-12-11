// Filmdle service worker: uygulamayı çevrimdışı da açar, posterleri önbelleğe alır
const V='filmdle-v5';
const CORE=['./','index.html','films.json','album.html','albums.json','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
  // Sayfa ve film listesi: önce ağ (güncel kalsın), yoksa önbellek
  if(u.pathname.endsWith('/')||u.pathname.endsWith('.html')||u.pathname.endsWith('films.json')||u.pathname.endsWith('albums.json')){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));return}
  // Poster paketleri ve ikonlar: önce önbellek
  e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r})));
});
