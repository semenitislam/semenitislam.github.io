import os
from PIL import Image, ImageDraw
OUT='/home/claude/stories/';os.makedirs(OUT,exist_ok=True)
exec(open('/home/claude/launch/make.py').read().split('# ---------- CAROUSEL')[0])
SW,SHT=1080,1920
def base(tag):
    c=bg(SW,SHT);d=ImageDraw.Draw(c);brand(c,d,64,250)
    tw=d.textlength(tag,font=f('Bold',30));d.rounded_rectangle([64,350,64+tw+48,404],radius=27,fill=GOLD);d.text((88,359),tag,font=f('Bold',30),fill=GD)
    return c,d
def url(d,y,u,sub='Gratis · tanpa iklan · link di bio'):
    fs=44
    while d.textlength(u,font=f('ExtraBold',fs))>SW-240: fs-=2
    pill(d,SW//2,y,u,f('ExtraBold',fs),GOLD,GD,padx=46,h=100)
    text_c(d,SW//2,y+124,sub,f('Medium',34),CR)
def big(d,y,t,fs=104):
    while max(d.textlength(l,font=f('ExtraBold',fs)) for l in t.split('\n'))>SW-128: fs-=2
    return text_l(d,64,y,t,f('ExtraBold',fs),W,lh=int(fs*1.1))

# 1 dzikir petang
c,d=base('Sore ini');y=big(d,450,'Sudah dzikir\npetang?')
y=text_l(d,66,y+30,'Waktunya setelah Ashar sampai Maghrib.\nBacaan lengkap Arab, latin, arti\n& penghitungnya ada di sini:',f('Medium',40),CR,lh=56)
url(d,y+70,'semenitislam.github.io/dzikir-petang')
phone(c,'dzikir.png',(SW-560)//2,1370,560);c.save(OUT+'1-dzikir-petang.jpg',quality=92)
# 2 dzikir pagi
c,d=base('Pagi ini');y=big(d,450,'Sudah dzikir\npagi?')
y=text_l(d,66,y+30,'Waktunya setelah Subuh sampai matahari\nmeninggi. Cukup beberapa menit,\nlengkap dengan penghitungnya:',f('Medium',40),CR,lh=56)
url(d,y+70,'semenitislam.github.io/dzikir-pagi')
phone(c,'dzikir.png',(SW-560)//2,1370,560);c.save(OUT+'2-dzikir-pagi.jpg',quality=92)
# 3 fitur adzan
c,d=base('Fitur aplikasi');y=big(d,450,'Adzan sesuai\nlokasimu')
y=text_l(d,66,y+30,'Jadwal sholat otomatis lewat GPS,\nsuara adzan Syaikh Yasser Al-Dosari.',f('Medium',40),CR,lh=56)
url(d,y+60,'semenitislam.github.io')
phone(c,'sholat.png',(SW-600)//2,y+480,600);c.save(OUT+'3-adzan.jpg',quality=92)
# 4 live kajian
c,d=base('Malam ini');y=big(d,450,'Ada kajian\nlive?')
y=text_l(d,66,y+30,'Cek menu Live: status kajian para ustadz\nsunnah & siaran Makkah-Madinah 24 jam.',f('Medium',40),CR,lh=56)
url(d,y+60,'semenitislam.github.io')
phone(c,'live.png',(SW-600)//2,y+480,600);c.save(OUT+'4-live.jpg',quality=92)
# 5 jumat
c,d=base('Hari Jumat');y=big(d,450,'Al-Kahfi &\nshalawat')
y=text_l(d,66,y+30,'Baca surat Al-Kahfi dan perbanyak\nshalawat kepada Nabi \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645.'.replace(' \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',' \uFDFA') if False else 'Baca surat Al-Kahfi dan perbanyak\nshalawat kepada Nabi. Al-Kahfi lengkap\ndengan latin & murottal di aplikasi.',f('Medium',40),CR,lh=56)
url(d,y+60,'semenitislam.github.io')
phone(c,'quran.png',(SW-600)//2,y+480,600);c.save(OUT+'5-jumat.jpg',quality=92)
# 6 pasang
c,d=base('Tips');big(d,450,'Pasang di\nlayar utama HP')
text_l(d,66,700,'Biar bisa dibuka langsung, kayak aplikasi.',f('Medium',40),CR)
def card2(y,title,steps):
    d.rounded_rectangle([64,y,SW-64,y+370],radius=40,fill=GD);d.text((110,y+40),title,font=f('ExtraBold',44),fill=GOLD);yy=y+120
    for n,s in enumerate(steps,1):
        d.ellipse([110,yy,164,yy+54],fill=CR);t=str(n);tw=d.textlength(t,font=f('ExtraBold',30));d.text((137-tw/2,yy+8),t,font=f('ExtraBold',30),fill=GD)
        d.text((190,yy+6),s,font=f('Bold',36),fill=W);yy+=84
card2(760,'iPhone · Safari',['Buka semenitislam.github.io','Ketuk tombol Bagikan','Pilih "Tambah ke Layar Utama"'])
card2(1160,'Android · Chrome',['Buka semenitislam.github.io','Ketuk menu titik tiga kanan atas','Pilih "Instal aplikasi"'])
c.save(OUT+'6-pasang.jpg',quality=92)
# 7 ayat kursi sebelum tidur
c,d=base('Sebelum tidur');y=big(d,700,'Baca Ayat\nKursi dulu',fs=120)
y=text_l(d,66,y+40,'Siapa membacanya ketika hendak tidur,\nAllah terus menjaganya dan setan tidak\nakan mendekatinya sampai pagi.',f('Bold',44),W,lh=62)
d.rectangle([66,y+26,136,y+31],fill=GOLD)
y=text_l(d,66,y+56,'HR. Al-Bukhari no. 2311',f('Medium',36),CR)
url(d,y+90,'semenitislam.github.io','Dzikir & doa harian · gratis, tanpa iklan')
c.save(OUT+'7-ayat-kursi-tidur.jpg',quality=92)
print(sorted(x for x in os.listdir(OUT) if x.endswith('.jpg')))
