const K='arduexel_biz';
const ALL=['dash','pos','prod','buy','cust','exp','rep','usr','set'];
const NAMES={dash:'داشبۆرد',pos:'فرۆشتن',prod:'کاڵاکان',buy:'کڕین',cust:'کڕیار و قەرز',exp:'خەرجی',rep:'ڕاپۆرت',usr:'کارمەندان',set:'ڕێکخستن'};
const ROLES={admin:['بەڕێوەبەر',ALL],cashier:['کاشێر',['pos','cust']],stock:['کۆگاوان',['dash','prod','buy']],acc:['ژمێریار',['dash','exp','rep','cust']]};
let db=null;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
db=db||{products:[],suppliers:[],customers:[],sales:[],purchases:[],expenses:[],payments:[],users:[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}],set:{shop:'ARDUEXEL BUSINESS',cur:'IQD',sync:''},seq:2};
const DEFMSG='سڵاو {name}، ئەمە بیرخستنەوەیەکی دۆستانەیە لە {shop}.\nقەرزی ماوەت: {debt}{inst}\nسوپاس بۆ هاوکاریت.';
const DAYS=['یەکشەممە','دووشەممە','سێشەممە','چوارشەممە','پێنجشەممە','هەینی','شەممە'];
function migrate(){db.set=Object.assign({rday:4,msg:DEFMSG,autoPrint:1,fbc:''},db.set);db.remind=db.remind||{}}migrate();
const NK=['customers','suppliers','products'];
const vis=s=>String(s==null?'':(typeof s=='object'?'':s)).replace(/[\s\u00ad\u034f\u061c\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]/g,'');
function clean(k,a){
  a=(Array.isArray(a)?a:[]).filter(o=>o&&typeof o=='object'&&!Array.isArray(o)&&o.id!=null);
  if(k=='customers')return a.filter(o=>vis(o.name)||vis(o.phone));
  if(NK.includes(k))return a.filter(o=>vis(o.name));
  return a;
}
['products','suppliers','customers','sales','purchases','expenses','payments'].forEach(k=>db[k]=clean(k,db[k]||[]));
db.users=clean('users',db.users);
if(!db.users.length)db.users=[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}];
try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}
const S={user:db.users[0]||{id:1,name:'بەڕێوەبەر',role:'admin'},tab:'dash',cart:[],disc:0,paid:'',cid:0,inst:0,pl:[],psup:0,fbErr:'',fbOk:0};const V={};
const SK='arduexel_sess';
function saveSess(){try{localStorage.setItem(SK,JSON.stringify({u:S.user?S.user.id:1,t:S.tab,c:S.pcat||null,b:S.pbrand||null,k:S.cart,d:S.disc,pd:S.paid,ci:S.cid,ins:S.inst,pl:S.pl,ps:S.psup}))}catch(e){}}
(function(){try{const s=JSON.parse(localStorage.getItem(SK));if(s){const u=db.users.find(x=>String(x.id)==String(s.u))||db.users[0];if(u)S.user=u;if(s.t&&NAMES[s.t])S.tab=s.t;S.pcat=s.c||null;S.pbrand=s.b||null;const ok=l=>l&&db.products.some(p=>String(p.id)==String(l.pid));if(Array.isArray(s.k))S.cart=s.k.filter(ok);S.disc=s.d||0;S.paid=s.pd||'';S.cid=s.ci||0;S.inst=s.ins||0;if(Array.isArray(s.pl))S.pl=s.pl.filter(ok);S.psup=s.ps||0}}catch(e){}})();
addEventListener('pagehide',saveSess);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSess()});
const g=i=>document.getElementById(i),val=i=>g(i).value.trim(),num=i=>+g(i).value||0;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(+n||0).toLocaleString('en-US'),money=n=>fmt(n)+' '+db.set.cur;
const tz=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString(),today=()=>tz().slice(0,10);
let _lid=0;const nid=()=>(_lid=Math.max(_lid+1,Date.now()*1000+Math.floor(Math.random()*1000)));
const sameId=(a,b)=>String(a)==String(b);
const P=i=>db.products.find(p=>sameId(p.id,i)),C=i=>db.customers.find(p=>sameId(p.id,i)),SP=i=>db.suppliers.find(p=>sameId(p.id,i));
const net=s=>s.total-s.disc;
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const custBal=i=>sum(db.sales.filter(s=>sameId(s.cid,i)),s=>net(s)-s.paid)-sum(db.payments.filter(p=>p.k=='c'&&sameId(p.o,i)),p=>p.amt);
const supBal=i=>sum(db.purchases.filter(s=>sameId(s.sid,i)),s=>s.total-s.paid)-sum(db.payments.filter(p=>p.k=='s'&&sameId(p.o,i)),p=>p.amt);
const can=t=>S.user&&(S.user.role=='admin'||(S.user.perms||ROLES[S.user.role][1]).includes(t));
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){alert('هەڵگرتن سەرکەوتوو نەبوو (شوێن پڕە)')}queueSync(600)}
const dlg=(h,t)=>g(t||'m').innerHTML=`<div class="ov"><div class="card dl">${h}</div></div>`;
const cls=t=>g(t||'m').innerHTML='';
const tb=(h,r)=>`<div class="tw"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.join('')}</table></div>`;
const kp=(l,v,c)=>`<div class="kp ${c||''}"><small>${l}</small><b>${v}</b></div>`;
const fld=(id,l,v,t)=>`<label>${l}</label><input id="${id}" type="${t||'text'}" value="${esc(v)}">`;
const pr=h=>{g('prt').innerHTML=h;setTimeout(()=>window.print(),50)};

/* ---------- icons / theme / toasts ---------- */
const pp=(...d)=>d.map(x=>`<path d="${x}"/>`).join('');
const ICONS={
 dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 pos:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>'+pp('M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12'),
 prod:pp('M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z','M3.3 7 12 12l8.7-5','M12 22V12','M7.5 4.27l9 5.15'),
 buy:pp('M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2','M15 18H9','M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14')+'<circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
 cust:pp('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2','M22 21v-2a4 4 0 0 0-3-3.87','M16 3.13a4 4 0 0 1 0 7.75')+'<circle cx="9" cy="7" r="4"/>',
 exp:pp('M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1','M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'),
 rep:pp('M3 3v18h18','M18 17V9','M13 17V5','M8 17v-3'),
 usr:pp('M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z','m9 12 2 2 4-4'),
 set:pp('M20 7h-9','M14 17H5')+'<circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
 store:pp('m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7','M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8','M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4','M2 7h20','M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7'),const K='arduexel_biz';
const ALL=['dash','pos','prod','buy','cust','exp','rep','usr','set'];
const NAMES={dash:'داشبۆرد',pos:'فرۆشتن',prod:'کاڵاکان',buy:'کڕین',cust:'کڕیار و قەرز',exp:'خەرجی',rep:'ڕاپۆرت',usr:'کارمەندان',set:'ڕێکخستن'};
const ROLES={admin:['بەڕێوەبەر',ALL],cashier:['کاشێر',['pos','cust']],stock:['کۆگاوان',['dash','prod','buy']],acc:['ژمێریار',['dash','exp','rep','cust']]};
let db=null;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
db=db||{products:[],suppliers:[],customers:[],sales:[],purchases:[],expenses:[],payments:[],users:[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}],set:{shop:'ARDUEXEL BUSINESS',cur:'IQD',sync:''},seq:2};
const DEFMSG='سڵاو {name}، ئەمە بیرخستنەوەیەکی دۆستانەیە لە {shop}.\nقەرزی ماوەت: {debt}{inst}\nسوپاس بۆ هاوکاریت.';
const DAYS=['یەکشەممە','دووشەممە','سێشەممە','چوارشەممە','پێنجشەممە','هەینی','شەممە'];
function migrate(){db.set=Object.assign({rday:4,msg:DEFMSG,autoPrint:1,fbc:''},db.set);db.remind=db.remind||{}}migrate();
const NK=['customers','suppliers','products'];
const vis=s=>String(s==null?'':(typeof s=='object'?'':s)).replace(/[\s\u00ad\u034f\u061c\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]/g,'');
function clean(k,a){
  a=(Array.isArray(a)?a:[]).filter(o=>o&&typeof o=='object'&&!Array.isArray(o)&&o.id!=null);
  if(k=='customers')return a.filter(o=>vis(o.name)||vis(o.phone));
  if(NK.includes(k))return a.filter(o=>vis(o.name));
  return a;
}
['products','suppliers','customers','sales','purchases','expenses','payments'].forEach(k=>db[k]=clean(k,db[k]||[]));
db.users=clean('users',db.users);
if(!db.users.length)db.users=[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}];
try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}
const S={user:db.users[0]||{id:1,name:'بەڕێوەبەر',role:'admin'},tab:'dash',cart:[],disc:0,paid:'',cid:0,inst:0,pl:[],psup:0,fbErr:'',fbOk:0};const V={};
const SK='arduexel_sess';
function saveSess(){try{localStorage.setItem(SK,JSON.stringify({u:S.user?S.user.id:1,t:S.tab,c:S.pcat||null,b:S.pbrand||null,k:S.cart,d:S.disc,pd:S.paid,ci:S.cid,ins:S.inst,pl:S.pl,ps:S.psup}))}catch(e){}}
(function(){try{const s=JSON.parse(localStorage.getItem(SK));if(s){const u=db.users.find(x=>String(x.id)==String(s.u))||db.users[0];if(u)S.user=u;if(s.t&&NAMES[s.t])S.tab=s.t;S.pcat=s.c||null;S.pbrand=s.b||null;const ok=l=>l&&db.products.some(p=>String(p.id)==String(l.pid));if(Array.isArray(s.k))S.cart=s.k.filter(ok);S.disc=s.d||0;S.paid=s.pd||'';S.cid=s.ci||0;S.inst=s.ins||0;if(Array.isArray(s.pl))S.pl=s.pl.filter(ok);S.psup=s.ps||0}}catch(e){}})();
addEventListener('pagehide',saveSess);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSess()});
const g=i=>document.getElementById(i),val=i=>g(i).value.trim(),num=i=>+g(i).value||0;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(+n||0).toLocaleString('en-US'),money=n=>fmt(n)+' '+db.set.cur;
const tz=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString(),today=()=>tz().slice(0,10);
let _lid=0;const nid=()=>(_lid=Math.max(_lid+1,Date.now()*1000+Math.floor(Math.random()*1000)));
const sameId=(a,b)=>String(a)==String(b);
const P=i=>db.products.find(p=>sameId(p.id,i)),C=i=>db.customers.find(p=>sameId(p.id,i)),SP=i=>db.suppliers.find(p=>sameId(p.id,i));
const net=s=>s.total-s.disc;
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const custBal=i=>sum(db.sales.filter(s=>sameId(s.cid,i)),s=>net(s)-s.paid)-sum(db.payments.filter(p=>p.k=='c'&&sameId(p.o,i)),p=>p.amt);
try{const o=await cloud.pull();if(!o||!o.products)return alert('هیچ داتایەک لە Realtime Database نییە');CK.forEach(k=>{if(o[k])db[k]=clean(k,JSON.parse(o[k].data))});if(o.meta){const m=JSON.parse(o.meta.data);db.set=Object.assign(db.set,m.set);db.seq=Math.max(db.seq,m.seq)}migrate();CK.forEach(k=>{BL[k]=mkBL(k,db[k]);if(o[k])rem[k]=JSON.stringify(db[k])});saveBL();save();S.fbErr='';S.fbOk=1;render();alert('داتا هێنرا ✓')}catch(e){S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));render();alert('Firebase: '+S.fbErr)}}
 sun:'<circle cx="12" cy="12" r="4"/>'+pp('M12 2v2','M12 20v2','m4.93 4.93 1.41 1.41','m17.66 17.66 1.41 1.41','M2 12h2','M20 12h2','m6.34 17.66-1.41 1.41','m19.07 4.93-1.41 1.41'),
 moon:pp('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'),
 auto:'<circle cx="12" cy="12" r="10"/>'+pp('M12 18a6 6 0 0 0 0-12v12z')};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const TH='arduexel_theme',THN={auto:'خۆکار',light:'ڕووناک',dark:'تاریک'};
