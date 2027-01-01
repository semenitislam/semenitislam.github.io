// Halaman statis "Jadwal Sholat <kota>" (metode Kemenag, sama dengan aplikasi).
// Tabel bulan berjalan dirender saat build; di browser, JS menghitung ulang bulan & hari ini
// sehingga halaman tetap benar walau tidak dibangun ulang tiap bulan.
// Jalankan dari root repo: node tools/seo/jadwal.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const SITE = 'https://semenitislam.github.io';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// [slug, nama, provinsi/negara, lat, lng, zona waktu]
const CITIES = [
  ['jakarta', 'Jakarta', 'DKI Jakarta', -6.2088, 106.8456, 7], ['surabaya', 'Surabaya', 'Jawa Timur', -7.2575, 112.7521, 7],
  ['bandung', 'Bandung', 'Jawa Barat', -6.9175, 107.6191, 7], ['medan', 'Medan', 'Sumatera Utara', 3.5952, 98.6722, 7],
  ['semarang', 'Semarang', 'Jawa Tengah', -6.9667, 110.4167, 7], ['makassar', 'Makassar', 'Sulawesi Selatan', -5.1477, 119.4327, 8],
  ['palembang', 'Palembang', 'Sumatera Selatan', -2.9761, 104.7754, 7], ['tangerang', 'Tangerang', 'Banten', -6.1783, 106.6319, 7],
  ['depok', 'Depok', 'Jawa Barat', -6.4025, 106.7942, 7], ['bekasi', 'Bekasi', 'Jawa Barat', -6.2383, 106.9756, 7],
  ['bogor', 'Bogor', 'Jawa Barat', -6.5971, 106.806, 7], ['yogyakarta', 'Yogyakarta', 'DI Yogyakarta', -7.7956, 110.3695, 7],
  ['malang', 'Malang', 'Jawa Timur', -7.9666, 112.6326, 7], ['solo', 'Solo (Surakarta)', 'Jawa Tengah', -7.5755, 110.8243, 7],
  ['denpasar', 'Denpasar', 'Bali', -8.6705, 115.2126, 8], ['batam', 'Batam', 'Kepulauan Riau', 1.0456, 104.0305, 7],
  ['pekanbaru', 'Pekanbaru', 'Riau', 0.5071, 101.4478, 7], ['padang', 'Padang', 'Sumatera Barat', -0.9471, 100.4172, 7],
  ['bandar-lampung', 'Bandar Lampung', 'Lampung', -5.3971, 105.2668, 7], ['banjarmasin', 'Banjarmasin', 'Kalimantan Selatan', -3.3186, 114.5944, 8],
  ['balikpapan', 'Balikpapan', 'Kalimantan Timur', -1.2379, 116.8529, 8], ['samarinda', 'Samarinda', 'Kalimantan Timur', -0.5022, 117.1536, 8],
  ['pontianak', 'Pontianak', 'Kalimantan Barat', -0.0263, 109.3425, 7], ['palangka-raya', 'Palangka Raya', 'Kalimantan Tengah', -2.2136, 113.9108, 7],
  ['manado', 'Manado', 'Sulawesi Utara', 1.4748, 124.8421, 8], ['banda-aceh', 'Banda Aceh', 'Aceh', 5.5483, 95.3238, 7],
  ['jambi', 'Jambi', 'Jambi', -1.6101, 103.6131, 7], ['bengkulu', 'Bengkulu', 'Bengkulu', -3.7928, 102.2608, 7],
  ['serang', 'Serang', 'Banten', -6.12, 106.1503, 7], ['cirebon', 'Cirebon', 'Jawa Barat', -6.732, 108.5523, 7],
  ['tasikmalaya', 'Tasikmalaya', 'Jawa Barat', -7.3274, 108.2207, 7], ['mataram', 'Mataram', 'Nusa Tenggara Barat', -8.5833, 116.1167, 8],
  ['kupang', 'Kupang', 'Nusa Tenggara Timur', -10.1772, 123.607, 8], ['palu', 'Palu', 'Sulawesi Tengah', -0.8917, 119.8707, 8],
  ['kendari', 'Kendari', 'Sulawesi Tenggara', -3.9985, 122.513, 8], ['gorontalo', 'Gorontalo', 'Gorontalo', 0.5435, 123.0568, 8],
  ['ambon', 'Ambon', 'Maluku', -3.6954, 128.1814, 9], ['ternate', 'Ternate', 'Maluku Utara', 0.7893, 127.3817, 9],
  ['jayapura', 'Jayapura', 'Papua', -2.5337, 140.7181, 9], ['sorong', 'Sorong', 'Papua Barat Daya', -0.8762, 131.2558, 9],
  ['pangkal-pinang', 'Pangkal Pinang', 'Kepulauan Bangka Belitung', -2.1316, 106.1169, 7], ['tanjung-pinang', 'Tanjung Pinang', 'Kepulauan Riau', 0.9186, 104.4554, 7],
  ['kuala-lumpur', 'Kuala Lumpur', 'Malaysia', 3.139, 101.6869, 8], ['singapura', 'Singapura', 'Singapura', 1.3521, 103.8198, 8],
  ['hong-kong', 'Hong Kong', 'Hong Kong', 22.3193, 114.1694, 8], ['taipei', 'Taipei', 'Taiwan', 25.033, 121.5654, 8],
  ['tokyo', 'Tokyo', 'Jepang', 35.6762, 139.6503, 9], ['osaka', 'Osaka', 'Jepang', 34.6937, 135.5023, 9],
  ['seoul', 'Seoul', 'Korea Selatan', 37.5665, 126.978, 9],
];
const TZN = { 7: 'WIB', 8: 'WITA', 9: 'WIT' };
const isID = c => !['Malaysia', 'Singapura', 'Hong Kong', 'Taiwan', 'Jepang', 'Korea Selatan'].includes(c[2]);
const tzLabel = c => isID(c) ? TZN[c[5]] : 'waktu setempat';

