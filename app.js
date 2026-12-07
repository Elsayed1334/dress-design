/* مصمم فساتين السهرة — منطق التطبيق */
const SECTIONS = [
  {id:'neck', title:'💎 الياقة (شكل الرقبة)', key:'neck', opts:[
    {v:'sweetheart', t:'قلب', d:'Sweetheart'},{v:'v', t:'حرف V', d:'عميقة أو معتدلة'},
    {v:'scoop', t:'دائرية', d:'Scoop'},{v:'square', t:'مربعة', d:'Square'},
    {v:'offshoulder', t:'أوف شولدر', d:'كتف مكشوف'},{v:'halter', t:'هالتر', d:'حول الرقبة'},
    {v:'oneshoulder', t:'كتف واحد', d:'One shoulder'},{v:'high', t:'عالية', d:'رقبة مغلقة'}]},
  {id:'bodice', title:'👚 الصدر (الكورساج)', key:'bodice', opts:[
    {v:'fitted', t:'ضيق مبطن', d:'كلاسيكي'},{v:'wrap', t:'ملفوف', d:'Wrap'},
    {v:'ruched', t:'مكشكش', d:'Ruched'},{v:'princess', t:'قصّة أميرة', d:'Princess seams'}]},
  {id:'sleeves', title:'💪 الأكمام', key:'sleeves', opts:[
    {v:'none', t:'بدون أكمام'},{v:'cap', t:'كم قصير', d:'Cap'},
    {v:'elbow', t:'نص كم', d:'للمرفق'},{v:'long', t:'طويل ضيق'},
    {v:'bell', t:'كم جرس', d:'Bell'},{v:'puff', t:'كم منفوخ', d:'Puff'}]},
  {id:'waist', title:'📏 قصّة الخصر', key:'waist', opts:[
    {v:'natural', t:'خصر طبيعي'},{v:'empire', t:'إمباير', d:'فصل تحت الصدر'}]},
  {id:'skirt', title:'👗 التنورة', key:'skirt', opts:[
    {v:'aline', t:'A لاين', d:'كلوش هادي'},{v:'ballgown', t:'كلوش كبير', d:'Ball gown'},
    {v:'mermaid', t:'حورية البحر', d:'Mermaid'},{v:'sheath', t:'مستقيمة ضيقة', d:'Sheath'},
    {v:'short', t:'قصيرة', d:'سهرة/كوكتيل'}]},
  {id:'back', title:'🔙 الظهر', key:'back', opts:[
    {v:'closed', t:'مغلق'},{v:'vback', t:'مفتوح V', d:'ظهر حرف V'},
    {v:'scoopback', t:'مفتوح دائري'},{v:'laceback', t:'شفاف دانتيل', d:'Lace back'}]},
  {id:'train', title:'🌊 الذيل', key:'train', opts:[
    {v:'none', t:'بدون ذيل'},{v:'sweep', t:'قصير', d:'Sweep'},
    {v:'chapel', t:'متوسط', d:'Chapel'},{v:'cathedral', t:'طويل ملكي', d:'Cathedral'}]}
];
const EXTRAS = [
  {v:'belt', t:'حزام خصر'},{v:'bow', t:'فيونكة'},{v:'sparkle', t:'ترتر لامع ✨'},{v:'overlay', t:'طبقة تل علوية'}
];
const FABRICS = [
  {v:'satin', t:'ساتان'},{v:'velvet', t:'مخمل (قطيفة)'},{v:'lace', t:'دانتيل'},
  {v:'tulle', t:'تل'},{v:'chiffon', t:'شيفون'},{v:'sequin', t:'ترتر/سيكوين'}
];
const SWATCHES = ['#7b1e3b','#a4133c','#1e3a8a','#0f766e','#166534','#713f12','#b45309','#c08a00','#e8b4b8','#f3e5d8','#475569','#111111'];
const FABRIC_NAMES = {satin:'ساتان',velvet:'مخمل',lace:'دانتيل',tulle:'تل',chiffon:'شيفون',sequin:'ترتر'};

