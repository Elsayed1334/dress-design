/* المزامنة السحابية مع Firebase — دخول بالأدوار + مزامنة حية بين الأجهزة */
(function(){
const $=id=>document.getElementById(id);
const CFG={apiKey:"AIzaSyCg2hDCvgabWx52hpqkm58GQ2ctXr9J6wM",authDomain:"taj-dress-shop.firebaseapp.com",projectId:"taj-dress-shop",storageBucket:"taj-dress-shop.firebasestorage.app",messagingSenderId:"789902412089",appId:"1:789902412089:web:509d6b3b72fccd686940e8"};
const V='10.12.2';
const LS={orders:'dress-orders',designs:'dress-designs',customers:'dress-customers',models:'dress-models'};
window.FB={ready:false,cloud:false,uid:null,role:null,db:null,auth:null};
let db=null, auth=null, mgrCache={at:0,val:null}, subs=[];
function emailOf(u){
  let h=''; const b=new TextEncoder().encode(String(u).trim().toLowerCase());
  for(const x of b) h+=x.toString(16).padStart(2,'0');
  if(h.length>48){ let s=0; for(const x of b) s=(s*31+x)>>>0; h=h.slice(0,44)+s.toString(16).slice(0,6); }
  return 'u'+h+'@dress.taj';
}
function load(src){ return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function fbErr(e){
  const c=(e&&(e.code||e.message))||'';
  if(/email-already|EMAIL_EXISTS/.test(c)) return 'اسم المستخدم ده محجوز، جرب اسم تاني';
  if(/wrong-password|invalid-credential|INVALID_LOGIN|user-not-found|INVALID_PASSWORD/i.test(c)) return 'بيانات الدخول غلط أو الدور مش مطابق';
  if(/weak-password|WEAK_PASSWORD/.test(c)) return 'كلمة السر لازم 6 حروف على الأقل';
  if(/too-many-requests|TOO_MANY_ATTEMPTS/.test(c)) return 'محاولات كتير، استنى شوية وجرب تاني';
  if(/network|unavailable|offline|Failed to fetch/i.test(c)) return 'مفيش اتصال بالسيرفر دلوقتي، جرب تاني';
  return 'حصل خطأ: '+c;
}
async function managerExists(force){
  if(!force && mgrCache.val!==null && Date.now()-mgrCache.at<30000) return mgrCache.val;
  try{ const d=await db.collection('meta').doc('init').get(); mgrCache={at:Date.now(),val:d.exists}; return d.exists; }
  catch(e){ return mgrCache.val===true; }
}
function setCloudStatus(t,ok){ const e=$('cloudStatus'); if(e){ e.textContent=t; e.style.color=ok===false?'#f87171':(ok?'#34d399':'#b9a8d8'); } }
/* ---------- تسجيل الدخول ---------- */
function cloudGate(){
  const btn=$('liBtn');
  btn.onclick=async()=>{
    if(lgRole==='guest'){ AUTH.setSession({u:'ضيف', role:'guest'}); applyRole(); return; }
    if(!window.FB.ready){ lgError('السيرفر لسه بيحمّل، جرب بعد ثواني'); return; }
    const u=$('liUser').value.trim(), p=$('liPass').value;
    if(!u||!p) return lgError('اكتب اسم المستخدم وكلمة السر');
    if(p.length<6) return lgError('كلمة السر لازم 6 حروف على الأقل');
    lgError(''); btn.disabled=true;
    try{
      const mgr=await managerExists(true);
      if(lgRole==='manager' && !mgr){
        const cred=await auth.createUserWithEmailAndPassword(emailOf(u),p);
        const uid=cred.user.uid; const b=db.batch();
        b.set(db.collection('users').doc(uid),{u,role:'manager',createdAt:new Date().toISOString()});
        b.set(db.collection('meta').doc('init'),{at:new Date().toISOString(),by:u});
        await b.commit(); mgrCache={at:Date.now(),val:true};
        AUTH.setSession({u,role:'manager',uid,cloud:true}); applyRole(); startSync();
        toast('تم إنشاء حساب المدير ✅');
        return;
      }
      let cred;
      try{
        cred=await auth.signInWithEmailAndPassword(emailOf(u),p);
      }catch(e){
        const code=String(e&&(e.code||e.message)||'');
        if(/user-not-found|invalid-credential|INVALID_LOGIN/i.test(code)){
          const local=AUTH.users().find(x=>x.u===u&&x.p===p&&x.role===lgRole);
          if(local){
            try{
              const j=await restSignUp(emailOf(u),p);
              cred=await auth.signInWithEmailAndPassword(emailOf(u),p);
              await db.collection('users').doc(j.localId).set({u,role:local.role,createdAt:new Date().toISOString(),migrated:true});
              if(local.role==='manager') mgrCache={at:Date.now(),val:true};
              AUTH.setSession({u,role:local.role,uid:j.localId,cloud:true}); applyRole(); startSync();
              toast('تم نقل حسابك للسيرفر ✅');
              return;
            }catch(e2){
              if(/EMAIL_EXISTS|email-already/i.test(String(e2&&(e2.code||e2.message)||''))){ lgError('بيانات الدخول غلط أو الدور مش مطابق'); return; }
              throw e2;
            }
          }
        }
        throw e;
      }
      const uid=cred.user.uid;
      const doc=await db.collection('users').doc(uid).get();
      if(!doc.exists){ await auth.signOut(); lgError('الحساب ده مش متسجل في المحل'); return; }
      const r=doc.data().role;
      if(r!==lgRole){ await auth.signOut(); lgError('بيانات الدخول غلط أو الدور مش مطابق'); return; }
      AUTH.setSession({u:doc.data().u,role:r,uid,cloud:true}); applyRole(); startSync();
    }catch(e){ lgError(fbErr(e)); }
    finally{ btn.disabled=false; }
  };
  /* تحديث نص زر أول مدير حسب السيرفر */
  const oldSet=window.setLgRole;
  window.setLgRole=function(r){
    oldSet(r);
    if(!window.FB.ready) return;
    managerExists(true).then(exists=>{
      if(lgRole!=='manager') return;
      $('lgFirst').style.display=exists?'none':'block';
      $('liBtn').textContent=exists?'🔑 دخول':'✅ إنشاء حساب المدير ودخول';
      if(!exists) $('lgFirst').textContent='أول مرة على السيرفر: اكتب اسم وكلمة سر جداد وهيتعمل بيهم حساب المدير (كلمة السر 6 حروف على الأقل).';
    });
  };
  window.setLgRole(lgRole);
}
/* ---------- إدارة الموظفين على السيرفر ---------- */
async function restSignUp(email,password){
  const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
  const j=await r.json(); if(!r.ok) throw new Error(j.error&&j.error.message||'SIGNUP_FAILED');
  return j;
}
function cloudEmps(){
  $('addEmpBtn').onclick=async()=>{
    if(!FB.cloud){ toast('المزامنة مش شغالة'); return; }
    const u=$('eUser').value.trim(), p=$('ePass').value, r=$('eRole').value;
    if(!u||!p) return;
    if(p.length<6){ toast('كلمة السر لازم 6 حروف على الأقل'); return; }
    const b=$('addEmpBtn'); b.disabled=true;
    try{
      const j=await restSignUp(emailOf(u),p);
      await db.collection('users').doc(j.localId).set({u,role:r,createdAt:new Date().toISOString()});
      $('eUser').value=''; $('ePass').value=''; toast('تم إضافة '+u+' ✅');
      renderEmps();
    }catch(e){ toast(fbErr(e)); }
    b.disabled=false;
  };
}
const oldRenderEmps=window.renderEmps;
window.renderEmps=function(){
  if(!FB.cloud||FB.role!=='manager'){ oldRenderEmps(); return; }
  const list=$('empList'); list.innerHTML='<p style="color:#b9a8d8">جاري التحميل…</p>';
  db.collection('users').get().then(snap=>{
    list.innerHTML='';
    snap.forEach(d=>{
      const x=d.data();
      const dv=document.createElement('div'); dv.className='empRow';
      dv.innerHTML='<div><div class="nm"></div><div class="rl"></div></div>';
      dv.querySelector('.nm').textContent=x.u;
      dv.querySelector('.rl').textContent=roleName(x.role);
      if(x.role!=='manager'){
        const b=document.createElement('button'); b.textContent='حذف';
        b.onclick=async()=>{ if(!confirm('حذف '+x.u+'؟')) return; try{ await db.collection('users').doc(d.id).delete(); renderEmps(); }catch(e){ toast('تعذر الحذف'); } };
        dv.appendChild(b);
      }
      list.appendChild(dv);
    });
  }).catch(()=>{ list.innerHTML='<p style="color:#f87171">تعذر تحميل الموظفين</p>'; });
};
/* ---------- المزامنة ---------- */
const KNOWN={}; let pushT={};
function collAllowed(c,write){
  const r=FB.role;
  if(r==='manager'||r==='employee') return true;
  if(r==='tech') return c==='orders';
  return false;
}
function serialize(c,item){
  if(c==='orders'){ const o=Object.assign({},item); delete o._rev; return JSON.stringify(o); }
  let it=item, s=JSON.stringify(it);
  if(s.length>900000){ it=Object.assign({},it); delete it.fabricImg; delete it.thumb; delete it.src; s=JSON.stringify(it); }
  return JSON.stringify({j:s});
}
function docData(c,item){ return c==='orders' ? JSON.parse(serialize(c,item)) : JSON.parse(serialize(c,item)); }
function schedulePush(c){
  if(!FB.cloud||!collAllowed(c,true)) return;
  clearTimeout(pushT[c]);
  pushT[c]=setTimeout(()=>pushAll(c),600);
}
function readLocal(c){ try{ return JSON.parse(localStorage.getItem(LS[c])||'[]'); }catch(e){ return []; } }
function pushAll(c){
  if(!FB.cloud||!collAllowed(c,true)) return;
  const list=readLocal(c); const known=KNOWN[c]||(KNOWN[c]={});
  const cur={}, ops=[];
  list.forEach(it=>{ const id=String(it.id); const s=serialize(c,it); cur[id]=s; if(known[id]!==s) ops.push(['set',id,it]); });
  Object.keys(known).forEach(id=>{ if(!(id in cur)) ops.push(['del',id]); });
  if(!ops.length){ KNOWN[c]=cur; return; }
  KNOWN[c]=cur;
  const batches=[]; for(let i=0;i<ops.length;i+=400) batches.push(ops.slice(i,i+400));
  batches.reduce((p,chunk)=>p.then(()=>{
    const b=db.batch();
    chunk.forEach(([op,id,it])=>{ const ref=db.collection(c).doc(id); if(op==='set') b.set(ref,docData(c,it)); else b.delete(ref); });
    return b.commit();
  }),Promise.resolve()).then(()=>setCloudStatus('☁️ متصل بالسيرفر — آخر مزامنة '+new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}),true))
  .catch(e=>setCloudStatus('⚠️ تعذر الرفع للسيرفر: '+((e&&e.code)||''),false));
}
function wrapSaves(){
  [['saveOrders','orders'],['setSaved','designs'],['saveCustomers','customers'],['setMyModels','models']].forEach(([fn,c])=>{
    const orig=window[fn]; if(!orig||orig._cloud) return;
    const w=function(){ const r=orig.apply(this,arguments); schedulePush(c); return r; };
    w._cloud=true; window[fn]=w;
  });
}
function applyRemote(c,items){
  const key=LS[c];
  const cur=readLocal(c);
  if(!items.length && cur.length && !localStorage.getItem('dress_migrated_'+c)) return; /* لا تمسح بيانات الجهاز قبل النقل */
  items.sort((a,b)=>(b.id||0)-(a.id||0));
  const s=JSON.stringify(items);
  if(s===JSON.stringify(cur)) { return; }
  localStorage.setItem(key,s);
  try{ renderOrders(); }catch(e){}
  try{ renderSaved(); }catch(e){}
  try{ renderCustomers(); }catch(e){}
  try{ renderPresets(); }catch(e){}
  if(window.__pipeRefresh) window.__pipeRefresh(true);
}
function listen(c){
  if(!collAllowed(c,false)) return;
  subs.push(db.collection(c).onSnapshot(snap=>{
    const items=[], known={};
    snap.forEach(d=>{ let v; try{ v=c==='orders'?d.data():JSON.parse(d.data().j); }catch(e){ return; } v.id=isNaN(+d.id)?v.id:+d.id; items.push(v); known[d.id]=serialize(c,v); });
    KNOWN[c]=known;
    applyRemote(c,items);
    setCloudStatus('☁️ متصل بالسيرفر',true);
  },err=>setCloudStatus('⚠️ السيرفر: '+((err&&err.code)||'خطأ'),false)));
}
function startSync(){
  if(!FB.ready) return;
  const s=AUTH.session(); if(!s||!s.cloud) return;
  FB.cloud=true; FB.uid=s.uid; FB.role=s.role;
  /* نسخة احتياطية تلقائية من بيانات الجهاز قبل أول مزامنة */
  try{
    if(!localStorage.getItem('dress_precloud_backup')){
      localStorage.setItem('dress_precloud_backup',JSON.stringify({at:new Date().toISOString(),orders:readLocal('orders'),designs:readLocal('designs'),customers:readLocal('customers'),models:readLocal('models')}));
    }
  }catch(e){}
  subs.forEach(u=>u()); subs=[];
  ['orders','designs','customers','models'].forEach(listen);
  wrapSaves();
  setCloudStatus('☁️ متصل بالسيرفر',true);
}
window.FB.startSync=startSync;
/* ---------- زر نقل بيانات الجهاز ---------- */
function bindMigrate(){
  $('migrateBtn').onclick=async()=>{
    if(!FB.cloud||FB.role!=='manager'){ toast('الميزة دي للمدير بعد تسجيل الدخول بالسيرفر'); return; }
    const data={at:new Date().toISOString(),device:(localStorage.getItem('dress_shop_name')||''),orders:readLocal('orders'),designs:readLocal('designs'),customers:readLocal('customers'),models:readLocal('models')};
    downloadBlob(new Blob([JSON.stringify(data,null,1)],{type:'application/json'}),'نسخة-احتياطية-'+new Date().toISOString().slice(0,10)+'.json');
    if(!confirm('اتنزّلت النسخة الاحتياطية ✅\n\nنرفع دلوقتي '+data.orders.length+' طلب + '+data.designs.length+' تصميم + '+data.customers.length+' زبونة + '+data.models.length+' موديل للسيرفر؟')) return;
    const b=$('migrateBtn'); b.disabled=true; b.textContent='جاري النقل…';
    try{
      for(const c of ['orders','designs','customers','models']){
        const list=readLocal(c);
        for(let i=0;i<list.length;i+=300){
          const wb=db.batch();
          list.slice(i,i+300).forEach(it=>wb.set(db.collection(c).doc(String(it.id)),docData(c,it)));
          await wb.commit();
        }
        localStorage.setItem('dress_migrated_'+c,'1');
      }
      toast('تم نقل بيانات الجهاز للسيرفر ✅');
      setCloudStatus('☁️ متصل بالسيرفر — تم النقل',true);
    }catch(e){ toast('تعذر النقل: '+fbErr(e)); }
    b.disabled=false; b.textContent='⬆️ نقل بيانات الجهاز للسيرفر (بعد نسخة احتياطية)';
  };
}
/* ---------- تشغيل ---------- */
function logoutWrap(){
  $('logoutBtn').onclick=()=>{
    const s=AUTH.session();
    if(s&&s.cloud&&auth){ auth.signOut().finally(()=>{ AUTH.setSession(null); location.reload(); }); }
    else { AUTH.setSession(null); location.reload(); }
  };
}
(async function init(){
  try{
    await load('https://www.gstatic.com/firebasejs/'+V+'/firebase-app-compat.js');
    await load('https://www.gstatic.com/firebasejs/'+V+'/firebase-auth-compat.js');
    await load('https://www.gstatic.com/firebasejs/'+V+'/firebase-firestore-compat.js');
    firebase.initializeApp(CFG);
    auth=firebase.auth(); db=firebase.firestore();
    FB.auth=auth; FB.db=db; FB.ready=true;
    cloudGate(); cloudEmps(); bindMigrate(); logoutWrap();
    const s=AUTH.session();
    if(s&&s.cloud){
      auth.onAuthStateChanged(u=>{
        if(u){ FB.cloud=true; FB.uid=u.uid; FB.role=s.role; startSync(); }
        else { AUTH.setSession(null); location.reload(); }
      });
    }else{
      if(s){ AUTH.setSession(null); showGate(); }
      managerExists(true);
    }
  }catch(e){
    setCloudStatus('⚠️ السيرفر مش متاح — الشغل محلي على الجهاز ده',false);
  }
})();
})();
