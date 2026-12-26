import os
from PIL import Image, ImageDraw
OUT='/home/claude/month1/'
os.makedirs(OUT,exist_ok=True)
# --- kartu hadits (pakai generator minggu 1) ---
src=open('/home/claude/week1/make.py').read().split("card('1-")[0].replace("O='/home/claude/week1/'","O='"+OUT+"'")
exec(src)
C=[
('05-sayyidul-istighfar.jpg','Dzikir pagi',"Siapa membacanya di siang hari dengan yakin, lalu meninggal sebelum sore, ia termasuk penghuni surga.",'Tentang Sayyidul Istighfar. HR. Al-Bukhari no. 6306','Sayyidul Istighfar + latin & arti di aplikasi',66),
('08-sepuluh-ayat-alkahfi.jpg','Amalan hari Jumat',"Siapa menghafal sepuluh ayat pertama surat Al-Kahfi, ia dilindungi dari fitnah Dajjal.",'HR. Muslim no. 809','Baca Al-Kahfi + murottal di Semenit Islam',70),
('10-dua-kalimat.jpg','Dzikir ringan',"Dua kalimat yang ringan di lisan, berat di timbangan, dicintai Ar-Rahman: Subhanallahi wa bihamdihi, Subhanallahil 'azhim.",'HR. Al-Bukhari no. 6406 dan Muslim no. 2694','Dzikir harian + penghitung di aplikasi',60),
('12-ayat-kursi-setelah-sholat.jpg','Setelah sholat',"Siapa membaca Ayat Kursi setiap selesai sholat wajib, tidak ada yang menghalanginya masuk surga kecuali kematian.",'HR. An-Nasa\'i dalam As-Sunan Al-Kubra. Dinilai shahih oleh Al-Albani (Shahih Al-Jami\' no. 6464)','Dzikir setelah sholat lengkap di aplikasi',58),
('15-shalawat-jumat.jpg','Amalan hari Jumat',"Perbanyaklah shalawat kepadaku pada hari Jumat, karena shalawat kalian ditampakkan kepadaku.",'HR. Abu Dawud no. 1047. Dinilai shahih oleh Al-Albani','Dzikir & doa sesuai sunnah di aplikasi',66),
('17-sholat-tepat-waktu.jpg','Sholat',"Amalan apa yang paling dicintai Allah? Beliau menjawab: sholat pada waktunya.",'HR. Al-Bukhari no. 527 dan Muslim no. 85','Pengingat adzan sesuai lokasimu',70),
('19-subhanallah-100.jpg','Dzikir harian',"Siapa mengucapkan Subhanallahi wa bihamdihi seratus kali sehari, dihapus dosa-dosanya walaupun sebanyak buih di lautan.",'HR. Al-Bukhari no. 6405 dan Muslim no. 2691','Hitung dzikirmu di Semenit Islam',60),
('22-waktu-mustajab-jumat.jpg','Amalan hari Jumat',"Pada hari Jumat ada satu waktu, tidaklah seorang muslim berdoa bertepatan dengannya kecuali Allah memberinya.",'HR. Al-Bukhari no. 935 dan Muslim no. 852','Kumpulan doa sesuai sunnah di aplikasi',62),
('24-jalan-ilmu.jpg','Menuntut ilmu',"Siapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.",'HR. Muslim no. 2699','Kajian ustadz sunnah di menu Live',70),
]
for fn,tag,q,s,cta,qs in C: card(fn,tag,q,s,cta,qsize=qs)

# --- carousel fitur (pakai mockup iPhone dari materi peluncuran) ---
L=open('/home/claude/launch/make.py').read().split('# ---------- CAROUSEL')[0]
exec(L)
CW,CH=1080,1350
def cnt(d,i,n):
    t=f'{i}/{n}';w=d.textlength(t,font=f('Bold',28));d.rounded_rectangle([CW-60-w-28,64,CW-60,112],radius=24,fill=GD);d.text((CW-60-w-14,72),t,font=f('Bold',28),fill=CR)
def fit(d,t,w0,fs):
    while max(d.textlength(l,font=f('ExtraBold',fs)) for l in t.split('\n'))>w0: fs-=2
    return fs
