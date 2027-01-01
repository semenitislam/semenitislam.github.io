// Generates static SEO pages: /surat/, /en/surah/, /doa/ and updates sitemap.xml
// Run from repo root: node tools/seo/gen.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const SITE = 'https://semenitislam.github.io';
const TODAY = new Date().toISOString().slice(0, 10);
const { SURAH, DOA, DOA_NEW } = require('./extract');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const arHtml = s => String(s ?? '').split(/<br\s*\/?>/i).map(esc).join('<br>');
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/['’‘`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const write = (rel, html) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); };

const CSS = `@font-face{font-family:"Amiri Quran";src:url(/fonts/amiri-quran-arabic-400-normal.woff2) format("woff2");font-display:swap}
:root{--g:#1f4d3a;--acc:#0b7f55;--ink:#17201c;--mute:#5b6b64;--line:#e5ebe8;--soft:#f3f6f4}
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#fff;line-height:1.6}
header{background:var(--g);color:#fff}header .w{display:flex;align-items:center;gap:10px;padding:14px 20px}header img{width:34px;height:34px;border-radius:9px}header a{color:#fff;text-decoration:none;font-weight:700}header .lang{margin-left:auto;font-weight:600;font-size:14px;opacity:.9}
.w{max-width:760px;margin:0 auto;padding:0 20px}
.bc{font-size:13.5px;color:var(--mute);margin:18px 0 0}.bc a{color:var(--acc);text-decoration:none}
h1{font-size:30px;line-height:1.2;margin:10px 0 10px;letter-spacing:-.5px}.lead{color:var(--mute);font-size:16px;margin:0 0 18px}.lead a,.f a{color:var(--acc)}
.cta{display:flex;align-items:center;gap:14px;background:#eaf6f0;border:1px solid #cfe9dc;border-radius:18px;padding:14px 16px;margin:18px 0 24px}
.cta b{display:block}.cta small{color:var(--mute)}.cta a{margin-left:auto;flex:none;background:var(--acc);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:11px 18px;white-space:nowrap}
article{border-top:1px solid var(--line);padding:20px 0}h2{font-size:20px;margin:0 0 4px}.n{display:inline-block;background:var(--soft);color:var(--acc);font-weight:700;font-size:13px;border-radius:999px;padding:2px 10px;margin-bottom:10px}
.ar{font-family:"Amiri Quran","Noto Naskh Arabic",serif;font-size:27px;line-height:2.2;direction:rtl;text-align:right;margin:6px 0 12px}
.lat{color:var(--acc);font-style:italic;margin:0 0 8px}.tr{margin:0 0 6px}.f{background:#fff8e8;border-radius:12px;padding:10px 14px;font-size:14.5px;margin:0 0 8px}.src{color:var(--mute);font-size:13.5px}
.bsm{font-family:"Amiri Quran","Noto Naskh Arabic",serif;font-size:28px;text-align:center;margin:8px 0 4px}
ul.grid{list-style:none;padding:0;margin:0 0 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
ul.grid a{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:12px 14px;color:var(--ink);text-decoration:none}
ul.grid a:hover{border-color:var(--acc)}ul.grid .no{flex:none;width:34px;height:34px;border-radius:10px;background:var(--soft);color:var(--acc);font-weight:700;display:grid;place-items:center;font-size:14px}
ul.grid small{display:block;color:var(--mute);font-size:13px}ul.grid .ara{margin-left:auto;font-family:"Amiri Quran",serif;font-size:20px;color:var(--g)}
h3.cat{font-size:17px;margin:26px 0 10px}
.pn{display:flex;justify-content:space-between;gap:10px;margin:26px 0}.pn a{border:1px solid var(--line);border-radius:999px;padding:9px 16px;color:var(--ink);text-decoration:none;font-weight:600;font-size:14.5px}
.more{display:flex;gap:10px;flex-wrap:wrap;margin:26px 0}.more a{border:1px solid var(--line);border-radius:999px;padding:9px 16px;color:var(--ink);text-decoration:none;font-weight:600;font-size:14.5px}

.share{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 6px}.share a,.share button{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:10px 16px;font-weight:700;font-size:14.5px;text-decoration:none;cursor:pointer;font-family:inherit}
.share .wa{background:#25d366;color:#fff;border:0}.share .cp{background:#fff;color:var(--ink);border:1px solid var(--line)}.share svg{width:18px;height:18px;fill:currentColor}
footer{color:var(--mute);font-size:13.5px;border-top:1px solid var(--line);padding:22px 0 90px;margin-top:20px}footer a{color:var(--acc)}
.fab{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:var(--acc);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:13px 22px;box-shadow:0 8px 24px rgba(11,127,85,.35);white-space:nowrap;font-size:15px}
@media(max-width:560px){h1{font-size:25px}.cta{flex-wrap:wrap}.cta a{margin-left:0}.ar{font-size:25px}}`;

function page({ lang, url, title, desc, h1, crumbs, body, alt, fab, type = 'Article' }) {
  const id = lang === 'id';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': type, headline: h1, name: h1, description: desc, inLanguage: lang, dateModified: TODAY,
      author: { '@type': 'Organization', name: 'Semenit Islam', url: SITE },
      publisher: { '@type': 'Organization', name: 'Semenit Islam', logo: { '@type': 'ImageObject', url: SITE + '/icons/icon-512-v2.png' } },
      mainEntityOfPage: SITE + url, image: SITE + '/icons/og.png' },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: SITE + c[1] })) }] };
  const hre = alt ? `<link rel="alternate" hreflang="${lang}" href="${SITE}${url}"><link rel="alternate" hreflang="${alt.lang}" href="${SITE}${alt.url}">` : '';
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">${hre}
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${SITE}/icons/og.png"><meta property="og:site_name" content="Semenit Islam"><meta property="og:locale" content="${id ? 'id_ID' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#1f4d3a">
<link rel="icon" href="/icons/favicon-v2.png"><link rel="apple-touch-icon" href="/icons/apple-touch-icon-v2.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style></head><body>
<header><div class="w"><a href="/"><img src="/icons/icon-192-v2.png" alt=""></a><a href="/">Semenit Islam</a>${alt ? `<a class="lang" href="${alt.url}" hreflang="${alt.lang}">${alt.lang === 'en' ? 'English' : 'Bahasa Indonesia'}</a>` : ''}</div></header>
<main class="w">
<p class="bc">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c[0])).join(' › ')}</p>
<h1>${esc(h1)}</h1>
${body}
<footer>${id
    ? `Teks Al-Qur'an & terjemahan: QuranEnc (CC-BY-4.0); transliterasi latin: Kemenag. Doa dan dzikir disusun dari Al-Qur'an dan hadits shahih. Bila menemukan kekeliruan, kabari kami di <a href="mailto:semenitislamofficial@gmail.com">semenitislamofficial@gmail.com</a>.`
    : `Qur'an text and English translation: QuranEnc (CC-BY-4.0); transliteration: Kemenag. Found a mistake? Email <a href="mailto:semenitislamofficial@gmail.com">semenitislamofficial@gmail.com</a>.`}<br>© 2026 Semenit Islam · <a href="/privacy.html">${id ? 'Kebijakan privasi' : 'Privacy'}</a> · Instagram <a href="https://www.instagram.com/semenitislam/">@semenitislam</a></footer>