let st = loadDefault();
function loadDefault(){
  return {view:'front', neck:'sweetheart', bodice:'fitted', sleeves:'none', waist:'natural',
    skirt:'aline', back:'closed', train:'none',
    extras:{belt:false,bow:false,sparkle:false,overlay:false}, fabric:'satin', color:'#7b1e3b'};
}

const $ = id => document.getElementById(id);

/* ---------- بناء واجهة الاختيارات ---------- */
function buildControls(){
  const c = $('controls');
  c.innerHTML = '';
  SECTIONS.forEach(sec=>{
    const box = document.createElement('div');
    box.className = 'csec';
    box.innerHTML = `<h2>${sec.title}</h2>`;
    const row = document.createElement('div');
    row.className = 'opts';
    sec.opts.forEach(o=>{
      const b = document.createElement('button');
      b.className = 'opt' + (st[sec.key]===o.v?' on':'');
      b.innerHTML = o.t + (o.d?`<small>${o.d}</small>`:'');
      b.onclick = ()=>{ st[sec.key]=o.v; render(); markOpts(row, b); };
      row.appendChild(b);
    });
    box.appendChild(row);
    c.appendChild(box);
  });
  // الاضافات
  const ex = document.createElement('div');
  ex.className = 'csec';
  ex.innerHTML = '<h2>✨ إضافات</h2>';
  const er = document.createElement('div');
  er.className = 'opts';
  EXTRAS.forEach(o=>{
    const b = document.createElement('button');
    b.className = 'opt' + (st.extras[o.v]?' on':'');
    b.textContent = o.t;
    b.onclick = ()=>{ st.extras[o.v]=!st.extras[o.v]; b.classList.toggle('on'); render(); };
    er.appendChild(b);
  });
  ex.appendChild(er);
  c.appendChild(ex);
  // القماش
  const fr = $('fabricOpts');
  FABRICS.forEach(o=>{
    const b = document.createElement('button');
    b.className = 'opt' + (st.fabric===o.v?' on':'');
    b.textContent = o.t;
    b.onclick = ()=>{ st.fabric=o.v; render(); markOpts(fr, b); };
    fr.appendChild(b);
  });
  const sw = $('swatches');
  SWATCHES.forEach(col=>{
    const d = document.createElement('div');
    d.className = 'sw' + (st.color===col?' on':'');
    d.style.background = col;
    d.onclick = ()=>{ st.color=col; $('customColor').value=col; render(); [...sw.children].forEach(x=>x.classList.remove('on')); d.classList.add('on'); };
    sw.appendChild(d);
  });
  $('customColor').oninput = e=>{ st.color = e.target.value; [...sw.children].forEach(x=>x.classList.remove('on')); render(); };
}
function markOpts(row, btn){ [...row.children].forEach(x=>x.classList.remove('on')); btn.classList.add('on'); }

/* ---------- الرسم ---------- */
function render(){
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  $('dressView').innerHTML = svg;
  $('vFront').classList.toggle('on', st.view==='front');
  $('vBack').classList.toggle('on', st.view==='back');
}
$('vFront').onclick = ()=>{ st.view='front'; render(); };
$('vBack').onclick = ()=>{ st.view='back'; render(); };

