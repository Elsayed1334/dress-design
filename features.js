/* ميزات إضافية: صورة الموديل بدل المنيكان + تبديل + تكبير، فلتر الطلبات، رسالة جاهز، سجل الزبونة */
(function(){
const $=id=>document.getElementById(id);
/* ---- صورة الموديل المختار من المكتبة ---- */
const card=$('previewCard');
const rv=document.createElement('div'); rv.id='refView'; rv.innerHTML='<img alt="">'; card.insertBefore(rv,$('dressView').nextSibling);
const rb=document.createElement('div'); rb.id='refBar'; rb.innerHTML='<button type="button" id="refSwap" class="hbtn">🔄 تبديل</button><span id="refLbl"></span>'; card.appendChild(rb);
function syncRef(){
  const on=!!(st&&st._ref&&st._refOn!==false), has=!!(st&&st._ref);
  card.classList.toggle('refon',on); rb.style.display=has?'flex':'none';
  if(has){ rv.querySelector('img').src='models/'+st._ref+'.jpg'; $('refLbl').textContent=on?'بتشوفي: صورة الموديل المختار':'بتشوفي: المنيكان'; }
}
$('refSwap').onclick=()=>{ st._refOn=!(st._refOn!==false); syncRef(); };
new MutationObserver(syncRef).observe($('dressView'),{childList:true});
syncRef();
const oldComp=window.cmComposite;
window.cmComposite=async function(){
  if(st&&st._ref&&st._refOn!==false){
    const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='models/'+st._ref+'.jpg';});
    if(im){ const c=document.createElement('canvas'); c.width=800; c.height=1600; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,800,1600);
      const s=Math.min(800/im.width,1600/im.height); const w=im.width*s,h=im.height*s; x.drawImage(im,(800-w)/2,(1600-h)/2,w,h); return c; }
  }
  return oldComp.apply(this,arguments);
};
/* ---- تكبير الصورة ---- */
const lb=document.createElement('div'); lb.id='lightbox'; lb.innerHTML='<div id="lbBox"><img id="lbImg" alt=""><div id="lbCap"></div><div id="lbBtns"><button type="button" id="lbPick" class="btn save">✅ اختيار الموديل</button><button type="button" id="lbX" class="hbtn">✕ إغلاق</button></div></div>';
document.body.appendChild(lb);
let lbCard=null;
function openLb(src,cap,cardEl){ lbCard=cardEl||null; $('lbImg').src=src; $('lbCap').textContent=cap||''; $('lbPick').style.display=cardEl?'':'none'; lb.classList.add('open'); }
function closeLb(){ lb.classList.remove('open'); }
$('lbX').onclick=closeLb; lb.addEventListener('click',e=>{ if(e.target===lb) closeLb(); });
$('lbPick').onclick=()=>{ const c=lbCard; closeLb(); if(c) c.click(); };
document.addEventListener('click',e=>{
  const im=e.target.closest&&e.target.closest('.pphoto img');
  if(im){ e.stopPropagation(); e.preventDefault(); openLb(im.src,im.alt,im.closest('.preset')); return; }
  if(e.target.closest&&e.target.closest('#refView img')){ openLb(e.target.src,'',null); }
},true);
/* ---- الطلبات: فلتر الحالة ---- */
window.ordFilter='all';
window.ordGroup=o=>o.stage==='تم التسليم'?'delivered':(o.stage==='جاهز للتسليم'?'ready':'wip');
window.ordMatch=o=>window.ordFilter==='all'||window.ordGroup(o)===window.ordFilter;
const fb=document.createElement('div'); fb.id='ordFilters'; fb.className='chips';
fb.innerHTML='<button class="chip on" data-f="all">الكل</button><button class="chip" data-f="wip">قيد التنفيذ</button><button class="chip" data-f="ready">جاهز</button><button class="chip" data-f="delivered">اتسلّم</button>';
$('ordersList').parentNode.insertBefore(fb,$('ordersList'));
fb.onclick=e=>{ const b=e.target.closest('.chip'); if(!b) return; window.ordFilter=b.dataset.f; [...fb.children].forEach(x=>x.classList.toggle('on',x===b)); renderOrders(); };
function waNum(p){ let d=String(p||'').replace(/[^\d+]/g,''); if(d.startsWith('+')) return d.slice(1); if(d.startsWith('00')) return d.slice(2); if(d.startsWith('0')) return '966'+d.slice(1); return d; }
window.ordExtra=function(o,bs){
  const b=document.createElement('button'); b.textContent='📲 جاهز'; b.title='رسالة واتساب جاهزة للزبونة';
  b.onclick=()=>{ if(!o.phone){ toast('مفيش رقم جوال للطلب ده. اضغط تعديل وأضف الرقم'); return; }
    const rem=(o.total||0)-(o.paid||0); const sh=shopName();
    const t='أهلاً '+(o.cust||'')+' 🌸\nفستانك'+(o.code?(' (كود '+o.code+')'):'')+' جاهز للاستلام ✅'+(rem>0?('\nالمتبقي: '+fmt(rem)+' ريال'):'')+'\nنسعد بزيارتك'+(sh?(' — '+sh):'');
    window.open('https://wa.me/'+waNum(o.phone)+'?text='+encodeURIComponent(t),'_blank'); };
  bs.appendChild(b);
  const sv=o.code?getSaved().find(x=>x.code===o.code):null;
  const ob=document.createElement('button'); ob.textContent='🧷 فتح التصميم'; ob.title='فتح التصميم بكود الموديل لإدخال المقاسات';
  ob.onclick=()=>{ if(!sv){ toast('مفيش تصميم محفوظ بالكود ده على الجهاز ده. افتحي لينك التصميم'); return; } window.openSaved(sv); };
  bs.appendChild(ob);
};
/* ---- سجل الزبونة: تصاميمها بضغطة ---- */
window.openSaved=function(it){ st=Object.assign(loadDefault(),it.st); st._code=it.code||null; editId=it.id; syncEditBar(); setCust(it.cust||{}); setPrice(it.price); showFabThumb(); [...document.querySelectorAll('#modeOpts .opt')].forEach(x=>x.classList.toggle('on',x.dataset.mode===st.mode)); buildControls(); render(); $('custDrawer').classList.remove('open'); $('ordersDrawer').classList.remove('open'); window.scrollTo({top:0,behavior:'smooth'}); toast('تم فتح التصميم '+(it.code||'')); };
window.custExtra=function(cu,d,ds){
  const ords=getOrders().filter(o=>(o.cust||'').trim()===(cu.name||'').trim());
  const w=document.createElement('div'); w.className='custDesigns';
  ds.forEach(x=>{ const b=document.createElement('button'); b.type='button'; b.className='cdBtn'; b.innerHTML=(x.thumb?'<img src="'+x.thumb+'">':'')+'<span>'+(x.code||'تصميم')+'</span>'; b.onclick=()=>window.openSaved(x); w.appendChild(b); });
  if(ords.length){ const s=document.createElement('div'); s.className='sd'; s.textContent='الطلبات: '+ords.map(o=>(o.code||'—')+' ('+o.stage+')').join('، '); w.appendChild(s); }
  d.querySelector('.si').appendChild(w);
};
})();
/* ---- إرسال المقاسات للمحل ---- */
(function(){
const $=id=>document.getElementById(id);
const b=document.createElement('button'); b.type='button'; b.className='abtn'; b.style.cssText='width:100%;margin-bottom:10px'; b.textContent='📲 ابعتي المقاسات للمحل (واتساب)';
const lab=$('mTech').closest('label'); lab.parentNode.insertBefore(b,lab.nextSibling);
b.onclick=()=>{ const c=custInfo(); const code=st._code||'';
  const L=[['الصدر',c.bust],['الخصر',c.waist],['الأرداف',c.hips],['الطول',c.len],['الكتف',c.shoulder],['طول الذراع',c.arm],['محيط الرقبة',c.neck]].filter(r=>r[1]).map(r=>r[0]+': '+r[1]+' سم');
  if(!L.length){ toast('اكتبي المقاسات الأول'); return; }
  const t='📏 مقاسات'+(code?(' الموديل '+code):'')+(c.name?('\nالزبونة: '+c.name):'')+'\n'+L.join('\n')+(c.tech?('\nفنية القياس: '+c.tech):'');
  const n=($('shopWa').value||'').replace(/\D/g,''); window.open('https://wa.me/'+n+'?text='+encodeURIComponent(t),'_blank'); };
})();
