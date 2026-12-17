/* تاج الأناقة — دخول حقيقي بـ Firebase Auth + أدوار وصلاحيات + قفل PIN/بصمة */
(function(){
const $=id=>document.getElementById(id);
const SITE='taj';
window.ROLE_NAMES={manager:'👑 مدير',employee:'🧵 موظف',accountant:'🧮 محاسب',tech:'📏 فنية القياس',guest:'👀 ضيف'};
const PERM={
  manager:['design','orders','customers','saved','employees','stats','audit','fabrics','arrears','attendance','wages','backup','security','dashboard','print','settings'],
  accountant:['orders','customers','stats','arrears','wages','dashboard','print','backup'],
  employee:['orders','customers','dashboard','print','attendance'],
  tech:['orders','dashboard'],
  guest:[]
};
window.can=function(f){ const s=(typeof AUTH!=='undefined'&&AUTH.session()); const r=(s&&s.role)||'guest'; return (PERM[r]||[]).includes(f); };
window.PERM=PERM;
function err(t){ const e=$('lgErr'); if(e) e.textContent=t||''; }
function emailOf(u){
  u=String(u||'').trim();
  if(u.indexOf('@')>0) return u.toLowerCase();
  let h=''; const b=new TextEncoder().encode(u.toLowerCase());
  for(const x of b) h+=x.toString(16).padStart(2,'0');
  if(h.length>48){ let s=0; for(const x of b) s=(s*31+x)>>>0; h=h.slice(0,44)+s.toString(16).slice(0,6); }
  return 'u'+h+'@dress.taj';
}
function fbErr(e){
  const c=(e&&(e.code||e.message))||'';
  if(/invalid-credential|wrong-password|user-not-found|INVALID_LOGIN|INVALID_PASSWORD/i.test(c)) return 'اسم المستخدم أو كلمة السر غلط';
  if(/too-many-requests|TOO_MANY_ATTEMPTS/i.test(c)) return 'محاولات كتير — استنى شوية وجرب تاني';
  if(/network|unavailable|offline|Failed to fetch/i.test(c)) return 'مفيش اتصال بالسيرفر — جرب تاني';
  if(/invalid-email/i.test(c)) return 'اسم المستخدم غير صالح';
  if(/disabled/i.test(c)) return 'الحساب متوقف — كلم المدير';
  return 'حصل خطأ: '+c;
}
/* ---------- الأدوار ---------- */
const ROLE_ORDER=['manager','employee','accountant','tech','guest'];
function paintRoles(sel){
  const box=$('lgRoles'); if(!box) return;
  box.innerHTML='';
  ROLE_ORDER.forEach(r=>{
    const b=document.createElement('button'); b.type='button'; b.className='rb'+(r===sel?' on':''); b.dataset.r=r;
    b.textContent=window.ROLE_NAMES[r];
    b.onclick=()=>{ setRole(r); };
    box.appendChild(b);
  });
}
let curRole='manager';
function setRole(r){
  curRole=r; err('');
  document.querySelectorAll('#lgRoles .rb').forEach(b=>b.classList.toggle('on',b.dataset.r===r));
  const c=$('lgCreds'); if(c) c.style.display = r==='guest' ? 'none' : '';
  const f=$('lgFirst'); if(f) f.style.display='none';
  const b=$('liBtn'); if(b) b.textContent = r==='guest' ? '👀 دخول كضيف' : '🔑 دخول';
}
window.setLgRole=setRole;
/* ---------- الصلاحيات على الواجهة ---------- */
window.applyRole=function(){
  const s=(typeof AUTH!=='undefined'&&AUTH.session()); if(!s) return;
  const r=s.role||'guest', m=r==='manager', staff=r!=='guest';
  const show=(id,on)=>{ const e=$(id); if(e) e.style.display=on?'':'none'; };
  show('ordersBtn',staff); show('custBtn',staff); show('savedBtn',r!=='guest');
  show('empBtn',m);
  const rb=$('roleBadge'); if(rb) rb.textContent=window.ROLE_NAMES[r]||r;
  show('logoutBtn',true);
  const g=$('loginGate'); if(g) g.classList.remove('open'); document.body.classList.remove('gate-open');
  document.body.setAttribute('data-role',r);
  if(window.__opsApply) window.__opsApply();
  if(window.__lockMaybe) window.__lockMaybe();
};
/* ---------- الدخول ---------- */
async function doLogin(){
  const btn=$('liBtn');
  if(curRole==='guest'){
    AUTH.setSession({u:'ضيف',role:'guest',at:Date.now()});
    window.applyRole(); return;
  }
  if(!window.FB||!FB.ready){ err('السيرفر لسه بيحمّل — استنى ثانيتين وجرب'); return; }
  const u=($('liUser').value||'').trim(), p=$('liPass').value||'';
  if(!u||!p) return err('اكتب اسم المستخدم وكلمة السر');
  if(p.length<6) return err('كلمة السر لازم 6 حروف على الأقل');
  err(''); if(btn){ btn.disabled=true; btn.textContent='جاري الدخول…'; }
  try{
    const cred=await FB.auth.signInWithEmailAndPassword(emailOf(u),p);
    const uid=cred.user.uid;
    let doc=null;
    try{ doc=await FB.db.collection('users').doc(uid).get(); }catch(e){ throw new Error('PROFILE_DENIED'); }
    if(!doc||!doc.exists){ await FB.auth.signOut(); throw new Error('NO_PROFILE'); }
    const data=doc.data();
    if(data.role!==curRole){ await FB.auth.signOut(); throw new Error('ROLE_MISMATCH'); }
    unlocked=false;
    AUTH.setSession({u:data.u||u,role:data.role,uid,cloud:true,at:Date.now()});
    try{ FB.startSync(); }catch(e){}
    window.applyRole();
    if(localStorage.getItem('dress_pin')) window.__lockMaybe();
  }catch(e){
    const msg = e.message==='NO_PROFILE' ? 'الحساب ده مش متسجل في المحل — المدير يضيفه من لوحة الموظفين'
      : e.message==='PROFILE_DENIED' ? 'الحساب مش مقدر يقرأ بياناته — كلم المدير'
      : e.message==='ROLE_MISMATCH' ? 'الدور اللي اخترته مش مطابق لدور الحساب'
      : fbErr(e);
    err(msg);
  }finally{ if(btn){ btn.disabled=false; btn.textContent='🔑 دخول'; } }
}
window.__authLogin=doLogin;
/* ---------- القفل بـ PIN / البصمة ---------- */
async function sha(txt){
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('taj|'+txt));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function pinGet(){ try{ return JSON.parse(localStorage.getItem('dress_pin')||'null'); }catch(e){ return null; } }
function bioGet(){ try{ return JSON.parse(localStorage.getItem('dress_bio')||'null'); }catch(e){ return null; } }
function lockEl(){
  let m=$('pinLock');
  if(m) return m;
  m=document.createElement('div'); m.id='pinLock';
  m.innerHTML='<div class="plCard"><div class="plLogo">👑</div><h3>تاج الأناقة</h3><p id="plWho" class="plWho"></p>'+
    '<div id="plDots" class="plDots"></div><div id="plMsg" class="plMsg"></div>'+
    '<div id="plPad" class="plPad"></div>'+
    '<div class="plBtns"><button type="button" id="plBio" class="abtn" style="display:none">🔏 بالبصمة</button>'+
    '<button type="button" id="plPass" class="hbtn">🔑 دخول بكلمة السر</button></div></div>';
  document.body.appendChild(m);
  const pad=m.querySelector('#plPad');
  ['1','2','3','4','5','6','7','8','9','⌫','0','✓'].forEach(k=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=k; b.dataset.k=k;
    if(k==='✓') b.className='plOk';
    b.onclick=()=>press(k);
    pad.appendChild(b);
  });
  m.querySelector('#plPass').onclick=()=>{ localStorage.removeItem('dress_pin'); unlocked=true; m.classList.remove('open'); showGate(true); };
  m.querySelector('#plBio').onclick=async()=>{
    try{ if(await bioUnlock()){ unlockNow(); } else msg('مقدرناش نتحقق من البصمة — جرب الـPIN'); }
    catch(e){ msg('البصمة مش متاحة على الجهاز ده — استخدم الـPIN'); }
  };
  return m;
}
let buf='', busy=false, unlocked=false;
function msg(t){ const e=$('plMsg'); if(e) e.textContent=t||''; }
function dots(){ const e=$('plDots'); if(!e) return; const p=pinGet(); const n=(p&&p.len)||4; e.innerHTML=Array.from({length:n},(_,i)=>'<span class="'+(i<buf.length?'on':'')+'"></span>').join(''); }
async function press(k){
  if(busy) return;
  if(k==='⌫'){ buf=buf.slice(0,-1); dots(); msg(''); return; }
  if(k==='✓'){ return check(); }
  const p=pinGet(); const n=(p&&p.len)||4;
  if(buf.length>=n) return;
  buf+=k; dots(); msg('');
  if(buf.length===n) setTimeout(check,120);
}
async function check(){
  const p=pinGet(); if(!p){ unlockNow(); return; }
  busy=true;
  const h=await sha(buf);
  if(h===p.h){ unlockNow(); }
  else{ msg('الـPIN غلط'); buf=''; dots(); if(navigator.vibrate) navigator.vibrate(120); }
  busy=false;
}
function unlockNow(){
  buf=''; dots(); msg(''); unlocked=true;
  const m=$('pinLock'); if(m) m.classList.remove('open');
  const s=AUTH.session(); if(s){ window.applyRole(); try{ FB.startSync&&FB.startSync(); }catch(e){} }
}
async function bioUnlock(){
  const b=bioGet(); if(!b) return false;
  const raw=Uint8Array.from(atob(b.id),c=>c.charCodeAt(0));
  const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rpId:location.hostname,allowCredentials:[{type:'public-key',id:raw}],userVerification:'required',timeout:60000}});
  return !!a;
}
window.__lockMaybe=function(){
  if(unlocked){ const m0=$('pinLock'); if(m0) m0.classList.remove('open'); return; }
  const s=AUTH.session(); const p=pinGet();
  if(!s||!p){ const m=$('pinLock'); if(m) m.classList.remove('open'); return; }
  const m=lockEl(); buf=''; dots(); msg('');
  const who=m.querySelector('#plWho'); if(who) who.textContent=(s.u||'')+' — '+(window.ROLE_NAMES[s.role]||'');
  const bb=m.querySelector('#plBio');
  if(bb) bb.style.display=(bioGet()&&window.PublicKeyCredential)?'':'none';
  m.classList.add('open');
};
window.__setPin=async function(pin,useBio){
  const s=AUTH.session(); if(!s||!s.uid) return 'سجّل دخولك بالسيرفر الأول';
  if(!/^\d{4,6}$/.test(pin)) return 'الـPIN لازم 4 لـ6 أرقام';
  localStorage.setItem('dress_pin',JSON.stringify({h:await sha(pin),len:pin.length,uid:s.uid,at:new Date().toISOString()}));
  if(useBio){
    try{
      const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'تاج الأناقة',id:location.hostname},user:{id:new TextEncoder().encode(s.uid),name:s.u||'taj',displayName:s.u||'taj'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});
      if(cred) localStorage.setItem('dress_bio',JSON.stringify({id:btoa(String.fromCharCode(...new Uint8Array(cred.rawId))),uid:s.uid}));
    }catch(e){ return 'تم حفظ الـPIN ✅ — البصمة مش متاحة على الجهاز ده'; }
  }
  return 'تم ✅';
};
window.__clearPin=function(){ localStorage.removeItem('dress_pin'); localStorage.removeItem('dress_bio'); };
window.__hasPin=()=>!!pinGet();
/* ---------- ربط الواجهة ---------- */
function showGate(clear){
  const g=$('loginGate'); if(!g) return;
  paintRoles(curRole); setRole(curRole);
  const sub=$('lgSub'); if(sub) sub.textContent='سجّل دخولك للمتابعة';
  if(clear){ const u=$('liUser'); if(u) u.value=''; const p=$('liPass'); if(p) p.value=''; err(''); }
  g.classList.add('open'); document.body.classList.add('gate-open');
}
window.showGate=showGate;
function boot(){
  try{ localStorage.removeItem('dress_users'); }catch(e){}
  if(window.AUTH){
    AUTH.users=function(){ return []; };
    AUTH.saveUsers=function(){};
  }
  if(!window.__a2boot){ window.__a2boot=1; paintRoles('manager'); setRole('manager'); }
  const b=$('liBtn'); if(b) b.onclick=doLogin;
  const p=$('liPass'); if(p) p.addEventListener('keydown',e=>{ if(e.key==='Enter') doLogin(); });
  const u=$('liUser'); if(u) u.addEventListener('keydown',e=>{ if(e.key==='Enter') $('liPass').focus(); });
  /* دور المحاسب في اختيارات إضافة الموظف */
  const er=$('eRole');
  if(er&&![...er.options].some(o=>o.value==='accountant')){ const o=document.createElement('option'); o.value='accountant'; o.textContent='🧮 محاسب'; er.appendChild(o); }
  const s=AUTH.session();
  if(s){ window.applyRole(); if(pinGet()) window.__lockMaybe(); }
  else { AUTH.setSession({u:'ضيف',role:'guest',at:Date.now()}); window.applyRole(); }
  const sl=$('staffLink'); if(sl) sl.onclick=function(){ showGate(true); };
  window.addEventListener('online',()=>{ const t=$('toast'); if(t&&window.FB&&FB.ready&&AUTH.session()){ try{ FB.startSync(); }catch(e){} } });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
setTimeout(boot,1200);
})();