let theme='auto';try{theme=localStorage.getItem(TH)||'auto'}catch(e){}
function applyTheme(){if(theme=='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',theme)}applyTheme();
function toggleTheme(){theme={auto:'light',light:'dark',dark:'auto'}[theme];try{localStorage.setItem(TH,theme)}catch(e){}applyTheme();render();alert('ڕووکار: '+THN[theme])}
window.alert=m=>{m=String(m);const b=g('toasts');if(!b)return;const t=document.createElement('div'),ms=2600+Math.min(m.length*40,4000);t.className='toast'+(/✓/.test(m)?' ok':/نەبوو|هەڵە|نییە|بنووسە|پێویست|ناناسرێتەوە|نەدۆزرایەوە|بەس|هەڵبژێرە|کار نەکرد|ئاگاداری|Firebase:/.test(m)?' err':'');t.textContent=m;t.onclick=()=>t.remove();b.appendChild(t);setTimeout(()=>t.classList.add('out'),ms);setTimeout(()=>t.remove(),ms+350)};
function render(){if(!S.user)S.user=db.users[0]||{id:1,name:'بەڕێوەبەر',role:'admin'};const tabs=ALL.filter(can);if(!can(S.tab))S.tab=tabs[0];saveSess();warmOcr();
const on=navigator.onLine,stTxt=!on?'ئۆفڵاین':S.fbErr?'هەڵەی سینک':S.fbOk?'ئۆنلاین · RTDB ✓':'ئۆنلاین';
g('app').innerHTML=`<header><div class="brand"><span class="logo">${ic('store')}</span><div><b>${esc(db.set.shop)}</b><small>${DAYS[new Date().getDay()]} · ${today()}</small></div></div><span class="sp"></span><span class="pill ${on&&!S.fbErr?'':'off'}" title="${esc(S.fbErr||stTxt)}"><i></i><span>${stTxt}${db.pend?' · چاوەڕێی سینک':''}</span></span><button class="ic" title="ڕووکار: ${THN[theme]}" onclick="toggleTheme()">${ic(theme=='auto'?'auto':theme=='dark'?'moon':'sun')}</button><div class="me"><span class="av">${esc(String(S.user.name).trim().charAt(0)||'?')}</span><span>${esc(S.user.name)}</span></div></header><nav>${tabs.map(t=>`<a class="${t==S.tab?'on':''}" onclick="goTab('${t}')">${ic(t)}<span>${NAMES[t]}</span></a>`).join('')}</nav><main><h2 class="pg">${ic(S.tab)}${NAMES[S.tab]}</h2>${S.fbErr?`<div class="card" style="border-color:var(--r)"><b class="low">⚠ کێشەی پەیوەندی بە Realtime Database:</b> <small dir="ltr">${esc(S.fbErr)}</small><br><small>دڵنیابە لە Realtime Database ← Rules یاسای <code>".read": true, ".write": true</code> بڵاو کراوەتەوە.</small></div>`:''}${V[S.tab]()}</main>`}
function goTab(t){S.tab=t;render();scrollTo(0,0)}

/* ---------- barcode / OCR ---------- */
let stream,scanOn,ocrGen=0,ocrP,ocrWarm=0;
function warmOcr(){if(ocrWarm||S.ocr===false||!navigator.onLine||!['pos','prod','buy'].includes(S.tab))return;const n=navigator.connection;if(n&&(n.saveData||!/4g/.test(n.effectiveType||'4g')))return;ocrWarm=1;setTimeout(()=>getOcr().catch(()=>{ocrWarm=0}),1500)}
let zr;function stopScan(){scanOn=false;ocrGen++;try{zr&&zr.reset()}catch(e){}zr=null;stream&&stream.getTracks().forEach(t=>t.stop());stream=null}
const loadJs=u=>new Promise((a,b)=>{const s=document.createElement('script');s.src=u;s.onload=a;s.onerror=b;document.head.appendChild(s)});
function getOcr(){return ocrP=ocrP||(async()=>{if(!window.Tesseract)await loadJs('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');const w=await Tesseract.createWorker('eng');await w.setParameters({tessedit_char_whitelist:'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',tessedit_pageseg_mode:'7'});return w})().catch(e=>{ocrP=null;throw e})}
function frameCrop(v){const w=v.videoWidth,h=v.videoHeight;if(!w)return null;const cw=w*.84,ch=h*.24,k=Math.min(1,600/cw),c=document.createElement('canvas');c.width=cw*k;c.height=ch*k;const x=c.getContext('2d');x.filter='grayscale(1) contrast(1.8)';x.drawImage(v,(w-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);return c}
const pickNum=t=>(String(t).toUpperCase().replace(/[ \t-]/g,'').match(/[A-Z0-9]{4,20}/g)||[]).filter(x=>/\d/.test(x)).sort((a,b)=>b.length-a.length)[0]||'';
async function ocrLoop(){const my=++ocrGen,st=t=>{const o=g('on');if(o&&my==ocrGen)o.innerHTML=t};let w;
 st('<small>خەریکی ئامادەکردنی خوێنەری ژمارەیە...</small>');
 try{w=await getOcr()}catch(e){st('<small>خوێنەری ژمارە ئامادە نەبوو — بۆ یەکەم جار ئینتەرنێت پێویستە</small>');return}
 st('<small>ژمارەکە بخەرە ناو چوارگۆشە زەردەکە</small>');let last='',hits=0;
 while(my==ocrGen){const v=g('vd'),c=v&&frameCrop(v);if(c){try{const r=await w.recognize(c),n=pickNum(r.data.text);if(my!=ocrGen)return;
  if(n&&r.data.confidence>=50){hits=n==last?hits+1:1;last=n;st(`ژمارە: <b dir="ltr">${n}</b> <button onclick="_cb('${n}')">✔ ئەمە</button>`);if(hits>=2||r.data.confidence>=85){window._cb(n);return}}else{hits=0;last=''}}catch(e){}}
  await new Promise(r=>setTimeout(r,c?20:200))}}
function toggleOcr(on){S.ocr=on;const b=g('gb');if(b)b.style.display=on?'block':'none';if(on)ocrLoop();else{ocrGen++;g('on').innerHTML=''}}
async function scan(cb){let done=false;
 window._cb=c=>{if(done)return;done=true;stopScan();cls('m2');c&&cb(String(c).trim())};
 dlg(`<h3>سکانی بارکۆد / ژمارە</h3><div style="position:relative;overflow:hidden;border-radius:8px"><video id="vd" playsinline muted style="width:100%;display:block"></video><div id="gb" style="position:absolute;left:8%;right:8%;top:38%;height:24%;border:2px dashed #ffd400;border-radius:6px;box-shadow:0 0 0 999px #0006;pointer-events:none;display:${S.ocr===false?'none':'block'}"></div></div><label><input type="checkbox" style="width:auto" ${S.ocr===false?'':'checked'} onchange="toggleOcr(this.checked)"> خوێندنەوەی ژمارەی ئاسایش (ژمارە و پیتی ئینگلیزی)</label><div id="on" style="min-height:26px"></div><input id="mc" placeholder="یان بارکۆد / ژمارە بە دەست بنووسە" onkeydown="event.key=='Enter'&&_cb(val('mc'))"><div class="bar"><button class="pri" onclick="_cb(val('mc'))">باشە</button><button onclick="stopScan();cls('m2')">داخستن</button></div><small id="sm"></small>`,'m2');
 if(S.ocr!==false)ocrLoop();
 if(!('BarcodeDetector' in window)){const sm=g('sm');sm.textContent='خەریکی ئامادەکردنی سکانەرە...';try{if(!window.ZXing)await new Promise((a,b)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=a;s.onerror=b;document.head.appendChild(s)});zr=new ZXing.BrowserMultiFormatReader();sm.textContent='';await zr.decodeFromVideoDevice(null,'vd',r=>{if(r)window._cb(r.getText())})}catch(e){const m=g('sm');if(m)m.textContent='کامێرا نەکرایەوە ('+((e&&e.name)||'')+') — ڕێگەپێدانی کامێرا بپشکنە یان بە دەست بنووسە'}return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=g('vd');v.srcObject=stream;await v.play();const d=new BarcodeDetector();scanOn=true;
 while(scanOn){try{const r=await d.detect(v);if(r.length){window._cb(r[0].rawValue);return}}catch(e){}await new Promise(r=>setTimeout(r,250))}}
 catch(e){const s=g('sm');if(s)s.textContent='کامێرا نەکرایەوە — بە دەست بنووسە'}}
async function ocrFile(f){if(!f)return;const o=g('ot');o.value='چاوەڕێ بە...';
 try{if(!window.Tesseract)await new Promise((a,b)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=a;s.onerror=b;document.head.appendChild(s)});
 const r=await Tesseract.recognize(f,'eng');o.value=r.data.text;ocrMatch()}catch(e){o.value='OCR کار نەکرد (پێویستی بە ئینتەرنێت یان کۆپیی ڕاستەوخۆی فایلەکەیە). تێکستەکە بە دەست بنووسە.'}}
function ocrMatch(){const t=g('ot').value.toLowerCase();let n=0;db.products.forEach(p=>{if(((p.code&&t.includes(String(p.code).toLowerCase()))||t.includes(p.name.toLowerCase()))&&!S.pl.some(l=>sameId(l.pid,p.id))){S.pl.push({pid:p.id,qty:1,cost:p.cost});n++}});buyRefresh();alert(n+' کاڵا لە وەسڵەکە دۆزرایەوە')}

