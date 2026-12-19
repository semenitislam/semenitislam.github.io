# Semenit Islam

Web app muslim berbasis sunnah: Al-Qur'an 114 surat (rasm Utsmani, latin Kemenag, terjemahan, murottal per ayat), jadwal sholat dengan langit dinamis, dzikir pagi–petang dengan penghitung, 71 doa & dzikir ala *Bekal Islam* dengan sumber hadits, Tips Salaf (carousel), share to story, dan donasi.

Live: https://semenitislam.github.io/

## Menjalankan di komputer
```
python3 -m http.server 8000
```
lalu buka http://localhost:8000

## Menyambungkan Supabase (login, sinkron, donatur)
1. Buat project di supabase.com (region Singapore).
2. **SQL Editor** → jalankan isi `supabase/setup.sql`.
3. **Project Settings → API** → salin *Project URL* dan *anon public key* ke `config.js`.
4. **Authentication → URL Configuration**: Site URL dan Redirect URL = `https://semenitislam.github.io/`
5. Daftar akun di web app, lalu jalankan baris terakhir `setup.sql` (insert ke `admins`) dengan email Anda agar panel admin donatur muncul.
6. (Opsional) **Authentication → Providers → Google**: isi Client ID & Secret dari Google Cloud Console.

## Sumber konten
- Teks Al-Qur'an & terjemahan Indonesia: QuranEnc via `quran-json` (CC-BY-4.0)
- Transliterasi latin: Kemenag via equran.id
- Murottal: Mishary Rashid Alafasy via EveryAyah
- Font: Amiri Quran, Noto Naskh Arabic, Manrope (SIL OFL)
- Doa, dzikir, hadits, atsar: Al-Qur'an, Shahih Al-Bukhari & Muslim, Sunan, Hisnul Muslim — **perlu ditinjau ustadz sebelum rilis resmi**.
