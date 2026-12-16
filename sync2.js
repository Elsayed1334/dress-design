/* مزامنة البيانات الجديدة (السجل/الخام/الحضور/الموظفين/أسعار الأجور/تاريخ المقاسات)
   بتشتغل بس لو القواعد سامحة — وأي collection بيترفض بيتوقف لوحده والتخزين يفضل محلي. */
(function(){
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const dead={}, subs=[], pushed={};
let started=false, warned=false;
const sess=()=>((typeof AUTH!=='undefined'&&AUTH.session())||null);
const ready=()=>!!(window.FB&&FB.ready&&FB.db&&FB.cloud);
const canWrite=()=>{ const s=sess(); return !!s&&(s.role==='manager'||s.role==='employee'); };
const canRead=()=>{ const s=sess(); return !!s&&['manager','employee','accountant'].indexOf(s.role)>=0; };
const stamp=()=>Date.now();
function hash(s){ let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h).toString(36); }
const ST=[
 {key:'dress_fabrics', coll:'fabrics', id:x=>String(x.id), ts:x=>x.at||'', keep:['name','type','sup','meters','min','price','at']},
 {key:'dress_staff', coll:'staff', id:x=>String(x.id), ts:x=>x.at||'', keep:['name','role','at']},
 {key:'dress_attendance', coll:'attendance', id:x=>x.date+'_'+x.sid, ts:x=>(x.date||'')+'T'+((x.out||x.in||'00:00')), keep:['date','sid','in','out','hours']},
 {key:'dress_audit', coll:'audit', id:x=>x.id||('a'+hash((x.at||'')+(x.label||'')+(x.action||''))), ts:x=>x.at||'', keep:['at','u','role','coll','action','label','changes']}
];
function pick(o,keys){ const r={}; keys.forEach(k=>{ if(o[k]!==undefined) r[k]=o[k]; }); return r; }
function status(msg,bad){ const e=document.getElementById('cloudStatus'); if(e){ e.textContent=msg; e.style.color=bad?'#f87171':'#34d399'; } }
function kill(coll,e){
  dead[coll]=1;
  const c=(e&&(e.code||e.message))||'';
  markFail(/permission|insufficient|PERMISSION_DENIED/i.test(c)?'القواعد رفضت الكتابة ('+coll+')':'مشكلة اتصال ('+coll+')');
  if(/permission|insufficient|PERMISSION_DENIED/i.test(c)){
    if(!warned){ warned=true; status('☁️ البيانات الجديدة محفوظة على الجهاز — المزامنة السحابية بانتظار القواعد',true); }
  }
}
/* ---------- شارة حالة المزامنة ---------- */
const LK='dress_sync_last';
const lastOK=()=>{ try{ return JSON.parse(localStorage.getItem(LK)||'null'); }catch(e){ return null; } };
const fmtT=t=>{ if(!t) return ''; const d=new Date(t); return d.toLocaleDateString('ar-EG',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}); };
let badgeState='local', badgeNote='';
function paint(){
  const b=document.getElementById('syncBadge'), g=document.getElementById('syncGateLine'), l=lastOK();
  if(b){
    b.dataset.s=badgeState;
    b.textContent = badgeState==='ok' ? 'متزامن ✓' : badgeState==='busy' ? 'بيزامن…' : 'على الجهاز بس';
    b.title = (badgeState==='local' ? (badgeNote||'المزامنة السحابية مش شغالة') + ' — ' : '') + (l?('آخر نجاح: '+fmtT(l.at)):'لسه ماحصلش رفع ناجح');
  }
  if(g) g.innerHTML = l ? ('<span class="dot ok"></span> آخر مزامنة على الجهاز ده: '+fmtT(l.at)) : ('<span class="dot"></span> لسه ماحصلتش مزامنة على الجهاز ده');
}
function mountBadges(){
  const hb=document.querySelector('.hbtns');
  if(hb&&!document.getElementById('syncBadge')){
    const b=document.createElement('span'); b.id='syncBadge'; b.className='syncBadge'; b.onclick=panel;
    const rb=document.getElementById('roleBadge');
    if(rb&&rb.parentNode===hb) hb.insertBefore(b,rb); else hb.appendChild(b);
  }
  const card=document.querySelector('#loginGate .lgCard');
  if(card&&!document.getElementById('syncGateLine')){
    const d=document.createElement('div'); d.id='syncGateLine'; d.className='syncGateLine';
    card.appendChild(d);
  }
  paint();
}
function setState(s,note){ badgeState=s; badgeNote=note||''; paint(); }
function markOK(){
  const l=lastOK();
  if(!l||Date.now()-new Date(l.at).getTime()>20000) localStorage.setItem(LK,JSON.stringify({at:new Date().toISOString()}));
  setState('ok');
}
function markFail(r){ setState('local',r||'فشل الرفع'); }
function panel(){
  let m=document.getElementById('syncPanel');
  if(m) m.remove();
  m=document.createElement('div'); m.id='syncPanel'; m.className='waMenu';
  const l=lastOK();
  const st={ok:'متزامن ✓',busy:'بيزامن…',local:'على الجهاز بس'}[badgeState]||badgeState;
  m.innerHTML='<div class="wmCard"><h4>☁️ حالة المزامنة</h4>'+
    '<div class="opsList"><div class="oi"><div>الحالة</div><b>'+st+'</b></div>'+
    '<div class="oi"><div>آخر مزامنة ناجحة</div><b>'+(l?fmtT(l.at):'لسه ماحصلتش')+'</b></div>'+
    (badgeNote?('<div class="oi"><div>السبب</div><b style="font-size:12px;max-width:60%;text-align:left">'+badgeNote.replace(/[<>]/g,'')+'</b></div>'):'')+
    '</div><div class="wmList"><button type="button" id="spNow">🔄 جرّب المزامنة دلوقتي</button><button type="button" id="spX">✕ إغلاق</button></div></div>';
  document.body.appendChild(m);
  m.querySelector('#spX').onclick=()=>m.remove();
  m.addEventListener('click',e=>{ if(e.target===m) m.remove(); });
  m.querySelector('#spNow').onclick=()=>{ m.remove(); setState('busy'); window.__syncNow(); setTimeout(paint,1200); };
}
/* ---------- رفع ---------- */
function pushStore(st){
  if(!canWrite()||dead[st.coll]) return Promise.resolve();
  const list=J(st.key,[]);
  const known=pushed[st.coll]||(pushed[st.coll]={});
  const ops=[];
  list.forEach(it=>{
    const id=st.id(it), ts=st.ts(it), sig=id+'|'+ts;
    if(known[id]===sig) return;
    ops.push([id,pick(it,st.keep),sig]);
  });
  if(!ops.length) return Promise.resolve();
  /* نسجّل إننا رفعناهم قبل الـcommit عشان مايتكرروش لو الرفع اتأخر */
  ops.forEach(([id,,sig])=>{ known[id]=sig; });
  pushed[st.coll]=known;
  const run=async()=>{
    setState('busy');
    for(let i=0;i<ops.length;i+=400){
      const b=FB.db.batch();
      ops.slice(i,i+400).forEach(([id,data])=>{ b.set(FB.db.collection(st.coll).doc(id),data,{merge:true}); });
      try{ await b.commit(); }
      catch(e){ delete pushed[st.coll]; kill(st.coll,e); return; }
    }
    markOK();
  };
  return run();
}
/* ---------- سحب ---------- */
function mergeStore(st,remote){
  const local=J(st.key,[]);
  const byId={}; local.forEach(x=>byId[st.id(x)]=x);
  let changed=false;
  remote.forEach(r=>{
    const id=st.id(r), cur=byId[id];
    if(!cur){ byId[id]=r; changed=true; return; }
    if(st.coll==='audit') return;
    if(String(st.ts(r))>String(st.ts(cur))){ byId[id]=Object.assign({},cur,r); changed=true; }
  });
  if(!changed) return;
  const out=Object.keys(byId).map(k=>byId[k]);
  S(st.key,out);
  try{ if(window.__openOps&&document.getElementById('opsDrawer')&&document.getElementById('opsDrawer').classList.contains('open')) window.__openOps(); }catch(e){}
}
function listen(st){
  if(dead[st.coll]) return;
  subs.push(FB.db.collection(st.coll).onSnapshot(snap=>{
    const rows=[];
    snap.forEach(d=>{ const v=d.data()||{}; if(st.coll==='fabrics'||st.coll==='staff') v.id=d.id; if(st.coll==='audit') v.id=d.id; rows.push(v); });
    mergeStore(st,rows);
  },err=>kill(st.coll,err)));
}
/* ---------- أسعار الأجور ---------- */
function pushRates(){
  if(!canWrite()||dead.settings) return Promise.resolve();
  const r=J('dress_rates',null); if(!r) return Promise.resolve();
  const sig=JSON.stringify(r); if(pushed.settings===sig) return Promise.resolve();
  pushed.settings=sig; setState('busy');
  return FB.db.collection('settings').doc('rates').set({rates:r,at:new Date().toISOString()},{merge:true})
    .then(()=>markOK())
    .catch(e=>{ pushed.settings=null; kill('settings',e); });
}
function listenRates(){
  subs.push(FB.db.collection('settings').doc('rates').onSnapshot(d=>{
    if(!d.exists) return;
    const r=(d.data()||{}).rates; if(!r) return;
    if(JSON.stringify(r)!==JSON.stringify(J('dress_rates',null))){ S('dress_rates',r); try{ if(window.__openOps) window.__openOps(); }catch(e){} }
  },err=>kill('settings',err)));
}
/* ---------- تاريخ المقاسات ---------- */
function pushHist(){
  if(!canWrite()||dead.meas_history) return Promise.resolve();
  const H=J('dress_meas_hist',{}), cs=J('dress-customers',[]);
  const known=pushed.meas_history||(pushed.meas_history={});
  const jobs=[];
  Object.keys(H).forEach(cid=>{
    const entries=H[cid]||[]; if(!entries.length) return;
    const sig=JSON.stringify(entries); if(known[cid]===sig) return;
    const cu=cs.find(c=>String(c.id)===String(cid))||{};
    jobs.push([cid,{customerId:String(cid),customerName:cu.name||'',entries},sig]);
  });
  if(!jobs.length) return Promise.resolve();
  const b=FB.db.batch();
  jobs.forEach(([cid,data,sig])=>{ b.set(FB.db.collection('meas_history').doc(cid),data,{merge:true}); known[cid]=sig; });
  pushed.meas_history=known;
  setState('busy');
  return b.commit().then(()=>markOK()).catch(e=>{ delete pushed.meas_history; kill('meas_history',e); });
}
function listenHist(){
  subs.push(FB.db.collection('meas_history').onSnapshot(snap=>{
    const H=J('dress_meas_hist',{}); let ch=false;
    snap.forEach(d=>{
      const v=d.data()||{}; const cid=v.customerId||d.id; const entries=v.entries||[];
      const cur=H[cid]||[];
      const seen={}; cur.forEach(x=>seen[x.at]=1);
      const add=entries.filter(x=>x&&x.at&&!seen[x.at]);
      if(add.length){ H[cid]=cur.concat(add).sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,12); ch=true; }
    });
    if(ch){ S('dress_meas_hist',H); }
  },err=>kill('meas_history',err)));
}
/* ---------- تشغيل ---------- */
function start(){
  if(started) return;
  const s0=sess();
  if(!s0||!s0.cloud){ setState('local','مش داخل بحساب مربوط بالسيرفر'); return; }
  if(!ready()){ setState('local','السيرفر لسه بيحمّل'); return; }
  if(!canRead()){ setState('local','الدور ده مش بيزامن'); return; }
  started=true;
  try{
    ST.forEach(st=>{ listen(st); pushStore(st); });
    listenRates(); pushRates();
    listenHist(); pushHist();
  }catch(e){}
}
function tick(){
  if(!started){ start(); return; }
  ST.forEach(st=>{ pushStore(st); });
  pushRates(); pushHist();
}
window.__syncNow=tick;
function boot(){
  try{ mountBadges(); }catch(e){}
  try{
    const cs=document.getElementById('cloudStatus');
    if(cs&&window.MutationObserver){
      new MutationObserver(()=>{ const t=cs.textContent||''; if(t.indexOf('⚠️')>=0) markFail(t.replace('⚠️','').trim()); else if(t.indexOf('☁️')>=0) markOK(); }).observe(cs,{childList:true,characterData:true,subtree:true});
    }
  }catch(e){}
  tick();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
setTimeout(boot,1500); setTimeout(boot,4000);
setInterval(tick,6000);
window.addEventListener('online',()=>{ started=false; warned=false; tick(); });
})();