</main>
<a class="fab" href="${fab[0]}">${esc(fab[1])}</a>
</body></html>`;
}

const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
const share = (text, label = 'Bagikan ke WhatsApp', copyLabel = 'Salin teks') => {
  const t = String(text).replace(/<br\s*\/?>/gi, '\n');
  return `<div class="share"><a class="wa" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${WA_SVG}${label}</a><button class="cp" type="button" data-copy="${esc(t)}" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.dataset.copy).then(()=>{this.textContent='Tersalin ✓'})">${copyLabel}</button></div>`;
};
const urls = [];
const add = u => urls.push(u);

/* ---------- Surat (ID) & Surah (EN) ---------- */
// Ejaan yang lazim dicari orang Indonesia (slug URL tetap memakai nama internasional)
const ID_NAME = {3:"Ali 'Imran",4:"An-Nisa'",9:'At-Taubah',17:"Al-Isra'",18:'Al-Kahfi',20:'Thaha',21:"Al-Anbiya'",26:"Asy-Syu'ara'",28:'Al-Qashash',34:"Saba'",35:'Fathir',36:'Yasin',37:'Ash-Shaffat',38:'Shad',41:'Fushshilat',42:'Asy-Syura',45:'Al-Jatsiyah',51:'Adz-Dzariyat',52:'Ath-Thur',58:'Al-Mujadilah',59:'Al-Hasyr',61:'Ash-Shaff',65:'Ath-Thalaq',74:'Al-Muddatstsir',78:"An-Naba'",83:'Al-Muthaffifin',84:'Al-Insyiqaq',86:'Ath-Thariq',88:'Al-Ghasyiyah',91:'Asy-Syams',92:'Al-Lail',93:'Adh-Dhuha',94:'Al-Insyirah',99:'Az-Zalzalah',102:'At-Takatsur',103:"Al-'Ashr",106:'Quraisy',108:'Al-Kautsar',111:'Al-Lahab'};
const ID_MEAN = {36:'Yasin',112:'Memurnikan Keesaan Allah'};
const idn = n => ID_NAME[n] || SURAH[n - 1][0];
const slugs = SURAH.map(s => slug(s[0]));
const BSM = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
SURAH.forEach((s, i) => {
  const n = i + 1, [name, mean0, ar, ayat, makki] = s, sl = slugs[i];
  const nid = idn(n), mean = ID_MEAN[n] || mean0, aka = nid !== name ? ` (juga ditulis ${name})` : '';
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, 'q', n + '.json'), 'utf8')).v;
  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'q', 'en', n + '.json'), 'utf8'));
  const gol = makki ? 'Makkiyah' : 'Madaniyah';
  const bsm = (n !== 1 && n !== 9) ? `<p class="bsm" lang="ar">${BSM}</p>` : '';
  const prev = n > 1 ? [slugs[i - 1], SURAH[i - 1][0], n - 1] : null, next = n < 114 ? [slugs[i + 1], SURAH[i + 1][0], n + 1] : null;
  const idUrl = `/surat/${sl}/`, enUrl = `/en/surah/${sl}/`;
  const clean = t => String(t || '').replace(/(?<=[^\s\d(])\d{1,4}\)/g, '').replace(/\s+/g, ' ').trim();

  // Indonesian
  const vid = q.map((v, k) => `<article id="${k + 1}"><span class="n">Ayat ${k + 1}</span>
<p class="ar" lang="ar">${esc(v[0])} ﴿${k + 1}﴾</p>
<p class="lat">${esc(clean(v[2]))}</p>
<p class="tr">${esc(clean(v[1]))}</p></article>`).join('\n');
  const descId = `Bacaan Surat ${nid} (${mean}) lengkap ${ayat} ayat: teks Arab, latin, dan artinya. Surat ke-${n}, golongan ${gol}. Dengarkan murottal per ayat di aplikasi Semenit Islam, gratis tanpa iklan.`;
  write(`surat/${sl}/index.html`, page({
    lang: 'id', url: idUrl, title: `Surat ${nid} Lengkap: Arab, Latin & Artinya (${ayat} Ayat) · Semenit Islam`, desc: descId,
    h1: `Surat ${nid} (${ar}): Arab, Latin & Artinya`,
    crumbs: [['Semenit Islam', '/'], ["Al-Qur'an", '/surat/'], [`Surat ${nid}`, idUrl]],
    alt: { lang: 'en', url: enUrl },
    body: `<p class="lead">Surat ${esc(nid)}${esc(aka)} artinya “${esc(mean)}”. Surat ke-${n} dalam Al-Qur'an, terdiri dari ${ayat} ayat, dan termasuk golongan ${gol}.</p>
${share(`📖 *Surat ${nid}* (${ar}) lengkap ${ayat} ayat: Arab, latin & artinya.\n\nBaca di sini, gratis tanpa iklan:\n${SITE}${idUrl}`, 'Bagikan surat ini', 'Salin link')}
<div class="cta"><div><b>Dengarkan murottal per ayat</b><small>Gratis, tanpa iklan, tanpa download. Ada jadwal sholat, dzikir & doa harian.</small></div><a href="/?s=${n}#quran">Buka di aplikasi</a></div>
${bsm}
${vid}
${n === 2 ? '<p class="f">Ayat Kursi adalah ayat ke-255 surat ini. <a href="/ayat-kursi/">Baca Ayat Kursi beserta keutamaannya →</a></p>' : ''}
<div class="pn">${prev ? `<a href="/surat/${prev[0]}/">← ${prev[2]}. ${esc(idn(prev[2]))}</a>` : '<span></span>'}${next ? `<a href="/surat/${next[0]}/">${next[2]}. ${esc(idn(next[2]))} →</a>` : '<span></span>'}</div>
<div class="more"><a href="/surat/">Daftar 114 surat</a><a href="/doa/">Doa harian</a><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/dzikir-petang/">Dzikir petang</a></div>`,
    fab: [`/?s=${n}#quran`, 'Baca & dengarkan di aplikasi →']
  }));
  add([idUrl, enUrl]);

  // English
  const ven = q.map((v, k) => `<article id="${k + 1}"><span class="n">Verse ${k + 1}</span>
<p class="ar" lang="ar">${esc(v[0])} ﴿${k + 1}﴾</p>
<p class="lat">${esc(clean(v[2]))}</p>
<p class="tr">${esc(clean(en[k]))}</p></article>`).join('\n');
  const golEn = makki ? 'Meccan' : 'Medinan';
  write(`en/surah/${sl}/index.html`, page({
    lang: 'en', url: enUrl, title: `Surah ${name} in Arabic, Transliteration & English (${ayat} Verses) · Semenit Islam`,
    desc: `Read Surah ${name} (${ar}) — all ${ayat} verses in Arabic with transliteration and English translation. Surah ${n} of the Qur'an, ${golEn}. Listen verse by verse in the free, ad-free Semenit Islam app.`,
    h1: `Surah ${name} (${ar}): Arabic, Transliteration & English`,
    crumbs: [['Semenit Islam', '/'], ["Qur'an", '/en/surah/'], [`Surah ${name}`, enUrl]],
    alt: { lang: 'id', url: idUrl },
    body: `<p class="lead">Surah ${esc(name)} is chapter ${n} of the Qur'an. It has ${ayat} verses and is a ${golEn} surah.</p>
${share(`📖 Surah ${name} (${ar}) — all ${ayat} verses in Arabic, transliteration & English:\n${SITE}${enUrl}`, 'Share on WhatsApp', 'Copy link')}
<div class="cta"><div><b>Listen verse by verse</b><small>Free, no ads, no download. Prayer times, adhkar and daily duas in English.</small></div><a href="/?s=${n}#quran">Open the app</a></div>
${bsm}
${ven}
<div class="pn">${prev ? `<a href="/en/surah/${prev[0]}/">← ${prev[2]}. ${esc(prev[1])}</a>` : '<span></span>'}${next ? `<a href="/en/surah/${next[0]}/">${next[2]}. ${esc(next[1])} →</a>` : '<span></span>'}</div>
<div class="more"><a href="/en/surah/">All 114 surahs</a></div>`,
    fab: [`/?s=${n}#quran`, 'Read & listen in the app →']
  }));
});

