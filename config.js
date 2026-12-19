/* Konfigurasi Semenit Islam.
   Isi dari Supabase → Project Settings → API.
   anon key memang untuk dipakai di web (dibatasi oleh Row Level Security).
   JANGAN pernah menaruh service_role key di sini. */
window.SEMENIT_CONFIG = {
  supabaseUrl: "https://hjgzmczjjpmfpfxfmjfw.supabase.co",
  supabaseAnonKey: "sb_publishable_TVlzRfQhXUPs_RmBsfvXkg_YNutBV_G",
  /* ubah ke true setelah provider Google diaktifkan di Supabase */
  googleEnabled: true,
  /* kunci publik notifikasi (Web Push). Kunci privatnya hanya di Supabase secrets. */
  vapidPublicKey: "BMJwkdxVZ675as5ODQAOxifbD2KWcdbFGQaFFOY8vEfMXSFCfKPjsMsfNLmiOxs8qwdBdhy9BDVaNLdXUL9XcJo"
};
