import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getDatabase,ref,set,get,runTransaction,onChildAdded,onChildChanged,onChildRemoved} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const defCfg={
 apiKey:"AIzaSyCuf_6tebOLgddWUsWjuz-QAY5zCRQDhxc",
 authDomain:"smart-attendance-system-db51a.firebaseapp.com",
 databaseURL:"https://smart-attendance-system-db51a-default-rtdb.europe-west1.firebasedatabase.app",
 projectId:"smart-attendance-system-db51a",
 storageBucket:"smart-attendance-system-db51a.firebasestorage.app",
 messagingSenderId:"293108861060",
 appId:"1:293108861060:web:001a4e56d1e04c756b1ad1"
};
const cfg=Object.assign({},defCfg,parseCfg(db.set.fbc)||{});
if(!cfg.databaseURL)cfg.databaseURL=`https://${cfg.projectId}-default-rtdb.europe-west1.firebasedatabase.app`;
const app=initializeApp(cfg);
const rtdb=getDatabase(app),COL='arduexel_business'+(shopKey()?'_'+shopKey():'');

const onCh=snap=>{
 const hadErr=!!S.fbErr||!S.fbOk;S.fbErr='';S.fbOk=1;
 const id=snap.key,val=snap.val(),d=val&&val.data!=null?val.data:null;
 if(CK.includes(id)&&d!=null){
  const cleaned=JSON.stringify(clean(id,toArr(d)));
  if(rem[id]!==cleaned){rem[id]=cleaned;queueSync(400)}
 }
 else if(hadErr)refreshUI();
};
const onEr=e=>{
 S.fbErr=(e&&e.code?e.code+': ':'')+(e&&e.message||String(e));
 refreshUI();
};
onChildAdded(ref(rtdb,COL),onCh,onEr);
onChildChanged(ref(rtdb,COL),onCh,onEr);
onChildRemoved(ref(rtdb,COL),snap=>{
 if(CK.includes(snap.key)){rem[snap.key]=JSON.stringify([]);queueSync(400)}
},onEr);

window.cloud={
 sync:()=>syncCore({
  get:async k=>{const s=await get(ref(rtdb,COL+'/'+k));const v=s.val();return v&&v.data!=null?v.data:null},
  tx:(k,fn)=>Promise.race([
   runTransaction(ref(rtdb,COL+'/'+k),cur=>{
    let raw=cur&&cur.data!=null?cur.data:cur;
    if(typeof raw=='string')try{raw=JSON.parse(raw)}catch(e){raw=[]}
    const arr=clean(k,Array.isArray(raw)?raw:(raw&&typeof raw=='object'?Object.values(raw):[]));
    const out=clean(k,fn(arr));
    return {data:JSON.stringify(out),updated:tz()};
   }).then(r=>r.snapshot.val().data),
   new Promise((_,r)=>setTimeout(()=>r(new Error('کات تەواو بوو — ئینتەرنێت خاوە')),20000))
  ])
 }),
 async deleteCustomerIds(idArr){
  const delSet=new Set((idArr||[]).map(String));
  if(!delSet.size)return;
  await runTransaction(ref(rtdb,COL+'/customers'),cur=>{
   let raw=cur&&cur.data!=null?cur.data:cur;
   if(typeof raw=='string')try{raw=JSON.parse(raw)}catch(e){raw=[]}
   const arr=clean('customers',Array.isArray(raw)?raw:(raw&&typeof raw=='object'?Object.values(raw):[]));
   const out=arr.filter(c=>!delSet.has(String(c.id)));
   rem.customers=JSON.stringify(out);
   return {data:JSON.stringify(out),updated:tz()};
  });
 },
 async forcePush(){
  const u=tz(),jobs=CK.map(k=>{
   const cList=clean(k,db[k]);
   db[k]=cList;
   return set(ref(rtdb,COL+'/'+k),{data:JSON.stringify(cList),updated:u});
  });
  jobs.push(set(ref(rtdb,COL+'/meta'),{data:JSON.stringify({set:db.set,seq:db.seq}),updated:u}));
  await Promise.all(jobs);
  CK.forEach(k=>{BL[k]=mkBL(k,db[k]);rem[k]=JSON.stringify(db[k])});
  saveBL();
 },
 async pull(){
  const s=await get(ref(rtdb,COL));
  return s.val()||{};
 }
};
syncNow();