// Index pages
const listId = SURAH.map((s, i) => `<li><a href="/surat/${slugs[i]}/"><span class="no">${i + 1}</span><span><b>${esc(idn(i + 1))}</b><small>${esc(ID_MEAN[i + 1] || s[1])} · ${s[3]} ayat</small></span><span class="ara" lang="ar">${esc(s[2])}</span></a></li>`).join('');
write('surat/index.html', page({
  lang: 'id', url: '/surat/', title: "Al-Qur'an 114 Surat Lengkap: Arab, Latin & Artinya · Semenit Islam",
  desc: "Daftar lengkap 114 surat Al-Qur'an dengan teks Arab, latin, dan terjemahan Indonesia per ayat. Gratis, tanpa iklan.",
  h1: "Al-Qur'an 114 Surat: Arab, Latin & Artinya", type: 'CollectionPage',
  crumbs: [['Semenit Islam', '/'], ["Al-Qur'an", '/surat/']], alt: { lang: 'en', url: '/en/surah/' },
  body: `<p class="lead">Pilih surat untuk membaca teks Arab, latin, dan artinya per ayat.</p><ul class="grid">${listId}</ul><div class="more"><a href="/jadwal-sholat/">Jadwal sholat</a><a href="/ayat-kursi/">Ayat Kursi</a><a href="/doa/">Doa harian</a><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/dzikir-petang/">Dzikir petang</a></div>`,
  fab: ['/#quran', 'Buka di aplikasi →']
}));
const listEn = SURAH.map((s, i) => `<li><a href="/en/surah/${slugs[i]}/"><span class="no">${i + 1}</span><span><b>${esc(s[0])}</b><small>${s[3]} verses</small></span><span class="ara" lang="ar">${esc(s[2])}</span></a></li>`).join('');
write('en/surah/index.html', page({
  lang: 'en', url: '/en/surah/', title: "The Holy Qur'an: All 114 Surahs in Arabic, Transliteration & English · Semenit Islam",
  desc: "Read all 114 surahs of the Qur'an in Arabic with transliteration and English translation, verse by verse. Free and ad-free.",
  h1: "The Qur'an: All 114 Surahs", type: 'CollectionPage',
  crumbs: [['Semenit Islam', '/'], ["Qur'an", '/en/surah/']], alt: { lang: 'id', url: '/surat/' },
  body: `<p class="lead">Choose a surah to read the Arabic text, transliteration and English translation.</p><ul class="grid">${listEn}</ul>`,
  fab: ['/#quran', 'Open the app →']
}));
add(['/surat/', '/en/surah/']);