/* ---------- WhatsApp ---------- */
const waNum=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='964'+d.slice(1);else if(d.length==10&&d[0]=='7')d='964'+d;return d.length>=11?d:''};
const waOpen=(p,t)=>window.open('https://wa.me/'+waNum(p)+'?text='+encodeURIComponent(t),'_blank');
const instOf=i=>sum(db.sales.filter(s=>sameId(s.cid,i)&&s.inst>0&&net(s)>s.paid),s=>Math.ceil((net(s)-s.paid)/s.inst));
const debtors=()=>db.customers.filter(c=>custBal(c.id)>0);
const isRday=()=>new Date().getDay()==db.set.rday;
function remindMsg(c){const b=custBal(c.id),m=instOf(c.id);return db.set.msg.replace(/{name}/g,c.name).replace(/{shop}/g,db.set.shop).replace(/{debt}/g,money(b)).replace(/{inst}/g,m?'\nقیستی مانگانە: '+money(Math.min(m,b)):'')}
function remind(i){const c=C(i);if(!c)return;if(!waNum(c.phone)&&!confirm('ژمارەی تەلەفۆنی '+c.name+' نەنووسراوە یان دروست نییە. واتسئەپ بکرێتەوە و خۆت کەسەکە هەڵبژێریت؟'))return;waOpen(c.phone,remindMsg(c));db.remind[String(i)]=today();save();const r=g('rl');if(r)r.innerHTML=remindList()}
function remindList(){const d=debtors();return d.length?tb(['کڕیار','قەرز','',''],d.map(c=>`<tr><td>${esc(c.name)}${waNum(c.phone)?'':' <small class="low">(ژمارە نییە)</small>'}</td><td class="low">${fmt(custBal(c.id))}</td><td>${db.remind[String(c.id)]==today()?'✓ نێردرا':db.remind[String(c.id)]?'<small>دوایین: '+db.remind[String(c.id)]+'</small>':''}</td><td><button onclick="remind('${c.id}')">📲 واتسئەپ</button></td></tr>`)):'<p>هیچ قەرزارێک نییە ✓</p>'}
const remindCard=()=>`<div class="card" style="border-color:var(--g)"><h3>📲 ئەمڕۆ ${DAYS[db.set.rday]}یە — ئاگادارکردنەوەی قەرزاران</h3><small>هەر دوگمەیەک واتسئەپ بە پەیامی ئامادەوە دەکاتەوە، تەنها «ناردن» دابگرە.</small><div id="rl">${remindList()}</div></div>`;
const remindDlg=()=>dlg(`<h3>📲 ئاگادارکردنەوەی قەرزاران</h3><div id="rl">${remindList()}</div><button onclick="cls()" style="margin-top:8px">داخستن</button>`);
function saleText(s){const c=C(s.cid);return `${db.set.shop}
وەسڵ #${s.no} — ${s.date.slice(0,16).replace('T',' ')}
${c?'کڕیار: '+c.name+'\n':''}——————
${s.items.map(i=>`${i.name}  ${i.qty}×${fmt(i.price)} = ${fmt(i.qty*i.price)}${i.sn?'\n  SN: '+i.sn:''}`).join('\n')}
——————
${s.disc?'داشکاندن: '+money(s.disc)+'\n':''}کۆ: ${money(net(s))}
دراو: ${money(s.paid)}${net(s)>s.paid?'\nماوە (قەرز): '+money(net(s)-s.paid):''}
سوپاس بۆ کڕینتان`}
function waSale(i){const s=db.sales.find(x=>sameId(x.id,i)),c=C(s&&s.cid);if(s)waOpen(c&&c.phone,saleText(s))}
function doneDlg(i){const s=db.sales.find(x=>sameId(x.id,i));if(!s)return;dlg(`<h3>✔ وەسڵ #${s.no} تەواو بوو</h3><p>کۆ: <b>${money(net(s))}</b>${net(s)>s.paid?'<br>قەرز: <b class="low">'+money(net(s)-s.paid)+'</b>':''}</p><div class="bar"><button class="pri" onclick="printSale('${s.id}')">🖨 چاپ</button><button onclick="waSale('${s.id}')">📲 ناردن بە واتسئەپ</button><button onclick="cls()">داخستن</button></div>`)}

