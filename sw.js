/* Semenit Islam service worker: app shell offline + cache surat & audio yang sudah dibuka */
const V='semenit-v185';
const CORE=['./','index.html','config.js','manifest.json','vendor/supabase.min.js','icons/icon-192-v2.png','icons/icon-512-v2.png','icons/apple-touch-icon-v2.png',
 'fonts/amiri-quran-arabic-400-normal.woff2','fonts/noto-naskh-arabic-arabic-400-normal.woff2','fonts/noto-naskh-arabic-arabic-600-normal.woff2','fonts/manrope-latin-wght-normal.woff2','audio/bsm.mp3'];
const RT='semenit-rt';/* surat, terjemahan Al-Qur'an, audio & font yang sudah dibuka tetap tersimpan saat versi aplikasi naik */
const LIM=400;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==RT).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const trim=async()=>{try{const c=await caches.open(RT),ks=await c.keys();for(let i=0;i<ks.length-LIM;i++)await c.delete(ks[i])}catch(x){}};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/config.js')||u.pathname.endsWith('/sw.js')){
    /* jaringan dulu, tapi kalau sinyal lambat (>3 detik) pakai salinan terakhir dan perbarui di belakang */
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(new Promise(ok=>{let done=false;const fin=v=>{if(!done&&v){done=true;ok(v)}};
      const fb=()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):null));
      const t=setTimeout(()=>fb().then(fin),3000);
      net.then(res=>{clearTimeout(t);fin(res)}).catch(()=>{clearTimeout(t);fb().then(m=>fin(m||Response.error()))})}));return}
  if(r.headers.has('range'))return;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.status===200){const c=res.clone(),keep=/\/(q|audio|fonts)\//.test(u.pathname)&&!CORE.some(x=>u.pathname.endsWith('/'+x));caches.open(keep?RT:V).then(x=>x.put(r,c)).then(()=>keep&&trim())}return res})));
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
