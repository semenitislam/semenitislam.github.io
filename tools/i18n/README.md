# Terjemahan aplikasi (i18n)

Aplikasi ditulis dalam Bahasa Indonesia. `i18n/core.js` menerjemahkan tampilan saat berjalan dengan mencocokkan teks persis ke kamus `i18n/<lang>.js` (en, ms, ar, ja). Angka dicocokkan lewat `{n}`.

- `keys.json`: daftar teks sumber (Indonesia), indeksnya dipakai di `tr/c00.json`…`c11.json` → `[en, ms, ar, ja]`.
- `tr/extra.json`: tambahan per teks sumber langsung.
- `tr/surah.py`: arti nama surat.
- `build.py`: gabungkan semuanya → `i18n/<lang>.js`. Jalankan ulang setelah mengubah terjemahan, lalu naikkan `?v=` di `core.js`/`index.html` dan versi `sw.js`.
- Arab: terjemahan ayat/dzikir/doa dikosongkan (teks Arab asli sudah tampil), latin disembunyikan.
- Terjemahan Al-Qur'an per bahasa ada di `q/en`, `q/ms`, `q/ja` (Rowwad/QuranEnc, Basmeih/Tanzil, Ryoichi Mita/QuranEnc).

Jika menambah teks baru di aplikasi, tambahkan juga ke `tr/extra.json` agar ikut diterjemahkan.