/* ---------- serial numbers / sale lookup / returns ---------- */
const snList=i=>String(i.sn||'').split(/[,،\s]+/).filter(Boolean);
const soldSn=n=>db.sales.find(s=>s.items.some(i=>snList(i).includes(n)));
function addSn(k,c){const l=S.cart[k];if(!l)return;c=String(c).trim();const a=snList(l),o=soldSn(c);if(a.includes(c))return;if(o&&!confirm('ئەم ژمارەیە پێشتر لە وەسڵ #'+o.no+' فرۆشراوە. هەر زیادی بکەم؟'))return;a.push(c);l.sn=a.join(', ');g('cart').innerHTML=cartHtml()}
const findBar=()=>`<div class="bar" style="margin-top:10px"><input id="fs" placeholder="🔎 ژمارەی وەسڵ یان ژمارەی ئاسایش" onkeydown="if(event.key=='Enter')saleFind(this.value)"><button onclick="scan(saleFind)">📷</button><button onclick="saleFind(val('fs'))">گەڕان</button></div>`;
function saleFind(q){q=String(q).trim();if(!q)return;const r=db.sales.filter(s=>String(s.no)==q||s.items.some(i=>snList(i).includes(q))).reverse();
dlg(`<h3>🔎 ${esc(q)}</h3>${r.length?r.map(s=>{const c=C(s.cid);return `<div class="card"><b>وەسڵ #${s.no}</b> · ${s.date.slice(0,16).replace('T',' ')}<br>${c?'کڕیار: '+esc(c.name)+'<br>':''}فرۆشیار: ${esc(s.by)}<br>${s.items.map(i=>esc(i.name)+' ×'+i.qty+(i.sn?' <small dir="ltr">['+esc(i.sn)+']</small>':'')).join('<br>')||'<small>هەمووی گەڕێنراوەتەوە</small>'}<br><b>${money(net(s))}</b>${s.ret&&s.ret.length?' <small class="low">(گەڕاوەی تێدایە)</small>':''}<div class="bar" style="margin-top:6px"><button onclick="printSale('${s.id}')">🖨</button><button onclick="waSale('${s.id}')">📲</button>${s.items.length?`<button onclick="retDlg('${s.id}')">↩ گەڕاندنەوە</button>`:''}</div></div>`}).join(''):'<p>هیچ وەسڵێک نەدۆزرایەوە</p>'}<button onclick="cls()">داخستن</button>`)}
function retDlg(i){const s=db.sales.find(x=>sameId(x.id,i));if(!s)return;dlg(`<h3>↩ گەڕاندنەوە — وەسڵ #${s.no}</h3>${tb(['کاڵا','فرۆشراو','دەگەڕێتەوە'],s.items.map((it,k)=>`<tr><td>${esc(it.name)}</td><td>${it.qty}</td><td>${snList(it).length?snList(it).map(n=>`<label style="margin:0;white-space:nowrap" dir="ltr"><input class="rs" data-k="${k}" value="${esc(n)}" type="checkbox" style="width:auto"> ${esc(n)}</label>`).join(''):`<input class="rq" data-k="${k}" type="number" min="0" max="${it.qty}" value="0" style="width:70px">`}</td></tr>`))}<div class="bar" style="margin-top:10px"><button class="pri" onclick="doRet('${s.id}')">✔ گەڕاندنەوە</button><button onclick="cls()">داخستن</button></div>`)}
function doRet(i){const s=db.sales.find(x=>sameId(x.id,i));if(!s)return;const r=[];document.querySelectorAll('.rq').forEach(x=>{const k=+x.dataset.k,q=Math.min(Math.max(Math.floor(+x.value||0),0),s.items[k].qty);if(q)r.push({k,q,sn:[]})});
s.items.forEach((it,k)=>{const sn=[...document.querySelectorAll('.rs:checked')].filter(x=>+x.dataset.k==k).map(x=>x.value);if(sn.length)r.push({k,q:Math.min(sn.length,it.qty),sn})});if(!r.length)return alert('ژمارەی گەڕاندنەوە بنووسە');
if(!confirm('گەڕاندنەوە تۆمار بکرێت؟'))return;const old=net(s),log={date:tz(),by:S.user.name,items:[]};
r.forEach(({k,q,sn})=>{const it=s.items[k],p=P(it.pid);if(p)p.qty+=q;it.qty-=q;s.total-=q*it.price;if(sn.length)it.sn=snList(it).filter(n=>!sn.includes(n)).join(', ');log.items.push({pid:it.pid,name:it.name,qty:q,price:it.price,sn:sn.join(', ')})});
s.items=s.items.filter(it=>it.qty>0);s.disc=Math.min(s.disc,s.total);const refund=Math.max(0,s.paid-net(s));s.paid-=refund;log.amt=old-net(s);log.refund=refund;(s.ret=s.ret||[]).push(log);save();cls();render();
alert('گەڕاندنەوە تۆمار کرا ✓\nبڕی گەڕاوە: '+money(log.amt)+(refund?'\nپارە بدەرەوە بە کڕیار: '+money(refund):'')+(log.amt>refund?'\nلە قەرزی کڕیار کەم کرایەوە: '+money(log.amt-refund):''))}

/* ---------- backup reminder ---------- */
const bkDays=()=>db.lastBk?Math.round((Date.parse(today())-Date.parse(db.lastBk))/864e5):null;
const bkCard=()=>{if(S.user.role!='admin'||!db.sales.length)return '';const d=bkDays();if(d!==null&&d<7)return '';return `<div class="card" style="border-color:var(--r)"><b>⚠ ${d===null?'هێشتا هیچ باکئەپێکت نەگرتووە':d+' ڕۆژە باکئەپت نەگرتووە'}</b> <button class="pri" onclick="backup()">⬇ ئێستا باکئەپ بگرە</button></div>`};

/* ---------- dashboard / calc ---------- */
const inR=(d,f,t)=>{d=d.slice(0,10);return d>=f&&d<=t};
function calc(f,t){const s=db.sales.filter(x=>inR(x.date,f,t)),rev=sum(s,net),cogs=sum(s,x=>sum(x.items,i=>i.qty*i.cost)),ex=sum(db.expenses.filter(e=>inR(e.date,f,t)),e=>e.amt);return{s,rev,cogs,gross:rev-cogs,ex,np:rev-cogs-ex,pur:sum(db.purchases.filter(p=>inR(p.date,f,t)),p=>p.total)}}
function grp(f,t,len){const o={},a=k=>o[k]=o[k]||{r:0,c:0,e:0,n:0};db.sales.filter(s=>inR(s.date,f,t)).forEach(s=>{const x=a(s.date.slice(0,len));x.r+=net(s);x.c+=sum(s.items,i=>i.qty*i.cost);x.n++});db.expenses.filter(e=>inR(e.date,f,t)).forEach(e=>a(e.date.slice(0,len)).e+=e.amt);return Object.entries(o).sort().reverse()}
V.dash=()=>{const t=today(),d=calc(t,t),m=calc(t.slice(0,8)+'01',t),low=db.products.filter(p=>p.qty<=p.min);
return `${bkCard()}${isRday()&&debtors().length?remindCard():''}<div class="kps">${kp('فرۆشتنی ئەمڕۆ',money(d.rev))}${kp('قازانجی ئەمڕۆ (دوای خەرجی)',money(d.np),'g')}${kp('فرۆشتنی مانگ',money(m.rev))}${kp('قازانجی خاوێنی مانگ',money(m.np),'g')}${kp('قەرزی کڕیاران',money(sum(db.customers,c=>Math.max(0,custBal(c.id)))),'r')}${kp('قەرزی دابینکەران',money(sum(db.suppliers,c=>Math.max(0,supBal(c.id)))),'r')}${kp('نرخی کۆگا',money(sum(db.products,p=>p.qty*p.cost)))}${kp('کاڵای کەمبوو',low.length,'r')}</div><div class="card"><h3>⚠ کاڵای کەمبوو</h3>${low.length?tb(['کاڵا','ماوە','کەمترین'],low.map(p=>`<tr><td>${esc(p.name)}</td><td class="low">${p.qty}</td><td>${p.min}</td></tr>`)):'<p>هیچ کاڵایەک کەم نییە ✓</p>'}</div>`};

/* ---------- search history & products ---------- */
const SHIST_K='arduexel_shist';
function getSearchHist(){try{const a=JSON.parse(localStorage.getItem(SHIST_K)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveSearchHist(a){try{localStorage.setItem(SHIST_K,JSON.stringify(a))}catch(e){}}
function addSearchHist(q){
  q=String(q||'').trim();
  if(q.length<2)return;
  const a=getSearchHist().filter(x=>x.toLowerCase()!=q.toLowerCase());
  a.unshift(q);
  if(a.length>25)a.length=25;
  saveSearchHist(a);
  refreshSearchHist();
}
function delSearchHist(q,t){
  saveSearchHist(getSearchHist().filter(x=>x!=q));
  refreshSearchHist(t);
}
function searchHistHtml(t){
  const a=getSearchHist();
  if(!a.length)return '';
  return a.map(q=>`<button type="button" data-q="${esc(q)}" onclick="useSearchHist(this.dataset.q,'${t}')">🔎 ${esc(q)} <span data-q="${esc(q)}" onclick="event.stopPropagation();delSearchHist(this.dataset.q,'${t}')" style="margin-inline-start:6px;opacity:.65;font-weight:700">✕</span></button>`).join('');
}
function refreshSearchHist(only){
  if(!only||only=='prod'){const e=g('sh_prod');if(e)e.innerHTML=searchHistHtml('prod')}
  if(!only||only=='pos'){const e=g('sh_pos');if(e)e.innerHTML=searchHistHtml('pos')}
}
function useSearchHist(q,t){
  if(t=='prod'){
    S.pq=q;
    const inp=g('pq_in');
    if(inp)inp.value=q;
    const pl=g('pl');
    if(pl)pl.innerHTML=prodList();
  }else if(t=='pos'){
    const inp=g('ps');
    if(inp){inp.value=q;inp.focus()}
    const pf=g('pf');
    if(pf)pf.innerHTML=chips(q);
  }
}

function prodList(){
  const q=(S.pq||'').trim().toLowerCase();
  const r=db.products.filter(p=>!q||(p.name+' '+(p.code||'')).toLowerCase().includes(q));
  if(!r.length)return '<p><small>هیچ کاڵایەک نەدۆزرایەوە</small></p>';
  return tb(['بارکۆد','ناو','نرخی کڕین','نرخی فرۆشتن','ژمارە',''],r.map(p=>`<tr><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td>${fmt(p.cost)}</td><td>${fmt(p.price)}</td><td class="${p.qty<=p.min?'low':''}">${p.qty}</td><td><button onclick="prodForm('${p.id}')">✏️</button> <button class="dng" onclick="delProd('${p.id}')">🗑</button></td></tr>`));
}
V.prod=()=>`<div class="card"><div class="bar"><input id="pq_in" placeholder="گەڕان لە هەموو کاڵاکان بە ناو یان بارکۆد" value="${esc(S.pq||'')}" oninput="S.pq=this.value;g('pl').innerHTML=prodList()" onkeydown="if(event.key=='Enter')addSearchHist(this.value)" onblur="addSearchHist(this.value)">${S.pq?`<button onclick="S.pq='';g('pq_in').value='';g('pl').innerHTML=prodList()">✕</button>`:''}<button onclick="scan(c=>{S.pq=c;addSearchHist(c);render()})">📷</button><button class="pri" onclick="prodForm()">+ کاڵای نوێ</button></div><div class="chips" id="sh_prod">${searchHistHtml('prod')}</div><div id="pl">${prodList()}</div></div>`;
function prodForm(i,code){
  const p=P(i)||{code:code||'',name:'',cost:0,price:0,qty:0,min:0};
  dlg(`<h3>${i?'دەستکاری':'زیادکردنی'} کاڵا</h3><label>بارکۆد</label><div class="bar"><input id="pc" value="${esc(p.code)}"><button onclick="scan(c=>g('pc').value=c)">📷</button></div>${fld('pn','ناو',p.name)}${fld('pcst','نرخی کڕین',p.cost,'number')}${fld('ppr','نرخی فرۆشتن',p.price,'number')}${fld('pq','ژمارەی کۆگا',p.qty,'number')}${fld('pm','کەمترین ژمارە (ئاگاداری)',p.min,'number')}<div class="bar" style="margin-top:10px"><button class="pri" onclick="saveProd(${i?`'${i}'`:0})">هەڵگرتن</button><button onclick="cls()">داخستن</button></div>`);
}
function saveProd(i){
  const o={code:val('pc'),name:val('pn'),cost:num('pcst'),price:num('ppr'),qty:num('pq'),min:num('pm')};
  if(!o.name)return alert('ناو بنووسە');
  if(o.code&&db.products.some(p=>p.code==o.code&&!sameId(p.id,i)))return alert('ئەم بارکۆدە پێشتر هەیە');
  if(i){const cur=P(i);if(cur)Object.assign(cur,o)}
  else db.products.push({id:nid(),...o});
  save();cls();render();
}
function delProd(i){if(confirm('بسڕدرێتەوە؟')){db.products=db.products.filter(p=>!sameId(p.id,i));if(BL.products)delete BL.products[String(i)];saveBL();save();render()}}

/* ---------- POS ---------- */
const chips=q=>{q=(q||'').trim().toLowerCase();if(!q)return '';return db.products.filter(p=>(p.name+' '+p.code).toLowerCase().includes(q)).slice(0,8).map(p=>`<button onclick="addCart('${p.id}')"><b>${esc(p.name)}</b><small>${fmt(p.price)} · ماوە ${p.qty}</small></button>`).join('')||'<small>کاڵا نەدۆزرایەوە</small>'};
V.pos=()=>`<div class="grid2"><div class="card"><div class="bar"><input id="ps" placeholder="بارکۆد یان ناو + Enter" onkeydown="if(event.key=='Enter'){addSearchHist(this.value);posAdd(this.value)}" oninput="g('pf').innerHTML=chips(this.value)" onblur="addSearchHist(this.value)"><button onclick="scan(posAdd)">📷</button></div><div class="chips" id="sh_pos">${searchHistHtml('pos')}</div><div class="chips" id="pf"></div>${findBar()}</div><div class="card" id="cart">${cartHtml()}</div></div>`;
function posAdd(v){v=String(v).trim();if(!v)return;let p=db.products.find(p=>String(p.code).toUpperCase()==v.toUpperCase());if(!p){const m=db.products.filter(p=>p.name.toLowerCase().includes(v.toLowerCase()));if(m.length==1)p=m[0]}if(!p)return alert('کاڵا نەدۆزرایەوە');addCart(p.id);const s=g('ps');if(s){s.value='';g('pf').innerHTML=chips('')}}
function addCart(i){const ps=g('ps');if(ps&&ps.value.trim().length>=2)addSearchHist(ps.value);const l=S.cart.find(l=>sameId(l.pid,i)),p=P(i);if(!p||p.qty<=(l?l.qty:0))return alert('کۆگا بەس نییە');l?l.qty++:S.cart.push({pid:i,qty:1,price:p.price,sn:''});g('cart').innerHTML=cartHtml()}
function cartTot(){const t=sum(S.cart,l=>l.qty*l.price),d=Math.min(+S.disc||0,t);return{t,d,n:t-d}}
function cartHtml(){const c=cartTot();return `<h3>🧾 وەسڵی فرۆشتن</h3>${S.cart.length?tb(['کاڵا','ژمارە','نرخ','ژمارەی ئاسایش','کۆ',''],S.cart.map((l,i)=>`<tr><td>${esc((P(l.pid)||{}).name||'—')}</td><td><input style="width:64px" type="number" min="1" value="${l.qty}" onchange="S.cart[${i}].qty=Math.max(1,+this.value||1);g('cart').innerHTML=cartHtml()"></td><td><input style="width:90px" type="number" value="${l.price}" onchange="S.cart[${i}].price=+this.value||0;g('cart').innerHTML=cartHtml()"></td><td style="white-space:nowrap"><input style="width:140px" dir="ltr" placeholder="—" value="${esc(l.sn||'')}" onchange="S.cart[${i}].sn=this.value.trim()"><button onclick="scan(c=>addSn(${i},c))">📷</button></td><td>${fmt(l.qty*l.price)}</td><td><button onclick="S.cart.splice(${i},1);g('cart').innerHTML=cartHtml()">✕</button></td></tr>`)):'<p><small>سەبەتە بەتاڵە</small></p>'}
<label>داشکاندن</label><input type="number" value="${S.disc||''}" onchange="S.disc=+this.value;g('cart').innerHTML=cartHtml()">
<label>کڕیار (بۆ قەرز)</label><select onchange="S.cid=this.value"><option value="0">— کڕیاری ئاسایی —</option>${db.customers.map(x=>`<option value="${x.id}" ${sameId(S.cid,x.id)?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
<label>بڕی دراو (بەتاڵ = هەمووی)</label><input type="number" value="${S.paid}" onchange="S.paid=this.value">
<label>ژمارەی قیستەکان (ئەگەر قەرز بوو)</label><input type="number" min="0" value="${S.inst||''}" onchange="S.inst=+this.value">
<h2>کۆی گشتی: ${money(c.n)}</h2><button class="pri" style="width:100%" onclick="checkout()" ${S.cart.length?'':'disabled'}>✔ تەواوکردن و چاپ</button>`}
function checkout(){const c=S.cart,{t,d,n}=cartTot();let paid=(S.paid===''||S.paid==null)?n:Math.min(Math.max(+S.paid,0),n);if(paid<n&&(!S.cid||S.cid=='0'))return alert('بۆ قەرز، کڕیار هەڵبژێرە');
for(const l of c){const p=P(l.pid);if(!p||p.qty<l.qty)return alert('کۆگا بەس نییە: '+(p?p.name:''))}
const s={id:nid(),no:db.sales.length+1,date:tz(),cid:S.cid||'0',by:S.user.name,total:t,disc:d,paid,inst:paid<n?(+S.inst||0):0,items:c.map(l=>{const p=P(l.pid);return {pid:l.pid,name:p.name,qty:l.qty,price:l.price,cost:p.cost,sn:l.sn||''}})};
c.forEach(l=>P(l.pid).qty-=l.qty);db.sales.push(s);save();S.cart=[];S.disc=0;S.paid='';S.inst=0;render();doneDlg(s.id);if(db.set.autoPrint)printSale(s.id)}
function printSale(i){const s=db.sales.find(x=>sameId(x.id,i));if(!s)return;const c=C(s.cid);pr(`<div style="max-width:300px;margin:auto;direction:rtl"><h3 style="text-align:center">${esc(db.set.shop)}</h3><p>وەسڵ #${s.no}<br>${s.date.slice(0,16).replace('T',' ')}<br>${c?'کڕیار: '+esc(c.name)+'<br>':''}فرۆشیار: ${esc(s.by)}</p><table>${s.items.map(i=>`<tr><td>${esc(i.name)}${i.sn?'<br><small>SN: '+esc(i.sn)+'</small>':''}</td><td>${i.qty}×${fmt(i.price)}</td><td>${fmt(i.qty*i.price)}</td></tr>`).join('')}</table><hr><p>کۆ: ${money(s.total)}<br>داشکاندن: ${money(s.disc)}<br><b>پێویست: ${money(net(s))}</b><br>دراو: ${money(s.paid)}<br>ماوە (قەرز): ${money(net(s)-s.paid)}</p>${s.ret&&s.ret.length?'<p><small>گەڕاوە: '+money(sum(s.ret,r=>r.amt))+'</small></p>':''}<p style="text-align:center">سوپاس بۆ کڕینتان</p></div>`)}

/* ---------- purchases & suppliers ---------- */
V.buy=()=>`<div class="grid2"><div class="card"><h3>📦 دابینکەران</h3><button onclick="supForm()">+ دابینکەر</button>${tb(['ناو','تەلەفۆن','قەرز',''],db.suppliers.map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.phone)}</td><td class="${supBal(s.id)>0?'low':''}">${fmt(supBal(s.id))}</td><td><button onclick="payDlg('s','${s.id}')">پارەدان</button></td></tr>`))}</div>
<div class="card"><h3>➕ کڕینی نوێ</h3><select id="bs" onchange="S.psup=this.value"><option value="0">— دابینکەر —</option>${db.suppliers.map(s=>`<option value="${s.id}" ${sameId(S.psup,s.id)?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
<div class="bar"><input id="bc" placeholder="بارکۆد یان ناوی کاڵا + Enter" onkeydown="if(event.key=='Enter')buyAdd(this.value)"><button onclick="scan(buyAdd)">📷</button></div>
<label>OCR — وێنەی وەسڵی کڕین</label><input type="file" accept="image/*" capture="environment" onchange="ocrFile(this.files[0])"><textarea id="ot" rows="3" placeholder="تێکستی وەسڵ لێرە دەردەکەوێت"></textarea><button onclick="ocrMatch()">شیکردنەوەی تێکست</button>
<div id="bl">${buyLines()}</div></div></div>
<div class="card"><h3>مێژووی کڕین</h3>${tb(['بەروار','دابینکەر','کۆ','دراو'],db.purchases.slice(-15).reverse().map(p=>`<tr><td>${p.date.slice(0,10)}</td><td>${esc((SP(p.sid)||{}).name||'—')}</td><td>${fmt(p.total)}</td><td>${fmt(p.paid)}</td></tr>`))}</div>`;
function buyAdd(v){v=String(v).trim();if(!v)return;let p=db.products.find(p=>String(p.code).toUpperCase()==v.toUpperCase())||db.products.find(p=>p.name.toLowerCase()==v.toLowerCase());if(!p){if(confirm('کاڵا نەدۆزرایەوە. زیادی بکەم؟'))prodForm(0,v);return}if(!S.pl.some(l=>sameId(l.pid,p.id)))S.pl.push({pid:p.id,qty:1,cost:p.cost});buyRefresh();const b=g('bc');if(b)b.value=''}
function buyRefresh(){const b=g('bl');if(b)b.innerHTML=buyLines()}
function buyLines(){const t=sum(S.pl,l=>l.qty*l.cost);return (S.pl.length?tb(['کاڵا','ژمارە','نرخی کڕین','کۆ',''],S.pl.map((l,i)=>`<tr><td>${esc((P(l.pid)||{}).name||'—')}</td><td><input style="width:64px" type="number" value="${l.qty}" onchange="S.pl[${i}].qty=+this.value||1;buyRefresh()"></td><td><input style="width:90px" type="number" value="${l.cost}" onchange="S.pl[${i}].cost=+this.value||0;buyRefresh()"></td><td>${fmt(l.qty*l.cost)}</td><td><button onclick="S.pl.splice(${i},1);buyRefresh()">✕</button></td></tr>`)):'')+`<h3>کۆ: ${money(t)}</h3><label>بڕی دراو (بەتاڵ = هەمووی)</label><input id="bp" type="number"><button class="pri" style="width:100%" onclick="savePur()">✔ پاشەکەوتکردن و زیادکردن بۆ کۆگا</button>`}
function savePur(){if(!S.pl.length)return alert('کاڵا زیاد بکە');const t=sum(S.pl,l=>l.qty*l.cost),pv=g('bp').value,paid=pv===''?t:Math.min(+pv,t);if(paid<t&&(!S.psup||S.psup=='0'))return alert('بۆ قەرز، دابینکەر هەڵبژێرە');
S.pl.forEach(l=>{const p=P(l.pid);if(p){p.qty+=l.qty;p.cost=l.cost}});db.purchases.push({id:nid(),date:tz(),sid:S.psup||'0',total:t,paid,items:S.pl.map(l=>({pid:l.pid,qty:l.qty,cost:l.cost}))});S.pl=[];save();render()}
function supForm(){dlg(`<h3>دابینکەری نوێ</h3>${fld('sn','ناو','')}${fld('sph','تەلەفۆن','')}<div class="bar" style="margin-top:10px"><button class="pri" onclick="if(!val('sn'))return;db.suppliers.push({id:nid(),name:val('sn'),phone:val('sph')});save();cls();render()">هەڵگرتن</button><button onclick="cls()">داخستن</button></div>`)}

/* ---------- customers / debts / installments ---------- */
const junkCust=()=>db.customers.filter(c=>!vis(c.name)&&!vis(c.phone));
V.cust=()=>`${isRday()?remindCard():''}<div class="card"><div class="bar"><button class="pri" onclick="custForm()">+ کڕیار</button>${isRday()?'':'<button onclick="remindDlg()">📲 ئاگادارکردنەوەی قەرزاران</button>'}</div>${junkCust().length?`<div class="bar crumb"><b class="low">${junkCust().length} ڕیزی بەتاڵ دۆزرایەوە</b><span class="sp"></span><button class="dng" onclick="delJunk()">🧹 سڕینەوەی هەموویان</button></div>`:''}${tb(['ناو','تەلەفۆن','قەرز',''],db.customers.map(c=>{const bal=custBal(c.id);return `<tr><td><a style="cursor:pointer;font-weight:700;color:var(--pr)" onclick="stmt('${c.id}')">${vis(c.name)?esc(c.name):'<small class="low">(بێ ناو)</small>'}</a></td><td dir="ltr">${esc(c.phone)}</td>${balTd(bal)}<td>${bal>0?`<button onclick="payDlg('c','${c.id}')">دانەوەی قەرز</button> `:''}<button onclick="stmt('${c.id}')">کەشف / کاڵاکان</button> <button onclick="printCustStmt('${c.id}')" title="چاپی وەسڵ">🖨</button> <button onclick="custForm('${c.id}')">✏️</button>${bal?` <button onclick="clearDebt('${c.id}')">🧹 سڕینەوەی قەرز</button>`:''}${bal>0?` <button onclick="remind('${c.id}')">📲</button>`:''} <button class="dng" onclick="delCust('${c.id}')">🗑</button></td></tr>`}))}</div>`;
function custForm(i){const c=C(i)||{name:'',phone:''};dlg(`<h3>${i?'دەستکاری کڕیار':'کڕیاری نوێ'}</h3>${fld('cn','ناو',c.name)}${fld('cph','تەلەفۆن (بۆ واتسئەپ، نموونە 07501234567)',c.phone,'tel')}<div class="bar" style="margin-top:10px"><button class="pri" onclick="saveCust(${i?`'${i}'`:0})">هەڵگرتن</button><button onclick="cls()">داخستن</button></div>`)}
const balTd=b=>b>0?`<td class="low">${fmt(b)}</td>`:b<0?`<td style="color:var(--g)">زیادە ${fmt(-b)}</td>`:`<td style="color:var(--g)">✓ پاکە</td>`;

async function removeCustIds(idList){
  const idSet=new Set(idList.map(String));
  if(!idSet.size)return;
  db.customers=db.customers.filter(c=>!idSet.has(String(c.id)));
  db.payments=db.payments.filter(p=>!(p.k=='c'&&idSet.has(String(p.o))));
  db.sales.forEach(s=>{if(idSet.has(String(s.cid)))s.cid='0'});
  idSet.forEach(id=>{
    delete db.remind[id];
    if(BL.customers)delete BL.customers[id];
    if(sameId(S.cid,id))S.cid='0';
  });
  saveBL();
  try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}
  if(window.cloud&&window.cloud.deleteCustomerIds){
    try{await window.cloud.deleteCustomerIds([...idSet])}catch(e){db.pend=1}
  }
  queueSync(400);
}

async function delJunk(){
  const j=junkCust();
  if(!j.length||!confirm(j.length+' کڕیاری بێ ناو بسڕدرێنەوە؟'))return;
  await removeCustIds(j.map(c=>c.id));
  render();
  alert('ڕیزە بەتاڵەکان سڕدرانەوە ✓');
}

async function delCust(i){
  const c=C(i);
  if(!c)return;
  const b=custBal(c.id);
  if(!confirm('کڕیار «'+c.name+'» بسڕدرێتەوە؟'+(b?'\nئاگاداری: حسابی '+money(b)+' ی هەیە و دەسڕێتەوە.':'')))return;
  await removeCustIds([c.id]);
  cls();
  render();
  alert('کڕیار سڕدرایەوە ✓');
}

function clearDebt(i){const c=C(i),b=custBal(i);if(!c||!b)return;if(!confirm('حسابی «'+c.name+'» ('+money(b)+') بکرێتە سفر؟'))return;db.payments.push({id:nid(),k:'c',o:c.id,amt:b,date:tz(),note:'سڕینەوەی قەرز'});save();cls();render()}
function delPay(id,i){if(!confirm('ئەم پارەدانە بسڕدرێتەوە؟'))return;db.payments=db.payments.filter(p=>!sameId(p.id,id));if(BL.payments)delete BL.payments[String(id)];saveBL();save();render();stmt(i)}const K='arduexel_biz';
const ALL=['dash','pos','prod','buy','cust','exp','rep','usr','set'];
const NAMES={dash:'داشبۆرد',pos:'فرۆشتن',prod:'کاڵاکان',buy:'کڕین',cust:'کڕیار و قەرز',exp:'خەرجی',rep:'ڕاپۆرت',usr:'کارمەندان',set:'ڕێکخستن'};
const ROLES={admin:['بەڕێوەبەر',ALL],cashier:['کاشێر',['pos','cust']],stock:['کۆگاوان',['dash','prod','buy']],acc:['ژمێریار',['dash','exp','rep','cust']]};
let db=null;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
db=db||{products:[],suppliers:[],customers:[],sales:[],purchases:[],expenses:[],payments:[],users:[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}],set:{shop:'ARDUEXEL BUSINESS',cur:'IQD',sync:''},seq:2};
const DEFMSG='سڵاو {name}، ئەمە بیرخستنەوەیەکی دۆستانەیە لە {shop}.\nقەرزی ماوەت: {debt}{inst}\nسوپاس بۆ هاوکاریت.';
const DAYS=['یەکشەممە','دووشەممە','سێشەممە','چوارشەممە','پێنجشەممە','هەینی','شەممە'];
function migrate(){db.set=Object.assign({rday:4,msg:DEFMSG,autoPrint:1,fbc:''},db.set);db.remind=db.remind||{}}migrate();
const NK=['customers','suppliers','products'];
const vis=s=>String(s==null?'':(typeof s=='object'?'':s)).replace(/[\s\u00ad\u034f\u061c\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]/g,'');
function clean(k,a){
  a=(Array.isArray(a)?a:[]).filter(o=>o&&typeof o=='object'&&!Array.isArray(o)&&o.id!=null);
  if(k=='customers')return a.filter(o=>vis(o.name)||vis(o.phone));
  if(NK.includes(k))return a.filter(o=>vis(o.name));
  return a;
}
['products','suppliers','customers','sales','purchases','expenses','payments'].forEach(k=>db[k]=clean(k,db[k]||[]));
db.users=clean('users',db.users);
if(!db.users.length)db.users=[{id:1,name:'بەڕێوەبەر',pin:'1234',role:'admin'}];
try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}
const S={user:db.users[0]||{id:1,name:'بەڕێوەبەر',role:'admin'},tab:'dash',cart:[],disc:0,paid:'',cid:0,inst:0,pl:[],psup:0,fbErr:'',fbOk:0};const V={};
const SK='arduexel_sess';
function saveSess(){try{localStorage.setItem(SK,JSON.stringify({u:S.user?S.user.id:1,t:S.tab,c:S.pcat||null,b:S.pbrand||null,k:S.cart,d:S.disc,pd:S.paid,ci:S.cid,ins:S.inst,pl:S.pl,ps:S.psup}))}catch(e){}}
(function(){try{const s=JSON.parse(localStorage.getItem(SK));if(s){const u=db.users.find(x=>String(x.id)==String(s.u))||db.users[0];if(u)S.user=u;if(s.t&&NAMES[s.t])S.tab=s.t;S.pcat=s.c||null;S.pbrand=s.b||null;const ok=l=>l&&db.products.some(p=>String(p.id)==String(l.pid));if(Array.isArray(s.k))S.cart=s.k.filter(ok);S.disc=s.d||0;S.paid=s.pd||'';S.cid=s.ci||0;S.inst=s.ins||0;if(Array.isArray(s.pl))S.pl=s.pl.filter(ok);S.psup=s.ps||0}}catch(e){}})();
addEventListener('pagehide',saveSess);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSess()});
const g=i=>document.getElementById(i),val=i=>g(i).value.trim(),num=i=>+g(i).value||0;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(+n||0).toLocaleString('en-US'),money=n=>fmt(n)+' '+db.set.cur;
const tz=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString(),today=()=>tz().slice(0,10);
let _lid=0;const nid=()=>(_lid=Math.max(_lid+1,Date.now()*1000+Math.floor(Math.random()*1000)));
const sameId=(a,b)=>String(a)==String(b);
const P=i=>db.products.find(p=>sameId(p.id,i)),C=i=>db.customers.find(p=>sameId(p.id,i)),SP=i=>db.suppliers.find(p=>sameId(p.id,i));
const net=s=>s.total-s.disc;
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const custBal=i=>sum(db.sales.filter(s=>sameId(s.cid,i)),s=>net(s)-s.paid)-sum(db.payments.filter(p=>p.k=='c'&&sameId(p.o,i)),p=>p.amt);
try{const o=await cloud.pull();if(!o||!o.products)return alert('هیچ داتایەک لە Realtime Database نییە');CK.forEach(k=>{if(o[k])db[k]=clean(k,JSON.parse(o[k].data))});if(o.meta){const m=JSON.parse(o.meta.data);db.set=Object.assign(db.set,m.set);db.seq=Math.max(db.seq,m.seq)}migrate();CK.forEach(k=>{BL[k]=mkBL(k,db[k]);if(o[k])rem[k]=JSON.stringify(db[k])});saveBL();save();S.fbErr='';S.fbOk=1;render();alert('داتا هێنرا ✓')}catch(e){S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));render();alert('Firebase: '+S.fbErr)}}
function saveCust(i){
  const o={name:val('cn'),phone:val('cph')};
  if(!vis(o.name))return alert('ناو بنووسە');
  if(o.phone&&!waNum(o.phone))alert('ئاگاداری: ژمارەکە بۆ واتسئەپ ناناسرێتەوە. ژمارەی عێراقی وەک 0750... بنووسە، یان ژمارەی دەرەوە بە کۆدی وڵاتەوە (+...)');
  if(i){const cur=C(i);if(cur)Object.assign(cur,o)}
  else db.customers.push({id:nid(),...o});
  save();cls();render();
}
function payDlg(k,o){const n=k=='c'?(C(o)||{}).name:(SP(o)||{}).name,b=k=='c'?custBal(o):supBal(o);if(!n)return;dlg(`<h3>پارەدان — ${esc(n)}</h3><p>قەرزی ماوە: <b>${money(b)}</b></p>${fld('pa','بڕ',b>0?b:'','number')}<div class="bar" style="margin-top:10px"><button class="pri" onclick="const a=num('pa');if(a<=0)return;db.payments.push({id:nid(),k:'${k}',o:'${o}',amt:a,date:tz()});save();cls();render()">هەڵگرتن</button><button onclick="cls()">داخستن</button></div>`)}
function adjCustItem(cid,sid,idx,delta){
  const s=db.sales.find(x=>sameId(x.id,sid));
  if(!s||!s.items||!s.items[idx])return;
  const it=s.items[idx],p=P(it.pid);
  if(delta>0){
    if(p&&p.qty<delta)return alert('کۆگا بەس نییە');
    if(p)p.qty-=delta;
    it.qty+=delta;
    s.total+=delta*it.price;
  }else if(delta<0){
    if(it.qty<=1){
      if(!confirm('ئەم کاڵایە لە وەسڵەکە لاببرێت؟'))return;
      if(p)p.qty+=it.qty;
      s.total-=it.qty*it.price;
      s.items.splice(idx,1);
    }else{
      it.qty-=1;
      s.total-=it.price;
      if(p)p.qty+=1;
    }
    s.total=Math.max(0,s.total);
    s.disc=Math.min(s.disc||0,s.total);
    if(s.paid>net(s))s.paid=net(s);
  }
  save();
  render();
  stmt(cid);
}