/* ---------- Doa (ID) ---------- */
const all = [...DOA.map(d => ({ ...d, cat: d.c })), ...DOA_NEW.map(d => ({ ...d, cat: d.g }))]
  .filter(d => d.ar && d.t);
const NOPRE = /^(doa|dzikir|ayat|membaca|al-fatihah|istighfar|shalawat|talbiyah|empat kalimat|dua kalimat|penghapus dosa|perbendaharaan surga|ruqyah)\b/i;
all.forEach(d => { const t = NOPRE.test(d.t) ? d.t : 'Doa ' + d.t.charAt(0).toLowerCase() + d.t.slice(1); d.T = t.charAt(0).toUpperCase() + t.slice(1); });
const seen = {};
all.forEach(d => { let s = slug(d.T); if (seen[s]) s += '-' + (++seen[s]); else seen[s] = 1; d.slug = s; });
all.forEach((d, i) => {
  const u = `/doa/${d.slug}/`;
  const T = d.T;
  const rel = all.filter(x => x.cat === d.cat && x !== d).slice(0, 6);
  write(`doa${u.slice(4)}index.html`, page({
    lang: 'id', url: u, title: `${T}: Arab, Latin & Artinya Sesuai Sunnah · Semenit Islam`,
    desc: `Bacaan ${T.toLowerCase()} lengkap dengan teks Arab, latin, arti, dan sumber haditsnya (${String(d.src).slice(0, 60)}). Gratis di aplikasi Semenit Islam.`,
    h1: `${T}`,
    crumbs: [['Semenit Islam', '/'], ['Doa harian', '/doa/'], [T, u]],
    body: `<p class="lead">Kategori: ${esc(d.cat)}. Bacaan berikut lengkap dengan teks Arab, latin, arti, dan sumbernya.</p>
<article><p class="ar" lang="ar">${arHtml(d.ar)}</p>
${d.lat ? `<p class="lat">${esc(d.lat)}</p>` : ''}
<p class="tr"><b>Artinya:</b> ${esc(d.tr)}</p>
${d.f ? `<p class="f"><b>Keutamaan:</b> ${esc(d.f)}</p>` : ''}
<p class="src">Sumber: ${esc(d.src)}</p>
${share(`🤲 *${T}*\n\n${d.ar}\n\n${d.lat ? d.lat + '\n\n' : ''}Artinya: ${d.tr}\n\n(${d.src})\n\nDoa harian lainnya: ${SITE}${u}`)}</article>
<div class="cta"><div><b>Simpan doa ini di HP</b><small>71 doa & dzikir dengan sumber hadits, jadwal sholat, dan Al-Qur'an. Gratis, tanpa iklan.</small></div><a href="/#doa">Buka di aplikasi</a></div>
${rel.length ? `<h3 class="cat">Doa lain: ${esc(d.cat)}</h3><div class="more">${rel.map(x => `<a href="/doa/${x.slug}/">${esc(x.t)}</a>`).join('')}</div>` : ''}
<div class="more"><a href="/doa/">Semua doa</a><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/surat/">Al-Qur'an</a></div>`,
    fab: ['/#doa', 'Buka di aplikasi →']
  }));
  add([u]);
});
const cats = [...new Set(all.map(d => d.cat))];
write('doa/index.html', page({
  lang: 'id', url: '/doa/', title: 'Kumpulan Doa Harian Sesuai Sunnah: Arab, Latin & Artinya · Semenit Islam',
  desc: `Kumpulan ${all.length} doa harian dan dzikir sesuai sunnah, lengkap dengan teks Arab, latin, arti, dan sumber haditsnya. Gratis, tanpa iklan.`,
  h1: 'Kumpulan Doa Harian Sesuai Sunnah', type: 'CollectionPage',
  crumbs: [['Semenit Islam', '/'], ['Doa harian', '/doa/']],
  body: `<p class="lead">${all.length} doa dan dzikir dari Al-Qur'an dan hadits shahih, lengkap dengan sumbernya.</p>
${cats.map(c => `<h3 class="cat">${esc(c)}</h3><div class="more">${all.filter(d => d.cat === c).map(d => `<a href="/doa/${d.slug}/">${esc(d.t)}</a>`).join('')}</div>`).join('\n')}
<div class="more"><a href="/jadwal-sholat/">Jadwal sholat</a><a href="/ayat-kursi/">Ayat Kursi</a><a href="/dzikir-pagi/">Dzikir pagi</a><a href="/dzikir-petang/">Dzikir petang</a><a href="/dzikir-setelah-sholat/">Dzikir setelah sholat</a><a href="/surat/">Al-Qur'an</a></div>`,
  fab: ['/#doa', 'Buka di aplikasi →']
}));
add(['/doa/']);

