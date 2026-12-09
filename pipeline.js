/* مسار الطلب: المصمم -> (خارجية: المصمم نفسه | داخلية: فنية القياس) -> طباعة وقص فاتورة */
(function(){
const $=id=>document.getElementById(id);
const norm=v=>{let d=String(v||'').replace(/\D/g,''); if(d.startsWith('00')) d=d.slice(2); else if(d.startsWith('0')) d='966'+d.slice(1); return d;};
const DEF={dress_wa_designer:'966509384995', dress_wa_tech:'966598646606'};
function bind(id,key){ const e=$(id); e.value=localStorage.getItem(key)||DEF[key]; e.onchange=()=>{ e.value=norm(e.value); localStorage.setItem(key,e.value); }; }
bind('waDesigner','dress_wa_designer'); bind('waTech','dress_wa_tech');
const waD=()=>norm(localStorage.getItem('dress_wa_designer')||DEF.dress_wa_designer), waT=()=>norm(localStorage.getItem('dress_wa_tech')||DEF.dress_wa_tech);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sess(){ return AUTH.session()||{}; }
const role=()=>sess().role;
/* ---- إشعار صغير بأزرار ---- */
const note=document.createElement('div'); note.id='pipeNote'; document.body.appendChild(note);
function showNote(text,btns){ note.innerHTML='<div class="pt"></div><div class="pb"></div>'; note.firstChild.textContent=text; const pb=note.lastChild;
  btns.concat([['إغلاق',()=>{}]]).forEach(([t,fn])=>{ const b=document.createElement('button'); b.type='button'; b.className='hbtn'; b.textContent=t; b.onclick=()=>{ fn(); note.classList.remove('open'); }; pb.appendChild(b); });
  note.classList.add('open'); }
/* ---- 1) المصمم يبدأ الطلب: مقاسات خارجية أو داخلية ---- */
async function photoOf(){
  try{ const cv=await window.cmComposite(); const c=document.createElement('canvas'); c.width=420; c.height=840; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,420,840); x.drawImage(cv,0,0,420,840); return c.toDataURL('image/jpeg',0.72); }catch(e){ return ''; }
}
async function startOrder(kind,btn){
  const c=custInfo();
  if(!c.name){ toast('اكتب اسم الزبونة الأول'); return; }
  const p=priceInfo();
  if(!p.entered){ toast('اكتب السعر في قسم حساب السعر الأول قبل القياسات'); window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}); return; }
  btn.disabled=true;
  try{
    await saveDesign();
    const code=st._code;
    const list=getOrders(); let o=list.find(x=>x.code===code && x.ms);
    if(o && o.ms==='waiting' && o.mtype===kind){ toast(kind==='int'?('الموديل '+code+' مبعوت بالفعل وبانتظار القياس'):'الموديل '+code+' مفتوح بالفعل للقياس الخارجي'); if(kind==='ext'){ openId=o.id; dr.classList.add('open'); sig=''; refresh(true); } btn.disabled=false; return; }
    const photo=await photoOf();
    const base={cust:c.name, code, phone:c.phone, notes:c.notes, occ:c.occ, due:c.date, summary:summaryText(), photo, total:p.suggested, mtype:kind, stage:'بانتظار القياس', ms:'waiting', meas:null, sentBy:sess().u||'', sentAt:new Date().toISOString(), seen:false, msBy:'', msAt:'', ack:false, updatedAt:new Date().toISOString()};
    if(o){ Object.assign(o,base); }
    else { list.unshift(Object.assign({id:Date.now(), fabric:'', paid:0, size:null, checked:{done:false,date:''}, fitting:{done:false,date:''}, alter:{done:false,fault:'shop',inv:''}}, base)); }
    saveOrders(list);
    if(kind==='int'){
      toast('تم إرسال الموديل '+code+' لفنية القياس ✅');
      showNote('اتبعت الموديل '+code+' لفنية القياس ('+c.name+'). تحب تبلغها على واتساب؟',[['📲 واتساب فنية القياس',()=>window.open('https://wa.me/'+waT()+'?text='+encodeURIComponent('📏 في موديل جديد للقياس\nالزبونة: '+c.name+'\nكود الموديل: '+code+'\nافتحي التطبيق > القياس وأدخلي المقاسات'),'_blank')]]);
      sig=''; refresh(true);
    }else{
      toast('الموديل '+code+' جاهز — أدخل المقاسات بنفسك');
      openId=(o||list[0]).id; dr.classList.add('open'); sig=''; refresh(true);
      setTimeout(()=>{ const card=document.querySelector('#measList .msCard'); if(card) card.scrollIntoView({behavior:'smooth'}); },350);
    }
  }catch(e){ toast('تعذر الإرسال'); }
  btn.disabled=false;
}
$('sendMeasBtn').onclick=()=>startOrder('int',$('sendMeasBtn'));
$('sendExtBtn').onclick=()=>startOrder('ext',$('sendExtBtn'));
/* ---- 2) شاشة القياس (فنية القياس + المصمم للخارجية) ---- */
const dr=document.createElement('div'); dr.id='measDrawer';
dr.innerHTML='<div id="drawerHead"><h2>📏 طلبات القياس</h2><span><button id="measLogout" class="hbtn">🚪 خروج</button> <button id="measClose" class="hbtn">✕</button></span></div><div id="measList"></div>';
document.body.appendChild(dr);
$('measClose').onclick=()=>dr.classList.remove('open');
$('measLogout').onclick=()=>$('logoutBtn').click();
$('measBtn').onclick=()=>{ sig=''; refresh(true); dr.classList.add('open'); };
let sig='', openId=null;
function mkForm(o,card){
  const f=document.createElement('div'); f.className='measForm';
  const m=o.meas||{};
  f.innerHTML='<label>اسم مَن أخذ المقاس<input class="mtName" placeholder="الاسم"></label>';
  f.querySelector('.mtName').value=o.msBy||sess().u||'';
  MEAS_GROUPS.forEach(g=>{ const h=document.createElement('h4'); h.textContent=g[0]; f.appendChild(h); const gr=document.createElement('div'); gr.className='grid2';
    g[1].forEach(k=>{ const l=document.createElement('label'); l.innerHTML='<span></span><small></small><input type="number" inputmode="decimal" step="any">'; l.children[0].textContent=k[1]+' (سم)'; l.children[1].textContent=k[2]; const i=l.querySelector('input'); i.dataset.k=k[0]; i.value=m[k[0]]||''; gr.appendChild(l); });
    f.appendChild(gr); });
  const sv=document.createElement('button'); sv.type='button'; sv.className='btn save'; sv.style.cssText='width:100%;margin-top:12px'; sv.textContent=o.ms==='done'?'💾 تحديث المقاسات':'✅ تم أخذ المقاسات';
  sv.onclick=()=>{
    const meas={}; let n=0; f.querySelectorAll('input[data-k]').forEach(i=>{ if(i.value!==''){ meas[i.dataset.k]=i.value; n++; } });
    if(!n){ toast('اكتبي مقاس واحد على الأقل'); return; }
    const who=f.querySelector('.mtName').value.trim();
    const list=getOrders(); const x=list.find(y=>y.id===o.id); if(!x) return;
    x.meas=meas; x.ms='done'; x.stage='تم أخذ المقاسات'; x.msBy=who; x.msAt=new Date().toISOString(); x.ack=false; x.seen=true; x.updatedAt=x.msAt; saveOrders(list);
    const sd=getSaved(); const it=sd.find(y=>y.code===x.code);
    if(it){ it.cust=Object.assign({},it.cust,meas,{tech:who}); setSaved(sd); }
    try{ upsertCustomer(Object.assign({name:x.cust},meas)); }catch(e){}
    toast('تم حفظ المقاسات ✅');
    openId=null; sig=''; refresh(true);
    if(x.mtype!=='ext') showNote('اتحفظت مقاسات '+x.cust+' ('+x.code+'). تبلغي المصمم على واتساب؟',[['📲 واتساب المصمم',()=>window.open('https://wa.me/'+waD()+'?text='+encodeURIComponent('✅ تم أخذ المقاسات\nالزبونة: '+x.cust+'\nكود الموديل: '+x.code+(who?('\nفنية القياس: '+who):'')+'\nتقدر تطبع ورقة الموديل'),'_blank')]]);
    else showNote('اتحفظت المقاسات. اطبع ورقة الموديل وادها للزبونة لقص الفاتورة.',[['🧷 فتح التصميم للطباعة',()=>openForPrint(x)]]);
  };
  f.appendChild(sv); return f;
}
function openForPrint(o){
  const sd=getSaved(); const sv=sd.find(x=>x.code===o.code);
  if(!sv){ toast('التصميم مش محفوظ على الجهاز ده. افتح لينكه'); return; }
  if(o.meas){ sv.cust=Object.assign({},sv.cust,o.meas,{tech:o.msBy||sv.cust.tech}); setSaved(sd); try{ upsertCustomer(Object.assign({name:o.cust},o.meas)); }catch(e){} }
  window.openSaved(sv); window.scrollTo({top:0,behavior:'smooth'});
  showNote('التصميم اتفتح. اطبع ورقة الموديل من زر «ورقة التصميم الكاملة» وادها للزبونة لقص الفاتورة 🧾',[['🖨️ ورقة التصميم',()=>{ $('sheetBtn').click(); }]]);
}
function renderMeas(){
  const el=$('measList'); const techView=role()==='tech';
  const all=getOrders().filter(o=>o.ms && (!techView || o.mtype!=='ext'));
  const w=all.filter(o=>o.ms==='waiting'), dn=all.filter(o=>o.ms==='done');
  el.innerHTML='';
  const sec=(t,l)=>{ const h=document.createElement('h3'); h.className='msH'; h.textContent=t+' ('+l.length+')'; el.appendChild(h);
    if(!l.length){ const p=document.createElement('p'); p.className='msE'; p.textContent=t==='بانتظار القياس'?'مفيش طلبات بانتظار القياس':'لسه محدش اتقاس'; el.appendChild(p); }
    l.forEach(o=>{ const d=document.createElement('div'); d.className='sitem msCard';
      const top=document.createElement('div'); top.className='msTop';
      if(o.photo){ const im=document.createElement('img'); im.src=o.photo; im.alt='الموديل'; im.onclick=()=>window.openLb(o.photo,(o.cust||'')+' '+(o.code||''),null); top.appendChild(im); }
      const inf=document.createElement('div'); inf.className='msInf'; inf.innerHTML='<div class="sn"></div><div class="sd"></div>';
      inf.children[0].textContent=(o.ms==='waiting'&&!o.seen?'🆕 ':'')+(o.mtype==='ext'?'📏 خارجية — ':'📨 ')+'📋 '+(o.cust||'')+' — 🧷 '+(o.code||'');
      inf.children[1].textContent=[o.occ&&('المناسبة: '+o.occ), o.due&&('التسليم: '+o.due), (o.total?('السعر: '+fmt(o.total)+' ريال'):''), o.summary].filter(Boolean).join(' — ')+(o.notes?(' — 📝 '+o.notes):'');
      top.appendChild(inf); d.appendChild(top);
      const tb=document.createElement('button'); tb.type='button'; tb.className='abtn'; tb.style.width='100%'; tb.textContent=openId===o.id?'إخفاء المقاسات':(o.ms==='done'?'✏️ تعديل المقاسات':'📏 إدخال المقاسات');
      tb.onclick=()=>{ openId=openId===o.id?null:o.id; sig=''; renderMeas(); };
      d.appendChild(tb); if(openId===o.id) d.appendChild(mkForm(o,d));
      el.appendChild(d); }); };
  if(w.some(o=>!o.seen)){ const nb=document.createElement('div'); nb.className='msNew'; nb.textContent='🔔 عندك '+w.filter(o=>!o.seen).length+' طلب قياس جديد'; el.insertBefore(nb,el.firstChild); }
  sec('بانتظار القياس',w); sec('تم أخذ المقاسات',dn);
  if(w.some(o=>!o.seen)){ setTimeout(()=>{ const ls=getOrders(); ls.forEach(o=>{ if(o.ms==='waiting') o.seen=true; }); saveOrders(ls); },3000); }
}
/* ---- 3) إشعار المصمم ---- */
const bn=document.createElement('div'); bn.id='msBanner'; $('previewCard').parentNode.insertBefore(bn,$('previewCard'));
function renderBanner(){
  bn.innerHTML=''; if(role()!=='manager'&&role()!=='employee'){ bn.style.display='none'; return; }
  const l=getOrders().filter(o=>o.ms==='done'&&!o.ack); bn.style.display=l.length?'block':'none';
  l.forEach(o=>{ const d=document.createElement('div'); d.className='msItem'; const t=document.createElement('div'); t.textContent='📏 تم أخذ مقاسات «'+(o.cust||'')+'» (موديل '+(o.code||'')+')'+(o.msBy?(' بواسطة '+o.msBy):'')+'. اطبع ورقة الموديل وادها للزبونة لقص الفاتورة.';
    const bs=document.createElement('div'); bs.className='pb';
    const op=document.createElement('button'); op.type='button'; op.className='hbtn'; op.textContent='🧷 فتح التصميم للطباعة';
    op.onclick=()=>openForPrint(o);
    const ok=document.createElement('button'); ok.type='button'; ok.className='hbtn'; ok.textContent='تمام ✓';
    ok.onclick=()=>{ const ls=getOrders(); const x=ls.find(y=>y.id===o.id); if(x){ x.ack=true; saveOrders(ls); } renderBanner(); };
    bs.appendChild(op); bs.appendChild(ok); d.appendChild(t); d.appendChild(bs); bn.appendChild(d); });
}
function badge(btn,n){ let b=btn.querySelector('.nb'); if(!n){ if(b) b.remove(); return; } if(!b){ b=document.createElement('span'); b.className='nb'; btn.appendChild(b); } b.textContent=n; }
function refresh(force){
  const s=JSON.stringify(getOrders().map(o=>[o.id,o.ms,o.msAt,o.ack]))+(openId||'');
  if(!force&&s===sig) return; sig=s;
  if(dr.classList.contains('open')) renderMeas();
  renderBanner();
  const ls=getOrders(); const r=role();
  badge($('measBtn'), (r==='tech'||r==='manager')?ls.filter(o=>o.ms==='waiting'&&(r!=='tech'||o.mtype!=='ext')).length:0);
  badge($('ordersBtn'), (r==='manager'||r==='employee')?ls.filter(o=>o.ms==='done'&&!o.ack).length:0);
}
window.__pipeRefresh=refresh;
setInterval(()=>refresh(false),4000);
window.addEventListener('storage',()=>refresh(true));
document.addEventListener('visibilitychange',()=>refresh(true));
/* ---- الصلاحيات ---- */
const oldApply=window.applyRole;
function apply(){
  oldApply(); const r=role(); if(!r) return;
  const tech=r==='tech';
  $('measBtn').style.display=(tech||r==='manager')?'':'none';
  $('sendMeasBtn').style.display=(r==='manager'||r==='employee')?'':'none';
  $('sendExtBtn').style.display=(r==='manager'||r==='employee')?'':'none';
  if(tech){ ['ordersBtn','custBtn','savedBtn','empBtn'].forEach(i=>$(i).style.display='none'); $('measClose').style.display='none'; $('measLogout').style.display=''; dr.classList.add('open'); }
  else { $('measClose').style.display=''; $('measLogout').style.display='none'; }
  sig=''; refresh(true);
}
window.applyRole=apply;
if(AUTH.session()) apply();
})();