def cover(fn,tag,title,sub,shot,n):
    c=bg(CW,CH);d=ImageDraw.Draw(c);brand(c,d,64,56);cnt(d,1,n)
    tw=d.textlength(tag,font=f('Bold',28));d.rounded_rectangle([64,170,64+tw+44,220],radius=25,fill=GOLD);d.text((86,178),tag,font=f('Bold',28),fill=GD)
    fs=fit(d,title,CW-128,88);y=text_l(d,64,250,title,f('ExtraBold',fs),W,lh=fs+12)
    y=text_l(d,66,y+18,sub,f('Medium',34),CR,lh=46)
    phone(c,shot,(CW-660)//2,max(y+70,640),660)
    d=ImageDraw.Draw(c);pill(d,CW-190,180,'Geser  →',f('Bold',28),GOLD,GD)
    c.save(OUT+fn,quality=92)
def feat(fn,i,n,title,sub,shot):
    c=bg(CW,CH);d=ImageDraw.Draw(c);brand(c,d,64,56);cnt(d,i,n)
    fs=fit(d,title,CW-128,72);y=text_l(d,64,170,title,f('ExtraBold',fs),W,lh=fs+10)
    y=text_l(d,66,y+14,sub,f('Medium',34),CR,lh=46)
    phone(c,shot,(CW-620)//2,y+60,620)
    c.save(OUT+fn,quality=92)
def cta(fn,n,title):
    c=bg(CW,CH);d=ImageDraw.Draw(c);brand(c,d,64,56);cnt(d,n,n)
    text_l(d,64,180,title,f('ExtraBold',76),W,lh=88)
    pill(d,CW//2,420,'semenitislam.github.io',f('ExtraBold',44),GOLD,GD,padx=46,h=96)
    def box(x,y,w,t,steps):
        d.rounded_rectangle([x,y,x+w,y+520],radius=36,fill=GD);d.text((x+40,y+36),t,font=f('ExtraBold',40),fill=GOLD);yy=y+112
        for k,s in enumerate(steps,1):
            d.ellipse([x+40,yy,x+96,yy+56],fill=CR);tt=str(k);tw=d.textlength(tt,font=f('ExtraBold',30));d.text((x+68-tw/2,yy+9),tt,font=f('ExtraBold',30),fill=GD)
            text_l(d,x+118,yy+4,s,f('Bold',31),W,lh=40);yy+=130
    box(64,580,450,'iPhone',['Buka link di\nSafari','Ketuk tombol\nBagikan','Pilih "Tambah ke\nLayar Utama"'])
    box(566,580,450,'Android',['Buka link di\nChrome','Ketuk menu titik\ntiga di kanan atas','Pilih "Instal\naplikasi"'])
    text_c(d,CW//2,1160,'Gratis · tanpa iklan · link di bio',f('Bold',34),CR)
    text_c(d,CW//2,1222,'Simpan & bagikan ke teman',f('Medium',30),GOLD)
    c.save(OUT+fn,quality=92)

cover('06-adzan-1.jpg','Fitur aplikasi','Sering lupa\nwaktu sholat?','Biar HP yang mengingatkan, sesuai\nlokasimu di mana pun.','sholat.png',4)
feat('06-adzan-2.jpg',2,4,'Jadwal sholat otomatis','Deteksi lokasi via GPS, lengkap dengan\nprogres sholat harian & mingguan.','sholat.png')
feat('06-adzan-3.jpg',3,4,'Pilih suara adzan','Syaikh Yasser Al-Dosari atau Nasser\nAl-Qatami, plus pengingat sebelum waktu.','adzan.png')
cta('06-adzan-4.jpg',4,'Pasang di HP\ndalam 10 detik')

cover('13-live-1.jpg','Fitur aplikasi','Live Makkah,\nMadinah & kajian','Semua dalam satu aplikasi, tanpa\nbuka-buka YouTube.','live.png',4)
feat('13-live-2.jpg',2,4,'Masjidil Haram & Nabawi 24 jam','Tonton siaran langsung dari dua\nmasjid suci kapan saja.','live.png')
feat('13-live-3.jpg',3,4,'Kajian ustadz sunnah','Ust. Khalid & Syafiq Basalamah, Firanda,\nFarhan, Ammi Nur Baits, HSI, dan lainnya.','live-kajian.png')
cta('13-live-4.jpg',4,'Coba sekarang,\ngratis')

cover('20-quran-1.jpg','Fitur aplikasi',"Belum lancar baca\nAl-Qur'an?",'Ada latin, terjemah, dan murottal\nayat per ayat.','quranlist.png',4)
feat('20-quran-2.jpg',2,4,'114 surat lengkap','Cari surat, lanjutkan dari bacaan\nterakhir, lompat ke ayat mana pun.','quranlist.png')
feat('20-quran-3.jpg',3,4,'Latin, arti & murottal','Dengarkan ayat per ayat sambil\nmengikuti bacaannya.','quran.png')
cta('20-quran-4.jpg',4,'Mulai satu ayat\nhari ini')
print(sorted(os.listdir(OUT)))