function printCustStmt(i){
  const c=C(i);if(!c)return;
  const sales=db.sales.filter(s=>sameId(s.cid,i));
  const pays=db.payments.filter(p=>p.k=='c'&&sameId(p.o,i));
  const totSales=sum(sales,net);
  const totPaid=sum(sales,s=>s.paid)+sum(pays,p=>p.amt);
  const bal=custBal(i);
  const rows=[];
  sales.forEach(s=>(s.items||[]).forEach(it=>{
    rows.push(`<tr><td>${esc(it.name)}<br><small>#${s.no} · ${s.date.slice(0,10)}</small></td><td>${it.qty}×${fmt(it.price)}</td><td>${fmt(it.qty*it.price)}</td></tr>`);
  }));
  pr(`<div style="max-width:300px;margin:auto;direction:rtl"><h3 style="text-align:center">${esc(db.set.shop)}</h3><p><b>کەشف و وەسڵی قەرز</b><br>بەروار: ${today()}<br>کڕیار: <b>${esc(c.name)}</b>${c.phone?'<br>تەلەفۆن: '+esc(c.phone):''}</p>${rows.length?`<table><tr><th>کاڵا</th><th>ژمارە×نرخ</th><th>کۆ</th></tr>${rows.join('')}</table>`:'<p><small>هیچ کاڵایەک تۆمار نەکراوە</small></p>'}<hr><p>کۆی گشتی کڕین: ${money(totSales)}<br>کۆی پارەی دراو: ${money(totPaid)}<br><b>قەرزی ماوە: ${money(bal)}</b></p><p style="text-align:center">سوپاس بۆ کڕینتان</p></div>`);
}