/* ---------- Ayat Kursi ---------- */
{
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'q', '2.json'), 'utf8')).v[254];
  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'q', 'en', '2.json'), 'utf8'))[254];
  const clean = t => String(t || '').replace(/(?<=[^\s\d(])\d{1,4}\)/g, '').replace(/\s+/g, ' ').trim();
  const arK = v[0], latK = clean(v[2]), trK = clean(v[1]);
  write('ayat-kursi/index.html', page({
    lang: 'id', url: '/ayat-kursi/', title: 'Ayat Kursi: Arab, Latin, Artinya & Keutamaannya (QS. Al-Baqarah 255) · Semenit Islam',
    desc: 'Bacaan Ayat Kursi lengkap: teks Arab, latin, dan artinya (QS. Al-Baqarah: 255), beserta keutamaannya dari hadits shahih: ayat paling agung, dibaca sebelum tidur dan setelah sholat.',
    h1: 'Ayat Kursi: Arab, Latin & Artinya', alt: { lang: 'en', url: '/en/ayatul-kursi/' },
    crumbs: [['Semenit Islam', '/'], ["Al-Qur'an", '/surat/'], ['Ayat Kursi', '/ayat-kursi/']],
    body: `<p class="lead">Ayat Kursi adalah ayat ke-255 dari <a href="/surat/al-baqarah/#255">Surat Al-Baqarah</a>. Dinamakan Ayat Kursi karena di dalamnya disebutkan Kursi Allah yang meliputi langit dan bumi.</p>
${share(`🤲 *Ayat Kursi* (QS. Al-Baqarah: 255)\n\n${arK}\n\n${latK}\n\nArtinya: ${trK}\n\nBaca keutamaannya: ${SITE}/ayat-kursi/`)}
<article><span class="n">QS. Al-Baqarah: 255</span>
<p class="ar" lang="ar">${esc(arK)}</p>
<p class="lat">${esc(latK)}</p>
<p class="tr"><b>Artinya:</b> ${esc(trK)}</p></article>
<article><h2>Keutamaan Ayat Kursi</h2>
<p class="tr"><b>1. Ayat paling agung dalam Al-Qur'an.</b> Rasulullah ﷺ bertanya kepada Ubay bin Ka'b, ayat apa yang paling agung dalam Kitabullah. Ubay menjawab: Ayat Kursi. Beliau lalu menepuk dadanya dan bersabda: "Selamat atas ilmumu, wahai Abul Mundzir." <span class="src">(HR. Muslim no. 810)</span></p>
<p class="tr"><b>2. Dibaca sebelum tidur, dijaga Allah hingga pagi.</b> "Jika engkau berbaring di tempat tidurmu, bacalah Ayat Kursi, maka akan senantiasa ada penjaga dari Allah untukmu dan setan tidak akan mendekatimu sampai pagi." <span class="src">(HR. Bukhari no. 2311, 3275, 5010)</span></p>
<p class="tr"><b>3. Dibaca setiap selesai sholat wajib.</b> "Siapa yang membaca Ayat Kursi setiap selesai sholat wajib, tidak ada yang menghalanginya masuk surga kecuali kematian." <span class="src">(HR. An-Nasa'i dalam As-Sunan Al-Kubra no. 9848; dishahihkan Al-Albani dalam Shahih Al-Jami' no. 6464)</span></p></article>
<div class="cta"><div><b>Baca Ayat Kursi setelah sholat & sebelum tidur</b><small>Ada di dzikir setelah sholat dan dzikir pagi-petang, lengkap dengan penghitung. Gratis, tanpa iklan.</small></div><a href="/?s=2&a=255#quran">Buka di aplikasi</a></div>
<div class="more"><a href="/surat/al-baqarah/">Surat Al-Baqarah</a><a href="/dzikir-setelah-sholat/">Dzikir setelah sholat</a><a href="/doa/doa-sebelum-tidur/">Doa sebelum tidur</a><a href="/surat/al-ikhlas/">Surat Al-Ikhlas</a><a href="/surat/al-falaq/">Al-Falaq</a><a href="/surat/an-nas/">An-Nas</a></div>`,
    fab: ['/?s=2&a=255#quran', 'Buka di aplikasi →']
  }));
  write('en/ayatul-kursi/index.html', page({
    lang: 'en', url: '/en/ayatul-kursi/', title: 'Ayatul Kursi in Arabic, Transliteration & English (Qur\'an 2:255) · Semenit Islam',
    desc: 'Read Ayatul Kursi (the Verse of the Throne, Qur\'an 2:255) in Arabic with transliteration and English translation, plus its virtues from authentic hadith.',
    h1: 'Ayatul Kursi (Verse of the Throne): Arabic, Transliteration & English', alt: { lang: 'id', url: '/ayat-kursi/' },
    crumbs: [['Semenit Islam', '/'], ["Qur'an", '/en/surah/'], ['Ayatul Kursi', '/en/ayatul-kursi/']],
    body: `<p class="lead">Ayatul Kursi is verse 255 of <a href="/en/surah/al-baqarah/#255">Surah Al-Baqarah</a>.</p>
${share(`Ayatul Kursi (Qur'an 2:255) in Arabic, transliteration & English:\n${SITE}/en/ayatul-kursi/`, 'Share on WhatsApp', 'Copy text')}
<article><span class="n">Qur'an 2:255</span>
<p class="ar" lang="ar">${esc(arK)}</p>
<p class="lat">${esc(latK)}</p>
<p class="tr">${esc(clean(en))}</p></article>
<article><h2>Virtues</h2>
<p class="tr"><b>The greatest verse in the Qur'an.</b> The Prophet ﷺ asked Ubayy ibn Ka'b which verse in the Book of Allah is the greatest; he answered Ayatul Kursi, and the Prophet ﷺ congratulated him on his knowledge. <span class="src">(Sahih Muslim 810)</span></p>
<p class="tr"><b>Protection through the night.</b> Whoever recites it when going to bed will have a guardian from Allah, and no devil will come near him until morning. <span class="src">(Sahih al-Bukhari 2311, 3275, 5010)</span></p>
<p class="tr"><b>After every obligatory prayer.</b> Nothing prevents the one who recites it after each obligatory prayer from entering Paradise except death. <span class="src">(an-Nasa'i, as-Sunan al-Kubra 9848; graded sahih by al-Albani)</span></p></article>
<div class="cta"><div><b>Listen verse by verse</b><small>Free, no ads, no download.</small></div><a href="/?s=2&a=255#quran">Open the app</a></div>`,
    fab: ['/?s=2&a=255#quran', 'Open the app →']
  }));
  add(['/ayat-kursi/', '/en/ayatul-kursi/']);
}

/* ---------- sitemap ---------- */
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
sm = sm.replace(/\s*<url>\s*<loc>[^<]*\/(surat|doa|en\/surah|ayat-kursi|en\/ayatul-kursi)\/[\s\S]*?<\/url>/g, '');
const entries = urls.flat().map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n');
sm = sm.replace('</urlset>', entries + '\n</urlset>');
fs.writeFileSync(smPath, sm);
console.log('surah', SURAH.length, 'doa', all.length, 'sitemap urls', urls.flat().length);
