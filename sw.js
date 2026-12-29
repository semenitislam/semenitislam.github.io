/* Semenit Islam service worker: app shell offline + cache surat & audio yang sudah dibuka */
const V='semenit-v155';
const CORE=['./','index.html','config.js','manifest.json','vendor/supabase.min.js','icons/icon-192-v2.png','icons/icon-512-v2.png','icons/apple-touch-icon-v2.png',
 'fonts/amiri-quran-arabic-400-normal.woff2','fonts/noto-naskh-arabic-arabic-400-normal.woff2','fonts/noto-naskh-arabic-arabic-600-normal.woff2','fonts/manrope-latin-wght-normal.woff2','audio/bsm.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/config.js')||u.pathname.endsWith('/sw.js')){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  if(r.headers.has('range'))return;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.status===200){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
/* Notifikasi waktu sholat (Web Push) */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Semenit Islam',body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Semenit Islam',{body:d.body||'',tag:d.tag||undefined,renotify:!!d.tag,silent:!!d.silent,
    icon:'icons/icon-192-v2.png',badge:'icons/icon-192-v2.png',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=new URL(e.notification.data&&e.notification.data.url||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.registration.scope)){w.focus();if('navigate' in w)w.navigate(url);return}}return clients.openWindow(url)}));
});