function stmt(i){
  const c=C(i);if(!c)return;
  const sales=db.sales.filter(s=>sameId(s.cid,i));
  const pays=db.payments.filter(p=>p.k=='c'&&sameId(p.o,i));
  const totSales=sum(sales,net);
  const totPaid=sum(sales,s=>s.paid)+sum(pays,p=>p.amt);
  const bal=custBal(i);
  const itemRows=[];
  sales.slice().reverse().forEach(s=>{
    (s.items||[]).forEach((it,k)=>{
      itemRows.push(`<tr><td>${esc(it.name)}<br><small>وەسڵ #${s.no} · ${s.date.slice(0,10)}</small></td><td style="white-space:nowrap"><button onclick="adjCustItem('${c.id}','${s.id}',${k},-1)">➖</button> <b style="margin:0 6px">${it.qty}</b> <button onclick="adjCustItem('${c.id}','${s.id}',${k},1)">➕</button></td><td>${fmt(it.price)}</td><td>${fmt(it.qty*it.price)}</td></tr>`);
    });
  });
  const pl=sales.filter(s=>s.inst>0&&net(s)>s.paid).map(s=>{const rem=net(s)-s.paid,m=Math.ceil(rem/s.inst),d=new Date(s.date);return `<p><b>وەسڵ #${s.no}</b>: ${s.inst} قیست × ${fmt(m)}<br><small>${Array.from({length:s.inst},(_,k)=>{const x=new Date(d);x.setMonth(x.getMonth()+k+1);return x.toISOString().slice(0,10)}).join(' · ')}</small></p>`}).join('');
  dlg(`<h3>${esc(c.name)}</h3>
  <div class="kps">${kp('کۆی کڕین',money(totSales))}${kp('پارەی دراو',money(totPaid),'g')}${kp('قەرزی ماوە',money(bal),bal>0?'r':'g')}</div>
  <div class="bar" style="margin-bottom:10px"><button class="pri" onclick="printCustStmt('${c.id}')">🖨 چاپی وەسڵ</button>${bal>0?`<button onclick="payDlg('c','${c.id}')">💵 دانەوەی قەرز</button><button onclick="remind('${c.id}')">📲 واتسئەپ</button>`:''}${bal?`<button onclick="clearDebt('${c.id}')">🧹 سڕینەوەی قەرز</button>`:''}</div>
  <h4>📦 کاڵا بردراوەکان</h4>
  ${itemRows.length?tb(['کاڵا','ژمارە','نرخ','کۆ'],itemRows):'<p><small>هیچ کاڵایەک تۆمار نەکراوە</small></p>'}
  <h4>قیستەکان</h4>${pl||'<small>هیچ پلانی قیست نییە</small>'}
  <h4>پارەدانەکان</h4>${pays.length?tb(['بەروار','بڕ',''],pays.map(p=>`<tr><td>${p.date.slice(0,10)}${p.note?'<br><small>'+esc(p.note)+'</small>':''}</td><td>${fmt(p.amt)}</td><td><button class="dng" onclick="delPay('${p.id}','${c.id}')">🗑</button></td></tr>`)):'<small>هیچ پارەدانێک تۆمار نەکراوە</small>'}
  <div class="bar" style="margin-top:10px"><button onclick="cls()">داخستن</button></div>`);
}