// Sama dengan fungsi prayer() di index.html, metode Kemenag (Subuh 20°, Isya 18°, ihtiyat 2 menit), Ashar Syafi'i.
const PRAYER_SRC = `function PT(Y,M,D,lat,lng,tz){const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;if(M<=2){Y-=1;M+=12}
const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+D+B-1524.5;
const d=jd+(12-tz)/24-2451545;const g=rad(357.529+0.98560028*d),q=280.459+0.98564736*d;
const L=rad(q+1.915*Math.sin(g)+0.020*Math.sin(2*g)),e=rad(23.439-0.00000036*d);
const RA=deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15;const dec=Math.asin(Math.sin(e)*Math.sin(L));
const eqt=q/15-((RA%24)+24)%24;const eq=((eqt+12)%24+24)%24-12;const noon=12+tz-lng/15-eq,phi=rad(lat);
const T=a=>deg(Math.acos((-Math.sin(rad(a))-Math.sin(dec)*Math.sin(phi))/(Math.cos(dec)*Math.cos(phi))))/15;
const asrA=Math.atan(1/(1+Math.tan(Math.abs(phi-dec))));const asrT=deg(Math.acos((Math.sin(asrA)-Math.sin(dec)*Math.sin(phi))/(Math.cos(dec)*Math.cos(phi))))/15;
const ih=2/60,mg=noon+T(0.833)+ih;const r=[noon-T(20)+ih,noon-T(0.833)-ih,noon+ih+1/60,noon+asrT+ih,mg,noon+T(18)+ih].map(h=>Math.ceil(h*60));
return [r[0]-10].concat(r)}
function HM(m){return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}`;
const PT = new Function(PRAYER_SRC + '; return {PT, HM};')();

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const COLS = ['Imsak', 'Subuh', 'Terbit', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
const now = new Date(), BY = now.getUTCFullYear(), BM = now.getUTCMonth() + 1;

function monthRows(c, Y, M) {
  const days = new Date(Date.UTC(Y, M, 0)).getUTCDate(), rows = [];
  for (let D = 1; D <= days; D++) {
    const t = PT.PT(Y, M, D, c[3], c[4], c[5]); const wd = new Date(Date.UTC(Y, M - 1, D)).getUTCDay();
    rows.push(`<tr data-d="${D}"><td>${HARI[wd].slice(0, 3)}, ${D}</td>${t.map(m => `<td>${PT.HM(m)}</td>`).join('')}</tr>`);
  }
  return rows.join('');
}

const CSS = fs.readFileSync(path.join(ROOT, 'tools', 'seo', 'gen.js'), 'utf8').match(/const CSS = `([\s\S]*?)`;/)[1] + `
.today{background:var(--g);color:#fff;border-radius:20px;padding:18px;margin:16px 0}.today h2{font-size:16px;margin:0 0 2px;color:#cfe9dc;font-weight:600}
.today .nx{font-size:14px;color:#cfe9dc;margin:0 0 12px}.today .nx b{color:#fff}
.tg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tg div{background:rgba(255,255,255,.1);border-radius:12px;padding:9px 10px}.tg div.on{background:#f5d27a;color:#1f2a24}
.tg small{display:block;font-size:12px;opacity:.85}.tg b{font-size:19px;font-variant-numeric:tabular-nums}
.tw{overflow-x:auto;margin:10px 0 20px;border:1px solid var(--line);border-radius:14px}
table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
th,td{padding:8px 9px;text-align:center;border-bottom:1px solid var(--line)}th{background:var(--soft);font-size:12.5px;color:var(--mute);position:sticky;top:0}
td:first-child,th:first-child{text-align:left}tr.hi td{background:#eaf6f0;font-weight:700}
.note{font-size:13.5px;color:var(--mute)}`;

function page(c) {
  const [sl, name, prov, lat, lng, tz] = c, u = `/jadwal-sholat/${sl}/`, zl = tzLabel(c);
  const t0 = PT.PT(BY, BM, now.getUTCDate(), lat, lng, tz);
  const title = `Jadwal Sholat ${name} Hari Ini & Sebulan (Kemenag) · Semenit Islam`;
  const desc = `Jadwal sholat ${name} hari ini dan sebulan penuh: imsak, subuh, dzuhur, ashar, maghrib, isya (${zl}). Metode Kemenag RI. Adzan otomatis gratis di aplikasi Semenit Islam.`;
  const others = CITIES.filter(x => x !== c && isID(x) === isID(c)).slice(0, 14);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: `Jadwal Sholat ${name}`, description: desc, inLanguage: 'id', url: SITE + u,
      about: { '@type': 'City', name, geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } },
      publisher: { '@type': 'Organization', name: 'Semenit Islam', url: SITE } },
    { '@type': 'BreadcrumbList', itemListElement: [['Semenit Islam', '/'], ['Jadwal sholat', '/jadwal-sholat/'], [name, u]].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + x[1] })) }] };
  const shareTxt = `🕌 Jadwal sholat ${name} hari ini & sebulan (Kemenag):\n${SITE}${u}`;
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${u}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${u}"><meta property="og:image" content="${SITE}/icons/og.png"><meta property="og:site_name" content="Semenit Islam"><meta property="og:locale" content="id_ID">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#1f4d3a"><link rel="icon" href="/icons/favicon-v2.png"><link rel="apple-touch-icon" href="/icons/apple-touch-icon-v2.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style></head><body>
<header><div class="w"><a href="/"><img src="/icons/icon-192-v2.png" alt=""></a><a href="/">Semenit Islam</a></div></header>
<main class="w">
<p class="bc"><a href="/">Semenit Islam</a> › <a href="/jadwal-sholat/">Jadwal sholat</a> › ${esc(name)}</p>
<h1>Jadwal Sholat ${esc(name)} Hari Ini</h1>
<p class="lead">Waktu sholat untuk ${esc(name)}, ${esc(prov)} (${zl}), dihitung dengan metode Kemenag RI: Subuh 20°, Isya 18°, ihtiyat 2 menit. Imsak 10 menit sebelum Subuh.</p>
<section class="today" aria-live="polite"><h2 id="tdate">${HARI[new Date(Date.UTC(BY, BM - 1, now.getUTCDate())).getUTCDay()]}, ${now.getUTCDate()} ${BULAN[BM - 1]} ${BY}</h2><p class="nx" id="tnext">&nbsp;</p>
<div class="tg" id="tgrid">${COLS.map((k, i) => `<div><small>${k}</small><b>${PT.HM(t0[i])}</b></div>`).join('')}</div></section>
<div class="share"><a class="wa" href="https://wa.me/?text=${encodeURIComponent(shareTxt)}" target="_blank" rel="noopener">Bagikan ke WhatsApp</a></div>
<div class="cta"><div><b>Adzan otomatis di HP</b><small>Jadwal mengikuti lokasimu, pengingat adzan, arah kiblat, Al-Qur'an & dzikir. Gratis, tanpa iklan.</small></div><a href="/#sholat">Buka aplikasi</a></div>
<h2 id="mtitle">Jadwal Sholat ${esc(name)} ${BULAN[BM - 1]} ${BY}</h2>
<div class="tw"><table><thead><tr><th>Tanggal</th>${COLS.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody id="mbody">${monthRows(c, BY, BM)}</tbody></table></div>
<p class="note">Jadwal dihitung dari koordinat pusat kota (${lat.toFixed(4)}, ${lng.toFixed(4)}). Untuk wilayah pinggiran, selisih bisa 1–3 menit; aplikasi Semenit Islam menghitung tepat dari lokasi HP-mu.</p>
<h3 class="cat">Jadwal sholat kota lain</h3><div class="more">${others.map(x => `<a href="/jadwal-sholat/${x[0]}/">${esc(x[1])}</a>`).join('')}<a href="/jadwal-sholat/">Semua kota</a></div>
<div class="more"><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/dzikir-petang/">Dzikir petang</a><a href="/dzikir-setelah-sholat/">Dzikir setelah sholat</a><a href="/ayat-kursi/">Ayat Kursi</a><a href="/doa/">Doa harian</a></div>
<footer>Perhitungan astronomis metode Kemenag RI, sama dengan yang dipakai aplikasi Semenit Islam. Bila menemukan selisih dengan jadwal resmi setempat, kabari kami di <a href="mailto:semenitislamofficial@gmail.com">semenitislamofficial@gmail.com</a>.<br>© 2026 Semenit Islam · <a href="/privacy.html">Kebijakan privasi</a> · Instagram <a href="https://www.instagram.com/semenitislam/">@semenitislam</a></footer>
</main>
<a class="fab" href="/#sholat">Adzan otomatis di aplikasi →</a>
<script>${PRAYER_SRC}
(function(){var C={lat:${lat},lng:${lng},tz:${tz}},B=${JSON.stringify(BULAN)},H=${JSON.stringify(HARI)},K=${JSON.stringify(COLS)};
function loc(){var n=new Date(Date.now()+C.tz*36e5);return{Y:n.getUTCFullYear(),M:n.getUTCMonth()+1,D:n.getUTCDate(),m:n.getUTCHours()*60+n.getUTCMinutes(),w:n.getUTCDay()}}
function draw(){var L=loc(),t=PT(L.Y,L.M,L.D,C.lat,C.lng,C.tz);
document.getElementById('tdate').textContent=H[L.w]+', '+L.D+' '+B[L.M-1]+' '+L.Y;
var nx=-1;for(var i=1;i<t.length;i++){if(i!==2&&t[i]>L.m){nx=i;break}}
document.getElementById('tgrid').innerHTML=K.map(function(k,i){return '<div'+(i===nx?' class="on"':'')+'><small>'+k+'</small><b>'+HM(t[i])+'</b></div>'}).join('');
var e=document.getElementById('tnext');if(nx>0){var d=t[nx]-L.m;e.innerHTML='Berikutnya: <b>'+K[nx]+' '+HM(t[nx])+'</b> · '+(d>=60?Math.floor(d/60)+' jam ':'')+(d%60)+' menit lagi'}else{e.innerHTML='Berikutnya: <b>Subuh</b> besok'}
var tb=document.getElementById('mbody');if(tb.getAttribute('data-ym')!==L.Y+'-'+L.M){var days=new Date(Date.UTC(L.Y,L.M,0)).getUTCDate(),h='';
for(var D=1;D<=days;D++){var r=PT(L.Y,L.M,D,C.lat,C.lng,C.tz),w=new Date(Date.UTC(L.Y,L.M-1,D)).getUTCDay();h+='<tr data-d="'+D+'"><td>'+H[w].slice(0,3)+', '+D+'</td>'+r.map(function(m){return '<td>'+HM(m)+'</td>'}).join('')+'</tr>'}
tb.innerHTML=h;tb.setAttribute('data-ym',L.Y+'-'+L.M);document.getElementById('mtitle').textContent='Jadwal Sholat ${name.replace(/'/g, "\\'")} '+B[L.M-1]+' '+L.Y}
[].forEach.call(tb.querySelectorAll('tr'),function(r){r.className=(+r.getAttribute('data-d')===L.D)?'hi':''})}
draw();setInterval(draw,30000)})();
</script>
</body></html>`;
}

const urls = [];
CITIES.forEach(c => {
  const p = path.join(ROOT, 'jadwal-sholat', c[0], 'index.html');
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, page(c)); urls.push(`/jadwal-sholat/${c[0]}/`);
});
// Halaman daftar kota
{
  const html = page(CITIES[0]); // ambil kepala & gaya dari template
  const head = html.slice(0, html.indexOf('<title>'));
  const grp = (f) => CITIES.filter(f).map(c => `<li><a href="/jadwal-sholat/${c[0]}/"><span><b>${esc(c[1])}</b><small>${esc(c[2])} · ${tzLabel(c)}</small></span></a></li>`).join('');
  const title = 'Jadwal Sholat Hari Ini Seluruh Kota di Indonesia (Kemenag) · Semenit Islam';
  const desc = 'Jadwal sholat hari ini dan sebulan untuk kota-kota di Indonesia dan kota diaspora (Tokyo, Seoul, Hong Kong, Taipei, Kuala Lumpur, Singapura). Metode Kemenag RI.';
  const out = head + `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}/jadwal-sholat/">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}/jadwal-sholat/"><meta property="og:image" content="${SITE}/icons/og.png">
