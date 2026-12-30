/* Semenit Islam: penerjemah tampilan. Teks sumber (Bahasa Indonesia) dicocokkan persis
   dengan kamus i18n/<lang>.js; angka dicocokkan lewat placeholder {n}. */
(function(){
  var LS='si_lang',SUP=['id','en','ms','ar','ja'];
  var lang=null;try{lang=localStorage.getItem(LS)}catch(e){}
  var BOT=/bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|whatsapp|telegram/i.test(navigator.userAgent);
  if(!lang||SUP.indexOf(lang)<0){var TZ='';try{TZ=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  if(BOT||/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(TZ))lang='id';else{
    var nl=((navigator.languages&&navigator.languages[0])||navigator.language||'id').toLowerCase().slice(0,2);
    lang=nl==='in'?'id':(SUP.indexOf(nl)>=0?nl:'id');}
  }
  window.SI_LANG=lang;
  window.SI_SET_LANG=function(l){try{localStorage.setItem(LS,l)}catch(e){}location.reload()};
  var D=null,P={},O={};
  window.T=function(s){return s};
  if(lang==='id')return;
  document.documentElement.lang=lang;
  if(lang==='ar')document.documentElement.dir='rtl';
  document.write('<script src="i18n/'+lang+'.js?v=10"><\/script>');
  var NUM=/\d+(?:[.,:]\d+)*/g;
  function look(k){
    if(Object.prototype.hasOwnProperty.call(D,k))return D[k];
    var nums=k.match(NUM);
    if(nums){var pk=k.replace(NUM,'{n}');
      if(Object.prototype.hasOwnProperty.call(D,pk)){var i=0,v=D[pk];return v.replace(/\{n\}/g,function(){return nums[i++]||''})}}
    for(var j=0;j<P.length;j++){if(P[j][0].test(k))return k.replace(P[j][0],P[j][1])}
    if(k.indexOf(' · ')>0){var ps=k.split(' · '),ch=false;for(var pi=0;pi<ps.length;pi++){var pv=look(ps[pi]);if(pv!=null&&pv!==ps[pi]){ps[pi]=pv;ch=true}}if(ch)return ps.filter(function(x){return x!==''}).join(' · ')}
    var q=k.match(/^([“"])([\s\S]+)([”"])$/);
    if(q){var iv=look(q[2]);if(iv!=null)return iv?q[1]+iv+q[3]:''}
    if(O.ref&&/^(HR|QS)\.\s/.test(k))return ref(k);
    if(O.date&&/^[A-Za-z' ,.\-–\d]+$/.test(k)&&/[A-Za-z]/.test(k)){
      var ok=true,r=k.replace(/[A-Za-z][A-Za-z']*(?: [A-Z][a-z']+)?/g,function(w){
        if(O.date[w]!=null)return O.date[w];
        var sp=w.split(' ');if(sp.length===2&&O.date[sp[0]]!=null&&O.date[sp[1]]!=null)return O.date[sp[0]]+' '+O.date[sp[1]];
        if(sp.length===2&&O.date[sp[0]]!=null){var t2=O.date[sp[0]];return t2+' '+(O.date[sp[1]]!=null?O.date[sp[1]]:(ok=false,sp[1]))}
        ok=false;return w});
      if(ok)return r;
    }
    return null;
  }
  function ref(k){
    var m=k.match(/^(HR|QS)\.\s+([\s\S]*)$/),body=m[2],w=O.ref.w;
    for(var i=0;i<w.length;i++){body=body.split(w[i][0]).join(w[i][1])}
    return O.ref.pre[m[1]]+body;
  }
  function tr(s){
    if(!D||!s)return s;
    var k=s.replace(/\s+/g,' ').trim();if(!k||k.length>1500)return s;
    var v=look(k);
    if(v==null){var m=k.match(/^(.*?)([:·…,.]|\s·)$/);if(m&&m[1]){v=look(m[1].trim());if(v!=null)v+=m[2]}}
    if(v==null)return s;
    var lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0];
    return lead+v+trail;
  }
  window.T=function(s){return typeof s==='string'?tr(s):s};
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
  var ATTR=['placeholder','aria-label','title','alt'];
  function txText(n){var p=n.parentNode;if(!p||SKIP[p.nodeName]||n.__si===n.data)return;var o=n.data,t=tr(o);if(t!==o){n.data=t}n.__si=n.data}
  function txEl(el){
    if(el.nodeName==='SCRIPT'||el.nodeName==='STYLE')return;
    for(var a=0;a<ATTR.length;a++){var v=el.getAttribute&&el.getAttribute(ATTR[a]);if(v){var t=tr(v);if(t!==v)el.setAttribute(ATTR[a],t)}}
    if(el.nodeName==='INPUT'&&(el.type==='button'||el.type==='submit')&&el.value){el.value=tr(el.value)}
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,null),n;
    while(n=w.nextNode()){
      if(n.nodeType===3)txText(n);
      else{if(n.nodeName==='SCRIPT'||n.nodeName==='STYLE')continue;for(var b=0;b<ATTR.length;b++){var x=n.getAttribute(ATTR[b]);if(x){var y=tr(x);if(y!==x)n.setAttribute(ATTR[b],y)}}}
    }
  }
  function run(muts){
    for(var i=0;i<muts.length;i++){var m=muts[i];
      if(m.type==='characterData')txText(m.target);
      else if(m.type==='attributes'){var v=m.target.getAttribute(m.attributeName);if(v){var t=tr(v);if(t!==v)m.target.setAttribute(m.attributeName,t)}}
      else for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType===3)txText(n);else if(n.nodeType===1)txEl(n)}
    }
  }
  window.SI_I18N=function(dict,pats,opts){
    D=dict||{};O=opts||{};P=(pats||[]).map(function(p){return [new RegExp(p[0]),p[1]]});
    var mo=new MutationObserver(run);
    mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
    if(document.body)txEl(document.body);
    document.title=tr(document.title);
    var oc=window.confirm,oa=window.alert;
    window.confirm=function(m){return oc.call(window,tr(String(m)))};
    window.alert=function(m){return oa.call(window,tr(String(m)))};
    var ft=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(t){var a=[].slice.call(arguments);a[0]=tr(String(t));return ft.apply(this,a)};
    var mt=CanvasRenderingContext2D.prototype.measureText;
    CanvasRenderingContext2D.prototype.measureText=function(t){return mt.call(this,tr(String(t)))};
  };
})();