/* ---------- بيانات الزبونة ---------- */
function custInfo(){
  return {
    name: $('custName').value.trim(), occ: $('custOcc').value.trim(), date: $('custDate').value,
    bust: $('mBust').value, waist: $('mWaist').value, hips: $('mHips').value, len: $('mLen').value,
    notes: $('custNotes').value.trim()
  };
}
function setCust(c){
  $('custName').value=c.name||''; $('custOcc').value=c.occ||''; $('custDate').value=c.date||'';
  $('mBust').value=c.bust||''; $('mWaist').value=c.waist||''; $('mHips').value=c.hips||'';
  $('mLen').value=c.len||''; $('custNotes').value=c.notes||'';
}
function summaryText(){
  const g = id => { const s = SECTIONS.find(x=>x.key===id); const o = s.opts.find(x=>x.v===st[id]); return o?o.t:''; };
  const ex = EXTRAS.filter(e=>st.extras[e.v]).map(e=>e.t).join('، ') || 'بدون';
  return `الياقة: ${g('neck')} | الصدر: ${g('bodice')} | الأكمام: ${g('sleeves')} | الخصر: ${g('waist')} | التنورة: ${g('skirt')} | الظهر: ${g('back')} | الذيل: ${g('train')} | إضافات: ${ex} | القماش: ${FABRIC_NAMES[st.fabric]}`;
}

/* ---------- التصدير ---------- */
function svgToPng(svgStr, w, h){
  return new Promise((res, rej)=>{
    const img = new Image();
    img.onload = ()=>{
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      cv.toBlob(b=>res({blob:b, canvas:cv}), 'image/png');
    };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  });
}
function downloadBlob(blob, name){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}
function toast(t){ const e=$('toast'); e.textContent=t; e.style.display='block'; clearTimeout(e._t); e._t=setTimeout(()=>e.style.display='none',2600); }

async function exportDressPng(){
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {blob} = await svgToPng(svg, 800, 1600);
  downloadBlob(blob, 'تصميم-الفستان.png');
  toast('تم تصدير صورة الفستان ✅');
}

async function exportCard(){
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {canvas:dc} = await svgToPng(svg, 540, 1080);
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const ctx = cv.getContext('2d');
  const gr = ctx.createLinearGradient(0,0,0,1350);
  gr.addColorStop(0,'#241440'); gr.addColorStop(1,'#160d26');
  ctx.fillStyle = gr; ctx.fillRect(0,0,1080,1350);
  ctx.drawImage(dc, 500, 150, 540, 1080);
  ctx.fillStyle = '#fff'; ctx.direction = 'rtl'; ctx.textAlign = 'right';
  ctx.font = 'bold 44px Tahoma'; ctx.fillText('👗 بطاقة تصميم فستان', 1020, 90);
  const c = custInfo();
  ctx.font = '30px Tahoma';
  let y = 210;
  const line = (t)=>{ if(!t) return; wrapText(ctx, t, 1020, y, 470, 40); y += 48 + (Math.ceil(ctx.measureText(t).width/470)-1)*40; };
  ctx.fillStyle = '#e9d5ff';
  line(c.name ? `👤 الزبونة: ${c.name}` : '');
  line(c.occ ? `🎉 المناسبة: ${c.occ}` : '');
  line(c.date ? `📅 التسليم: ${c.date}` : '');
  const ms = [c.bust&&`صدر ${c.bust}`, c.waist&&`خصر ${c.waist}`, c.hips&&`أرداف ${c.hips}`, c.len&&`طول ${c.len}`].filter(Boolean).join(' | ');
  line(ms ? `📏 المقاسات: ${ms} سم` : '');
  ctx.fillStyle = '#fff';
  line(`🧵 القماش: ${FABRIC_NAMES[st.fabric]} — اللون ${st.color}`);
  ctx.fillStyle = st.color; ctx.fillRect(970, y-8, 50, 50); ctx.strokeStyle='#fff'; ctx.strokeRect(970,y-8,50,50); y += 80;
  ctx.fillStyle = '#e9d5ff';
  line(`✂️ التصميم: ${summaryText()}`);
  if(c.notes){ ctx.fillStyle = '#cbb8ee'; line(`📝 ملاحظات: ${c.notes}`); }
  ctx.fillStyle = '#b9a8d8'; ctx.font = '22px Tahoma';
  ctx.fillText('صُنع بواسطة مصمم فساتين السهرة', 1020, 1310);
  cv.toBlob(b=>{ downloadBlob(b, 'بطاقة-التصميم.png'); toast('تم تصدير بطاقة التصميم ✅'); }, 'image/png');
}
function wrapText(ctx, text, x, y, maxW, lh){
  const words = text.split(' ');
  let line = '', yy = y;
  for(const w of words){
    const test = line ? line+' '+w : w;
    if(ctx.measureText(test).width > maxW && line){ ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = test;
  }
  if(line) ctx.fillText(line, x, yy);
}

async function shareDesign(){
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {blob} = await svgToPng(svg, 800, 1600);
  const c = custInfo();
  const text = `👗 تصميم فستان${c.name?(' — '+c.name):''}\n${summaryText()}\nالقماش: ${FABRIC_NAMES[st.fabric]}${c.notes?('\nملاحظات: '+c.notes):''}`;
  const file = new File([blob], 'تصميم-الفستان.png', {type:'image/png'});
  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file], text}); return; }catch(e){ if(e.name==='AbortError') return; }
  }
  if(navigator.share){ try{ await navigator.share({text}); return; }catch(e){ if(e.name==='AbortError') return; } }
  downloadBlob(blob, 'تصميم-الفستان.png');
  toast('المشاركة غير مدعومة هنا — تم تحميل الصورة');
}

