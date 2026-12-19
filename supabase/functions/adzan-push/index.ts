// Semenit Islam · Edge Function "adzan-push"
// Dipanggil setiap menit oleh pg_cron (public.push_tick) dengan daftar notifikasi yang jatuh tempo.
// Matikan "Verify JWT" untuk fungsi ini. Tidak perlu secrets tambahan:
// rahasia internal dicek lewat database, dan kunci VAPID dibuat otomatis saat pertama kali jalan.
import webpush from "npm:web-push@3.6.7";

const SB_URL = Deno.env.get("SUPABASE_URL") || "https://hjgzmczjjpmfpfxfmjfw.supabase.co";
// Kunci publik (publishable), aman di kode; dipakai untuk memanggil fungsi RPC.
const SB_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "sb_publishable_TVlzRfQhXUPs_RmBsfvXkg_YNutBV_G";
const SUBJECT = "mailto:semenitislamofficial@gmail.com";

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SB_KEY },
    body: JSON.stringify(args),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${fn} ${r.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

type Item = { endpoint: string; p256dh: string; auth: string; title: string; body: string; tag?: string; url?: string; silent?: boolean };

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  let data: { secret?: string; items?: Item[] };
  try { data = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
  const secret = data.secret ?? "";

  let keys: { public: string; private: string } | null;
  try { keys = await rpc("push_keys_get", { p_secret: secret }); }
  catch { return new Response("forbidden", { status: 403 }); }

  if (!keys) {
    const k = webpush.generateVAPIDKeys();
    await rpc("push_keys_set", { p_secret: secret, p_public: k.publicKey, p_private: k.privateKey });
    keys = await rpc("push_keys_get", { p_secret: secret });
    if (!keys) return new Response("keys error", { status: 500 });
  }
  webpush.setVapidDetails(SUBJECT, keys.public, keys.private);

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
  if (dead.length) await rpc("push_drop", { p_secret: secret, p_endpoints: dead }).catch(() => {});
  return new Response(JSON.stringify({ sent: ok, dead: dead.length }), { headers: { "Content-Type": "application/json" } });
});
