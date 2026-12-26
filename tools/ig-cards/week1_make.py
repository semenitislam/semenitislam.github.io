from PIL import Image, ImageDraw, ImageFont, ImageFilter
import textwrap
O='/home/claude/week1/'
G=(31,77,58);GD=(20,52,39);GOLD=(224,174,79);CR=(246,235,211);W=(255,255,255)
F='/usr/share/fonts/opentype/inter/Inter-'
f=lambda w,s:ImageFont.truetype(F+w+'.otf',s)
LOGO=Image.open('/home/claude/semenitislam.github.io/icons/icon-maskable-512-v2.png').convert('RGBA')
def rr_mask(w,h,r,ss=3):
    m=Image.new('L',(w*ss,h*ss),0);ImageDraw.Draw(m).rounded_rectangle([0,0,w*ss-1,h*ss-1],radius=r*ss,fill=255);return m.resize((w,h),Image.LANCZOS)
def bg(w,h):
    c=Image.new('RGB',(w,h),G);g=Image.new('L',(w,h),0);ImageDraw.Draw(g).ellipse([-w*.3,-h*.35,w*1.3,h*.45],fill=70);g=g.filter(ImageFilter.GaussianBlur(w*.12));c.paste((58,122,94),(0,0),g)
    d=ImageDraw.Draw(c)
    for y in range(0,h,54):
        for x in range((y//54)%2*27,w,54): d.ellipse([x-1.5,y-1.5,x+1.5,y+1.5],fill=(36,86,66))
    return c
def wrap(d,text,font,maxw):
    out=[]
    for para in text.split('\n'):
        words=para.split();line=''
        for w_ in words:
            t=(line+' '+w_).strip()
            if d.textlength(t,font=font)<=maxw: line=t
            else: out.append(line);line=w_
        out.append(line)
    return out
def card(fn,tag,quote,src,cta,qsize=64):
    CW,CH=1080,1350;c=bg(CW,CH);d=ImageDraw.Draw(c)
    l=LOGO.resize((60,60),Image.LANCZOS);c.paste(l,(64,60),rr_mask(60,60,14));d.text((140,73),'Semenit Islam',font=f('Bold',32),fill=CR)
    tw=d.textlength(tag,font=f('Bold',28));d.rounded_rectangle([64,190,64+tw+44,240],radius=25,fill=GOLD);d.text((86,198),tag,font=f('Bold',28),fill=GD)
    # quote mark
    fs=qsize
    while True:
        lines=wrap(d,quote,f('ExtraBold',fs),CW-150)
        if len(lines)*fs*1.22<640 or fs<44:break
        fs-=2
    sl=wrap(d,src,f('Medium',32),CW-140)
    bh=len(lines)*int(fs*1.22)+26+5+28+len(sl)*44
    top,bot=300,CH-200;y=int(top+(bot-top-bh)/2)
    d.text((58,y-190),'“',font=f('ExtraBold',200),fill=(70,140,108))
    for ln in lines: d.text((66,y),ln,font=f('ExtraBold',fs),fill=W);y+=int(fs*1.22)
    y+=26;d.rectangle([66,y,66+70,y+5],fill=GOLD);y+=28
    for ln in sl: d.text((66,y),ln,font=f('Medium',32),fill=CR);y+=44
    # footer CTA
    d.rounded_rectangle([64,CH-170,CW-64,CH-70],radius=30,fill=GD)
    d.text((100,CH-150),cta,font=f('Bold',30),fill=W)
    d.text((100,CH-108),'semenitislam.github.io · gratis, tanpa iklan',font=f('Medium',27),fill=GOLD)
    c.save(O+fn,quality=92)
card('1-amalan-rutin.jpg','Semenit sehari','Amalan yang paling dicintai Allah adalah yang terus-menerus, walaupun sedikit.','HR. Al-Bukhari no. 6464 dan Muslim no. 783','Mulai dari semenit sehari bersama Semenit Islam',qsize=72)
card('2-ayat-kursi-pagi.jpg','Dzikir pagi','Siapa membaca Ayat Kursi di pagi hari, ia dilindungi dari gangguan jin hingga sore. Dan siapa membacanya di sore hari, ia dilindungi hingga pagi.','HR. An-Nasa\'i dalam \'Amalul Yaum wal Lailah dan Al-Hakim. Dinilai shahih oleh Al-Albani (Shahih At-Targhib no. 662)','Dzikir pagi lengkap + penghitung di aplikasi',qsize=58)
card('3-dua-nikmat.jpg','Renungan akhir tahun','Ada dua nikmat yang banyak manusia tertipu di dalamnya: kesehatan dan waktu luang.','HR. Al-Bukhari no. 6412','Isi waktu luang dengan dzikir & Al-Qur\'an',qsize=74)
card('4-alkahfi-jumat.jpg','Amalan hari Jumat','Siapa membaca surat Al-Kahfi pada hari Jumat, akan disinari cahaya di antara dua Jumat.','HR. Al-Hakim dan Al-Baihaqi. Dinilai shahih oleh Al-Albani (Shahih Al-Jami\' no. 6470)','Baca Al-Kahfi + murottal di Semenit Islam',qsize=70)
card('5-belajar-quran.jpg','Al-Qur\'an','Sebaik-baik kalian adalah orang yang belajar Al-Qur\'an dan mengajarkannya.','HR. Al-Bukhari no. 5027','Al-Qur\'an 114 surat, latin, terjemah & murottal',qsize=74)
print('ok')