/* ---------- الحفظ ---------- */
const LS_KEY = 'dress-designs';
function getSaved(){ try{ return JSON.parse(localStorage.getItem(LS_KEY))||[]; }catch(e){ return []; } }
async function saveDesign(){
  const list = getSaved();
  const c = custInfo();
  const svg = buildDress(st);
  const {canvas} = await svgToPng(svg, 160, 320);
  const item = {id:Date.now(), at:new Date().toISOString(), st:JSON.parse(JSON.stringify(st)), cust:c,
    thumb: canvas.toDataURL('image/png')};
  list.unshift(item);
  localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0,40)));
  toast('تم حفظ التصميم ✅');
}
function renderSaved(){
  const list = getSaved();
  const el = $('savedList');
  el.innerHTML = list.length ? '' : '<p style="color:#b9a8d8;text-align:center;margin-top:40px">لا توجد تصاميم محفوظة بعد</p>';
  list.forEach(it=>{
    const d = document.createElement('div');
    d.className = 'sitem';
    const dt = new Date(it.at);
    d.innerHTML = `<img src="${it.thumb}"><div class="si"><div class="sn">${it.cust&&it.cust.name?it.cust.name:'تصميم بدون اسم'}</div>
      <div class="sd">${dt.toLocaleDateString('ar-EG')} ${dt.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</div></div>`;
    const bs = document.createElement('div'); bs.className='sb';
    const lb = document.createElement('button'); lb.textContent='فتح'; lb.onclick=()=>{ st=Object.assign(loadDefault(),it.st); setCust(it.cust||{}); buildControls(); render(); $('drawer').classList.remove('open'); toast('تم فتح التصميم'); };
    const db = document.createElement('button'); db.textContent='حذف'; db.onclick=()=>{ localStorage.setItem(LS_KEY, JSON.stringify(getSaved().filter(x=>x.id!==it.id))); renderSaved(); };
    bs.appendChild(lb); bs.appendChild(db); d.appendChild(bs);
    el.appendChild(d);
  });
}
$('savedBtn').onclick = ()=>{ renderSaved(); $('drawer').classList.add('open'); };
$('drawerClose').onclick = ()=>$('drawer').classList.remove('open');
$('saveBtn').onclick = saveDesign;
$('pngBtn').onclick = ()=>exportDressPng().catch(()=>toast('تعذر التصدير'));
$('cardBtn').onclick = ()=>exportCard().catch(()=>toast('تعذر التصدير'));
$('shareBtn').onclick = ()=>shareDesign().catch(()=>toast('تعذرت المشاركة'));

buildControls();
render();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
