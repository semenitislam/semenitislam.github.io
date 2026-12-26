# Generator kartu Instagram @semenitislam

Dipakai untuk membuat kartu hadits (1080x1350) dan carousel fitur dengan mockup iPhone.

Pemulihan di workspace baru:
```
mkdir -p /home/claude/week1 /home/claude/month1 /home/claude/launch/shots
cp tools/ig-cards/week1_make.py /home/claude/week1/make.py
cp tools/ig-cards/month1_make.py /home/claude/month1/make.py
cp tools/ig-cards/launch_helpers.py /home/claude/launch/make.py
cp tools/ig-cards/shots/*.png /home/claude/launch/shots/
```
Logo dibaca dari `icons/icon-maskable-512-v2.png` di repo ini (harus di-clone ke /home/claude/semenitislam.github.io).
Font: Inter (`/usr/share/fonts/opentype/inter/`).

Fungsi: `card(nama_file, tag, teks_hadits, sumber, cta, qsize)` di week1_make.py;
`cover/feat/cta` untuk carousel di month1_make.py.

Aturan konten: hanya hadits shahih/hasan dengan nomor riwayat yang jelas, sumber ditulis di kartu & caption,
caption cocok dengan teks kartu, tanpa ajakan donasi, CTA ke semenitislam.github.io atau halaman /dzikir-*.
Story harian (stories_make.py, 1080x1920): Sen 16.30 dzikir petang, Sel 05.30 dzikir pagi, Rab 12.00 fitur adzan, Kam 18.30 live kajian, Jum 05.30 Al-Kahfi, Sab 09.00 cara pasang, Min 20.00 Ayat Kursi sebelum tidur. Tiap story diberi stiker Tautan (Edit > Stiker lainnya > Tautan) di bawah tombol URL.
Jadwal feed: Selasa & Jumat 05.45, Rabu & Minggu 19.00 WIB. Hindari emoji 🕋 😄 🤍 di caption Business Suite (memotong teks).
