/* تاج الأناقة — حزمة الإدارة والتشغيل */
(function(){
const $=id=>document.getElementById(id);
const K={audit:'dress_audit',fab:'dress_fabrics',att:'dress_attendance',rates:'dress_rates',staff:'dress_staff',wa:'dress_wa_cfg',backup:'dress_backup_at',hist:'dress_meas_hist'};
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);
const fmt=n=>Number(n||0).toLocaleString('ar-EG',{maximumFractionDigits:2});
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ORD=()=>getOrders(), CUS=()=>getCustomers();
const sess=()=>((typeof AUTH!=='undefined'&&AUTH.session()))||{};
const dstr=d=>{ if(!d) return ''; const t=new Date(d+'T00:00:00'); return isNaN(t)?d:t.toLocaleDateString('ar-EG',{day:'2-digit',month:'2-digit'}); };
const daysLate=o=>{ if(!o.due) return 0; const d=new Date(o.due+'T00:00:00'); if(isNaN(d)) return 0; return Math.floor((new Date(today()+'T00:00:00')-d)/86400000); };
const rem=o=>Math.max(0,(o.total||0)-(o.paid||0));
const tst=t=>{ if(window.toast) return window.toast(t); };
/* ---------- سجل التعديلات ---------- */
function audit(coll,action,label,changes){
  const a=J(K.audit,[]), s=sess();
  a.unshift({id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),u:s.u||'—',role:s.role||'—',coll,action,label:label||'',changes:changes||''});
  S(K.audit,a.slice(0,600));
}
window.__audit=audit;
const FN={cust:'الزبونة',phone:'الجوال',code:'الكود',stage:'المرحلة',total:'الإجمالي',paid:'المدفوع',due:'تاريخ الاستلام',fabric:'القماش',notes:'ملاحظات',piece:'أجر بالقطعة',meters:'استهلاك القماش'};
function diffList(coll,before,after,labelOf){
  const b={},a={};
  (before||[]).forEach(x=>b[x.id]=x); (after||[]).forEach(x=>a[x.id]=x);
  (after||[]).forEach(x=>{
    const old=b[x.id];
    if(!old){ audit(coll,'إضافة',labelOf(x),''); return; }
    const ch=[];
    for(const k in x){ if(['updatedAt','id','thumb','st','at','_rev'].includes(k)) continue; const v=JSON.stringify(x[k]),ov=JSON.stringify(old[k]); if(v!==ov&&ov!==undefined) ch.push(FN[k]||k); }
    if(ch.length) audit(coll,'تعديل',labelOf(x),ch.join('، '));
  });
  (before||[]).forEach(x=>{ if(!a[x.id]) audit(coll,'حذف',labelOf(x),''); });
}
function wrap(fn,key,coll,labelOf,post){
  const orig=window[fn]; if(!orig||orig._ops) return;
  const w=function(list){
    let prev=[]; try{prev=JSON.parse(localStorage.getItem(key)||'[]');}catch(e){}
    const r=orig.apply(this,arguments);
    try{ const next=Array.isArray(list)?list:J(key,[]); diffList(coll,prev,next,labelOf); if(post) post(prev,next); }catch(e){}
    return r;
  };
  w._ops=1; if(orig._cloud) w._cloud=1; window[fn]=w;
}
wrap('saveOrders','dress-orders','الطلبات',o=>(o.cust||'')+(o.code?' ('+o.code+')':''));
wrap('setSaved','dress-designs','التصاميم',d=>d.code||'');
wrap('saveCustomers','dress-customers','الزبائن',c=>c.name,(prev,next)=>{
  const H=J(K.hist,{}); let ch=false;
  (next||[]).forEach(c=>{
    const old=(prev||[]).find(x=>x.id===c.id)||{};
    const m={bust:c.bust,waist:c.waist,hips:c.hips,len:c.len,shoulder:c.shoulder,arm:c.arm,neck:c.neck};
    const om={bust:old.bust,waist:old.waist,hips:old.hips,len:old.len,shoulder:old.shoulder,arm:old.arm,neck:old.neck};
    if(Object.values(m).some(v=>v&&String(v).trim()) && JSON.stringify(m)!==JSON.stringify(om)){
      const arr=H[c.id]||(H[c.id]=[]);
      if(!arr.length||JSON.stringify(arr[0].m)!==JSON.stringify(m)){ arr.unshift({at:new Date().toISOString(),m}); H[c.id]=arr.slice(0,12); ch=true; }
    }
  });
  if(ch) S(K.hist,H);
});
/* ---------- واتساب ---------- */
function waNum(p){ let d=String(p||'').replace(/[^\d+]/g,''); if(d.startsWith('+')) return d.slice(1); if(d.startsWith('00')) return d.slice(2); if(d.startsWith('0')) return '966'+d.slice(1); return d; }
const shop=()=>{ const e=$('shopName'); return (e&&e.value.trim())||localStorage.getItem('dress-shop-name')||''; };
const WA={
  meas:o=>'أهلاً '+(o.cust||'')+' 🌸\nتم أخذ مقاسات فستانك'+(o.code?' (كود '+o.code+')':'')+' وبدأنا الشغل ✅'+(o.due?'\nموعد الاستلام: '+dstr(o.due):'')+(shop()?'\n— '+shop():''),
  wip:o=>'أهلاً '+(o.cust||'')+' 🌸\nفستانك'+(o.code?' (كود '+o.code+')':'')+' في مرحلة: '+(o.stage||'الشغل')+' 🧵'+(o.due?'\nالاستلام المتوقع: '+dstr(o.due):'')+(shop()?'\n— '+shop():''),
  ready:o=>'أهلاً '+(o.cust||'')+' 🌸\nفستانك'+(o.code?' (كود '+o.code+')':'')+' جاهز للاستلام ✅'+(rem(o)>0?'\nالمتبقي: '+fmt(rem(o))+' ريال':'')+(shop()?'\nنسعد بزيارتك — '+shop():''),
  pay:o=>'أهلاً '+(o.cust||'')+' 🌸\nتذكير ودّي: المتبقي على طلبك'+(o.code?' (كود '+o.code+')':'')+' '+(rem(o)>0?fmt(rem(o))+' ريال':'صفر')+(o.due?'\nموعد الاستلام: '+dstr(o.due):'')+(shop()?'\n— '+shop():''),
  late:o=>'أهلاً '+(o.cust||'')+' 🌸\nنعتذر عن التأخير في طلبك'+(o.code?' (كود '+o.code+')':'')+' — بنشتغل عليه وبنبلغك أول ما يخلص 🙏'+(shop()?'\n— '+shop():''),
  done:o=>'شكرًا '+(o.cust||'')+' 🌸\nتم تسليم طلبك'+(o.code?' (كود '+o.code+')':'')+' — يسعدنا رأيك في التصميم 💜'+(shop()?'\n— '+shop():'')
};
function waSend(o,kind){
  if(!o.phone){ tst('مفيش رقم جوال للطلب ده'); return; }
  const t=(WA[kind]||WA.wip)(o);
  window.open('https://wa.me/'+waNum(o.phone)+'?text='+encodeURIComponent(t),'_blank');
  audit('الطلبات','تنبيه واتساب',(o.cust||'')+' — '+kind,'');
}
window.__waSend=waSend;
function waMenu(o){
  const box=document.createElement('div'); box.className='waMenu';
  box.innerHTML='<div class="wmCard"><h4>📲 تنبيه واتساب — '+esc(o.cust||'')+'</h4><div class="wmList"></div><button class="hbtn" type="button">✕</button></div>';
  const list=box.querySelector('.wmList');
  [['meas','تم أخذ المقاسات'],['wip','تحديث المرحلة'],['ready','جاهز للاستلام'],['pay','تذكير بالمتبقي'],['late','اعتذار عن تأخير'],['done','شكر بعد التسليم']].forEach(([k,t])=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=t; b.onclick=()=>{ waSend(o,k); box.remove(); }; list.appendChild(b);
  });
  box.querySelector('.hbtn').onclick=()=>box.remove();
  box.addEventListener('click',e=>{ if(e.target===box) box.remove(); });
  document.body.appendChild(box);
}
/* ---------- الدروار الرئيسي ---------- */
const TABS=[
  {id:'today',t:'☀️ النهارده',perm:'dashboard'},
  {id:'stats',t:'📊 إحصائيات',perm:'stats'},
  {id:'arrears',t:'💰 متأخرات',perm:'arrears'},
  {id:'fab',t:'🧵 الخام',perm:'fabrics'},
  {id:'att',t:'🕒 الحضور',perm:'attendance'},
  {id:'wages',t:'💵 الأجور',perm:'wages'},
  {id:'audit',t:'🗂️ السجل',perm:'audit'},
  {id:'backup',t:'💾 نسخة احتياطية',perm:'backup'},
  {id:'sec',t:'🔐 الأمان',perm:'security'}
];
let curTab='today';
function drawer(){
  let d=$('opsDrawer');
  if(d) return d;
  d=document.createElement('div'); d.id='opsDrawer';
  d.innerHTML='<div id="drawerHead"><h2 id="opsTitle">☀️ النهارده</h2><button id="opsX" class="hbtn">✕</button></div><div class="opsTabs" id="opsTabs"></div><div id="opsBody"></div>';
  document.body.appendChild(d);
  d.querySelector('#opsX').onclick=()=>d.classList.remove('open');
  return d;
}
function paintTabs(){
  const box=$('opsTabs'); if(!box) return;
  box.innerHTML='';
  TABS.filter(t=>!window.can||window.can(t.perm)).forEach(t=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=t.t; b.dataset.t=t.id;
    if(t.id===curTab) b.className='on';
    b.onclick=()=>openOps(t.id);
    box.appendChild(b);
  });
}
function openOps(tab){
  curTab=tab||'today';
  const d=drawer(); paintTabs();
  const meta=TABS.find(t=>t.id===curTab)||TABS[0];
  const h=$('opsTitle'); if(h) h.textContent=meta.t;
  const body=$('opsBody'); body.innerHTML='';
  ({today:viewToday,stats:viewStats,arrears:viewArrears,fab:viewFab,att:viewAtt,wages:viewWages,audit:viewAudit,backup:viewBackup,sec:viewSec}[curTab]||viewToday)(body);
  d.classList.add('open'); d.scrollTop=0;
}
window.__openOps=openOps;
function kpi(v,l,c){ return '<div class="kpi '+(c||'')+'"><div class="kv">'+v+'</div><div class="kl">'+l+'</div></div>'; }
/* ---------- ☀️ النهارده ---------- */
function viewToday(b){
  const os=ORD(), t=today();
  const dueToday=os.filter(o=>o.due===t&&o.stage!=='تم التسليم');
  const late=os.filter(o=>o.due&&o.due<t&&o.stage!=='تم التسليم');
  const meas=os.filter(o=>o.stage==='بانتظار القياس');
  const ready=os.filter(o=>o.stage==='جاهز للتسليم');
  const arrSum=os.reduce((s,o)=>s+rem(o),0);
  const lowFab=J(K.fab,[]).filter(f=>Number(f.meters||0)<=Number(f.min||0));
  const att=J(K.att,[]).filter(a=>a.date===t);
  const staff=J(K.staff,[]);
  b.innerHTML='<div class="opsCard"><h3>ملخص اليوم — '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</h3><div class="kpis">'+
    kpi(dueToday.length,'تسليم النهارده')+kpi(late.length,'متأخر تسليم',late.length?'warn':'ok')+
    kpi(meas.length,'بانتظار المقاسات')+kpi(ready.length,'جاهز للتسليم',ready.length?'ok':'')+
    kpi(fmt(arrSum)+' ر.س','إجمالي المتبقي',arrSum?'warn':'ok')+kpi(lowFab.length,'خام تحت الحد',lowFab.length?'warn':'ok')+
  '</div></div><div class="opsCard"><h3>🗓️ شغل النهارده</h3><div class="opsList" id="tdList"></div></div>'+
  '<div class="opsCard"><h3>🕒 حضور النهارده</h3><div class="opsList" id="tdAtt"></div></div>'+
  '<div class="opsCard"><h3>⚠️ تنبيهات</h3><div class="opsList" id="tdAlert"></div></div>';
  const L=$('tdList');
  const seen={}, work=[...late,...dueToday,...ready,...meas].filter(o=>{ if(seen[o.id]) return false; seen[o.id]=1; return true; }).slice(0,14);
  if(!work.length) L.innerHTML='<div class="oi">مفيش شغل مستحق النهارده 👌</div>';
  work.forEach(o=>{
    const dl=daysLate(o);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(o.cust||'بدون اسم')+'</b>'+(o.code?' <span style="color:#b9a8d8">'+esc(o.code)+'</span>':'')+
      '<small>'+esc(o.stage||'')+(o.due?(' — استلام '+dstr(o.due)):'')+(dl>0?(' — متأخر '+dl+' يوم'):'')+(rem(o)>0?(' — متبقي '+fmt(rem(o))):'')+'</small></div>';
    const bs=document.createElement('div'); bs.style.display='flex'; bs.style.gap='6px';
    const b1=document.createElement('button'); b1.className='miniBtn'; b1.textContent='📲'; b1.onclick=()=>waMenu(o);
    const b2=document.createElement('button'); b2.className='miniBtn pri'; b2.textContent='الطلبات'; b2.onclick=()=>{ const d=$('opsDrawer'); if(d) d.classList.remove('open'); $('ordersBtn').click(); };
    bs.appendChild(b1); bs.appendChild(b2); row.appendChild(bs); L.appendChild(row);
  });
  const A=$('tdAtt');
  if(!staff.length) A.innerHTML='<div class="oi">لسه مفيش موظفين متسجلين — ضيفهم من تبويب «الحضور»</div>';
  staff.forEach(s=>{
    const rec=att.find(x=>x.sid===s.id);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(s.name)+'</b><small>'+esc(s.role||'')+(rec&&rec.in?(' — دخل '+rec.in):' — لسه ماجاش')+(rec&&rec.out?(' / خرج '+rec.out):'')+'</small></div>';
    const b1=document.createElement('button'); b1.className='miniBtn '+(rec&&rec.in?'':'pri'); b1.textContent=rec&&rec.in?'تسجيل خروج':'تسجيل حضور';
    b1.onclick=()=>{ markAtt(s.id); openOps('today'); };
    row.appendChild(b1); A.appendChild(row);
  });
  const al=[];
  if(!J(K.backup,0)||(Date.now()-J(K.backup,0))>7*864e5) al.push('💾 آخر نسخة احتياطية من زمان — خد نسخة من تبويب «نسخة احتياطية»');
  lowFab.forEach(f=>al.push('🧵 الخام «'+f.name+'» قرب يخلص ('+f.meters+' متر)'));
  late.slice(0,5).forEach(o=>al.push('⏰ طلب '+(o.cust||'')+' متأخر '+daysLate(o)+' يوم'));
  if(!al.length) al.push('✅ كل حاجة تمام');
  $('tdAlert').innerHTML=al.map(t=>'<div class="oi"><div>'+esc(t)+'</div></div>').join('');
}
/* ---------- 📊 إحصائيات ---------- */
function viewStats(b){
  const os=ORD(), cs=CUS();
  const total=os.reduce((s,o)=>s+(o.total||0),0), paid=os.reduce((s,o)=>s+(o.paid||0),0);
  const avg=os.length?total/os.length:0;
  const months={};
  os.forEach(o=>{ const d=(o.due||o.updatedAt||'').slice(0,7); if(d) months[d]=(months[d]||0)+(o.total||0); });
  const keys=Object.keys(months).sort().slice(-6);
  const max=Math.max(1,...keys.map(k=>months[k]));
  const stages={}; os.forEach(o=>stages[o.stage||'—']=(stages[o.stage||'—']||0)+1);
  const fab={}; os.forEach(o=>{ if(o.fabric) fab[o.fabric]=(fab[o.fabric]||0)+1; });
  const topF=Object.entries(fab).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const topC=cs.map(c=>({n:c.name,v:os.filter(o=>(o.cust||'').trim()===c.name).reduce((s,o)=>s+(o.total||0),0)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,5);
  b.innerHTML='<div class="opsCard"><h3>أرقام عامة</h3><div class="kpis">'+
    kpi(os.length,'طلب')+kpi(cs.length,'زبونة')+kpi(fmt(total)+' ر.س','إجمالي الطلبات')+
    kpi(fmt(paid)+' ر.س','المحصّل','ok')+kpi(fmt(total-paid)+' ر.س','المتبقي',total-paid?'warn':'ok')+kpi(fmt(avg)+' ر.س','متوسط الطلب')+
  '</div></div><div class="opsCard"><h3>المبيعات آخر '+keys.length+' شهور</h3><div class="bars">'+
    (keys.length?keys.map(k=>{ const d2=new Date(k+'-01T00:00:00'); const lab=isNaN(d2)?k:d2.toLocaleDateString('ar-EG',{month:'short'}); return '<div class="bar" style="height:'+Math.max(4,Math.round(months[k]/max*100))+'%" title="'+k+'"><span>'+lab+'</span></div>'; }).join(''):'<div style="color:#b9a8d8">مفيش بيانات كفاية</div>')+
  '</div><div style="height:20px"></div></div><div class="opsCard"><h3>توزيع المراحل</h3><div class="opsList">'+
    Object.entries(stages).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="oi"><div>'+esc(k)+'</div><b>'+v+'</b></div>').join('')+'</div></div>'+
  '<div class="opsCard"><h3>أكثر الأقمشة</h3><div class="opsList">'+(topF.length?topF.map(([k,v])=>'<div class="oi"><div>'+esc(k)+'</div><b>'+v+'</b></div>').join(''):'<div class="oi">مفيش</div>')+'</div></div>'+
  '<div class="opsCard"><h3>أفضل الزبائن</h3><div class="opsList">'+(topC.length?topC.map(x=>'<div class="oi"><div>'+esc(x.n)+'</div><b>'+fmt(x.v)+'</b></div>').join(''):'<div class="oi">مفيش</div>')+'</div></div>';
}
/* ---------- 💰 متأخرات ---------- */
function viewArrears(b){
  const os=ORD().filter(o=>rem(o)>0).sort((a,b)=>daysLate(b)-daysLate(a));
  const sum=os.reduce((s,o)=>s+rem(o),0);
  b.innerHTML='<div class="opsCard"><h3>إجمالي المتأخرات: '+fmt(sum)+' ر.س — '+os.length+' طلب</h3><div class="opsList" id="arrList"></div></div>';
  const L=$('arrList');
  if(!os.length){ L.innerHTML='<div class="oi">مفيش متأخرات 🎉</div>'; return; }
  os.forEach(o=>{
    const dl=daysLate(o);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(o.cust||'')+'</b>'+(o.code?' <span style="color:#b9a8d8">'+esc(o.code)+'</span>':'')+
      '<small>متبقي '+fmt(rem(o))+' من '+fmt(o.total)+(o.due?(' — استلام '+dstr(o.due)):'')+(dl>0?(' — متأخر '+dl+' يوم'):' — لسه في الميعاد')+'</small></div>';
    const bs=document.createElement('div'); bs.style.display='flex'; bs.style.gap='6px';
    const b1=document.createElement('button'); b1.className='miniBtn'; b1.textContent='📲 تذكير'; b1.onclick=()=>waSend(o,'pay');
    const b2=document.createElement('button'); b2.className='miniBtn pri'; b2.textContent='✓ سدّد';
    b2.onclick=()=>{ if(!confirm('تسجيل سداد كامل المتبقي ('+fmt(rem(o))+')؟')) return; const l=ORD(); const i=l.findIndex(x=>x.id===o.id); if(i<0) return; l[i]=Object.assign({},l[i],{paid:l[i].total||0,updatedAt:new Date().toISOString()}); saveOrders(l); openOps('arrears'); tst('تم تسجيل السداد ✅'); };
    bs.appendChild(b1);
    const s0=sess(); if(s0.role==='manager'||s0.role==='employee') bs.appendChild(b2);
    row.appendChild(bs); L.appendChild(row);
  });
}
/* ---------- 🗂️ السجل ---------- */
function viewAudit(b){
  const all=J(K.audit,[]);
  b.innerHTML='<div class="opsCard"><h3>سجل التعديلات ('+all.length+')</h3>'+
    '<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap"><input id="auQ" placeholder="بحث بالاسم أو النوع" style="flex:1;min-width:120px;padding:8px;border-radius:10px;border:1px solid #ffffff2a;background:#140b26;color:#fff;font-family:Tahoma"><select id="auC" style="padding:8px;border-radius:10px;border:1px solid #ffffff2a;background:#241640;color:#fff;font-family:Tahoma"><option value="">كل الأنواع</option><option>الطلبات</option><option>الزبائن</option><option>التصاميم</option><option>الخام</option><option>الحضور</option><option>الأجور</option><option>نسخة احتياطية</option></select></div>'+
    '<div class="opsList" id="auList"></div></div>';
  const paint=()=>{
    const q=($('auQ').value||'').trim(), c=$('auC').value;
    const rows=all.filter(x=>(!c||x.coll===c)&&(!q||((x.label||'')+(x.u||'')+(x.action||'')+(x.changes||'')).indexOf(q)>=0)).slice(0,150);
    $('auList').innerHTML=rows.length?rows.map(x=>{
      const d=new Date(x.at);
      return '<div class="oi"><div><b>'+esc(x.label||'—')+'</b><small>'+esc(x.coll)+' — '+esc(x.action)+(x.changes?(' — '+esc(x.changes)):'')+'</small><small>'+d.toLocaleDateString('ar-EG')+' '+d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})+' — '+esc(x.u)+' ('+esc((window.ROLE_NAMES&&ROLE_NAMES[x.role])||x.role||'')+')</small></div></div>';
    }).join(''):'<div class="oi">مفيش نتائج</div>';
  };
  $('auQ').oninput=paint; $('auC').onchange=paint; paint();
}
/* ---------- 💾 نسخة احتياطية ---------- */
const BKEYS=['dress-orders','dress-customers','dress-designs','dress-models','dress_audit','dress_fabrics','dress_attendance','dress_rates','dress_staff','dress_meas_hist','dress-code-seq','dress-shop-name','dress_shop_name','dress_shop_wa'];
function viewBackup(b){
  const last=J(K.backup,0);
  b.innerHTML='<div class="opsCard"><h3>نسخة احتياطية من كل البيانات</h3>'+
    '<p style="font-size:13px;color:#b9a8d8;line-height:1.7">آخر نسخة: '+(last?new Date(last).toLocaleString('ar-EG'):'مفيش')+'<br>النسخة بتشمل الطلبات والزبائن والتصاميم والخام والحضور والأجور وسجل التعديلات.</p>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="abtn" id="bkOut" style="flex:1">⬇️ تنزيل نسخة</button><button class="abtn" id="bkIn" style="flex:1">⬆️ استرجاع من ملف</button></div>'+
    '<input type="file" id="bkFile" accept="application/json,.json" style="display:none">'+
    '<p id="bkMsg" style="font-size:12.5px;color:#6ee7b7;margin-top:8px"></p></div>';
  $('bkOut').onclick=()=>{
    const data={app:'taj-al-anaqa',at:new Date().toISOString(),shop:shop(),data:{}};
    BKEYS.forEach(k=>{ const v=localStorage.getItem(k); if(v!=null) data.data[k]=v; });
    const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='taj-backup-'+today()+'.json'; a.click();
    S(K.backup,Date.now()); audit('نسخة احتياطية','تنزيل',today(),'');
    $('bkMsg').textContent='اتنزلت النسخة ✅';
  };
  $('bkIn').onclick=()=>$('bkFile').click();
  $('bkFile').onchange=e=>{
    const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return;
    const fr=new FileReader();
    fr.onload=()=>{
      let j=null; try{ j=JSON.parse(fr.result); }catch(err){ $('bkMsg').textContent='الملف مش نسخة صالحة'; return; }
      if(!j||j.app!=='taj-al-anaqa'||!j.data){ $('bkMsg').textContent='الملف مش نسخة صالحة'; return; }
      if(!confirm('استرجاع نسخة بتاريخ '+(j.at||'')+'؟\nهيستبدل البيانات الحالية على الجهاز.')) return;
      Object.keys(j.data).forEach(k=>{ if(BKEYS.indexOf(k)>=0) localStorage.setItem(k,j.data[k]); });
      audit('نسخة احتياطية','استرجاع',j.at||'', '');
      $('bkMsg').textContent='تم الاسترجاع ✅ — الصفحة هتعيد التحميل';
      setTimeout(()=>location.reload(),900);
    };
    fr.readAsText(f);
  };
}
/* ---------- 🔐 الأمان ---------- */
function viewSec(b){
  const s=sess();
  b.innerHTML='<div class="opsCard"><h3>الدخول الحالي</h3><div class="opsList">'+
    '<div class="oi"><div>المستخدم</div><b>'+esc(s.u||'—')+'</b></div>'+
    '<div class="oi"><div>الدور</div><b>'+esc((window.ROLE_NAMES&&ROLE_NAMES[s.role])||s.role||'—')+'</b></div>'+
    '<div class="oi"><div>الحساب على السيرفر</div><b>'+(s.cloud?'✅ مربوط':'⚠️ محلي')+'</b></div>'+
    '<div class="oi"><div>قفل PIN</div><b>'+((window.__hasPin&&window.__hasPin())?'✅ مفعّل':'❌ مقفول')+'</b></div></div></div>'+
    '<div class="opsCard"><h3>قفل سريع بـ PIN + بصمة</h3>'+
    '<p style="font-size:12.5px;color:#b9a8d8;line-height:1.7">الـPIN بيقفل الشاشة على الجهاز ده بس. الدخول الحقيقي للسيرفر بيفضل بكلمة السر، والـPIN مش بديل عنها لو الجلسة انتهت.</p>'+
    '<div class="form"><label>PIN جديد (٤ لـ٦ أرقام)<input id="pinNew" type="tel" inputmode="numeric" maxlength="6" placeholder="••••"></label>'+
    '<label class="chk"><input id="pinBio" type="checkbox"> تفعيل البصمة كمان (لو الجهاز بيدعمها)</label>'+
    '<div style="display:flex;gap:8px"><button class="abtn" id="pinSave" style="flex:1">حفظ الـPIN</button><button class="abtn" id="pinDel" style="flex:1">إلغاء القفل</button></div></div>'+
    '<p id="pinMsg" style="font-size:12.5px;color:#6ee7b7;margin-top:8px"></p></div>';
  $('pinSave').onclick=async()=>{
    const p=($('pinNew').value||'').trim();
    const r=await window.__setPin(p,$('pinBio').checked);
    $('pinMsg').textContent=r;
    if(r==='تم ✅') audit('الأمان','تفعيل PIN',s.u||'','');
  };
  $('pinDel').onclick=()=>{ window.__clearPin(); $('pinMsg').textContent='اتلغى القفل'; audit('الأمان','إلغاء PIN',s.u||'',''); };
}
/* ---------- 🧵 إدارة الخام ---------- */
function viewFab(b){
  const list=J(K.fab,[]);
  b.innerHTML='<div class="opsCard"><h3>➕ إضافة خام</h3><div class="form"><div class="grid2">'+
    '<label>الاسم<input id="fbName" placeholder="مثال: تل أبيض"></label>'+
    '<label>النوع<input id="fbType" placeholder="تل / دانتيل / بطانة"></label>'+
    '<label>المتر المتاح<input id="fbMeters" type="number" inputmode="decimal" placeholder="20"></label>'+
    '<label>حد التنبيه<input id="fbMin" type="number" inputmode="decimal" placeholder="3"></label>'+
    '<label>سعر المتر<input id="fbPrice" type="number" inputmode="decimal" placeholder="25"></label>'+
    '<label>المورد<input id="fbSup" placeholder="اسم المورد"></label></div>'+
    '<button class="btn save" id="fbAdd" type="button">＋ إضافة</button></div></div>'+
    '<div class="opsCard"><h3>الخام ('+list.length+')</h3><div class="opsList" id="fbList"></div></div>';
  $('fbAdd').onclick=()=>{
    const name=($('fbName').value||'').trim(); if(!name){ tst('اكتب اسم الخام'); return; }
    const l=J(K.fab,[]);
    l.unshift({id:Date.now(),name,type:($('fbType').value||'').trim(),meters:+($('fbMeters').value||0),min:+($('fbMin').value||0),price:+($('fbPrice').value||0),sup:($('fbSup').value||'').trim(),at:new Date().toISOString()});
    S(K.fab,l); audit('الخام','إضافة',name,''); openOps('fab');
  };
  const L=$('fbList');
  if(!list.length){ L.innerHTML='<div class="oi">مفيش خام مسجل</div>'; return; }
  list.forEach(f=>{
    const low=Number(f.meters||0)<=Number(f.min||0);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(f.name)+'</b>'+(low?' <span class="badge warn">تحت الحد</span>':'')+
      '<small>'+esc(f.type||'')+' — '+f.meters+' متر'+(f.price?(' — '+fmt(f.price)+' ر.س/متر'):'')+(f.sup?(' — '+esc(f.sup)):'')+'</small></div>';
    const bs=document.createElement('div'); bs.style.display='flex'; bs.style.gap='6px';
    const m1=document.createElement('button'); m1.className='miniBtn'; m1.textContent='−١'; m1.onclick=()=>addMeters(f.id,-1);
    const m2=document.createElement('button'); m2.className='miniBtn'; m2.textContent='+١'; m2.onclick=()=>addMeters(f.id,1);
    const del=document.createElement('button'); del.className='miniBtn'; del.textContent='حذف'; del.onclick=()=>{ if(!confirm('حذف '+f.name+'؟')) return; S(K.fab,J(K.fab,[]).filter(x=>x.id!==f.id)); audit('الخام','حذف',f.name,''); openOps('fab'); };
    bs.appendChild(m1); bs.appendChild(m2); bs.appendChild(del); row.appendChild(bs); L.appendChild(row);
  });
}
function addMeters(id,d){
  const l=J(K.fab,[]); const i=l.findIndex(x=>x.id===id); if(i<0) return;
  l[i].meters=Math.max(0,Math.round((Number(l[i].meters||0)+d)*100)/100);
  S(K.fab,l); audit('الخام',d>0?'إضافة متر':'صرف متر',l[i].name,String(d));
  openOps('fab');
}
/* ---------- 🕒 الحضور ---------- */
function viewAtt(b){
  const staff=J(K.staff,[]), all=J(K.att,[]);
  const m=new Date().toISOString().slice(0,7);
  b.innerHTML='<div class="opsCard"><h3>➕ إضافة موظف</h3><div class="form"><div class="grid2">'+
    '<label>الاسم<input id="stName" placeholder="اسم الموظف"></label>'+
    '<label>الدور<input id="stRole" placeholder="خياط / فنية قياس"></label></div>'+
    '<button class="btn save" id="stAdd" type="button">＋ إضافة</button></div></div>'+
    '<div class="opsCard"><h3>حضور النهارده — '+new Date().toLocaleDateString('ar-EG')+'</h3><div class="opsList" id="attToday"></div></div>'+
    '<div class="opsCard"><h3>تقرير الشهر ('+m+')</h3><div class="opsList" id="attMonth"></div></div>';
  $('stAdd').onclick=()=>{
    const n=($('stName').value||'').trim(); if(!n){ tst('اكتب اسم الموظف'); return; }
    const l=J(K.staff,[]); l.push({id:Date.now(),name:n,role:($('stRole').value||'').trim()});
    S(K.staff,l); audit('الحضور','إضافة موظف',n,''); openOps('att');
  };
  const T=$('attToday');
  if(!staff.length) T.innerHTML='<div class="oi">مفيش موظفين</div>';
  staff.forEach(s=>{
    const rec=all.find(a=>a.date===today()&&a.sid===s.id);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(s.name)+'</b><small>'+esc(s.role||'')+(rec&&rec.in?(' — حضور '+rec.in):'')+(rec&&rec.out?(' — انصراف '+rec.out):'')+'</small></div>';
    const b1=document.createElement('button'); b1.className='miniBtn pri'; b1.textContent=rec&&rec.in?(rec.out?'تصحيح':'تسجيل انصراف'):'تسجيل حضور';
    b1.onclick=()=>{ markAtt(s.id); openOps('att'); };
    row.appendChild(b1); T.appendChild(row);
  });
  const M=$('attMonth');
  if(!staff.length) M.innerHTML='<div class="oi">—</div>';
  staff.forEach(s=>{
    const recs=all.filter(a=>a.sid===s.id&&a.date.slice(0,7)===m);
    const hours=recs.reduce((sum,a)=>sum+(a.hours||0),0);
    const row=document.createElement('div'); row.className='oi';
    row.innerHTML='<div><b>'+esc(s.name)+'</b><small>'+recs.length+' يوم حضور — '+Math.round(hours*10)/10+' ساعة</small></div><b>'+recs.length+'</b>';
    M.appendChild(row);
  });
}
function markAtt(sid){
  const t=today(), nowT=new Date().toTimeString().slice(0,5);
  const l=J(K.att,[]);
  let rec=l.find(a=>a.date===t&&a.sid===sid);
  if(!rec){ rec={id:Date.now(),date:t,sid,in:nowT,out:'',hours:0}; l.unshift(rec); }
  else if(!rec.out){ rec.out=nowT; const [h1,m1]=rec.in.split(':').map(Number),[h2,m2]=nowT.split(':').map(Number); rec.hours=Math.max(0,(h2*60+m2)-(h1*60+m1))/60; }
  else { rec.out=''; rec.hours=0; }
  S(K.att,l); const st=J(K.staff,[]).find(x=>x.id===sid);
  audit('الحضور',rec.out?'انصراف':'حضور',(st&&st.name)||'',nowT);
}
/* ---------- 💵 أجر بالقطعة ---------- */
const DEFAULT_OPS=[['قص',15],['خياطة',40],['تطريز / شك',25],['تجهيز نهائي',10],['كي',8]];
function rates(){ const r=J(K.rates,null); if(r) return r; const o={}; DEFAULT_OPS.forEach(([k,v])=>o[k]=v); return o; }
function viewWages(b){
  const R=rates(), staff=J(K.staff,[]), os=ORD();
  const m=new Date().toISOString().slice(0,7);
  b.innerHTML='<div class="opsCard"><h3>أسعار العمليات (لكل قطعة)</h3><div class="form" id="rateBox"></div><button class="btn save" id="rateSave" type="button">💾 حفظ الأسعار</button></div>'+
    '<div class="opsCard"><h3>أجور الشهر ('+m+')</h3><div class="opsList" id="wgList"></div></div>'+
    '<div class="opsCard"><h3>تفاصيل العمليات المسجلة</h3><div class="opsList" id="wgDetail"></div></div>';
  const rb=$('rateBox');
  Object.keys(R).forEach(k=>{
    const lab=document.createElement('label'); lab.textContent=k;
    const inp=document.createElement('input'); inp.type='number'; inp.dataset.k=k; inp.value=R[k];
    lab.appendChild(inp); rb.appendChild(lab);
  });
  $('rateSave').onclick=()=>{
    const o={}; rb.querySelectorAll('input').forEach(i=>o[i.dataset.k]=+i.value||0);
    S(K.rates,o); audit('الأجور','تعديل الأسعار','',Object.keys(o).join('، ')); openOps('wages'); tst('تم الحفظ ✅');
  };
  const totals={};
  os.forEach(o=>(o.piece||[]).forEach(p=>{
    if(!p||!p.staff) return;
    const key=p.staff; totals[key]=totals[key]||{n:0,sum:0};
    const r=Number(R[p.op]||0)*Number(p.qty||1);
    totals[key].n++; totals[key].sum+=r;
  }));
  const L=$('wgList');
  const names=Object.keys(totals);
  L.innerHTML=names.length?names.map(n=>'<div class="oi"><div><b>'+esc(n)+'</b><small>'+totals[n].n+' عملية</small></div><b>'+fmt(totals[n].sum)+' ر.س</b></div>').join(''):'<div class="oi">مفيش عمليات مسجلة — سجّلها من فورم الطلب (👷 أجر بالقطعة)</div>';
  const D=$('wgDetail');
  const rows=[];
  os.forEach(o=>(o.piece||[]).forEach(p=>{ if(p&&p.staff) rows.push([o.cust||'',o.code||'',p]); }));
  D.innerHTML=rows.length?rows.slice(0,40).map(([c,code,p])=>'<div class="oi"><div><b>'+esc(p.op)+'</b><small>'+esc(c)+(code?(' — '+esc(code)):'')+' — '+esc(p.staff)+' — عدد '+p.qty+'</small></div><b>'+fmt((R[p.op]||0)*p.qty)+'</b></div>').join(''):'<div class="oi">—</div>';
}
/* ---------- 📐 دليل المقاسات بالصور ---------- */
const MG=[
 ['bust','الصدر','حول أوسع نقطة في الصدر، الشريط أفقي ومستوي على الظهر.'],
 ['waist','الخصر','حول أضيق نقطة في الوسط، من غير ما تشد الشريط.'],
 ['hips','الأرداف','حول أوسع نقطة في الأرداف، على مسافة ١٨–٢٠ سم تحت الخصر.'],
 ['len','الطول','من أعلى الكتف عند الرقبة لحد الطول المطلوب للفستان.'],
 ['shoulder','الكتف','من طرف الكتف لحد طرف الكتف التاني من ورا الرقبة.'],
 ['arm','طول الذراع','من أعلى الكتف لحد الرسغ والدراع مفرود جانبيًا.'],
 ['neck','محيط الرقبة','حول قاعدة الرقبة من غير ما تشد.']
];
function figSvg(active){
  const line=(y,x1,x2)=>'<line x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="#fde68a" stroke-width="3" stroke-dasharray="6 4"/>';
  const marks={
    bust:line(96,52,108), waist:line(120,58,102), hips:line(150,54,106),
    len:'<line x1="96" y1="46" x2="96" y2="220" stroke="#fde68a" stroke-width="3" stroke-dasharray="6 4"/>',
    shoulder:line(52,56,104), arm:'<line x1="112" y1="60" x2="128" y2="150" stroke="#fde68a" stroke-width="3" stroke-dasharray="6 4"/>',
    neck:line(42,78,94)
  };
  const parts=Object.keys(marks).map(k=>'<g opacity="'+(k===active?'1':'.28')+'">'+marks[k]+'</g>').join('');
  return '<svg viewBox="0 0 160 240" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="240" fill="#140b26"/>'+
    '<circle cx="80" cy="30" r="14" fill="#e9d5ff"/><path d="M80 46 L80 60" stroke="#e9d5ff" stroke-width="4"/>'+
    '<path d="M62 60 Q80 52 98 60 L104 100 L96 118 L98 160 L106 215 L84 215 L80 170 L76 215 L54 215 L62 160 L64 118 L56 100 Z" fill="#c4b5fd" opacity=".85"/>'+
    parts+'</svg>';
}
function openGuide(active){
  let g=$('measGuide');
  if(!g){
    g=document.createElement('div'); g.id='measGuide';
    g.innerHTML='<div class="mgWrap"><h3>📐 دليل أخذ المقاسات</h3><div class="mgFig" id="mgFig"></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px" id="mgChips"></div><button class="abtn" id="mgX" style="width:100%;margin-top:10px">✕ إغلاق</button></div>';
    document.body.appendChild(g);
    g.querySelector('#mgX').onclick=()=>g.classList.remove('open');
    g.addEventListener('click',e=>{ if(e.target===g) g.classList.remove('open'); });
  }
  const draw=(a)=>{
    const it=MG.find(x=>x[0]===a)||MG[0];
    g.querySelector('#mgFig').innerHTML=figSvg(it[0])+'<div class="mgTxt"><b>'+it[1]+'</b><br>'+it[2]+'</div>';
    g.querySelector('#mgChips').innerHTML='';
    MG.forEach(x=>{ const b=document.createElement('button'); b.type='button'; b.className='chip'+(x[0]===it[0]?' on':''); b.textContent=x[1]; b.onclick=()=>draw(x[0]); g.querySelector('#mgChips').appendChild(b); });
  };
  draw(active||'bust');
  g.classList.add('open');
}
/* ---------- باركود + كارت الطلب ---------- */
function bcSvg(code){
  try{ const c=document.createElement('canvas'); if(!window.JsBarcode) return ''; JsBarcode(c,code,{format:'CODE128',displayValue:false,margin:0,height:60,width:2}); return '<img class="barcode" src="'+c.toDataURL('image/png')+'" alt="">'; }catch(e){ return ''; }
}
function pdfFromCanvas(cv){
  const jp=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]);
  const jb=new Uint8Array(jp.length); for(let i=0;i<jp.length;i++) jb[i]=jp.charCodeAt(i);
  const pw=595, ph=Math.round(595*cv.height/cv.width);
  const enc=new TextEncoder(), parts=[]; const offs=[]; let len=0;
  const push=u=>{parts.push(u);len+=u.length;}; const ps=s=>push(enc.encode(s));
  ps('%PDF-1.4\n'); const obj=(n,body)=>{offs[n]=len; ps(n+' 0 obj\n'+body+'\nendobj\n');};
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>'); obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
  const cs='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q'; obj(4,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
  offs[5]=len; ps('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+cv.width+' /Height '+cv.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jb.length+' >>\nstream\n'); push(jb); ps('\nendstream\nendobj\n');
  const xr=len; ps('xref\n0 6\n0000000000 65535 f \n'); for(let n=1;n<=5;n++) ps(String(offs[n]).padStart(10,'0')+' 00000 n \n'); ps('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}
function orderCard(o){
  const W=900,H=1270, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H);
  x.fillStyle='#1b1030'; x.fillRect(0,0,W,120);
  x.fillStyle='#fff'; x.font='bold 40px Tahoma'; x.textAlign='right'; x.direction='rtl';
  x.fillText('كارت طلب — '+(shop()||'تاج الأناقة'),W-40,60);
  x.font='24px Tahoma'; x.fillStyle='#d8c8f0'; x.fillText('كود: '+(o.code||'—')+'   |   '+(o.stage||''),W-40,98);
  let y=170; const row=(k,v)=>{ x.textAlign='right'; x.direction='rtl'; x.font='bold 26px Tahoma'; x.fillStyle='#444'; x.fillText(k,W-40,y); x.font='28px Tahoma'; x.fillStyle='#111'; x.textAlign='left'; x.direction='ltr'; x.fillText(String(v==null?'':v),40,y); x.strokeStyle='#e5e7eb'; x.beginPath(); x.moveTo(40,y+12); x.lineTo(W-40,y+12); x.stroke(); y+=54; };
  row('الزبونة',o.cust||'—'); row('الجوال',o.phone||'—'); row('الاستلام',o.due||'—'); row('القماش',o.fabric||'—');
  row('الإجمالي',fmt(o.total)); row('المدفوع',fmt(o.paid)); row('المتبقي',fmt(rem(o)));
  if(o.size&&o.size.meas){ const m=o.size.meas, LN={bust:'صدر',waist:'خصر',hips:'أرداف',len:'طول',shoulder:'كتف',arm:'ذراع',neck:'رقبة'}; row('المقاسات',['bust','waist','hips','len','shoulder','arm','neck'].map(k=>m[k]?(LN[k]+' '+m[k]):'').filter(Boolean).join(' / ')); }
  if(o.size&&o.size.type==='ready'){ row('المقاس',o.size.ready||'—'); }
  if(o.notes){ x.textAlign='right'; x.direction='rtl'; x.font='bold 26px Tahoma'; x.fillStyle='#444'; x.fillText('ملاحظات',W-40,y); y+=36; x.font='24px Tahoma'; x.fillStyle='#111'; const words=String(o.notes).split(/\s+/); let line=''; words.forEach(w=>{ const t=line?line+' '+w:w; if(x.measureText(t).width>W-90){ x.fillText(line,W-40,y); y+=34; line=w; } else line=t; }); if(line){ x.fillText(line,W-40,y); y+=40; } }
  try{ if(window.JsBarcode&&o.code){ const bc=document.createElement('canvas'); JsBarcode(bc,o.code,{format:'CODE128',displayValue:true,fontSize:20,margin:6,height:80,width:2}); const bw=Math.min(600,bc.width); x.drawImage(bc,(W-bw)/2,Math.min(H-260,y+30),bw,bc.height*bw/bc.width); } }catch(e){}
  x.font='20px Tahoma'; x.fillStyle='#6b7280'; x.textAlign='center'; x.direction='rtl'; x.fillText('كارت داخلي — برجاء إحضاره وقت الاستلام',W/2,H-170);
  x.strokeStyle='#111'; x.beginPath(); x.moveTo(60,H-90); x.lineTo(360,H-90); x.stroke();
  x.font='22px Tahoma'; x.fillStyle='#111'; x.textAlign='center'; x.direction='rtl'; x.fillText('توقيع الاستلام',210,H-60);
  return cv;
}
function cardModal(o){
  const cv=orderCard(o);
  let m=$('cardModal');
  if(!m){
    m=document.createElement('div'); m.id='cardModal';
    m.style.cssText='position:fixed;inset:0;background:#000000dd;z-index:430;display:none;flex-direction:column;align-items:center;padding:10px;overflow:auto';
    m.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px"><button class="abtn" id="cdPdf">⬇️ PDF</button><button class="abtn" id="cdImg">🖼️ صورة</button><button class="abtn" id="cdPrint">🖨️ طباعة</button><button class="abtn" id="cdWa" style="background:linear-gradient(135deg,#25d366,#128c7e);color:#fff;border:0">📲 واتساب</button><button class="abtn" id="cdX">✕</button></div><img id="cdPrev" style="max-width:min(100%,520px);background:#fff;border-radius:8px">';
    document.body.appendChild(m);
  }
  m.querySelector('#cdPrev').src=cv.toDataURL('image/jpeg',.85);
  m.querySelector('#cdX').onclick=()=>m.style.display='none';
  m.querySelector('#cdPdf').onclick=()=>{ const b=pdfFromCanvas(cv); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='كارت-طلب-'+(o.code||o.cust||'')+'.pdf'; a.click(); };
  m.querySelector('#cdImg').onclick=()=>{ const a=document.createElement('a'); a.href=cv.toDataURL('image/png'); a.download='كارت-طلب-'+(o.code||o.cust||'')+'.png'; a.click(); };
  m.querySelector('#cdPrint').onclick=()=>{ const w=window.open('','_blank'); w.document.write('<img src="'+cv.toDataURL('image/jpeg',.92)+'" style="width:100%">'); w.document.close(); setTimeout(()=>w.print(),400); };
  m.querySelector('#cdWa').onclick=()=>{ cv.toBlob(b=>{ const f=new File([b],'كارت-طلب.png',{type:'image/png'}); if(navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f],text:'كارت طلب '+(o.cust||'')}).catch(()=>{}); else { const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='كارت-طلب.png'; a.click(); tst('اتنزلت الصورة — ابعتها في واتساب'); } },'image/png'); };
  m.style.display='flex';
}
window.__cardModal=cardModal;
/* ---------- ربط الطلبات ---------- */
const oldExtra=window.ordExtra;
window.ordExtra=function(o,bs){
  if(oldExtra) { try{ oldExtra(o,bs); }catch(e){} }
  const a=document.createElement('button'); a.textContent='📲 تنبيه'; a.onclick=()=>waMenu(o);
  const b=document.createElement('button'); b.textContent='🧾 كارت'; b.onclick=()=>cardModal(o);
  bs.appendChild(a); bs.appendChild(b);
};
/* أجر بالقطعة + استهلاك الخام داخل فورم الطلب */
let pieceDraft=[], metersDraft='';
function pieceHtml(){
  const R=rates(), staff=J(K.staff,[]);
  return '<div id="pieceBox" style="margin-top:10px;border:1px dashed #7c5cff;border-radius:12px;padding:10px">'+
    '<b style="font-size:13.5px">👷 أجر بالقطعة</b>'+
    '<div class="grid2" style="margin-top:6px"><label>العملية<select id="pcOp">'+Object.keys(R).map(k=>'<option>'+k+'</option>').join('')+'</select></label>'+
    '<label>الموظف<select id="pcStaff">'+(staff.length?staff.map(s=>'<option value="'+esc(s.name)+'">'+esc(s.name)+'</option>').join(''):'<option value="">— ضيف موظفين من تبويب الحضور —</option>')+'</select></label>'+
    '<label>العدد<input id="pcQty" type="number" inputmode="numeric" value="1"></label>'+
    '<label>استهلاك القماش (متر)<input id="pcMeters" type="number" inputmode="decimal" placeholder="0"></label></div>'+
    '<button type="button" class="abtn" id="pcAdd" style="width:100%;margin-top:6px">＋ إضافة عملية</button>'+
    '<div id="pcList" class="opsList" style="margin-top:6px"></div></div>';
}
function paintPiece(){
  const L=$('pcList'); if(!L) return;
  L.innerHTML=pieceDraft.length?pieceDraft.map((p,i)=>'<div class="oi"><div><b>'+esc(p.op)+'</b><small>'+esc(p.staff)+' — عدد '+p.qty+'</small></div><button type="button" class="miniBtn" data-i="'+i+'">حذف</button></div>').join(''):'<div class="oi" style="color:#b9a8d8">مفيش عمليات</div>';
  L.querySelectorAll('button').forEach(b=>b.onclick=()=>{ pieceDraft.splice(+b.dataset.i,1); paintPiece(); });
}
function initPiece(){
  const form=$('orderForm'); if(!form||$('pieceBox')) return;
  const anchor=$('oNotes')&&$('oNotes').closest('label');
  if(!anchor) return;
  const d=document.createElement('div'); d.innerHTML=pieceHtml();
  anchor.parentNode.insertBefore(d.firstChild,anchor.nextSibling);
  $('pcAdd').onclick=()=>{
    const op=$('pcOp').value, st=$('pcStaff').value, q=+($('pcQty').value||1);
    if(!st){ tst('ضيف موظفين الأول من تبويب الحضور'); return; }
    pieceDraft.push({op,staff:st,qty:q}); metersDraft=$('pcMeters').value||metersDraft; paintPiece();
  };
  paintPiece();
}
function loadPieceFor(id){
  const o=ORD().find(x=>x.id===id);
  pieceDraft=(o&&o.piece)?o.piece.slice():[];
  metersDraft=(o&&o.meters)||'';
  if($('pcMeters')) $('pcMeters').value=metersDraft||'';
  paintPiece();
}
function afterSave(){
  const id=window.editingOrderId;
  const l=ORD();
  const o=id?l.find(x=>x.id===id):l[0];
  if(!o) return;
  const meters=parseFloat(($('pcMeters')||{}).value||0)||0;
  const changed = (JSON.stringify(o.piece||[])!==JSON.stringify(pieceDraft)) || (meters!==(o.meters||0));
  if(!changed) return;
  const i=l.findIndex(x=>x.id===o.id); if(i<0) return;
  l[i]=Object.assign({},l[i],{piece:pieceDraft.slice(),meters,updatedAt:new Date().toISOString()});
  saveOrders(l);
  if(meters>0){ audit('الطلبات','استهلاك خام',(o.cust||'')+' — '+meters+' متر',''); }
  if(window.renderOrders) renderOrders();
}
function hookForm(){
  const form=$('orderForm'); if(!form||form._opsHook) return;
  form._opsHook=1;
  const obs=new MutationObserver(()=>{ if(form.style.display==='block'){ initPiece(); loadPieceFor(window.editingOrderId); } });
  obs.observe(form,{attributes:true,attributeFilter:['style']});
  const sb=$('saveOrderBtn');
  if(sb){ sb.addEventListener('click',()=>setTimeout(afterSave,80)); }
}
/* ---------- ملف العميل ---------- */
const oldCust=window.custExtra;
window.custExtra=function(cu,d,ds){
  if(oldCust){ try{ oldCust(cu,d,ds); }catch(e){} }
  const b=document.createElement('button'); b.type='button'; b.className='cdBtn'; b.textContent='📄 الملف';
  b.onclick=()=>custProfile(cu);
  d.querySelector('.si').appendChild(b);
};
function custProfile(cu){
  const os=ORD().filter(o=>(o.cust||'').trim()===cu.name);
  const hist=J(K.hist,{})[cu.id]||[];
  let m=$('custProfile');
  if(!m){ m=document.createElement('div'); m.id='custProfile'; m.style.cssText='position:fixed;inset:0;background:#160d26f7;z-index:140;display:none;overflow-y:auto;padding:16px'; document.body.appendChild(m); }
  const mk=(k,v)=>v?('<div class="oi"><div>'+k+'</div><b>'+esc(v)+'</b></div>'):'';
  m.innerHTML='<div id="drawerHead"><h2>👤 '+esc(cu.name)+'</h2><button class="hbtn" id="cpX">✕</button></div>'+
    '<div class="opsCard"><h3>المقاسات الحالية</h3><div class="opsList">'+
      mk('الصدر',cu.bust)+mk('الخصر',cu.waist)+mk('الأرداف',cu.hips)+mk('الطول',cu.len)+mk('الكتف',cu.shoulder)+mk('الذراع',cu.arm)+mk('الرقبة',cu.neck)+
    '</div></div>'+
    '<div class="opsCard"><h3>الطلبات ('+os.length+')</h3><div class="opsList">'+(os.length?os.map(o=>'<div class="oi"><div><b>'+esc(o.code||'—')+'</b><small>'+esc(o.stage||'')+' — '+fmt(o.total)+' ر.س — متبقي '+fmt(rem(o))+'</small></div></div>').join(''):'<div class="oi">مفيش طلبات</div>')+'</div></div>'+
    '<div class="opsCard"><h3>تاريخ المقاسات</h3><div class="opsList">'+(hist.length?hist.map(h=>{ const d2=new Date(h.at); return '<div class="oi"><div><b>'+d2.toLocaleDateString('ar-EG')+'</b><small>'+Object.keys(h.m).filter(k=>h.m[k]).map(k=>k+' '+h.m[k]).join(' / ')+'</small></div></div>'; }).join(''):'<div class="oi">مفيش سجل</div>')+'</div></div>'+
    '<div class="opsCard"><h3>ملاحظات</h3><p style="font-size:13px;color:#d8c8f0">'+esc(cu.notes||'—')+'</p></div>';
  m.querySelector('#cpX').onclick=()=>m.style.display='none';
  m.style.display='block'; m.scrollTop=0;
}
/* ---------- أوفلاين ---------- */
function offlineBar(){
  let e=$('onlineBar');
  if(!e){ e=document.createElement('div'); e.id='onlineBar'; e.className='onlineBar'; e.textContent='📴 مفيش نت — كل الشغل بيتحفظ على الجهاز وهيتزامن أول ما النت يرجع'; document.body.insertBefore(e,document.body.firstChild); }
  const paint=()=>{ e.classList.toggle('on',!navigator.onLine); };
  window.addEventListener('online',paint); window.addEventListener('offline',paint); paint();
}
/* ---------- أزرار الشريط ---------- */
function nav(){
  const hb=document.querySelector('.hbtns'); if(!hb||$('opsBtn')) return;
  const b=document.createElement('button'); b.id='opsBtn'; b.className='hbtn'; b.textContent='☀️ النهارده';
  b.onclick=()=>openOps('today');
  const first=hb.querySelector('#ordersBtn');
  if(first) hb.insertBefore(b,first); else hb.appendChild(b);
}
window.__opsApply=function(){
  const b=$('opsBtn'); if(b) b.style.display=(window.can&&window.can('dashboard'))?'':'none';
  initPiece(); hookForm();
  if($('opsDrawer')&&$('opsDrawer').classList.contains('open')) paintTabs();
};
/* زر دليل المقاسات */
function guideBtn(){
  const sec=$('custSec'); if(!sec||$('mgBtn')) return;
  const b=document.createElement('button'); b.id='mgBtn'; b.type='button'; b.className='btn fabimg'; b.textContent='📐 دليل أخذ المقاسات بالصور';
  b.onclick=()=>openGuide('bust');
  const anchor=$('cmBtn');
  if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(b,anchor.nextSibling);
}
function boot(){
  try{ nav(); guideBtn(); offlineBar(); hookForm(); }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
setTimeout(boot,900); setTimeout(boot,2200);
})();
