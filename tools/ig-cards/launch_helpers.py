from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
SH='/home/claude/launch/shots/';O='/home/claude/launch/out/'
G=(31,77,58);GD=(20,52,39);GOLD=(224,174,79);CR=(246,235,211);W=(255,255,255)
F='/usr/share/fonts/opentype/inter/Inter-'
def f(w,s): return ImageFont.truetype(F+w+'.otf',s)
LOGO=Image.open('/home/claude/semenitislam.github.io/icons/icon-maskable-512-v2.png').convert('RGBA')
def bg(w,h,glow=True):
    c=Image.new('RGB',(w,h),G)
    if glow:
        g=Image.new('L',(w,h),0);ImageDraw.Draw(g).ellipse([-w*.3,-h*.35,w*1.3,h*.45],fill=70);g=g.filter(ImageFilter.GaussianBlur(w*.12));c.paste((58,122,94),(0,0),g)
    # subtle dots pattern
    d=ImageDraw.Draw(c)
    for y in range(0,h,54):
        for x in range((y//54)%2*27,w,54): d.ellipse([x-1.5,y-1.5,x+1.5,y+1.5],fill=(36,86,66))
    return c
def rr_mask(w,h,r,ss=3):
    m=Image.new('L',(w*ss,h*ss),0);ImageDraw.Draw(m).rounded_rectangle([0,0,w*ss-1,h*ss-1],radius=r*ss,fill=255);return m.resize((w,h),Image.LANCZOS)
def iphone_screen(shot):
    """Kanvas layar iPhone 15 (393x852 pt @3x) dengan status bar + Dynamic Island."""
    S=3;Wp,Hp=393*S,852*S;sb=54*S
    src=Image.open(SH+shot).convert('RGB');src=src.resize((Wp,int(src.height*Wp/src.width)),Image.LANCZOS)
    col=src.getpixel((Wp//2,4));scr=Image.new('RGB',(Wp,Hp),col);scr.paste(src.crop((0,0,Wp,Hp-sb)),(0,sb))
    d=ImageDraw.Draw(scr);lum=0.299*col[0]+0.587*col[1]+0.114*col[2];fg=(255,255,255) if lum<150 else (0,0,0)
    d.text((44*S,16*S),'9:41',font=f('Bold',17*S),fill=fg)
    x=Wp-36*S-27*S;d.rounded_rectangle([x,19*S,x+25*S,31*S],radius=4*S,outline=fg,width=int(1.2*S));d.rounded_rectangle([x+2*S,21*S,x+19*S,29*S],radius=2*S,fill=fg);d.rounded_rectangle([x+26*S,23*S,x+27.5*S,27*S],radius=1*S,fill=fg)
    x2=x-24*S
    for k in range(3):
        r=(3+k*3)*S;d.arc([x2+9*S-r,30*S-r,x2+9*S+r,30*S+r],225,315,fill=fg,width=int(2*S))
    x3=x2-28*S
    for k in range(4):
        h=(4+k*2.5)*S;d.rounded_rectangle([x3+k*5*S,30*S-h,x3+k*5*S+3*S,30*S],radius=1*S,fill=fg)
    iw,ih=125*S,37*S;d.rounded_rectangle([(Wp-iw)//2,11*S,(Wp+iw)//2,11*S+ih],radius=ih//2,fill=(0,0,0))
    return scr
def phone(c,shot,x,y,w,crop_h=None,shadow=True):
    """Mockup iPhone 15 penuh (lebar layar w) di (x,y); bagian di luar kanvas terpotong otomatis."""
    scr=iphone_screen(shot);h=int(w*852/393);scr=scr.resize((w,h),Image.LANCZOS)
    b=max(8,int(w*0.032));R=int(w*55/393);Ro=R+b
    if shadow:
        m=Image.new('L',c.size,0);ImageDraw.Draw(m).rounded_rectangle([x-b,y-b+36,x+w+b,y+h+b+60],radius=Ro,fill=160);m=m.filter(ImageFilter.GaussianBlur(42));c.paste((8,24,17),(0,0),m)
    e=max(2,int(w*0.006))
    c.paste((70,74,72),(x-b-e,y-b-e),rr_mask(w+2*b+2*e,h+2*b+2*e,Ro+e))
    c.paste((12,13,13),(x-b,y-b),rr_mask(w+2*b,h+2*b,Ro))
    # tombol samping
    d=ImageDraw.Draw(c);bw=max(3,int(w*0.009))
    for yy,hh in ((0.17,0.05),(0.25,0.085),(0.355,0.085)):d.rounded_rectangle([x-b-e-bw,y+int(h*yy),x-b-e+1,y+int(h*(yy+hh))],radius=bw,fill=(70,74,72))
    d.rounded_rectangle([x+w+b+e-1,y+int(h*0.28),x+w+b+e+bw,y+int(h*0.42)],radius=bw,fill=(70,74,72))
    c.paste(scr,(x,y),rr_mask(w,h,R))
def text_c(d,cx,y,txt,font,fill,lh=None):
    for ln in txt.split('\n'):
        w=d.textlength(ln,font=font);d.text((cx-w/2,y),ln,font=font,fill=fill);y+=lh or int(font.size*1.18)
    return y
def text_l(d,x,y,txt,font,fill,lh=None):
    for ln in txt.split('\n'):
        d.text((x,y),ln,font=font,fill=fill);y+=lh or int(font.size*1.2)
    return y
def logo_small(c,x,y,s=64):
    l=LOGO.resize((s,s),Image.LANCZOS);c.paste(l,(x,y),rr_mask(s,s,int(s*.24)))
def brand(c,d,x,y,col=CR):
    logo_small(c,x,y,60);d.text((x+76,y+13),'Semenit Islam',font=f('Bold',32),fill=col)
def pill(d,cx,y,txt,font,bgc,fg,padx=34,h=None):
    w=d.textlength(txt,font=font);h=h or int(font.size*2.1)
    d.rounded_rectangle([cx-w/2-padx,y,cx+w/2+padx,y+h],radius=h//2,fill=bgc);d.text((cx-w/2,y+(h-font.size*1.2)/2),txt,font=font,fill=fg)
    return y+h

# ---------- CAROUSEL 1080x1350 ----------