/* ---------- expenses ---------- */
V.exp=()=>`<div class="card"><div class="bar"><input id="et" placeholder="باسی خەرجی (کرێ، کارەبا...)"><input id="ea" type="number" placeholder="بڕ"><input id="ed" type="date" value="${today()}"><button class="pri" onclick="addExp()">+ زیادکردن</button></div>${tb(['بەروار','باس','بڕ',''],db.expenses.slice().reverse().map(e=>`<tr><td>${e.date.slice(0,10)}</td><td>${esc(e.title)}</td><td>${fmt(e.amt)}</td><td><button class="dng" onclick="db.expenses=db.expenses.filter(x=>!sameId(x.id,'${e.id}'));if(BL.expenses)delete BL.expenses['${e.id}'];saveBL();save();render()">🗑</button></td></tr>`))}</div>`;
function addExp(){if(!val('et')||num('ea')<=0)return alert('زانیاری تەواو بکە');db.expenses.push({id:nid(),title:val('et'),amt:num('ea'),date:val('ed')||today()});save();render()}

/* ---------- reports ---------- */
V.rep=()=>{S.f=S.f||today().slice(0,8)+'01';S.t=S.t||today();return `<div class="card"><div class="bar">لە <input type="date" value="${S.f}" onchange="S.f=this.value;g('rp').innerHTML=repHtml()"> بۆ <input type="date" value="${S.t}" onchange="S.t=this.value;g('rp').innerHTML=repHtml()"><button class="pri" onclick="pr(g('rp').innerHTML)">🖨 چاپی ڕاپۆرت</button></div>${findBar()}</div><div id="rp">${repHtml()}</div>`};
function repHtml(){const c=calc(S.f,S.t),top={};c.s.forEach(s=>s.items.forEach(i=>{const x=top[i.name]=top[i.name]||{q:0,p:0};x.q+=i.qty;x.p+=i.qty*(i.price-i.cost)}));
const rows=(a)=>a.map(([k,x])=>`<tr><td>${k}</td><td>${x.n}</td><td>${fmt(x.r)}</td><td>${fmt(x.r-x.c)}</td><td>${fmt(x.e)}</td><td>${fmt(x.r-x.c-x.e)}</td></tr>`),H=['بەروار','وەسڵ','فرۆشتن','قازانجی گشتی','خەرجی','قازانجی خاوێن'];
return `<h3>${esc(db.set.shop)} — ڕاپۆرت ${S.f} → ${S.t}</h3><div class="kps">${kp('فرۆشتن',money(c.rev))}${kp('نرخی کڕینی فرۆشراو',money(c.cogs))}${kp('قازانجی گشتی',money(c.gross),'g')}${kp('خەرجی',money(c.ex))}${kp('قازانجی خاوێن',money(c.np),'g')}${kp('کڕین',money(c.pur))}</div>
<div class="card"><h4>کورتەی ڕۆژانە</h4>${tb(H,rows(grp(S.f,S.t,10)))}</div><div class="card"><h4>کورتەی مانگانە</h4>${tb(['مانگ'].concat(H.slice(1)),rows(grp('0000-01-01','9999-12-31',7)))}</div>
<div class="card"><h4>باشترین کاڵاکان</h4>${tb(['کاڵا','ژمارە','قازانج'],Object.entries(top).sort((a,b)=>b[1].p-a[1].p).slice(0,10).map(([n,x])=>`<tr><td>${esc(n)}</td><td>${x.q}</td><td>${fmt(x.p)}</td></tr>`))}</div>
<div class="card noprt"><h4>وەسڵەکانی فرۆشتن</h4>${tb(['#','بەروار','کۆ','قەرز',''],c.s.slice().reverse().slice(0,30).map(s=>`<tr><td>${s.no}</td><td>${s.date.slice(0,16).replace('T',' ')}</td><td>${fmt(net(s))}</td><td>${fmt(net(s)-s.paid)}</td><td><button onclick="printSale('${s.id}')">🖨</button> <button onclick="waSale('${s.id}')">📲</button>${s.items.length?` <button onclick="retDlg('${s.id}')">↩</button>`:''}</td></tr>`))}</div>`}

