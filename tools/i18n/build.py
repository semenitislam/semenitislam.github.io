import json,glob,re
K=json.load(open('/home/claude/i18n/keys.json'))
s=open('/home/claude/semenitislam.github.io/index.html',encoding='utf8').read()
LI={'en':0,'ms':1,'ar':2,'ja':3}
D={l:{} for l in LI}
for f in sorted(glob.glob('/home/claude/i18n/tr/c*.json')):
    for k,v in json.load(open(f)).items():
        src=K[int(k)]
        for l,i in LI.items():
            if v[i] is None: continue
            D[l][src]=v[i]
# extra manual entries
EX=json.load(open('/home/claude/i18n/tr/extra.json')) if glob.glob('/home/claude/i18n/tr/extra.json') else {}
for src,v in EX.items():
    for l,i in LI.items(): D[l][src]=v[i]
# surah meanings
exec(open('/home/claude/i18n/tr/surah.py').read())
means=json.load(open('/home/claude/i18n/surah_means.json'))
for l,txt in [('en',EN),('ms',MS),('ja',JA)]:
    for a,b in zip(means,txt.split('|')): D[l][a]=b
for a in means: D['ar'][a]=''
# prayer composites
P={'Subuh':0,'Dzuhur':2,'Ashar':3,'Maghrib':4,'Isya':5,'Terbit':1}
PN={l:[D[l][x] for x in ['Fajr','Sunrise']] for l in []}
pn={x:{l:D[l][x] for l in LI} for x in P}
tpl={'Atur adzan {p}':['Set {p} adhan','Atur azan {p}','ضبط أذان {p}','{p}のアザーンを設定'],
     'Matikan notifikasi {p}':['Turn off {p} notification','Matikan pemberitahuan {p}','إيقاف إشعار {p}','{p}の通知をオフ'],
     'Notifikasi {p}':['{p} notification','Pemberitahuan {p}','إشعار {p}','{p}の通知'],
     'Tandai sholat {p}':['Mark {p} prayer','Tanda solat {p}','تعليم صلاة {p}','{p}の礼拝を記録'],
     'Waktu {p}':['{p} time','Waktu {p}','وقت {p}','{p}の時刻'],
     'Sekarang · {p}':['Now · {p}','Sekarang · {p}','الآن · {p}','現在 · {p}'],
     'Telah masuk waktu {p}':['It is now time for {p}','Telah masuk waktu {p}','حان وقت {p}','{p}の時間になりました'],
     'Waktu {p} telah tiba':['{p} time has arrived','Waktu {p} telah tiba','حان وقت {p}','{p}の時間になりました'],
     '{p} · besok':['{p} · tomorrow','{p} · esok','{p} · غدًا','{p} · 明日'],
}
for t,v in tpl.items():
    for p in P:
        for l,i in LI.items(): D[l][t.replace('{p}',p)]=v[i].replace('{p}',pn[p][l])
# Nasihat <name>
for nm in ['Abdullah bin Al-Mubarak',"Abdullah bin Mas'ud","Al-Auza'i","Al-Fudhail bin 'Iyadh",'Al-Hasan Al-Bashri','Ali bin Abi Thalib','Imam Ahmad bin Hanbal',"Imam Asy-Syafi'i",'Imam Malik','Muhammad bin Sirin','Sufyan Ats-Tsauri','Umar bin Al-Khaththab']:
    for l,f in [('en','Advice of {x}'),('ms','Nasihat {x}'),('ar','نصيحة {x}'),('ja','{x}の助言')]:
        D[l]['Nasihat '+nm]=f.replace('{x}',D[l].get(nm,nm))
# date words
days=['Ahad','Minggu','Senin','Selasa','Rabu','Kamis','Jumat',"Jum'at",'Sabtu']
DW={'en':['Sunday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Friday','Saturday'],
    'ms':['Ahad','Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Jumaat','Sabtu'],
    'ar':['الأحد','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','الجمعة','السبت'],
    'ja':['日曜日','日曜日','月曜日','火曜日','水曜日','木曜日','金曜日','金曜日','土曜日']}
