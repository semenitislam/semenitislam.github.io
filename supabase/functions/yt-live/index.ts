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
    if (dbg) return { id, st: r.status, url: r.url, len: t.length, title: (t.match(/<title>([^<]*)/) || [])[1], canon: (t.match(/rel="canonical" href="([^"]+)"/) || [])[1], ctx: [...t.matchAll(/.{60}"is(Live|Upcoming|LiveNow)":true.{20}/g)].slice(0, 4).map((m) => m[0]) };
    const vid = (t.match(/rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/) || [])[1];
    if (vid) {
      const live = /"isLive":true/.test(t);
      const up = /"isUpcoming":true/.test(t);
      const title = ((t.match(/<meta name="title" content="([^"]*)"/) || [])[1] || "")
        .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      const st = (t.match(/"scheduledStartTime":"(\d+)"/) || [])[1];
      v = { id, live, upcoming: up && !live, video: vid, title, start: st ? +st * 1000 : null };
    }
  } catch (_) { /* biarkan offline */ }
  cache.set(id, { t: Date.now(), v });
  return v;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  const ids = (u.searchParams.get("ids") || [...ALLOW].join(",")).split(",").filter((x) => ALLOW.has(x)).slice(0, 12);
  const dbg = u.searchParams.has("debug");
  const out = await Promise.all(ids.map((i) => check(i, dbg)));
  return new Response(JSON.stringify({ at: Date.now(), ch: out }), {
    headers: { ...CORS, "Cache-Control": "public, max-age=120" },
  });
});
