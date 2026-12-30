// Extract SURAH, DOA, DOA_NEW constants from index.html
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/../../index.html','utf8');
const CTX={};
function grab(name){
  const i=html.indexOf('const '+name+'=');if(i<0)throw name;
  let j=html.indexOf('=',i)+1,d=0,s=j,inStr=null,esc=false;
  for(;j<html.length;j++){const c=html[j];
    if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inStr)inStr=null;continue}
    if(c==='"'||c==="'"||c==='`'){inStr=c;continue}
    if(c==='['||c==='{')d++;else if(c===']'||c==='}'){d--;if(d===0){j++;break}}}
  CTX[name]=vm.runInNewContext('with(P){('+html.slice(s,j)+')}',{P:new Proxy({},{has:(t,k)=>k!=='P',get:(t,k)=>k===Symbol.unscopables?undefined:(k in CTX?CTX[k]:(globalThis[k]!==undefined?globalThis[k]:{ar:'',lat:'',tr:''}))})});return CTX[name];
}
['KURSI','KURSI_TR','SR_IKHLAS','SR_FALAQ','SR_NAS'].forEach(n=>{try{grab(n)}catch(e){CTX[n]=''}});
module.exports={SURAH:grab('SURAH'),DOA:grab('DOA'),DOA_NEW:grab('DOA_NEW')};
if(require.main===module){const m=module.exports;console.log(m.SURAH.length,m.DOA.length,m.DOA_NEW.length);console.log(JSON.stringify(m.DOA_NEW.slice(0,2)).slice(0,600));console.log([...new Set(m.DOA_NEW.map(x=>x.k+'/'+x.g))].join(' | '))}