mon=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
MW={'en':['January','February','March','April','May','June','July','August','September','October','November','December','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    'ms':['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember','Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'],
    'ar':['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']*2,
    'ja':['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']*2}
hij=['Muharram','Safar','Rabiul Awal',"Rabi'ul Awal",'Rabiul Akhir',"Rabi'ul Akhir",'Jumadil Awal','Jumadil Akhir','Rajab',"Sya'ban",'Ramadhan','Syawal',"Dzulqa'dah",'Dzulhijjah','H']
HW={'en':['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Awwal","Rabi' al-Akhir","Rabi' al-Akhir",'Jumada al-Ula','Jumada al-Akhirah','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhul-Qa'dah",'Dhul-Hijjah','AH'],
    'ms':['Muharam','Safar','Rabiulawal','Rabiulawal','Rabiulakhir','Rabiulakhir','Jamadilawal','Jamadilakhir','Rejab','Syaaban','Ramadan','Syawal','Zulkaedah','Zulhijah','H'],
    'ar':['محرم','صفر','ربيع الأول','ربيع الأول','ربيع الآخر','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة','هـ'],
    'ja':['ムハッラム月','サファル月','ラビーウ・アウワル月','ラビーウ・アウワル月','ラビーウ・アーヒル月','ラビーウ・アーヒル月','ジュマーダー・ウーラー月','ジュマーダー・アーヒラ月','ラジャブ月','シャアバーン月','ラマダーン月','シャウワール月','ズル・カアダ月','ズル・ヒッジャ月','AH']}
DATEW={l:dict(zip(days+mon+hij,DW[l]+MW[l]+HW[l])) for l in LI}
# references
i=s.find('const SURAH=[');j=s.find('\n',i);SUR=json.loads(s[i+len('const SURAH='):j].rstrip(';'))
names={'Al-Bukhari':['Al-Bukhari','Al-Bukhari','البخاري','ブハーリー'],'Muslim':['Muslim','Muslim','مسلم','ムスリム'],'Abu Dawud':['Abu Dawud','Abu Dawud','أبو داود','アブー・ダーウード'],
 'At-Tirmidzi':['At-Tirmidhi','At-Tirmizi','الترمذي','ティルミズィー'],"An-Nasa'i":["An-Nasa'i","An-Nasa'i",'النسائي','ナサーイー'],'Ibnu Majah':['Ibn Majah','Ibnu Majah','ابن ماجه','イブン・マージャ'],
 'Ahmad':['Ahmad','Ahmad','أحمد','アフマド'],'Al-Hakim':['Al-Hakim','Al-Hakim','الحاكم','ハーキム'],'Al-Baihaqi':['Al-Bayhaqi','Al-Baihaqi','البيهقي','バイハキー'],'Al-Albani':['Al-Albani','Al-Albani','الألباني','アルバーニー'],
 'Ibnu Hibban':['Ibn Hibban','Ibnu Hibban','ابن حبان','イブン・ヒッバーン'],'Ath-Thabrani':['At-Tabarani','At-Tabarani','الطبراني','タバラーニー'],'Ad-Darimi':['Ad-Darimi','Ad-Darimi','الدارمي','ダーリミー'],
 'dihasankan':['graded hasan by','dihasankan','حسّنه','ハサンと判定：'],'dishahihkan':['authenticated by','disahihkan','صححه','正しいと判定：'],'disahihkan':['authenticated by','disahihkan','صححه','正しいと判定：'],
 'Hasan sahih':['Hasan sahih','Hasan sahih','حسن صحيح','ハサン・サヒーフ'],'Sahih':['Sahih','Sahih','صحيح','サヒーフ'],'Shahih':['Sahih','Sahih','صحيح','サヒーフ'],'Hasan':['Hasan','Hasan','حسن','ハサン'],
 'dalam':['in','dalam','في','所収：'],' dan ':[' and ',' dan ',' و',' および '],'no.':['no.','no.','رقم','第'],'hadits':['hadith','hadis','حديث','ハディース']}
REF={}
for l,i in LI.items():
    w=[[k,v[i]] for k,v in sorted(names.items(),key=lambda kv:-len(kv[0]))]
    if l=='ar':
        w+= [[x[0],x[2]] for x in sorted(SUR,key=lambda x:-len(x[0]))]
    REF[l]={'pre':{'HR':['Narrated by ','Riwayat ','رواه ','出典：'][i],'QS':["Qur'an, ","QS. ","سورة ","クルアーン "][i]},'w':w}
PAT={
'en':[["^Dari (.+) · jarak ke Ka'bah ±(.+) km$","From $1 · distance to the Ka'bah ±$2 km"],["^(.+) · (\\d+) dari (\\d+) sholat$","$1 · $2 of $3 prayers"],["^Lokasi tidak diizinkan, memakai pusat kota (.+)$","Location not permitted, using $1 city centre"]],
'ms':[["^Dari (.+) · jarak ke Ka'bah ±(.+) km$","Dari $1 · jarak ke Kaabah ±$2 km"],["^(.+) · (\\d+) dari (\\d+) sholat$","$1 · $2 daripada $3 solat"],["^Lokasi tidak diizinkan, memakai pusat kota (.+)$","Lokasi tidak dibenarkan, menggunakan pusat bandar $1"]],
'ar':[["^Dari (.+) · jarak ke Ka'bah ±(.+) km$","من $1 · المسافة إلى الكعبة ±$2 كم"],["^(.+) · (\\d+) dari (\\d+) sholat$","$1 · $2 من $3 صلوات"],["^Lokasi tidak diizinkan, memakai pusat kota (.+)$","الموقع غير مسموح، يتم استخدام وسط $1"]],
'ja':[["^Dari (.+) · jarak ke Ka'bah ±(.+) km$","$1から · カアバまで約$2 km"],["^(.+) · (\\d+) dari (\\d+) sholat$","$1 · $2/$3回の礼拝"],["^Lokasi tidak diizinkan, memakai pusat kota (.+)$","位置情報が許可されていないため、$1の中心を使用します"]]}
for l in LI:
    out='SI_I18N('+json.dumps(D[l],ensure_ascii=False,separators=(',',':'))+','+json.dumps(PAT[l],ensure_ascii=False)+','+json.dumps({'ref':REF[l],'date':DATEW[l]},ensure_ascii=False,separators=(',',':'))+');\n'
    open(f'/home/claude/semenitislam.github.io/i18n/{l}.js','w',encoding='utf8').write(out)
    print(l,len(D[l]),len(out)//1024,'KB')