/* ---------- users ---------- */
V.usr=()=>`<div class="card"><button class="pri" onclick="userForm()">+ کارمەند</button>${tb(['ناو','ڕۆڵ','دەسەڵات',''],db.users.map(u=>`<tr><td>${esc(u.name)}</td><td>${ROLES[u.role][0]}</td><td><small>${(u.role=='admin'?ALL:u.perms||ROLES[u.role][1]).map(t=>NAMES[t]).join('، ')}</small></td><td><button onclick="userForm('${u.id}')">✏️</button> ${!sameId(u.id,S.user.id)?`<button class="dng" onclick="if(confirm('بسڕدرێتەوە؟')){db.users=db.users.filter(x=>!sameId(x.id,'${u.id}'));if(BL.users)delete BL.users['${u.id}'];saveBL();save();render()}">🗑</button>`:''}</td></tr>`))}</div>`;
function userForm(i){const u=db.users.find(x=>sameId(x.id,i))||{name:'',pin:'',role:'cashier'},ps=u.role=='admin'?ALL:u.perms||ROLES[u.role][1];
dlg(`<h3>کارمەند</h3>${fld('un','ناو',u.name)}${fld('up','پینکۆد',u.pin)}<label>ڕۆڵ</label><select id="ur" onchange="const r=ROLES[this.value][1];document.querySelectorAll('.pm').forEach(x=>x.checked=r.includes(x.value))">${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${u.role==k?'selected':''}>${v[0]}</option>`).join('')}</select><label>دەسەڵاتەکان</label>${ALL.map(t=>`<label style="display:inline-block;margin-inline-end:10px"><input class="pm" type="checkbox" style="width:auto" value="${t}" ${ps.includes(t)?'checked':''}> ${NAMES[t]}</label>`).join('')}<div class="bar" style="margin-top:10px"><button class="pri" onclick="saveUser(${i?`'${i}'`:0})">هەڵگرتن</button><button onclick="cls()">داخستن</button></div>`)}
function saveUser(i){const o={name:val('un'),pin:val('up'),role:val('ur'),perms:[...document.querySelectorAll('.pm:checked')].map(x=>x.value)};if(!o.name||!o.pin)return alert('ناو و پینکۆد پێویستە');if(i){const cur=db.users.find(x=>sameId(x.id,i));if(cur)Object.assign(cur,o)}else db.users.push({id:nid(),...o});if(!db.users.some(u=>u.role=='admin'))return alert('دەبێت بەڕێوەبەرێک هەبێت');save();cls();render()}

/* ---------- settings / backup / sync ---------- */
const parseCfg=t=>{const o={};String(t||'').replace(/(\w+)\s*:\s*["']([^"']*)["']/g,(_,k,v)=>o[k]=v);return o.apiKey&&o.projectId?o:null};
const RULES=()=>`{
  "rules": {
    "$k": {
      ".read": "$k.beginsWith('arduexel_business')",
      ".write": "$k.beginsWith('arduexel_business')"
    }
  }
}`;
function saveSet(){Object.assign(db.set,{autoPrint:g('sap').checked?1:0,rday:+g('srd').value,msg:g('smsg').value.trim()||DEFMSG});save();render();alert('هەڵگیرا ✓')}
function saveFb(){const t=g('sfb').value.trim();if(t&&!parseCfg(t))return alert('config دروست نییە، دەبێت apiKey و projectId ی تێدا بێت');db.set.fbc=t;save();if(confirm('بۆ کارپێکردنی config ی نوێ پەڕەکە دووبارە دەکرێتەوە. ئێستا؟'))location.reload()}
V.set=()=>`<div class="grid2"><div class="card"><h3>⚙ گشتی</h3><label><input id="sap" type="checkbox" style="width:auto" ${db.set.autoPrint?'checked':''}> چاپی خۆکاری وەسڵ دوای فرۆشتن</label>
<h3 style="margin-top:16px">📲 ئاگادارکردنەوەی قەرزاران</h3><label>ڕۆژی ئاگادارکردنەوە</label><select id="srd">${DAYS.map((x,k)=>`<option value="${k}" ${db.set.rday==k?'selected':''}>${x}</option>`).join('')}</select><label>دەقی پەیام</label><textarea id="smsg" rows="5">${esc(db.set.msg)}</textarea><small>{name} ناوی کڕیار · {debt} قەرزی ماوە · {inst} قیستی مانگانە · {shop} ناوی دوکان</small><br><button class="pri" onclick="saveSet()">هەڵگرتن</button></div>
<div class="card"><h3>💾 باکئەپ و گەڕاندنەوە</h3><p><small>هەموو داتا لەسەر ئامێرەکەتە و بەبێ ئینتەرنێت کار دەکات. باکئەپ بە بەردەوامی بگرە.<br>دوایین باکئەپ: <b>${db.lastBk||'هیچ'}</b></small></p><button class="pri" onclick="backup()">⬇ داگرتنی باکئەپ</button><label>گەڕاندنەوە لە فایلی باکئەپ</label><input type="file" accept=".json" onchange="restore(this.files[0])"></div>${fbCard()}</div>`;
function backup(){db.lastBk=today();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='arduexel-backup-'+today()+'.json';a.click();if(S.tab=='dash'||S.tab=='set')render()}
function restore(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.products||!d.users)throw 0;if(!confirm('داتای ئێستا دەگۆڕدرێت. بەردەوام؟'))return;db=d;migrate();save();render()}catch(e){alert('فایلی باکئەپ دروست نییە')}};r.readAsText(f)}

/* ---------- two-way sync (merge) ---------- */
const SHK='arduexel_shop';const shopKey=()=>{try{return(localStorage.getItem(SHK)||'').toLowerCase().replace(/[^a-z0-9_-]/g,'')}catch(e){return''}};
function saveShop(){const k=(g('shk').value||'').trim().toLowerCase().replace(/[^a-z0-9_-]/g,'');if(k==shopKey())return;if(!confirm('ئەم ئامێرە دەگوازرێتەوە بۆ داتابەیسی دوکانی «'+(k||'گشتی')+'». هەموو ئامێرەکانی هەمان دوکان دەبێت هەمان کۆد بنووسن. بەردەوام؟'))return;try{localStorage.setItem(SHK,k);localStorage.removeItem(BK)}catch(e){}location.reload()}
const BK='arduexel_base';let BL={};try{BL=JSON.parse(localStorage.getItem(BK))||{}}catch(e){}
const rem={};
const saveBL=()=>{try{localStorage.setItem(BK,JSON.stringify(BL))}catch(e){}};
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
const hsh=o=>{const s=canon(o);let x=5381;for(let i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return (x>>>0).toString(36)+'.'+s.length};
const sortId=a=>a.slice().sort((x,y)=>String(x.id).localeCompare(String(y.id),undefined,{numeric:true}));
const mkBL=(k,list)=>{const o={};list.forEach(r=>{const sid=String(r.id);o[sid]=k=='products'?[hsh(r),canon(r)]:[hsh(r)]});return o};
const fieldMerge=(b,l,r)=>{const o={};for(const f of new Set([...Object.keys(l),...Object.keys(r)])){const bb=canon(b[f]),ll=canon(l[f]),rr=canon(r[f]);o[f]=ll==rr?l[f]:ll==bb?r[f]:rr==bb?l[f]:l[f]}
 if(typeof l.qty=='number'&&typeof r.qty=='number'&&typeof b.qty=='number')o.qty=r.qty+(l.qty-b.qty);return o};

function merge3(k,B,local,remote){
  B=B||{};
  const L=new Map(local.filter(o=>o&&o.id!=null).map(o=>[String(o.id),o]));
  const R=new Map(remote.filter(o=>o&&o.id!=null).map(o=>[String(o.id),o]));
  const out=[];
  for(const id of new Set([...L.keys(),...R.keys()])){
    const l=L.get(id),r=R.get(id),b=B[id];
    if(l&&r){
      const hl=hsh(l),hr=hsh(r);
      if(b&&hl!=b[0]&&hr!=b[0])out.push(k=='products'&&b[1]?fieldMerge(JSON.parse(b[1]),l,r):l);
      else if(hl==hr)out.push(l);
      else if(!b)out.push(r);
      else{if(hl!=b[0])out.push(l);else out.push(r)}
    }else if(l){
      if(!b||hsh(l)!=b[0])out.push(l);
    }else if(r){
      if(!b||hsh(r)!=b[0])out.push(r);
    }
  }
  return {list:sortId(out),collide:0};
}

const SAMEK={products:o=>o.code?'c:'+o.code:'n:'+o.name,suppliers:o=>o.name,customers:o=>o.name,users:o=>o.name,sales:o=>o.date,purchases:o=>o.date,expenses:o=>o.date+'|'+o.title,payments:o=>o.date+'|'+o.k};
function reidLocal(k,a,b){
 if(k=='products'){[...db.sales,...db.purchases].forEach(s=>(s.items||[]).forEach(i=>{if(sameId(i.pid,a))i.pid=b}));S.cart.forEach(l=>{if(sameId(l.pid,a))l.pid=b});S.pl.forEach(l=>{if(sameId(l.pid,a))l.pid=b})}
 if(k=='customers'){db.sales.forEach(s=>{if(sameId(s.cid,a))s.cid=b});db.payments.forEach(p=>{if(p.k=='c'&&sameId(p.o,a))p.o=b});if(sameId(S.cid,a))S.cid=b}
 if(k=='suppliers'){db.purchases.forEach(s=>{if(sameId(s.sid,a))s.sid=b});db.payments.forEach(p=>{if(p.k=='s'&&sameId(p.o,a))p.o=b});if(sameId(S.psup,a))S.psup=b}}
const toArr=v=>{if(Array.isArray(v))return v;if(typeof v=='string')try{v=JSON.parse(v)}catch(e){return[]}return Array.isArray(v)?v:(v&&typeof v=='object'?Object.values(v):[])};

async function syncCore(io){
  const res={changed:false,blocked:[]};
  for(const k of CK){
    if(BL[k])continue;
    let rs=rem[k];
    if(rs===undefined){rs=await io.get(k);rem[k]=rs}
    const remote=clean(k,toArr(rs));
    if(!remote.length||!db[k].length)continue;
    const R=new Map(remote.map(o=>[String(o.id),o]));
    db[k].forEach((l,i)=>{
      const r=R.get(String(l.id));
      if(!r||hsh(l)==hsh(r))return;
      res.changed=true;
      if(SAMEK[k](l)==SAMEK[k](r))db[k][i]=JSON.parse(JSON.stringify(r));
      else{const a=l.id,b=nid();l.id=b;reidLocal(k,a,b)}
    });
  }
  for(const k of CK){
    const B=BL[k],local=clean(k,db[k].slice());
    let rs=rem[k];
    if(rs===undefined){rs=await io.get(k);rem[k]=rs}
    const remote=clean(k,toArr(rs));
    if(!B&&!remote.length&&!local.length){BL[k]={};continue}
    const m=merge3(k,B,local,remote);
    let final=clean(k,m.list);
    if(canon(sortId(clean(k,toArr(rs))))!==canon(final)){
      final=clean(k,toArr(await io.tx(k,rm=>merge3(k,B,local,clean(k,toArr(rm))).list)));
      rem[k]=JSON.stringify(final);
    }
    const fin=sortId(final);
    if(canon(fin)!==canon(sortId(db[k]))){db[k]=fin;res.changed=true}
    BL[k]=mkBL(k,fin);
  }
  saveBL();
  return res;
}

function refreshUI(){S.cart=S.cart.filter(l=>P(l.pid));S.pl=S.pl.filter(l=>P(l.pid));const u=db.users.find(x=>sameId(x.id,S.user.id))||db.users[0];if(u)S.user=u;
 const busy=()=>g('m').innerHTML||g('m2').innerHTML||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
 const go=n=>{if(!busy())render();else if(n>0)setTimeout(()=>go(n-1),3000)};go(5)}
let syncing=0,syncAgain=0;
let st;function queueSync(ms){clearTimeout(st);if(!db.set.sync&&!window.cloud)return;if(navigator.onLine)st=setTimeout(syncNow,ms||1000);else db.pend=1}
async function syncNow(m){if(window.cloud){if(syncing){syncAgain=1;return}syncing=1;try{const r=await cloud.sync();const hadErr=!!S.fbErr||!S.fbOk;S.fbErr='';S.fbOk=1;if(r.changed||db.pend){db.pend=0;try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}}if(r.changed||hadErr)refreshUI();if(m)alert('سینک تەواو بوو ✓')}catch(e){db.pend=1;S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));refreshUI();if(m)alert('Firebase: '+S.fbErr)}finally{syncing=0;if(syncAgain){syncAgain=0;queueSync(500)}}return}if(!db.set.sync){if(m)alert('ناونیشانی سینک نەنووسراوە');return}try{const r=await fetch(db.set.sync,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(db)});if(!r.ok)throw 0;db.pend=0;localStorage.setItem(K,JSON.stringify(db));if(m)alert('سینک سەرکەوتوو بوو')}catch(e){db.pend=1;if(m)alert('سینک سەرکەوتوو نەبوو')}}
addEventListener('online',()=>{render();syncNow()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.cloud)queueSync(300)});addEventListener('offline',()=>render());
render();
async function cloudPush(){if(!window.cloud)return alert('Firebase ئامادە نییە');if(!confirm('داتای ئەم ئامێرە دەبێتە داتای سەرەکی و داتای Realtime Database دەگۆڕێت. بەردەوام؟'))return;try{await cloud.forcePush();S.fbErr='';S.fbOk=1;render();alert('داتا نێردرا ✓')}catch(e){S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));render();alert('Firebase: '+S.fbErr)}}
function fbCard(){return `<div class="card"><h3>☁ Realtime Database — هاوکاتکردنی ڕاستەوخۆ</h3>${!window.cloud?'<p><small>Firebase ئامادە نییە (ئینتەرنێت پێویستە)</small></p>':`<p><small>بەستراوەتەوە بە Realtime Database (بەبێ چوونەژوورەوەی ئەکاونت) — لە هەر شوێنێک بکرێتەوە ڕاستەوخۆ پیشانی دەدات و سینک دەکات.</small></p>${S.fbErr?`<p class="low"><small dir="ltr">هەڵە: ${esc(S.fbErr)}</small></p>`:S.fbOk?'<p style="color:var(--g)"><small>پەیوەندی بە Realtime Database سەرکەوتووە ✓</small></p>':''}<div class="bar"><button class="pri" onclick="syncNow(1)">🔄 سینک ئێستا</button></div><details><summary><small>پێشکەوتوو</small></summary><div class="bar"><button onclick="cloudPush()">⬆ ناردنی ڕەها</button><button onclick="cloudPull()">⬇ هێنان</button></div></details><details><summary><small>Rules ی Realtime Database</small></summary><pre dir="ltr" style="white-space:pre-wrap;font-size:12px">${esc(RULES())}</pre></details>`}<label>کۆدی دوکان (پیتی ئینگلیزی/ژمارە — هەر دوکانێک کۆدی جیا)</label><div class="bar"><input id="shk" dir="ltr" placeholder="نموونە: shop1" value="${esc(shopKey())}"><button onclick="saveShop()">هەڵگرتن</button></div><details style="margin-top:10px"><summary><small>Config ی Firebase (ئارەزوومەندانە)</small></summary><textarea id="sfb" rows="5" dir="ltr">${esc(db.set.fbc||'')}</textarea><button onclick="saveFb()">هەڵگرتنی config</button></details></div>`}
const CK=['products','suppliers','customers','sales','purchases','expenses','payments','users'];
async function cloudPull(){if(!window.cloud)return alert('Firebase ئامادە نییە (ئینتەرنێت پێویستە)');if(!confirm('داتای ئەم ئامێرە بە داتای Realtime Database دەگۆڕدرێت. بەردەوام؟'))return;
try{const o=await cloud.pull();if(!o||!o.products)return alert('هیچ داتایەک لە Realtime Database نییە');CK.forEach(k=>{if(o[k])db[k]=clean(k,JSON.parse(o[k].data))});if(o.meta){const m=JSON.parse(o.meta.data);db.set=Object.assign(db.set,m.set);db.seq=Math.max(db.seq,m.seq)}migrate();CK.forEach(k=>{BL[k]=mkBL(k,db[k]);if(o[k])rem[k]=JSON.stringify(db[k])});saveBL();save();S.fbErr='';S.fbOk=1;render();alert('داتا هێنرا ✓')}catch(e){S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));render();alert('Firebase: '+S.fbErr)}}
