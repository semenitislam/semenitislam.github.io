// Semenit Islam · status siaran langsung YouTube (Makkah, Madinah, kajian salaf)
// Publik, tanpa JWT. Hanya channel di daftar ALLOW yang diperiksa. Cache 3 menit.
const ALLOW = new Set([
  "UCos52azQNBgW63_9uDJoPDA", // Saudi Quran TV (Makkah)
  "UCROKYPep-UuODNwyipe6JMw", // Saudi Sunnah TV (Madinah)
  "UCP-tWGFUAmVWFz4XyHDz07A", // Rodja TV
  "UCX-4mrOc5r691SzDhHtkOgw", // Yufid TV
  "UC6c15GN6fw8ASTBKjODgtcw", // Ahsan TV
  "UCm44PmruoSbuNbZn7jFeXUw", // Firanda Andirja
  "UC3_QdDQnRVRDJzq56JTO_Zw", // Syafiq Riza Basalamah
  "UCpxXfrttfXNsUXCDvc3MQkQ", // HSI Abdullah Roy
  "UCJHC3VbFsp7kJ2NxPGltwiw", // Khalid Basalamah
  "UCfnkRchtoRjlWv-Lizsz2OQ", // Farhan Abu Furaihan
  "UC37Mi7_IXcaD6IU9Ou1jmTg", // Kak Yogi Triandi
  "UCJJ1iBTlStAWoBZIPH6fPYA", // Ammi Nur Baits
]);
const TTL = 180_000;
const cache = new Map<string, { t: number; v: unknown }>();
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Content-Type": "application/json" };

async function check(id: string, dbg = false) {
  const c = cache.get(id);
  if (!dbg && c && Date.now() - c.t < TTL) return c.v;
  let v: Record<string, unknown> = { id, live: false };
  try {
    const r = await fetch(`https://www.youtube.com/channel/${id}/live`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
        "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
        "Cookie": "SOCS=CAI; CONSENT=YES+cb",
      },
    });
    const t = await r.text();
    // Ambil blok videoDetails dari ytInitialPlayerResponse (lebih andal daripada canonical)
    const i = t.indexOf('"videoDetails":{"videoId":"');
    if (dbg) return { id, st: r.status, len: t.length, vd: i, canon: (t.match(/rel="canonical" href="([^"]+)"/) || [])[1] };
    if (i >= 0) {
      const vid = t.slice(i + 27, i + 38);
      const j = t.indexOf('"isLiveContent":', i);
      const vd = t.slice(i, j > 0 ? j + 300 : i + 8000);
      const live = /"isLive":true/.test(vd);
      const up = /"isUpcoming":true/.test(vd);
      const title = JSON.parse('"' + ((vd.match(/"title":"((?:[^"\\]|\\.)*)"/) || [])[1] || "") + '"');
      const st = (t.match(/"scheduledStartTime":"(\d+)"/) || [])[1];
      v = { id, vd: true, live, upcoming: up && !live, video: vid, title, start: st ? +st * 1000 : null };
    }
  } catch (_) { /* biarkan offline */ }
  cache.set(id, { t: Date.now(), v });
  return v;
}

const FTTL = 900_000;
const fcache = new Map<string, { t: number; v: unknown }>();
const unx = (x: string) => x.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
// Video terbaru sebuah channel lewat RSS resmi YouTube
async function feed(id: string) {
  const c = fcache.get(id);
  if (c && Date.now() - c.t < FTTL) return c.v;
  let v: unknown[] = [];
  try {
    const t = await (await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`)).text();
    v = [...t.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
      const e = m[1];
      return {
        video: (e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1],
        title: unx((e.match(/<title>([^<]*)<\/title>/) || [])[1] || ""),
        at: (e.match(/<published>([^<]*)<\/published>/) || [])[1],
      };
    }).filter((x) => x.video);
  } catch (_) { /* */ }
  if (v.length) fcache.set(id, { t: Date.now(), v });
  return v;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  const f = u.searchParams.get("feed");
  if (f) {
    if (!ALLOW.has(f)) return new Response('{"videos":[]}', { headers: CORS });
    return new Response(JSON.stringify({ id: f, videos: await feed(f) }), { headers: { ...CORS, "Cache-Control": "public, max-age=600" } });
  }
  const ids = (u.searchParams.get("ids") || [...ALLOW].join(",")).split(",").filter((x) => ALLOW.has(x)).slice(0, 12);
  const dbg = u.searchParams.has("debug");
  const out = await Promise.all(ids.map((i) => check(i, dbg)));
  return new Response(JSON.stringify({ at: Date.now(), ch: out }), {
    headers: { ...CORS, "Cache-Control": "public, max-age=120" },
  });
});
