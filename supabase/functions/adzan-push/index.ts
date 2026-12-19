// Semenit Islam · Edge Function "adzan-push"
// Dipanggil setiap menit oleh pg_cron (public.push_tick) dengan daftar notifikasi yang jatuh tempo.
// Secrets yang dibutuhkan: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
// Matikan "Verify JWT" untuk fungsi ini (keamanan memakai CRON_SECRET).
import webpush from "npm:web-push@3.6.7";

const PUB = Deno.env.get("VAPID_PUBLIC_KEY")!;
const PRIV = Deno.env.get("VAPID_PRIVATE_KEY")!;
const SUBJ = Deno.env.get("VAPID_SUBJECT") ?? "mailto:semenitislamofficial@gmail.com";
const SECRET = Deno.env.get("CRON_SECRET")!;
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

webpush.setVapidDetails(SUBJ, PUB, PRIV);

type Item = { endpoint: string; p256dh: string; auth: string; title: string; body: string; tag?: string; url?: string; silent?: boolean };

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  let data: { secret?: string; items?: Item[] };
  try { data = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
  if (!SECRET || data.secret !== SECRET) return new Response("forbidden", { status: 403 });

  const items = (data.items ?? []).slice(0, 500);
  const dead: string[] = [];
  let ok = 0;

  await Promise.all(items.map(async (it) => {
    const payload = JSON.stringify({ title: it.title, body: it.body, tag: it.tag, url: it.url || "./", silent: !!it.silent });
    try {
      await webpush.sendNotification({ endpoint: it.endpoint, keys: { p256dh: it.p256dh, auth: it.auth } }, payload, { TTL: 900, urgency: "high" });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) dead.push(it.endpoint);
      else console.error("push gagal", code, String(e).slice(0, 200));
    }
  }));

  if (dead.length) {
    await fetch(`${SB_URL}/rest/v1/rpc/push_drop`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SB_KEY },
      body: JSON.stringify({ p_secret: SECRET, p_endpoints: dead }),
    }).catch(() => {});
  }
  return new Response(JSON.stringify({ sent: ok, dead: dead.length }), { headers: { "Content-Type": "application/json" } });
});