<meta name="theme-color" content="#1f4d3a"><link rel="icon" href="/icons/favicon-v2.png"><style>${CSS}</style></head><body>
<header><div class="w"><a href="/"><img src="/icons/icon-192-v2.png" alt=""></a><a href="/">Semenit Islam</a></div></header>
<main class="w"><p class="bc"><a href="/">Semenit Islam</a> › Jadwal sholat</p>
<h1>Jadwal Sholat Hari Ini</h1><p class="lead">Pilih kota untuk melihat jadwal imsak, subuh, dzuhur, ashar, maghrib, dan isya hari ini serta sebulan penuh. Metode Kemenag RI.</p>
<div class="cta"><div><b>Jadwal tepat sesuai lokasimu</b><small>Aplikasi menghitung dari GPS HP, lengkap dengan adzan otomatis. Gratis, tanpa iklan.</small></div><a href="/#sholat">Buka aplikasi</a></div>
<h3 class="cat">Indonesia</h3><ul class="grid">${grp(isID)}</ul>
<h3 class="cat">Luar negeri</h3><ul class="grid">${grp(c => !isID(c))}</ul>
<div class="more"><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/dzikir-petang/">Dzikir petang</a><a href="/surat/">Al-Qur'an</a><a href="/doa/">Doa harian</a></div>
<footer>© 2026 Semenit Islam · <a href="/privacy.html">Kebijakan privasi</a></footer></main>
<a class="fab" href="/#sholat">Adzan otomatis di aplikasi →</a></body></html>`;
  fs.writeFileSync(path.join(ROOT, 'jadwal-sholat', 'index.html'), out); urls.push('/jadwal-sholat/');
}
// sitemap
const smPath = path.join(ROOT, 'sitemap.xml'), day = now.toISOString().slice(0, 10);
let sm = fs.readFileSync(smPath, 'utf8').replace(/\s*<url><loc>[^<]*\/jadwal-sholat\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
sm = sm.replace('</urlset>', urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(smPath, sm);
console.log('kota', CITIES.length, 'url', urls.length);
const j = PT.PT(2027, 1, 1, -6.2088, 106.8456, 7); console.log('Jakarta 1 Jan 2027:', j.map(PT.HM).join(' '));
