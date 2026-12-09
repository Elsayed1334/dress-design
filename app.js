/* تاج الأناقة — منطق التطبيق */
const SECTIONS = [
  {id:'neck', title:'💎 الياقة (شكل الرقبة)', key:'neck', opts:[
    {v:'sweetheart', t:'قلب', d:'Sweetheart'},{v:'v', t:'حرف V', d:'عميقة أو معتدلة'},
    {v:'scoop', t:'دائرية', d:'Scoop'},{v:'square', t:'مربعة', d:'Square'},
    {v:'offshoulder', t:'أوف شولدر', d:'كتف مكشوف'},{v:'halter', t:'هالتر', d:'حول الرقبة'},
    {v:'oneshoulder', t:'كتف واحد', d:'One shoulder'},{v:'high', t:'عالية', d:'رقبة مغلقة'},
    {v:'boat', t:'قاربية واسعة', d:'Boat'},{v:'illusion', t:'شفافة تل', d:'Illusion'}]},
  {id:'bodice', title:'👚 الصدر (الكورساج)', key:'bodice', opts:[
    {v:'fitted', t:'ضيق مبطن', d:'كلاسيكي'},{v:'wrap', t:'ملفوف', d:'Wrap'},
    {v:'ruched', t:'مكشكش', d:'Ruched'},{v:'princess', t:'قصّة أميرة', d:'Princess seams'},
    {v:'corset', t:'كورسيه مربوط', d:'Corset'},{v:'draped', t:'درابيه', d:'Draped'},
    {v:'peplum', t:'بيبلم', d:'Peplum'},{v:'abayaClosed', t:'عباية مغلقة'},{v:'abayaOpen', t:'عباية مفتوحة'}]},
  {id:'sleeves', title:'💪 الأكمام', key:'sleeves', opts:[
    {v:'none', t:'بدون أكمام'},{v:'cap', t:'كم قصير', d:'Cap'},
    {v:'elbow', t:'نص كم', d:'للمرفق'},{v:'long', t:'طويل ضيق'},
    {v:'bell', t:'كم جرس', d:'Bell'},{v:'puff', t:'كم منفوخ', d:'Puff'},
    {v:'flutter', t:'رفرفة', d:'Flutter'},{v:'bishop', t:'واسع بكُمّة', d:'Bishop'},{v:'wide', t:'واسعة (عباية)'}]},
  {id:'waist', title:'📏 قصّة الخصر', key:'waist', opts:[
    {v:'natural', t:'خصر طبيعي'},{v:'empire', t:'إمباير', d:'فصل تحت الصدر'}]},
  {id:'skirt', title:'👗 التنورة', key:'skirt', opts:[
    {v:'aline', t:'A لاين', d:'كلوش هادي'},{v:'ballgown', t:'كلوش كبير', d:'Ball gown'},
    {v:'mermaid', t:'حورية البحر', d:'Mermaid'},{v:'sheath', t:'مستقيمة ضيقة', d:'Sheath'},
    {v:'short', t:'قصيرة', d:'سهرة/كوكتيل'}]},
  {id:'back', title:'🔙 الظهر', key:'back', opts:[
    {v:'closed', t:'مغلق'},{v:'vback', t:'مفتوح V', d:'ظهر حرف V'},
    {v:'scoopback', t:'مفتوح دائري'},{v:'laceback', t:'شفاف دانتيل', d:'Lace back'},
    {v:'keyhole', t:'ثقب المفتاح', d:'Keyhole'},{v:'crisscross', t:'أربطة متقاطعة', d:'Criss-cross'}]},
  {id:'train', title:'🌊 الذيل', key:'train', opts:[
    {v:'none', t:'بدون ذيل'},{v:'sweep', t:'قصير', d:'Sweep'},
    {v:'court', t:'بلاطي', d:'Court'},{v:'chapel', t:'متوسط', d:'Chapel'},{v:'cathedral', t:'طويل ملكي', d:'Cathedral'}]}
];
/* الاختيارات المتاحة لكل نوع فستان */
const MODE_OPTS = {
  evening: {
    bodice:['fitted','wrap','ruched','princess','corset','draped','peplum']
  },
  kids: {
    neck:['scoop','square','high','sweetheart','boat'],
    bodice:['fitted','wrap','ruched','princess','peplum'],
    sleeves:['none','cap','elbow','long','puff','flutter'],
    skirt:['aline','ballgown','short','mermaid','tiered'],
    back:['closed','scoopback','laceback','keyhole'],
    train:['none','sweep','chapel']
  },
  hijabi: {
    neck:['high','scoop','square','boat'],
    bodice:['fitted','wrap','ruched','princess','corset','draped'],
    sleeves:['long','elbow','bell','puff','bishop','wide'],
    back:['closed','laceback','keyhole']
  },
  abaya: {
    neck:['high','scoop','square','boat'],
    bodice:['abayaClosed','abayaOpen','wrap'],
    sleeves:['long','bell','wide','bishop'],
    skirt:['aline','sheath','ballgown','tiered'],
    back:['closed'],
    train:['none','sweep','court']
  }
};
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
  return {view:'front', mode:'evening', neck:'sweetheart', bodice:'fitted', sleeves:'none', waist:'natural',
    skirt:'aline', back:'closed', train:'none',
    extras:{belt:false,bow:false,sparkle:false,overlay:false}, fabric:'satin', color:'#7b1e3b', strokes:[], fabricImg:null};
}

const $ = id => document.getElementById(id);
const fmt = n => Number(n||0).toLocaleString((window.I18N&&I18N.lang==='en'?'en-US':'ar-EG'), {maximumFractionDigits:2});

/* ---------- بناء واجهة الاختيارات ---------- */
function buildControls(){
  const c = $('controls');
  c.innerHTML = '';
  const filter = MODE_OPTS[st.mode] || null;
  SECTIONS.forEach(sec=>{
    let opts = sec.opts;
    if(filter && filter[sec.key]) opts = sec.opts.filter(o=>filter[sec.key].includes(o.v));
    const box = document.createElement('div');
    box.className = 'csec';
    box.innerHTML = `<h2>${sec.title}</h2>`;
    const row = document.createElement('div');
    row.className = 'opts';
    opts.forEach(o=>{
      const b = document.createElement('button');
      b.className = 'opt' + (st[sec.key]===o.v?' on':'');
      b.innerHTML = o.t + (o.d?`<small>${o.d}</small>`:'');
      b.onclick = ()=>{ st[sec.key]=o.v; render(); markOpts(row, b); };
      row.appendChild(b);
    });
    box.appendChild(row);
    c.appendChild(box);
  });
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
  const fr = $('fabricOpts');
  fr.innerHTML = '';
  FABRICS.forEach(o=>{
    const b = document.createElement('button');
    b.className = 'opt' + (st.fabric===o.v?' on':'');
    b.textContent = o.t;
    b.onclick = ()=>{ st.fabric=o.v; render(); markOpts(fr, b); };
    fr.appendChild(b);
  });
  const sw = $('swatches');
  sw.innerHTML = '';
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

/* ---------- مكتبة الموديلات الجاهزة ---------- */
const PRESET_STYLES = {
  evening: [
    {t:'سهرة كلاسيك', cfg:{neck:'sweetheart',bodice:'fitted',sleeves:'none',skirt:'ballgown',back:'closed',train:'chapel',extras:{belt:true},fabric:'satin'}},
    {t:'حورية ليلية', cfg:{neck:'v',bodice:'fitted',sleeves:'long',skirt:'mermaid',back:'vback',train:'sweep',extras:{sparkle:true},fabric:'velvet'}},
    {t:'كوكتيل قصير', cfg:{neck:'boat',bodice:'fitted',sleeves:'cap',skirt:'short',back:'keyhole',train:'none',extras:{bow:true},fabric:'satin'}},
    {t:'ترومبيت دانتيل', cfg:{neck:'illusion',bodice:'corset',sleeves:'flutter',skirt:'trumpet',back:'crisscross',train:'court',fabric:'lace'}},
    {t:'أميرة تل', cfg:{neck:'scoop',bodice:'princess',sleeves:'puff',skirt:'ballgown',back:'laceback',train:'cathedral',extras:{overlay:true},fabric:'tulle'}},
    {t:'شيفون انسيابي', cfg:{neck:'halter',bodice:'draped',sleeves:'none',skirt:'aline',back:'scoopback',train:'court',fabric:'chiffon'}},
    {t:'ترتر سهرة', cfg:{neck:'oneshoulder',bodice:'fitted',sleeves:'none',skirt:'sheath',back:'closed',train:'none',extras:{sparkle:true},fabric:'sequin'}},
    {t:'بيبلم عصري', cfg:{neck:'square',bodice:'peplum',sleeves:'elbow',skirt:'sheath',back:'closed',train:'none',fabric:'satin'}},
    {t:'هاي لو مرح', cfg:{neck:'sweetheart',bodice:'ruched',sleeves:'flutter',skirt:'highlow',back:'vback',train:'none',extras:{bow:true},fabric:'chiffon'}},
    {t:'طبقات رومانسية', cfg:{neck:'v',bodice:'wrap',sleeves:'bishop',skirt:'tiered',back:'laceback',train:'sweep',fabric:'chiffon'}},
    {t:'أوف شولدر ساتان', cfg:{neck:'offshoulder',bodice:'fitted',sleeves:'none',skirt:'ballgown',back:'closed',train:'court',fabric:'satin'}},
    {t:'إمباير شيفون', cfg:{neck:'scoop',bodice:'empire',sleeves:'flutter',skirt:'aline',back:'scoopback',train:'sweep',fabric:'chiffon'}},
    {t:'كورسيه دانتيل منفوش', cfg:{neck:'sweetheart',bodice:'corset',sleeves:'long',skirt:'ballgown',back:'laceback',train:'chapel',fabric:'lace'}},
    {t:'حورية أوف شولدر', cfg:{neck:'offshoulder',bodice:'ruched',sleeves:'flutter',skirt:'mermaid',back:'closed',train:'sweep',fabric:'velvet'}},
    {t:'كاتدرائية ملكية', cfg:{neck:'square',bodice:'princess',sleeves:'long',skirt:'ballgown',back:'laceback',train:'cathedral',extras:{overlay:true},fabric:'satin'}},
    {t:'انسيابي كتف واحد', cfg:{neck:'oneshoulder',bodice:'draped',sleeves:'none',skirt:'aline',back:'vback',train:'sweep',fabric:'chiffon'}},
    {t:'ترومبيت ترتر', cfg:{neck:'v',bodice:'ruched',sleeves:'cap',skirt:'trumpet',back:'closed',train:'none',extras:{sparkle:true},fabric:'sequin'}},
    {t:'مخمل كورسيه كلوش', cfg:{neck:'scoop',bodice:'corset',sleeves:'elbow',skirt:'trumpet',back:'keyhole',train:'court',fabric:'velvet'}}
  ],
  kids: [
    {t:'فرح أطفال', cfg:{neck:'scoop',bodice:'fitted',sleeves:'puff',skirt:'ballgown',back:'closed',train:'none',extras:{bow:true},fabric:'tulle'}},
    {t:'أميرة صغيرة', cfg:{neck:'sweetheart',bodice:'princess',sleeves:'cap',skirt:'ballgown',back:'laceback',train:'sweep',extras:{sparkle:true},fabric:'satin'}},
    {t:'كشكشة طبقات', cfg:{neck:'square',bodice:'peplum',sleeves:'flutter',skirt:'tiered',back:'closed',train:'none',extras:{bow:true},fabric:'chiffon'}},
    {t:'قصيرة مرحة', cfg:{neck:'boat',bodice:'fitted',sleeves:'none',skirt:'short',back:'keyhole',train:'none',fabric:'satin'}},
    {t:'مخمل شتوي', cfg:{neck:'high',bodice:'fitted',sleeves:'long',skirt:'aline',back:'closed',train:'none',fabric:'velvet'}},
    {t:'ترتر حفلة', cfg:{neck:'scoop',bodice:'fitted',sleeves:'none',skirt:'aline',back:'closed',train:'none',extras:{sparkle:true},fabric:'sequin'}},
    {t:'إمباير تل', cfg:{neck:'scoop',bodice:'empire',sleeves:'cap',skirt:'ballgown',back:'closed',train:'none',extras:{bow:true},fabric:'tulle'}},
    {t:'فوال فراشة', cfg:{neck:'square',bodice:'fitted',sleeves:'flutter',skirt:'highlow',back:'closed',train:'none',extras:{bow:true},fabric:'tulle'}},
    {t:'ساتان مشجر', cfg:{neck:'boat',bodice:'princess',sleeves:'cap',skirt:'aline',back:'laceback',train:'none',extras:{belt:true},fabric:'satin'}}
  ],
  hijabi: [
    {t:'سهرة محتشمة', cfg:{neck:'high',bodice:'draped',sleeves:'bishop',skirt:'aline',back:'closed',train:'court',extras:{belt:true},fabric:'chiffon'}},
    {t:'كلوش محتشم', cfg:{neck:'boat',bodice:'fitted',sleeves:'wide',skirt:'ballgown',back:'closed',train:'sweep',fabric:'satin'}},
    {t:'ترومبيت محتشم', cfg:{neck:'high',bodice:'corset',sleeves:'long',skirt:'trumpet',back:'keyhole',train:'none',extras:{sparkle:true},fabric:'velvet'}},
    {t:'طبقات محتشمة', cfg:{neck:'square',bodice:'wrap',sleeves:'bell',skirt:'tiered',back:'closed',train:'none',fabric:'tulle'}},
    {t:'حورية محتشمة مخمل', cfg:{neck:'high',bodice:'fitted',sleeves:'long',skirt:'mermaid',back:'closed',train:'sweep',fabric:'velvet'}},
    {t:'أميرة محتشمة تل', cfg:{neck:'boat',bodice:'princess',sleeves:'puff',skirt:'ballgown',back:'closed',train:'court',fabric:'tulle'}},
    {t:'إمباير محتشم', cfg:{neck:'high',bodice:'empire',sleeves:'bishop',skirt:'aline',back:'closed',train:'none',fabric:'chiffon'}},
    {t:'كلوش دانتيل محتشم', cfg:{neck:'high',bodice:'princess',sleeves:'wide',skirt:'trumpet',back:'closed',train:'court',fabric:'lace'}},
    {t:'انسيابي محتشم بحزام', cfg:{neck:'boat',bodice:'draped',sleeves:'bishop',skirt:'aline',back:'closed',train:'none',extras:{belt:true},fabric:'chiffon'}}
  ],
  abaya: [
    {t:'عباية كلاسيك', cfg:{neck:'high',bodice:'abayaClosed',sleeves:'wide',skirt:'aline',back:'closed',train:'none',fabric:'satin'}},
    {t:'عباية مفتوحة', cfg:{neck:'scoop',bodice:'abayaOpen',sleeves:'bell',skirt:'aline',back:'closed',train:'sweep',extras:{belt:true},fabric:'satin'}},
    {t:'عباية كلوش', cfg:{neck:'high',bodice:'abayaClosed',sleeves:'bishop',skirt:'ballgown',back:'closed',train:'none',fabric:'chiffon'}},
    {t:'عباية ملفوفة', cfg:{neck:'boat',bodice:'wrap',sleeves:'long',skirt:'sheath',back:'closed',train:'court',fabric:'velvet'}},
    {t:'عباية مخمل شتوية', cfg:{neck:'high',bodice:'abayaClosed',sleeves:'bell',skirt:'aline',back:'closed',train:'none',fabric:'velvet'}},
    {t:'عباية شيفون خفيفة', cfg:{neck:'boat',bodice:'abayaOpen',sleeves:'wide',skirt:'aline',back:'closed',train:'none',fabric:'chiffon'}},
    {t:'عباية تطريز فاخر', cfg:{neck:'high',bodice:'abayaClosed',sleeves:'bishop',skirt:'sheath',back:'closed',train:'none',extras:{sparkle:true},fabric:'satin'}},
    {t:'عباية مفتوحة كلوش', cfg:{neck:'boat',bodice:'abayaOpen',sleeves:'wide',skirt:'ballgown',back:'closed',train:'sweep',extras:{belt:true},fabric:'chiffon'}}
  ]
};
const PRESET_COLORS = {
  evening:['#7b1e3b','#1e3a8a','#0f766e','#713f12'],
  kids:['#e8b4b8','#f3e5d8','#a4133c'],
  hijabi:['#0f766e','#475569','#7b1e3b'],
  abaya:['#111111','#475569','#713f12']
};
const COLOR_NAMES = {'#7b1e3b':'عنابي','#a4133c':'أحمر','#1e3a8a':'كحلي','#0f766e':'زمردي','#166534':'أخضر','#713f12':'برونزي','#b45309':'نحاسي','#c08a00':'ذهبي','#e8b4b8':'وردي','#f3e5d8':'بيج','#475569':'رمادي','#111111':'أسود'};
const MODE_LABELS = {evening:'سهرة', kids:'أطفال', hijabi:'محجبات', abaya:'عبايات'};
const MODE_LETTER = {evening:'e', kids:'k', hijabi:'h', abaya:'a'};
const STYLE_CARDS = [];
for(const mode of Object.keys(PRESET_STYLES)){
  PRESET_STYLES[mode].forEach((s,i)=>{
    STYLE_CARDS.push({id: MODE_LETTER[mode]+i, t:s.t, mode, cfg:s.cfg, colors:PRESET_COLORS[mode]});
  });
}
let presetFilter = 'all', presetQuery = '';
function getMyModels(){ try{ return JSON.parse(localStorage.getItem('dress-models')||'[]'); }catch(e){ return []; } }
function setMyModels(l){ try{ localStorage.setItem('dress-models', JSON.stringify(l)); return true; }catch(e){ return false; } }
window.refSrc = id => { if(String(id).charAt(0)==='u'){ const m=getMyModels().find(x=>x.id===id); return m?m.img:''; } return 'models/'+id+'.jpg'; };
function renderPresets(){
  const row = $('presetsRow');
  if(!row) return;
  row.innerHTML = '';
  const list = STYLE_CARDS.filter(s=>(presetFilter==='all'||s.mode===presetFilter) && (!presetQuery || s.t.includes(presetQuery) || (MODE_LABELS[s.mode]||'').includes(presetQuery)));
  const mine = getMyModels().filter(m=>(presetFilter==='all'||m.mode===presetFilter) && (!presetQuery || m.t.includes(presetQuery)));
  if(!list.length && !mine.length){ row.innerHTML = '<p style="color:#b9a8d8;padding:10px">لا توجد موديلات مطابقة للبحث</p>'; return; }
  for(const m of mine){
    const d = document.createElement('div'); d.className='preset pstyle';
    d.innerHTML = '<div class="pthumb pphoto"><img alt="" loading="lazy"></div><div class="pt"></div><button type="button" class="mdel" title="حذف">✕</button>';
    const im=d.querySelector('img'); im.src=m.img; im.alt=m.t; d.querySelector('.pt').textContent='⭐ '+m.t;
    d.querySelector('.mdel').onclick=e=>{ e.stopPropagation(); if(!confirm('حذف الموديل «'+m.t+'» من المعرض؟')) return; setMyModels(getMyModels().filter(x=>x.id!==m.id)); renderPresets(); };
    d.onclick=e=>{ if(e.target.closest('.mdel')) return; applyPreset({t:m.t, st:{mode:m.mode, waist:'natural', _ref:m.id, _refOn:true}}); };
    row.appendChild(d);
  }
  for(const sc of list){
    const d = document.createElement('div');
    d.className = 'preset pstyle';
    const dots = sc.colors.map(c=>`<span class="cdot" data-c="${c}" style="background:${c}" title="${COLOR_NAMES[c]||''}"></span>`).join('');
    d.innerHTML = `<div class="pthumb pphoto"><img src="models/${sc.id}.jpg" alt="${sc.t}" loading="lazy"></div><div class="pt">${sc.t}</div><div class="cdots">${dots}</div>`;
    d.onclick = e=>{
      const dot = e.target.closest('.cdot');
      const col = dot ? dot.dataset.c : sc.colors[0];
      const cname = COLOR_NAMES[col]||'';
      applyPreset({t: sc.t + (dot&&cname ? ' — '+cname : ''), st: Object.assign({mode:sc.mode, waist:'natural', color:col, _ref:sc.id, _refOn:true}, sc.cfg)});
    };
    row.appendChild(d);
  }
}
function applyPreset(pr){
  st = Object.assign(loadDefault(), pr.st, {extras:Object.assign({belt:false,bow:false,sparkle:false,overlay:false}, pr.st.extras||{}), strokes:[], fabricImg:null});
  st._code = null;
  showFabThumb();
  [...document.querySelectorAll('#modeOpts .opt')].forEach(x=>x.classList.toggle('on', x.dataset.mode===st.mode));
  buildControls(); render();
  window.scrollTo({top:0, behavior:'smooth'});
  toast('فتحنا موديل «' + pr.t + '» — عدّل عليه براحتك');
}
[...document.querySelectorAll('#presetChips .chip')].forEach(b=>{
  b.onclick = ()=>{
    presetFilter = b.dataset.f;
    [...document.querySelectorAll('#presetChips .chip')].forEach(x=>x.classList.toggle('on', x===b));
    renderPresets();
  };
});
$('amFile').onchange = e=>{
  const f=e.target.files[0]; e.target.value=''; if(!f) return;
  const name=$('amName').value.trim();
  if(!name){ toast('اكتب اسم الموديل الأول'); return; }
  const url=URL.createObjectURL(f); const img=new Image();
  img.onload=()=>{
    const s=Math.min(1, 900/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*s); c.height=Math.round(img.height*s);
    const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
    const l=getMyModels(); l.unshift({id:'u'+Date.now().toString(36), t:name, mode:$('amMode').value, img:c.toDataURL('image/jpeg',0.82)});
    if(!setMyModels(l)){ toast('الذاكرة امتلأت. احذف موديل قديم الأول'); return; }
    $('amName').value=''; presetFilter='all'; presetQuery=''; $('presetSearch').value=''; renderPresets(); toast('تمت إضافة الموديل «'+name+'» للمعرض ✅');
  };
  img.onerror=()=>toast('الصورة دي مش مقروءة');
  img.src=url;
};
$('presetSearch').oninput = e=>{ presetQuery = e.target.value.trim(); renderPresets(); };

/* ---------- نوع الفستان ---------- */
[...document.querySelectorAll('#modeOpts .opt')].forEach(b=>{
  b.onclick = ()=>{
    st.mode = b.dataset.mode;
    [...document.querySelectorAll('#modeOpts .opt')].forEach(x=>x.classList.toggle('on', x===b));
    if(st.mode==='hijabi'){ st.neck='high'; if(['none','cap'].includes(st.sleeves)) st.sleeves='long'; st.back='closed'; }
    if(st.mode==='abaya'){ st.neck='high'; st.bodice='abayaClosed'; st.sleeves='wide'; st.back='closed'; }
    const filter = MODE_OPTS[st.mode];
    if(filter){ ['neck','bodice','sleeves','waist','skirt','back','train'].forEach(k=>{
      const sec = SECTIONS.find(s=>s.key===k);
      const allowed = sec.opts.map(o=>o.v).filter(v=>!filter[k] || filter[k].includes(v));
      if(!allowed.includes(st[k])) st[k] = allowed[0];
    });}
    st.photo = photoReady && st.mode!=='kids'; syncPhotoBtn();
    st.strokes = [];
    buildControls(); render();
  };
});

/* ---------- وضع «على عارضة» ---------- */
let photoReady = false;
async function loadPhotoBases(){
  const load = async u=>{
    const r = await fetch(u); if(!r.ok) throw new Error('nf');
    const b = await r.blob();
    return await new Promise(res=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.readAsDataURL(b); });
  };
  try{
    const [a,h] = await Promise.all([load('models/base-model.jpg'), load('models/base-model-hijab.jpg')]);
    setPhotoImages(a,h); photoReady = true;
    const vp = $('vPhoto'); if(vp) vp.style.display='';
    // الوضع الافتراضي: عرض على عارضة حقيقية
    if(st.mode!=='kids'){ st.photo = true; }
    syncPhotoBtn(); render();
  }catch(e){ const vp=$('vPhoto'); if(vp) vp.style.display='none'; }
}
loadPhotoBases();
$('vPhoto').onclick = ()=>{
  if(!photoReady){ toast('صورة العارضة لسه بتحمّل — جرّب بعد ثواني'); return; }
  st.photo = !st.photo;
  if(st.photo){
    if(st.mode==='kids'){ st.photo=false; toast('وضع «على عارضة» غير متاح لقسم الأطفال حاليًا'); return; }
    st.view = 'front';
    toast('عرض على عارضة واقعية — بدّل أي قصّة أو لون وشوفها عليها');
  }
  syncPhotoBtn();
  render();
};
function syncPhotoBtn(){
  const vp = $('vPhoto'); if(!vp) return;
  vp.classList.toggle('on', !!st.photo);
  vp.textContent = st.photo ? '👑 على عارضة ✓' : '👑 اعرض على عارضة';
}

/* ---------- الرسم ---------- */
function render(){
  setMode(st.mode || 'evening');
  setPhotoMode(!!st.photo);
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  $('dressView').innerHTML = svg;
  $('vFront').classList.toggle('on', st.view==='front');
  $('vBack').classList.toggle('on', st.view==='back');
}
$('vFront').onclick = ()=>{ st.view='front'; render(); };
$('vBack').onclick = ()=>{ st.view='back'; render(); };

/* ---------- التطريز اليدوي ---------- */
const EMB_COLORS = ['#d4af37','#c0c0c0','#ffffff','#111111','#f9a8d4'];
let embOn = false, embColor = EMB_COLORS[0], embW = 3.5, curStroke = null, curLine = null;
(function buildEmb(){
  const row = $('embColors');
  EMB_COLORS.forEach((c,i)=>{
    const d = document.createElement('div');
    d.className = 'embC' + (i===0?' on':'');
    d.style.background = c;
    d.onclick = ()=>{ embColor=c; [...row.children].forEach(x=>x.classList.remove('on')); d.classList.add('on'); };
    row.appendChild(d);
  });
  [...document.querySelectorAll('.embW')].forEach(b=>{
    b.onclick = ()=>{ embW = parseFloat(b.dataset.w); [...document.querySelectorAll('.embW')].forEach(x=>x.classList.remove('on')); b.classList.add('on'); };
  });
})();
$('embBtn').onclick = ()=>{
  embOn = !embOn;
  $('embTools').style.display = embOn?'block':'none';
  $('embBtn').classList.toggle('on', embOn);
  if(embOn && st.view!=='front'){ st.view='front'; render(); }
  if(embOn) toast('ارسم بالصبع على الفستان — الرسم بيثبت مع التصميم');
};
$('embUndo').onclick = ()=>{ st.strokes.pop(); render(); };
$('embClear').onclick = ()=>{ st.strokes=[]; render(); };
$('embDone').onclick = ()=>{ embOn=false; $('embTools').style.display='none'; $('embBtn').classList.remove('on'); };
function svgPoint(e){
  const svg = $('dressView').querySelector('svg');
  const r = svg.getBoundingClientRect();
  const x = (e.clientX-r.left)/r.width*400, y = (e.clientY-r.top)/r.height*800;
  return {x:Math.round(x*10)/10, y:Math.round(y*10)/10};
}
$('dressView').addEventListener('pointerdown', e=>{
  if(!embOn) return;
  e.preventDefault();
  const p = svgPoint(e);
  curStroke = {c:embColor, w:embW, pts:`${p.x},${p.y}`};
  const svg = $('dressView').querySelector('svg');
  curLine = document.createElementNS('http://www.w3.org/2000/svg','polyline');
  curLine.setAttribute('fill','none'); curLine.setAttribute('stroke',embColor);
  curLine.setAttribute('stroke-width',embW); curLine.setAttribute('stroke-linecap','round');
  curLine.setAttribute('points', curStroke.pts);
  svg.appendChild(curLine);
  $('dressView').setPointerCapture(e.pointerId);
});
$('dressView').addEventListener('pointermove', e=>{
  if(!embOn || !curStroke) return;
  e.preventDefault();
  const p = svgPoint(e);
  const last = curStroke.pts.split(' ').pop().split(',').map(Number);
  if(Math.hypot(p.x-last[0], p.y-last[1]) < 3) return;
  curStroke.pts += ` ${p.x},${p.y}`;
  curLine.setAttribute('points', curStroke.pts);
});
window.addEventListener('pointerup', ()=>{
  if(curStroke){ if(curStroke.pts.split(' ').length>1) st.strokes.push(curStroke); curStroke=null; curLine=null; }
});

/* ---------- صورة القماش الحقيقية ---------- */
$('fabImgBtn').onclick = ()=>$('fabImgInput').click();
$('fabImgInput').onchange = e=>{ const f = e.target.files && e.target.files[0]; if(f) loadFabricPhoto(f); e.target.value=''; };
function loadFabricPhoto(file){
  if(!file.type || !file.type.startsWith('image/')){ toast('اختار ملف صورة'); return; }
  const img = new Image();
  img.onload = ()=>{
    const max = 420;
    const sc = Math.min(1, max/Math.max(img.width, img.height));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.width*sc));
    cv.height = Math.max(1, Math.round(img.height*sc));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    st.fabricImg = cv.toDataURL('image/jpeg', .7);
    URL.revokeObjectURL(img.src);
    showFabThumb(); render();
    toast('تم تطبيق صورة القماش على الفستان ✅');
  };
  img.onerror = ()=>toast('تعذرت قراءة الصورة');
  img.src = URL.createObjectURL(file);
}
function showFabThumb(){
  const t = $('fabThumb');
  if(st.fabricImg){ t.style.display='flex'; t.querySelector('img').src = st.fabricImg; }
  else t.style.display='none';
}
$('fabImgRemove').onclick = ()=>{ st.fabricImg=null; showFabThumb(); render(); };

/* ---------- اسم المحل ---------- */
const SHOP_KEY = 'dress-shop-name';
$('shopName').value = localStorage.getItem(SHOP_KEY)||'';
$('shopName').oninput = e=>localStorage.setItem(SHOP_KEY, e.target.value.trim());
function shopName(){ return $('shopName').value.trim(); }

/* ---------- بيانات الزبونة ---------- */
const MEAS_GROUPS = [
 ['الأساسية',[['bust','الصدر','أعرض نقطة في الصدر'],['underbust','تحت الصدر','الشريط تحت الصدر مباشرة'],['waist','الخصر','أنحف نقطة'],['highHip','الورك العلوي','حوالي 10 سم تحت الخصر'],['hips','الأرداف','أعرض نقطة في الأرداف']]],
 ['الجزء العلوي',[['shoulder','الكتف','من الرقبة لطرف الكتف'],['backW','عرض الظهر','بين الإبطين من ورا'],['chestW','عرض الصدر','بين الإبطين من قدام'],['neck','محيط الرقبة','حول أصل الرقبة'],['bpt','ارتفاع الصدر','من أعلى الكتف لنقطة الصدر'],['bustDist','المسافة بين الصدرين','بين نقطتي الصدر'],['armhole','محيط الإبط','حول فتحة الذراع']]],
 ['الذراع',[['arm','طول الذراع','من الكتف للرسغ'],['bicep','الذراع العلوي','أعرض نقطة في العضد'],['elbow','الكوع','حول الكوع'],['wrist','الرسغ','حول الرسغ']]],
 ['الأطوال',[['backLen','طول الظهر','من عظمة الرقبة للخصر'],['frontLen','طول الأمام','من أعلى الكتف للخصر'],['waistHip','الخصر للأرداف','من الخصر لأعرض الأرداف'],['len','طول الفستان','من الكتف للطول المطلوب'],['waistFloor','الخصر للأرض','بالكعب اللي هتلبسه'],['skirtLen','طول التنورة','من الخصر لآخر التنورة']]],
 ['الجزء السفلي والعام',[['thigh','الفخذ','أعرض نقطة'],['knee','الركبة','حول الركبة'],['ankle','الكاحل','حول الكاحل'],['height','طول الزبونة','بدون كعب'],['heel','ارتفاع الكعب','الكعب اللي هتلبسه']]]
];
const MEAS_ALL = MEAS_GROUPS.reduce((a,g)=>a.concat(g[1]),[]);
const MEAS_BASE = ['bust','waist','hips','len','shoulder','arm','neck'];
const MEAS_X = MEAS_ALL.filter(m=>!MEAS_BASE.includes(m[0]));
(function(){ const h=$('measExtra'); if(!h) return; MEAS_X.forEach(m=>{ const l=document.createElement('label'); l.innerHTML='<span></span><input type="number" inputmode="decimal" step="any">'; l.firstChild.textContent=m[1]+' (سم)'; const i=l.querySelector('input'); i.id='m_'+m[0]; i.placeholder=m[2]; h.appendChild(l); }); })();
function custInfo0(){
  return {
    name: $('custName').value.trim(), occ: $('custOcc').value.trim(), date: $('custDate').value,
    bust: $('mBust').value, waist: $('mWaist').value, hips: $('mHips').value, len: $('mLen').value,
    shoulder: $('mShoulder').value, arm: $('mArm').value, neck: $('mNeck').value,
    notes: $('custNotes').value.trim(),
    phone: $('custPhone').value.trim(), designer: $('custDesigner').value.trim(), tailor: $('custTailor').value.trim(), sender: $('custSender').value.trim(), tech: $('mTech').value.trim()
  };
}
function custInfo(){ const o=custInfo0(); MEAS_X.forEach(m=>{ const e=$('m_'+m[0]); o[m[0]]=e?e.value:''; }); return o; }
function setCust(c){
  $('custName').value=c.name||''; $('custOcc').value=c.occ||''; $('custDate').value=c.date||'';
  $('mBust').value=c.bust||''; $('mWaist').value=c.waist||''; $('mHips').value=c.hips||'';
  $('mLen').value=c.len||''; $('mShoulder').value=c.shoulder||''; $('mArm').value=c.arm||''; $('mNeck').value=c.neck||''; MEAS_X.forEach(m=>{ const e=$('m_'+m[0]); if(e) e.value=c[m[0]]||''; });
  $('custNotes').value=c.notes||'';
  $('custPhone').value=c.phone||''; $('custDesigner').value=c.designer||''; $('custTailor').value=c.tailor||''; $('custSender').value=c.sender||''; $('mTech').value=c.tech||'';
}

/* ---------- حساب السعر ---------- */
function selExtras(){ return EXTRAS.filter(e=>st.extras&&st.extras[e.v]); }
function priceInfo(){
  const labor  = parseFloat($('pLabor').value)||0;
  const extras = parseFloat($('pExtras').value)||0;
  const margin = parseFloat($('pMargin').value)||0;
  const unit = parseFloat($('pExtraUnit').value)||0;
  const fabric = 0, work = unit*selExtras().length;
  const cur = $('pCur').value.trim() || 'ريال';
  const cost = labor + extras + fabric + work;
  const suggested = cost * (1 + margin/100);
  return {labor, extras, margin, cur, cost, suggested, fabric, work, unit, entered: cost>0};
}
function setPrice(p){
  if(!p) return;
  $('pCur').value = p.cur||'ريال';
  renderPrice();
  if(p.cost>0) $('priceOut').innerHTML='السعر المحفوظ — التكلفة: <b>'+fmt(p.cost)+' '+(p.cur||'ريال')+'</b> — السعر المقترح: <b class="pc">'+fmt(p.suggested)+' '+(p.cur||'ريال')+'</b>';
}
function renderPrice(){
  const p = priceInfo();
  $('priceOut').innerHTML = p.entered
    ? `${p.work?('إضافات محددة ('+selExtras().length+'): <b>'+fmt(p.work)+'</b> + '):''}الإجمالي: <b>${fmt(p.cost)} ${p.cur}</b> — السعر المقترح: <b class="pc">${fmt(p.suggested)} ${p.cur}</b>`
    : 'أدخل أجرة الشغل والإضافات ليظهر السعر المقترح';
}
['pLabor','pExtras','pMargin','pCur','pExtraUnit'].forEach(id=>$(id).oninput = renderPrice);

function summaryText(){
  const g = id => { const s = SECTIONS.find(x=>x.key===id); const o = s.opts.find(x=>x.v===st[id]); return o?o.t:''; };
  const ex = EXTRAS.filter(e=>st.extras[e.v]).map(e=>e.t).join('، ') || 'بدون';
  const modeName = {evening:'سهرة',kids:'أطفال',hijabi:'محجبات',abaya:'عباية'}[st.mode]||'سهرة';
  return `فستان ${modeName} | الياقة: ${g('neck')} | الصدر: ${g('bodice')} | الأكمام: ${g('sleeves')} | الخصر: ${g('waist')} | التنورة: ${g('skirt')} | الظهر: ${g('back')} | الذيل: ${g('train')} | إضافات: ${ex} | القماش: ${FABRIC_NAMES[st.fabric]}`;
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
  setMode(st.mode||'evening');
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {blob} = await svgToPng(svg, 800, 1600);
  downloadBlob(blob, 'تصميم-الفستان.png');
  toast('تم تصدير صورة الفستان ✅');
}

async function exportCard(){
  setMode(st.mode||'evening');
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {canvas:dc} = await svgToPng(svg, 540, 1080);
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const ctx = cv.getContext('2d');
  const gr = ctx.createLinearGradient(0,0,0,1350);
  gr.addColorStop(0,'#241440'); gr.addColorStop(1,'#160d26');
  ctx.fillStyle = gr; ctx.fillRect(0,0,1080,1350);
  ctx.drawImage(dc, 500, 190, 540, 1080);
  ctx.direction = 'rtl'; ctx.textAlign = 'right';
  let y = 210;
  const shop = shopName();
  if(shop){
    ctx.fillStyle = '#f0abfc'; ctx.font = 'bold 58px Tahoma'; ctx.textAlign='center';
    wrapText(ctx, '🏪 '+shop, 540, 100, 900, 66);
    ctx.textAlign = 'right';
  } else {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 44px Tahoma';
    ctx.fillText('👗 بطاقة تصميم فستان', 1020, 90);
  }
  const c = custInfo();
  const p = priceInfo();
  ctx.font = '30px Tahoma';
  if(st._code){ ctx.fillStyle = '#f0abfc'; line(`🧷 كود الموديل: ${st._code}`); }
  const line = (t)=>{ if(!t) return; const before=y; wrapText(ctx, t, 1020, y, 470, 40); y = before + 48 + Math.max(0, Math.ceil(ctx.measureText(t).width/470)-1)*40; };
  ctx.fillStyle = '#e9d5ff';
  line(c.name ? `👤 الزبونة: ${c.name}` : '');
  line(c.occ ? `🎉 المناسبة: ${c.occ}` : '');
  line(c.designer ? `✏️ المصمم: ${c.designer}` : ''); line(c.tailor ? `🧵 الخياط: ${c.tailor}` : ''); line(c.sender ? `📤 المرسل: ${c.sender}` : '');
  line(c.date ? `📅 التسليم: ${c.date}` : '');
  const ms = [c.bust&&`صدر ${c.bust}`, c.waist&&`خصر ${c.waist}`, c.hips&&`أرداف ${c.hips}`, c.len&&`طول ${c.len}`].filter(Boolean).join(' | ');
  line(ms ? `📏 المقاسات: ${ms} سم` : '');
  ctx.fillStyle = '#fff';
  line(`🧵 القماش: ${FABRIC_NAMES[st.fabric]}`);
  ctx.fillStyle = st.color; ctx.fillRect(970, y-8, 50, 50); ctx.strokeStyle='#fff'; ctx.strokeRect(970,y-8,50,50);
  ctx.fillStyle = '#cbb8ee'; ctx.font='24px Tahoma'; ctx.fillText('لون القماش', 950, y+26);
  ctx.font = '30px Tahoma'; y += 80;
  ctx.fillStyle = '#e9d5ff';
  line(`✂️ التصميم: ${summaryText()}`);
  if(p.entered){
    ctx.fillStyle = '#fde68a';
    line(`💰 الشغل + الإضافات: ${fmt(p.cost)} ${p.cur} — السعر المقترح: ${fmt(p.suggested)} ${p.cur}`);
  }
  if(c.notes){ ctx.fillStyle = '#cbb8ee'; line(`📝 ملاحظات: ${c.notes}`); }
  ctx.fillStyle = '#b9a8d8'; ctx.font = '22px Tahoma'; ctx.textAlign='center';
  ctx.fillText('صُنع بواسطة تاج الأناقة', 540, 1310);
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
  setMode(st.mode||'evening');
  const svg = st.view==='front' ? buildDress(st) : buildDressBack(st);
  const {blob} = await svgToPng(svg, 800, 1600);
  const c = custInfo();
  const p = priceInfo();
  const text = `👗 تصميم فستان${shopName()?(' — '+shopName()):''}${c.name?(' | '+c.name):''}${st._code?(' | كود: '+st._code):''}\n${summaryText()}\nالقماش: ${FABRIC_NAMES[st.fabric]}${p.entered?(`\nالسعر المقترح: ${fmt(p.suggested)} ${p.cur}`):''}${c.notes?('\nملاحظات: '+c.notes):''}`;
  const file = new File([blob], 'تصميم-الفستان.png', {type:'image/png'});
  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file], text}); return; }catch(e){ if(e.name==='AbortError') return; }
  }
  if(navigator.share){ try{ await navigator.share({text}); return; }catch(e){ if(e.name==='AbortError') return; } }
  downloadBlob(blob, 'تصميم-الفستان.png');
  toast('المشاركة غير مدعومة هنا — تم تحميل الصورة');
}

/* ---------- لينك التصميم المباشر ---------- */
function designPayload(){
  return {m:st.mode, neck:st.neck, bodice:st.bodice, sleeves:st.sleeves, waist:st.waist,
    skirt:st.skirt, back:st.back, train:st.train, extras:st.extras, fabric:st.fabric,
    color:st.color, strokes:st.strokes, img: st.fabricImg || null, code: st._code||null, cust:custInfo(),
    price: priceInfo().entered?{cost:priceInfo().cost,suggested:priceInfo().suggested,cur:priceInfo().cur}:null,
    shop: shopName()};
}
function encodeObj(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function decodeObj(s){ return JSON.parse(decodeURIComponent(escape(atob(s)))); }
$('linkBtn').onclick = async ()=>{
  const url = location.origin + location.pathname + '#d=' + encodeObj(designPayload());
  const text = `👗 فتح التصميم مباشرة${shopName()?(' — '+shopName()):''}`;
  if(navigator.share){ try{ await navigator.share({title:document.title, text, url}); return; }catch(e){ if(e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(url); toast('تم نسخ لينك التصميم ✅ ابعته للزبونة'); }
  catch(e){ prompt('انسخ اللينك:', url); }
};
function applyPayload(o){
  st = Object.assign(loadDefault(), {
    mode:o.m||'evening', neck:o.neck, bodice:o.bodice, sleeves:o.sleeves, waist:o.waist,
    skirt:o.skirt, back:o.back, train:o.train, extras:o.extras||{}, fabric:o.fabric,
    color:o.color, strokes:o.strokes||[], fabricImg:o.img||null
  });
  st._code = o.code || null;
  showFabThumb();
  if(o.cust) setCust(o.cust);
  if(o.shop) $('shopName').value = o.shop;
  setPrice(o.price);
  [...document.querySelectorAll('#modeOpts .opt')].forEach(x=>x.classList.toggle('on', x.dataset.mode===st.mode));
  buildControls(); render();
}
function showViewerBanner(o){
  const t = `تم فتح تصميم مُرسل إليك${o.shop?(' من '+o.shop):''} — ${summaryText()}`;
  $('viewerText').textContent = t;
  $('viewerBanner').style.display = 'flex';
}
$('viewerClose').onclick = ()=>$('viewerBanner').style.display='none';
(function checkHash(){
  if(location.hash.startsWith('#d=')){
    try{
      const o = decodeObj(location.hash.slice(3));
      applyPayload(o);
      showViewerBanner(o);
    }catch(e){}
  }
})();

/* ---------- سجل الزبائن ---------- */
const CUST_KEY = 'dress-customers';
function getCustomers(){ try{ return JSON.parse(localStorage.getItem(CUST_KEY))||[]; }catch(e){ return []; } }
function saveCustomers(l){ localStorage.setItem(CUST_KEY, JSON.stringify(l)); }
function upsertCustomer(c){
  if(!c.name) return null;
  const list = getCustomers();
  let cu = list.find(x=>x.name===c.name);
  if(!cu){ cu = {id:Date.now(), name:c.name, createdAt:new Date().toISOString()}; list.unshift(cu); }
  cu.bust=c.bust||cu.bust||''; cu.waist=c.waist||cu.waist||'';
  cu.hips=c.hips||cu.hips||''; cu.len=c.len||cu.len||'';
  cu.shoulder=c.shoulder||cu.shoulder||''; cu.arm=c.arm||cu.arm||''; cu.neck=c.neck||cu.neck||'';
  MEAS_X.forEach(m=>{ cu[m[0]]=c[m[0]]||cu[m[0]]||''; });
  if(c.notes) cu.notes = c.notes;
  saveCustomers(list);
  return cu.id;
}

/* ---------- كود الموديل ---------- */
function nextCode(){
  const n = (parseInt(localStorage.getItem('dress-code-seq'))||1000) + 1;
  localStorage.setItem('dress-code-seq', String(n));
  return 'M-' + n;
}

/* ---------- الحفظ ---------- */
const LS_KEY = 'dress-designs';
function getSaved(){ try{ return JSON.parse(localStorage.getItem(LS_KEY))||[]; }catch(e){ return []; } }
function setSaved(l){ localStorage.setItem(LS_KEY, JSON.stringify(l)); }
let editId=null;
function syncEditBar(){ let b=$('editBar'); if(!b){ b=document.createElement('div'); b.id='editBar'; b.style.cssText='display:none;margin:0 0 10px;padding:9px 12px;background:#3b2a08;border:1px solid #e0aa3e;border-radius:12px;color:#fde68a;font-size:14px;justify-content:space-between;align-items:center;gap:8px'; b.innerHTML='<span id="editTxt"></span><button class="hbtn" id="editNew" type="button">＋ تصميم جديد</button>'; const pc=$('previewCard'); pc.parentNode.insertBefore(b,pc); b.querySelector('#editNew').onclick=()=>{ editId=null; st._code=null; syncEditBar(); toast('بدأت تصميم جديد، التعديلات القادمة بتتحفظ كتصميم جديد'); }; }
  b.style.display=editId?'flex':'none'; if(editId) b.querySelector('#editTxt').textContent='✏️ بتعدّلي التصميم '+(st._code||'')+': اضغطي «حفظ التعديلات» لتحديثه'; const sb=$('saveBtn'); if(sb) sb.textContent = editId?'💾 حفظ التعديلات':'💾 حفظ التصميم'; }
async function saveDesign(){
  const list = getSaved();
  const c = custInfo();
  const custId = upsertCustomer(c);
  setMode(st.mode||'evening');
  const svg = buildDress(st);
  const {canvas} = await svgToPng(svg, 160, 320);
  const ex = editId ? list.find(x=>x.id===editId) : null;
  const code = ex ? ex.code : (st._code || nextCode());
  const item = {id:Date.now(), code, at:new Date().toISOString(), st:JSON.parse(JSON.stringify(st)), cust:c,
    custId, price: priceInfo().entered ? {cost:priceInfo().cost, suggested:priceInfo().suggested, cur:priceInfo().cur} : null,
    gallery:false,
    thumb: canvas.toDataURL('image/png')};
  if(ex){ item.id=ex.id; item.at=ex.at; item.updatedAt=new Date().toISOString(); item.gallery=ex.gallery; const ix=list.indexOf(ex); list[ix]=item; setSaved(list); st._code=code; syncEditBar(); toast(`تم تحديث التصميم ${code} ✅ (اللينك والورقة بقوا بالتعديل)`); return; }
  list.unshift(item);
  setSaved(list.slice(0,40));
  st._code = code;
  editId = item.id; syncEditBar();
  toast(`تم حفظ التصميم — كود الموديل ${code} ✅`);
}
function renderSaved(){
  const list = getSaved();
  const el = $('savedList');
  el.innerHTML = list.length ? '' : '<p style="color:#b9a8d8;text-align:center;margin-top:40px">لا توجد تصاميم محفوظة بعد</p>';
  list.forEach(it=>{
    const d = document.createElement('div');
    d.className = 'sitem';
    const dt = new Date(it.at);
    d.innerHTML = `<img src="${it.thumb}"><div class="si"><div class="sn">${it.code?('🧷 '+it.code+' — '):''}${it.cust&&it.cust.name?it.cust.name:'تصميم بدون اسم'}</div>
      <div class="sd">${dt.toLocaleDateString((window.I18N&&I18N.lang==='en'?'en-US':'ar-EG'))} ${dt.toLocaleTimeString((window.I18N&&I18N.lang==='en'?'en-US':'ar-EG'),{hour:'2-digit',minute:'2-digit'})}${it.price?(' — '+fmt(it.price.suggested)+' '+it.price.cur):''}</div></div>`;
    const bs = document.createElement('div'); bs.className='sb';
    const sb2 = document.createElement('button'); sb2.textContent = '⭐'; sb2.className = 'star'+(it.gallery?' on':''); sb2.title='أضف للمعرض';
    sb2.onclick = ()=>{ const l=getSaved(); const x=l.find(y=>y.id===it.id); x.gallery=!x.gallery; setSaved(l); sb2.classList.toggle('on', x.gallery); };
    const lb = document.createElement('button'); lb.textContent='✏️ فتح وتعديل'; lb.onclick=()=>{ st=Object.assign(loadDefault(),it.st); st._code=it.code||null; editId=it.id; syncEditBar(); setCust(it.cust||{}); setPrice(it.price); showFabThumb(); [...document.querySelectorAll('#modeOpts .opt')].forEach(x=>x.classList.toggle('on', x.dataset.mode===st.mode)); buildControls(); render(); $('drawer').classList.remove('open'); toast('تم فتح التصميم للتعديل. غيّري أي جزء ثم احفظي التعديلات'); };
    const db = document.createElement('button'); db.textContent='حذف'; db.onclick=()=>{ setSaved(getSaved().filter(x=>x.id!==it.id)); renderSaved(); };
    bs.appendChild(sb2); bs.appendChild(lb); bs.appendChild(db); d.appendChild(bs);
    el.appendChild(d);
  });
}

/* ---------- معرض الأعمال ---------- */
$('galleryShare').onclick = async ()=>{
  const items = getSaved().filter(x=>x.gallery);
  if(!items.length){ toast('علّم تصميم واحد على الأقل بـ ⭐ أولًا'); return; }
  const payload = {shop:shopName(), items: items.slice(0,10).map(i=>({st:i.st, occ:(i.cust&&i.cust.occ)||'', code:i.code||''}))};
  let url = location.origin + location.pathname.replace(/[^/]*$/,'') + 'gallery.html#c=' + encodeObj(payload);
  if(url.length > 180000){
    payload.items.forEach(i=>{ if(i.st) delete i.st.fabricImg; });
    url = location.origin + location.pathname.replace(/[^/]*$/,'') + 'gallery.html#c=' + encodeObj(payload);
    toast('المعرض كبير — اتبعت بدون صور الأقمشة عشان اللينك يفتح');
  } else if(url.length > 7000){
    toast('المعرض كبير — اللينك طويل وقد لا يفتح في بعض التطبيقات');
  }
  const text = `🖼️ معرض أعمال ${shopName()||'تصاميم الفساتين'} — ${items.length} تصميم`;
  if(navigator.share){ try{ await navigator.share({title:'معرض الأعمال', text, url}); return; }catch(e){ if(e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(url); toast('تم نسخ لينك المعرض ✅'); }
  catch(e){ prompt('انسخ لينك المعرض:', url); }
};

/* ---------- واجهة سجل الزبائن ---------- */
function renderCustomers(){
  const list = getCustomers();
  const designs = getSaved();
  const el = $('custList');
  el.innerHTML = list.length ? '' : '<p style="color:#b9a8d8;text-align:center;margin-top:40px">لا توجد زبائن محفوظات بعد — احفظ أي تصميم باسم الزبونة وستُضاف تلقائيًا</p>';
  list.forEach(cu=>{
    const ds = designs.filter(x=>x.custId===cu.id);
    const codes = ds.map(x=>x.code).filter(Boolean).join('، ');
    const ms = [cu.bust&&`صدر ${cu.bust}`, cu.waist&&`خصر ${cu.waist}`, cu.hips&&`أرداف ${cu.hips}`, cu.len&&`طول ${cu.len}`, cu.shoulder&&`كتف ${cu.shoulder}`, cu.arm&&`ذراع ${cu.arm}`, cu.neck&&`رقبة ${cu.neck}`].filter(Boolean).join(' | ');
    const d = document.createElement('div');
    d.className = 'sitem';
    d.innerHTML = `<div class="si"><div class="sn">👤 ${cu.name}</div>
      <div class="sd">${ms||'بدون مقاسات'} — ${ds.length?ds.length+' تصميم':'لا تصاميم بعد'}${codes?(' — أكواد: '+codes):''}</div></div>`;
    const bs = document.createElement('div'); bs.className='sb';
    const lb = document.createElement('button'); lb.textContent='فتح';
    lb.onclick=()=>{ setCust({name:cu.name, bust:cu.bust, waist:cu.waist, hips:cu.hips, len:cu.len, shoulder:cu.shoulder, arm:cu.arm, neck:cu.neck, notes:cu.notes||''});
      $('custDrawer').classList.remove('open'); toast('تم تحميل بيانات '+cu.name); };
    const db = document.createElement('button'); db.textContent='حذف';
    db.onclick=()=>{ saveCustomers(getCustomers().filter(x=>x.id!==cu.id)); renderCustomers(); };
    bs.appendChild(lb); bs.appendChild(db); d.appendChild(bs);
    if(window.custExtra) window.custExtra(cu,d,ds);
    el.appendChild(d);
  });
}


/* ---------- متابعة الطلبات ---------- */
const ORD_KEY = 'dress-orders';
function getOrders(){ try{ return JSON.parse(localStorage.getItem(ORD_KEY))||[]; }catch(e){ return []; } }
function saveOrders(l){ localStorage.setItem(ORD_KEY, JSON.stringify(l)); }
let editingOrderId = null;
const STAGE_COLORS = {'بانتظار القياس':'#c2410c','تم أخذ المقاسات':'#0e7490','استلام القماش':'#64748b','قص':'#b45309','خياطة':'#1e3a8a','تطريز / شك':'#7b1e3b','تجهيز نهائي':'#0f766e','جاهز للتسليم':'#15803d','تم التسليم':'#475569'};

$('ordersBtn').onclick = ()=>{ fillOrderDatalists(); renderOrders(); $('ordersDrawer').classList.add('open'); };
$('ordersClose').onclick = ()=>$('ordersDrawer').classList.remove('open');
$('newOrderBtn').onclick = ()=>{ editingOrderId=null; clearOrderForm(); $('orderForm').style.display='block'; };
$('oAlter').onchange = e=>$('alterFields').style.display = e.target.checked?'block':'none';
[['oChecked','oCheckedDate'],['oFitting','oFittingDate']].forEach(([c,d])=>{
  $(c).onchange = ()=>{ if($(c).checked && !$(d).value) $(d).value = new Date().toISOString().slice(0,10); };
});
function renderRemain(){
  const t = parseFloat($('oTotal').value)||0, p = parseFloat($('oPaid').value)||0;
  const rem = t - p;
  $('oRemain').innerHTML = rem >= 0
    ? `المتبقي: <b class="pc">${fmt(rem)}</b>`
    : `المتبقي: <b class="pc">${fmt(rem)}</b> — تنبيه: المدفوع أكبر من الإجمالي`;
}
$('oTotal').oninput = renderRemain;
$('oPaid').oninput = renderRemain;
function fillOrderDatalists(){
  $('custNames').innerHTML = getCustomers().map(c=>`<option value="${c.name}">`).join('');
  $('designCodes').innerHTML = getSaved().map(s=>s.code?`<option value="${s.code}">`:'').join('');
  $('fabricNames').innerHTML = Object.values(FABRIC_NAMES).concat(['أورجانزا','كريب','حرير','ساتان دوقس','مخمل مجروح']).map(f=>`<option value="${f}">`).join('');
  const ds = $('oDesign');
  ds.innerHTML = '<option value="">— اختار تصميمًا (اختياري) —</option>' + getSaved().map(x=>`<option value="${x.code||''}">${x.code||''} — ${(x.cust&&x.cust.name)||'تصميم'}</option>`).join('');
}
$('oDesign').onchange = ()=>{ if($('oDesign').value) $('oCode').value = $('oDesign').value; };
function clearOrderForm(){
  ['oCust','oPhone','oCode','oTotal','oPaid','oDue','oCheckedDate','oFittingDate','oAlterInv','oFabric','oNotes'].forEach(id=>$(id).value='');
  $('oDesign').selectedIndex = 0;
  $('oStage').selectedIndex = 0;
  $('oChecked').checked = false; $('oFitting').checked = false; $('oAlter').checked = false;
  $('alterFields').style.display = 'none';
  fillSize(null);
  ['osBust','osWaist','osHips','osLen','osShoulder','osArm','osNeck'].forEach(id=>$(id).value='');
  renderRemain();
}
/* ---------- نظام المقاسات في الطلب ---------- */
const SIZE_CHART = {
  'S':  {n:'36', bust:84,  waist:66,  hips:92},
  'M':  {n:'38', bust:88,  waist:70,  hips:96},
  'L':  {n:'40', bust:94,  waist:76,  hips:102},
  'XL': {n:'42', bust:100, waist:82,  hips:108},
  'XXL':{n:'44', bust:106, waist:88,  hips:114},
  '46': {n:'46', bust:112, waist:94,  hips:120},
  '48': {n:'48', bust:118, waist:100, hips:126}
};
function renderReadyInfo(){
  const sz = SIZE_CHART[$('oReadySize').value];
  $('oReadyInfo').innerHTML = sz ? `مقاسات ${$('oReadySize').value} (${sz.n}): صدر ${sz.bust} — خصر ${sz.waist} — أرداف ${sz.hips} سم` : '';
}
function sizeTypeToggle(){
  const t = $('oSizeType').value;
  $('oReadyWrap').style.display = t==='ready' ? 'block' : 'none';
  $('oCustomWrap').style.display = t==='custom' ? 'block' : 'none';
  if(t==='ready') renderReadyInfo();
}
$('oSizeType').onchange = sizeTypeToggle;
$('oReadySize').onchange = renderReadyInfo;
$('oPullMeas').onclick = ()=>{
  const name = $('oCust').value.trim();
  const cu = getCustomers().find(x=>x.name===name);
  if(!cu){ toast('الزبونة دي مش متسجلة في سجل الزبائن — احفظ مقاساتها الأول من شاشة التصميم'); return; }
  $('osBust').value=cu.bust||''; $('osWaist').value=cu.waist||''; $('osHips').value=cu.hips||'';
  $('osLen').value=cu.len||''; $('osShoulder').value=cu.shoulder||''; $('osArm').value=cu.arm||''; $('osNeck').value=cu.neck||'';
  toast('سحبنا مقاسات '+name+' ✅');
};
function collectSize(){
  const t = $('oSizeType').value;
  if(t==='ready') return {type:'ready', ready:$('oReadySize').value};
  if(t==='custom') return {type:'custom', meas:{bust:$('osBust').value, waist:$('osWaist').value, hips:$('osHips').value, len:$('osLen').value, shoulder:$('osShoulder').value, arm:$('osArm').value, neck:$('osNeck').value}};
  return null;
}
function fillSize(sz){
  $('oSizeType').value = sz ? sz.type : '';
  sizeTypeToggle();
  if(sz && sz.type==='ready'){ $('oReadySize').value = sz.ready||'M'; renderReadyInfo(); }
  if(sz && sz.type==='custom' && sz.meas){
    $('osBust').value=sz.meas.bust||''; $('osWaist').value=sz.meas.waist||''; $('osHips').value=sz.meas.hips||'';
    $('osLen').value=sz.meas.len||''; $('osShoulder').value=sz.meas.shoulder||''; $('osArm').value=sz.meas.arm||''; $('osNeck').value=sz.meas.neck||'';
  }
}
function sizeLine(sz){
  if(!sz) return '';
  if(sz.type==='ready'){ const c=SIZE_CHART[sz.ready]; return `📏 مقاس جاهز ${sz.ready}${c?(' ('+c.n+'): صدر '+c.bust+'/خصر '+c.waist+'/أرداف '+c.hips):''}`; }
  if(sz.type==='custom' && sz.meas){
    const m=sz.meas;
    return '📏 مقاس مخصص: '+[m.bust&&('صدر '+m.bust), m.waist&&('خصر '+m.waist), m.hips&&('أرداف '+m.hips), m.len&&('طول '+m.len), m.shoulder&&('كتف '+m.shoulder), m.arm&&('ذراع '+m.arm), m.neck&&('رقبة '+m.neck)].filter(Boolean).join(' | ');
  }
  return '';
}

$('saveOrderBtn').onclick = ()=>{
  const o = {
    id: editingOrderId || Date.now(),
    cust: $('oCust').value.trim(), code: $('oCode').value.trim(),
    phone: $('oPhone').value.trim(), fabric: $('oFabric').value.trim(), notes: $('oNotes').value.trim(),
    total: parseFloat($('oTotal').value)||0, paid: parseFloat($('oPaid').value)||0,
    due: $('oDue').value, stage: $('oStage').value,
    size: collectSize(),
    checked: {done:$('oChecked').checked, date:$('oCheckedDate').value},
    fitting: {done:$('oFitting').checked, date:$('oFittingDate').value},
    alter: {done:$('oAlter').checked, fault:$('oFault').value, inv:$('oAlterInv').value.trim()},
    updatedAt: new Date().toISOString()
  };
  if(!o.cust && !o.code){ toast('اكتب اسم الزبونة أو كود الموديل'); return; }
  const list = getOrders();
  const i = list.findIndex(x=>x.id===o.id);
  if(i>=0) list[i] = o; else list.unshift(o);
  saveOrders(list);
  $('orderForm').style.display = 'none';
  renderOrders();
  toast('تم حفظ الطلب ✅');
};
function renderOrders(){
  const list = getOrders().filter(o=>!window.ordMatch||window.ordMatch(o));
  const el = $('ordersList');
  el.innerHTML = list.length ? '' : '<p style="color:#b9a8d8;text-align:center;margin-top:30px">لا توجد طلبات بعد — اضغط "＋ طلب جديد"</p>';
  list.forEach(o=>{
    const rem = (o.total||0) - (o.paid||0);
    const d = document.createElement('div');
    d.className = 'sitem';
    const chips = [`<span class="badge" style="background:${STAGE_COLORS[o.stage]||'#475569'}">${o.stage}</span>`];
    if(o.checked && o.checked.done) chips.push(`<span class="badge ok">✅ فُحص ${o.checked.date||''}</span>`);
    if(o.fitting && o.fitting.done) chips.push(`<span class="badge ok">👗 بروفة ${o.fitting.date||''}</span>`);
    if(o.alter && o.alter.done) chips.push(`<span class="badge warn">✂️ تعديل بعد البروفة — ${o.alter.fault==='shop'?'غلطة المحل':'غلطة الزبونة'}${o.alter.inv?(' — فاتورة '+o.alter.inv):''}</span>`);
    d.innerHTML = `<div class="si"><div class="sn">📋 ${o.cust||'بدون اسم'} ${o.code?('— 🧷 '+o.code):''}</div>
      <div class="sd">الإجمالي ${fmt(o.total)} — المدفوع ${fmt(o.paid)} — <b>المتبقي ${fmt(rem)}</b>${o.due?(' — الاستلام: '+o.due):''}</div>
      ${(o.phone||o.fabric)?('<div class="sd">'+[o.phone&&('📱 '+o.phone), o.fabric&&('🧵 '+o.fabric)].filter(Boolean).join(' — ')+'</div>'):''}
      ${o.notes?('<div class="sd">📝 '+o.notes+'</div>'):''}
      ${o.size?('<div class="sd">'+sizeLine(o.size)+'</div>'):''}
      <div class="obadges">${chips.join(' ')}</div></div>`;
    const bs = document.createElement('div');
    bs.className = 'sb';
    const eb = document.createElement('button');
    eb.textContent = 'تعديل';
    eb.onclick = ()=>{
      editingOrderId = o.id;
      $('oCust').value = o.cust||''; $('oCode').value = o.code||'';
      $('oPhone').value = o.phone||''; $('oFabric').value = o.fabric||''; $('oNotes').value = o.notes||'';
      if(o.code && [...$('oDesign').options].some(op=>op.value===o.code)) $('oDesign').value = o.code;
      $('oTotal').value = o.total||''; $('oPaid').value = o.paid||'';
      $('oDue').value = o.due||''; $('oStage').value = o.stage;
      $('oChecked').checked = !!(o.checked&&o.checked.done);
      $('oCheckedDate').value = (o.checked&&o.checked.date)||'';
      $('oFitting').checked = !!(o.fitting&&o.fitting.done);
      $('oFittingDate').value = (o.fitting&&o.fitting.date)||'';
      $('oAlter').checked = !!(o.alter&&o.alter.done);
      $('alterFields').style.display = $('oAlter').checked ? 'block' : 'none';
      $('oFault').value = (o.alter&&o.alter.fault)||'shop';
      $('oAlterInv').value = (o.alter&&o.alter.inv)||'';
      fillSize(o.size||null);
      renderRemain();
      $('orderForm').style.display = 'block';
      $('ordersDrawer').scrollTop = 0;
    };
    const db = document.createElement('button');
    db.textContent = 'حذف';
    db.onclick = ()=>{ saveOrders(getOrders().filter(x=>x.id!==o.id)); renderOrders(); };
    bs.appendChild(eb); bs.appendChild(db); if(window.ordExtra) window.ordExtra(o,bs); d.appendChild(bs);
    el.appendChild(d);
  });
}

$('savedBtn').onclick = ()=>{ renderSaved(); $('drawer').classList.add('open'); };
$('drawerClose').onclick = ()=>$('drawer').classList.remove('open');
$('custBtn').onclick = ()=>{ renderCustomers(); $('custDrawer').classList.add('open'); };
$('custDrawerClose').onclick = ()=>$('custDrawer').classList.remove('open');
$('saveCustBtn').onclick = ()=>{
  const id = upsertCustomer(custInfo());
  toast(id ? 'تم حفظ بيانات الزبونة في السجل ✅' : 'اكتب اسم الزبونة أولًا');
};
$('saveBtn').onclick = saveDesign;
$('pngBtn').onclick = ()=>exportDressPng().catch(()=>toast('تعذر التصدير'));
// removed: cardBtn
$('shareBtn').onclick = ()=>shareDesign().catch(()=>toast('تعذرت المشاركة'));

renderPresets();
if(!location.hash.startsWith('#d=')){ buildControls(); render(); }
renderPrice();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

/* ---------- نظام الدخول والصلاحيات ---------- */
const AUTH = {
  users(){ try{ return JSON.parse(localStorage.getItem('dress_users')||'[]'); }catch(e){ return []; } },
  saveUsers(u){ localStorage.setItem('dress_users', JSON.stringify(u)); },
  session(){ try{ return JSON.parse(localStorage.getItem('dress_session')||'null'); }catch(e){ return null; } },
  setSession(s){ s ? localStorage.setItem('dress_session', JSON.stringify(s)) : localStorage.removeItem('dress_session'); }
};
function lgError(m){ $('lgErr').textContent = m||''; }
let lgRole='manager';
function roleName(r){ return r==='manager'?'👑 مدير':r==='employee'?'🧵 موظف':r==='tech'?'📏 فنية القياس':'👀 ضيف'; }
function setLgRole(r){
  lgRole=r; lgError('');
  document.querySelectorAll('#lgRoles .rb').forEach(b=>b.classList.toggle('on', b.dataset.r===r));
  const hasMgr = AUTH.users().some(u=>u.role==='manager');
  $('lgCreds').style.display = r==='guest' ? 'none' : '';
  $('lgFirst').style.display = (r==='manager' && !hasMgr) ? 'block' : 'none';
  $('liBtn').textContent = r==='guest' ? '👀 دخول كضيف' : (r==='manager' && !hasMgr) ? '✅ إنشاء حساب المدير ودخول' : '🔑 دخول';
}
function showGate(){ setLgRole(lgRole); $('lgSub').textContent='سجّل دخولك للمتابعة'; $('loginGate').classList.add('open'); }
function applyRole(){
  const s = AUTH.session(); if(!s) return;
  const mgr = s.role==='manager', emp = s.role==='employee'||s.role==='tech', guest = s.role==='guest';
  $('ordersBtn').style.display = (mgr||emp) ? '' : 'none';
  $('custBtn').style.display   = (mgr||emp) ? '' : 'none';
  $('savedBtn').style.display  = mgr ? '' : 'none';
  $('empBtn').style.display    = mgr ? '' : 'none';
  $('roleBadge').textContent   = roleName(s.role);
  $('logoutBtn').style.display = '';
  $('loginGate').classList.remove('open');
}
function initAuth(){
  const s = AUTH.session();
  if(s){ applyRole(); } else { showGate(); }
  document.querySelectorAll('#lgRoles .rb').forEach(b=>b.onclick=()=>setLgRole(b.dataset.r));
  $('liBtn').onclick = ()=>{
    if(lgRole==='guest'){ AUTH.setSession({u:'ضيف', role:'guest'}); applyRole(); return; }
    const u=$('liUser').value.trim(), p=$('liPass').value;
    if(!u || !p) return lgError('اكتب اسم المستخدم وكلمة السر');
    const users=AUTH.users();
    if(lgRole==='manager' && !users.some(x=>x.role==='manager')){
      users.push({u, p, role:'manager'}); AUTH.saveUsers(users);
      AUTH.setSession({u, role:'manager'}); applyRole(); return;
    }
    const hit = users.find(x=>x.u===u && x.p===p && x.role===lgRole);
    if(!hit) return lgError('بيانات الدخول غلط أو الدور مش مطابق');
    AUTH.setSession({u:hit.u, role:hit.role}); applyRole();
  };
  $('liPass').addEventListener('keydown', e=>{ if(e.key==='Enter') $('liBtn').click(); });
  $('logoutBtn').onclick = ()=>{ AUTH.setSession(null); location.reload(); };
  $('empBtn').onclick = ()=>{ renderEmps(); $('empDrawer').classList.add('open'); };
  $('empClose').onclick = ()=>$('empDrawer').classList.remove('open');
  $('addEmpBtn').onclick = ()=>{
    const u=$('eUser').value.trim(), p=$('ePass').value;
    if(!u || !p) return;
    const users = AUTH.users();
    if(users.some(x=>x.u===u)){ $('eUser').value=''; return; }
    users.push({u, p, role:$('eRole').value}); AUTH.saveUsers(users);
    $('eUser').value=''; $('ePass').value=''; renderEmps();
  };
}
function renderEmps(){
  const list = $('empList'); list.innerHTML='';
  AUTH.users().forEach((x,i)=>{
    const d = document.createElement('div'); d.className='empRow';
    d.innerHTML = '<div><div class="nm"></div><div class="rl"></div></div>';
    d.querySelector('.nm').textContent = x.u;
    d.querySelector('.rl').textContent = roleName(x.role);
    if(x.role!=='manager'){
      const b = document.createElement('button'); b.textContent='حذف';
      b.onclick = ()=>{ const us=AUTH.users(); us.splice(i,1); AUTH.saveUsers(us); renderEmps(); };
      d.appendChild(b);
    }
    list.appendChild(d);
  });
}
initAuth();

/* ---------- صورة موديل الزبونة فوق المنيكان ---------- */
(function(){
  const card=$('previewCard'); let ov=null, img=null, srcUrl='', origUrl='', noBg=false, seed=null, picking=false, baseCv=null;
  const S={x:.5,y:.5,w:.7,rot:0,op:1};
  function box(){ const sv=$('dressView').querySelector('svg'); const c=card.getBoundingClientRect(); if(!sv) return null; const r=sv.getBoundingClientRect(); return {l:r.left-c.left,t:r.top-c.top,w:r.width,h:r.height}; }
  function place(){
    if(!ov) return; const b=box(); if(!b) return;
    const w=b.w*S.w; ov.style.width=w+'px';
    const ih=img.naturalHeight/img.naturalWidth*w;
    ov.style.left=(b.l+b.w*S.x-w/2)+'px'; ov.style.top=(b.t+b.h*S.y-ih/2)+'px';
    ov.style.transform='rotate('+S.rot+'deg)'; ov.style.opacity=S.op;
  }
  function setSrc(u){
    srcUrl=u;
    if(!ov){
      ov=document.createElement('div'); ov.id='cmOv'; img=new Image(); ov.appendChild(img); card.appendChild(ov);
      let d=null;
      ov.addEventListener('pointerdown',e=>{ if(picking){ e.stopPropagation(); e.preventDefault(); pickAt(e); return; } e.stopPropagation(); ov.setPointerCapture(e.pointerId); d={x:e.clientX,y:e.clientY,sx:S.x,sy:S.y}; ov.style.cursor='grabbing'; });
      ov.addEventListener('pointermove',e=>{ if(!d) return; const b=box(); S.x=Math.min(1.2,Math.max(-.2,d.sx+(e.clientX-d.x)/b.w)); S.y=Math.min(1.2,Math.max(-.2,d.sy+(e.clientY-d.y)/b.h)); place(); });
      ov.addEventListener('pointerup',()=>{d=null;ov.style.cursor='grab';});
      ov.addEventListener('pointerdown',e=>e.preventDefault());
    }
    img.onload=place; img.src=u; $('cmTools').style.display='';
  }
  function whiteOut(u){
    return new Promise(res=>{ const i=new Image(); i.onload=()=>{ const c=document.createElement('canvas'); const m=Math.min(1,900/Math.max(i.width,i.height)); c.width=i.width*m; c.height=i.height*m; const x=c.getContext('2d'); x.drawImage(i,0,0,c.width,c.height); const d=x.getImageData(0,0,c.width,c.height),p=d.data; for(let k=0;k<p.length;k+=4){ const mn=Math.min(p[k],p[k+1],p[k+2]); if(mn>235) p[k+3]=0; else if(mn>205) p[k+3]=Math.round(p[k+3]*(235-mn)/30); } x.putImageData(d,0,0); res(c.toDataURL('image/png')); }; i.src=u; });
  }
  $('cmBtn').onclick=()=>$('cmInput').click();
  $('cmInput').onchange=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return;
    const fr=new FileReader(); fr.onload=()=>{ const i=new Image(); i.onload=()=>{ const c=document.createElement('canvas'); const m=Math.min(1,1200/Math.max(i.width,i.height)); c.width=i.width*m; c.height=i.height*m; c.getContext('2d').drawImage(i,0,0,c.width,c.height); origUrl=c.toDataURL('image/jpeg',.9); noBg=false; seed=null; picking=false; $('cmRecTools').style.display='none'; $('cmPick').classList.remove('on'); $('cmBg').classList.remove('on'); Object.assign(S,{x:.5,y:.5,w:.7,rot:0,op:1}); $('cmScale').value=70;$('cmRot').value=0;$('cmOp').value=100; setSrc(origUrl); toast('تم وضع الموديل على المنيكان. اسحبيه لضبط المكان'); }; i.src=fr.result; }; fr.readAsDataURL(f); };

  const loadImg=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});
  async function refresh(){
    const url = noBg ? await whiteOut(origUrl) : origUrl;
    const i = await loadImg(url); const m=Math.min(1,900/Math.max(i.width,i.height));
    baseCv=document.createElement('canvas'); baseCv.width=Math.round(i.width*m); baseCv.height=Math.round(i.height*m); baseCv.getContext('2d').drawImage(i,0,0,baseCv.width,baseCv.height);
    if(!seed){ setSrc(url); return; }
    const w=baseCv.width,h=baseCv.height,x=baseCv.getContext('2d'); const d=x.getImageData(0,0,w,h),p=d.data;
    const col=$('cmColor').value, tr=parseInt(col.slice(1,3),16), tg=parseInt(col.slice(3,5),16), tb=parseInt(col.slice(5,7),16);
    const T=+$('cmTol').value, I=$('cmInt').value/100; const Ls=Math.max(30,0.299*seed[0]+0.587*seed[1]+0.114*seed[2]);
    for(let k=0;k<p.length;k+=4){ if(p[k+3]<10) continue;
      const dr=p[k]-seed[0],dg=p[k+1]-seed[1],db=p[k+2]-seed[2]; const dist=Math.sqrt(dr*dr+dg*dg+db*db);
      let wt = dist<=T*0.7?1:(dist>=T?0:(T-dist)/(T*0.3)); if(wt<=0) continue; wt*=I;
      const L=0.299*p[k]+0.587*p[k+1]+0.114*p[k+2]; const f=Math.min(2.2,Math.max(0.15,L/Ls));
      p[k]=Math.min(255,p[k]*(1-wt)+tr*f*wt); p[k+1]=Math.min(255,p[k+1]*(1-wt)+tg*f*wt); p[k+2]=Math.min(255,p[k+2]*(1-wt)+tb*f*wt); }
    x.putImageData(d,0,0); setSrc(baseCv.toDataURL('image/png'));
  }
  function pickAt(e){
    const r=img.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2; const a=-S.rot*Math.PI/180;
    const dx=e.clientX-cx, dy=e.clientY-cy; const ux=dx*Math.cos(a)-dy*Math.sin(a), uy=dx*Math.sin(a)+dy*Math.cos(a);
    const w=ov.offsetWidth, h=ov.offsetHeight; const px=Math.round((ux/w+.5)*baseCv.width), py=Math.round((uy/h+.5)*baseCv.height);
    if(px<0||py<0||px>=baseCv.width||py>=baseCv.height) return;
    const d=baseCv.getContext('2d').getImageData(Math.max(0,px-2),Math.max(0,py-2),5,5).data; let R=0,G=0,B=0,n=0;
    for(let k=0;k<d.length;k+=4){ if(d[k+3]>10){R+=d[k];G+=d[k+1];B+=d[k+2];n++;} }
    if(!n){ toast('اضغطي على جزء من الفستان'); return; }
    seed=[R/n,G/n,B/n]; picking=false; $('cmPick').classList.remove('on'); ov.style.cursor='grab'; $('cmRecTools').style.display=''; refresh(); toast('تم اختيار قماش الفستان، غيّري اللون من المنتقي');
  }
  $('cmPick').onclick=async()=>{ if(!origUrl) return; if(!baseCv) await refresh(); picking=!picking; $('cmPick').classList.toggle('on',picking); if(ov) ov.style.cursor=picking?'crosshair':'grab'; if(picking) toast('اضغطي على الفستان في الصورة اللي فوق'); };
  ['cmColor','cmInt','cmTol'].forEach(id=>$(id).oninput=()=>{ if(seed) refresh(); });
  $('cmRecOff').onclick=()=>{ seed=null; $('cmRecTools').style.display='none'; refresh(); };
  $('cmScale').oninput=e=>{S.w=e.target.value/100;place();};
  $('cmRot').oninput=e=>{S.rot=+e.target.value;place();};
  $('cmOp').oninput=e=>{S.op=e.target.value/100;place();};
  $('cmBg').onclick=async()=>{ noBg=!noBg; $('cmBg').classList.toggle('on',noBg); refresh(); };
  $('cmReset').onclick=()=>{ Object.assign(S,{x:.5,y:.5,w:.7,rot:0,op:1}); $('cmScale').value=70;$('cmRot').value=0;$('cmOp').value=100; place(); };
  $('cmDel').onclick=()=>{ if(ov){ov.remove();ov=null;img=null;} $('cmTools').style.display='none'; };
  window.cmRecolorHex=()=>seed?$('cmColor').value:null;
  window.cmComposite=async function(){
    const sv=$('dressView').querySelector('svg'); const svgStr=new XMLSerializer().serializeToString(sv);
    const {canvas}=await svgToPng(svgStr,800,1600);
    if(ov&&img){ const b=box(); const sc=canvas.width/b.w; const w=b.w*S.w*sc, ih=img.naturalHeight/img.naturalWidth*w; const ctx=canvas.getContext('2d');
      ctx.save(); ctx.globalAlpha=S.op; ctx.translate(b.w*S.x*sc,b.h*S.y*sc); ctx.rotate(S.rot*Math.PI/180); ctx.drawImage(img,-w/2,-ih/2,w,ih); ctx.restore(); }
    return canvas;
  };
  $('cmSave').onclick=async()=>{
    const sv=$('dressView').querySelector('svg'); const svgStr=new XMLSerializer().serializeToString(sv);
    const {canvas}=await svgToPng(svgStr,800,1600); const b=box(); const sc=canvas.width/b.w;
    const w=b.w*S.w*sc, ih=img.naturalHeight/img.naturalWidth*w; const ctx=canvas.getContext('2d');
    ctx.save(); ctx.globalAlpha=S.op; ctx.translate(b.w*S.x*sc,b.h*S.y*sc); ctx.rotate(S.rot*Math.PI/180); ctx.drawImage(img,-w/2,-ih/2,w,ih); ctx.restore();
    canvas.toBlob(bl=>{ downloadBlob(bl,'موديل-الزبونة-على-المنيكان.png'); toast('تم الحفظ ✅'); },'image/png');
  };
  window.addEventListener('resize',place);
  new MutationObserver(()=>setTimeout(place,0)).observe($('dressView'),{childList:true});
})();

/* ---------- ورقة شغل PDF + طلب واتساب ---------- */
(function(){
  const _waNorm=v=>{let d=String(v||'').replace(/\D/g,''); if(d.startsWith('00')) d=d.slice(2); else if(d.startsWith('0')) d='966'+d.slice(1); return d;};
  $('shopWa').value=localStorage.getItem('dress_shop_wa')||'966598646606'; $('shopWa').oninput=e=>localStorage.setItem('dress_shop_wa',_waNorm(e.target.value)); $('shopWa').onchange=e=>{ e.target.value=_waNorm(e.target.value); localStorage.setItem('dress_shop_wa',e.target.value); };
  const esc=s=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function measLines(c){ return MEAS_ALL.map(m=>[m[1],c[m[0]]]).filter(x=>x[1]); }
  function orderText(){
    const c=custInfo(), p=priceInfo(); const m=measLines(c).map(x=>x[0]+': '+x[1]+' سم').join(' | ');
    const url=location.origin+location.pathname+'#d='+encodeObj(designPayload());
    return `👗 طلب فستان${shopName()?(' - '+shopName()):''}\n${c.name?('الاسم: '+c.name+'\n'):''}${c.designer?('المصمم: '+c.designer+'\n'):''}${c.tailor?('الخياط: '+c.tailor+'\n'):''}${c.sender?('المرسل: '+c.sender+'\n'):''}${c.occ?('المناسبة: '+c.occ+'\n'):''}${c.date?('التسليم: '+c.date+'\n'):''}${summaryText()}\n${m?('المقاسات: '+m+'\n'):''}${p.entered?('السعر المقترح: '+fmt(p.suggested)+' '+p.cur+'\n'):''}${c.notes?('ملاحظات: '+c.notes+'\n'):''}افتح التصميم: ${url}`;
  }
  window.__waOrder=()=>{
    const n=($('shopWa').value||'').replace(/\D/g,'');
    window.open('https://wa.me/'+n+'?text='+encodeURIComponent(orderText()),'_blank');
  };
  function measRows(c){ return measLines(c).map(x=>[x[0],x[1]+' سم']); }
  const PAL=[['أسود','#111111'],['أبيض','#ffffff'],['رمادي','#808080'],['فضي','#c0c0c0'],['أحمر','#c0182d'],['عنابي','#7b1e3b'],['بوردو','#5a0f2e'],['وردي','#f19cbb'],['فوشيا','#c2185b'],['برتقالي','#ea7a1a'],['نحاسي','#b45309'],['ذهبي','#c9a227'],['أصفر','#f2d21b'],['بيج','#e8d8c0'],['كريمي','#f6efdf'],['بني','#6b3f1d'],['أخضر','#2e8b3d'],['زمردي','#0f766e'],['تركواز','#17a6a0'],['زيتي','#6b6b1f'],['سماوي','#6ec3e8'],['أزرق','#2a64c5'],['كحلي','#1e2f6b'],['بنفسجي','#6b21a8'],['لافندر','#b79be0'],['موف','#8e4a8f']];
  function colorNameAr(hex){ if(typeof COLOR_NAMES!=='undefined'&&COLOR_NAMES[hex]) return COLOR_NAMES[hex]; const h=(hex||'#000000').replace('#',''); const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); let best='',bd=1e9; for(const [n,c] of PAL){ const cr=parseInt(c.slice(1,3),16),cg=parseInt(c.slice(3,5),16),cb=parseInt(c.slice(5,7),16); const d=(r-cr)**2+(g-cg)**2+(b-cb)**2; if(d<bd){bd=d;best=n;} } return best; }
  async function buildSheet(){
    if(!st._code) st._code=nextCode();
    const c=custInfo(), p=priceInfo(); const comp=await window.cmComposite();
    /* الورقة لازم تعرض بيانات الطلب المحفوظة حتى لو الحقول فاضية (القياس ممكن يكون اتعمل على جهاز تاني) */
    try{
      const ord=getOrders().find(x=>x.code===st._code);
      if(ord){
        if(ord.meas){ for(const k in ord.meas){ if((c[k]===undefined||String(c[k]).trim()==='')&&String(ord.meas[k]).trim()!=='') c[k]=ord.meas[k]; } }
        if(!c.tech&&ord.msBy) c.tech=ord.msBy;
        if(!p.entered&&ord.total){ p.entered=true; p.suggested=ord.total; p._costFromTotal=true; p.cur=p.cur||'ريال'; }
      }
      if(!p.entered&&editId){ const sv=getSaved().find(x=>x.id===editId); if(sv&&sv.price&&sv.price.cost>0){ p.entered=true; p.cost=sv.price.cost; p.suggested=sv.price.suggested; p.cur=sv.price.cur||'ريال'; } }
    }catch(e){}
    const g=k=>{const s=SECTIONS.find(x=>x.key===k);const o=s.opts.find(x=>x.v===st[k]);return o?o.t:(st[k]||'—');};
    const modeName={evening:'سهرة',kids:'أطفال',hijabi:'محجبات',abaya:'عباية'}[st.mode]||'سهرة';
    const ex=selExtras().map(e=>e.t).join('، ')||'بدون';
    const colHex=(window.cmRecolorHex&&window.cmRecolorHex())||st.color; const colTxt=colorNameAr(colHex);
    const secs=[];
    const dash=v=>(v===undefined||v===null||String(v).trim()==='')?'—':v;
    secs.push(['الموديل والزبونة',[['الاسم',dash(c.name)],['رقم الجوال',dash(c.phone)],['كود الموديل',st._code],['المناسبة',dash(c.occ)],['تاريخ التسليم',dash(c.date)]]]);
    secs.push(['الفريق',[['المصمم',dash(c.designer)],['الخياط',dash(c.tailor)],['المرسل',dash(c.sender)]]]);
    secs.push(['المقاسات',[['الصدر',c.bust],['الخصر',c.waist],['الأرداف',c.hips],['الطول',c.len],['الكتف',c.shoulder],['طول الذراع',c.arm],['محيط الرقبة',c.neck]].map(r=>[r[0],r[1]?(r[1]+' سم'):'—']).concat(MEAS_X.filter(m=>c[m[0]]).map(m=>[m[1],c[m[0]]+' سم'])).concat([['فنية القياس',c.tech||'—']])]);
    secs.push(['تفاصيل التصميم',[['النوع',modeName],['الياقة',g('neck')],['الصدر',g('bodice')],['الأكمام',g('sleeves')],['الخصر',g('waist')],['التنورة',g('skirt')],['الظهر',g('back')],['الذيل',g('train')],['الإضافات',ex],['نوع القماش',FABRIC_NAMES[st.fabric]],['لون القماش',colTxt]]]);
    secs.push(['المبلغ',[['التكلفة',(p.entered&&!p._costFromTotal)?(fmt(p.cost)+' '+p.cur):'—'],['المبلغ المطلوب',p.entered?(fmt(p.suggested)+' '+p.cur):'—']]]);
    if(window.I18N&&I18N.lang==='en'){ for(let i=0;i<secs.length;i++){ secs[i]=[I18N.tr(secs[i][0]),secs[i][1].map(r=>[I18N.tr(r[0]),I18N.tr(String(r[1]))])]; } }
    const EN=!!(window.I18N&&I18N.lang==='en');
    const W=1240, colR=1200, colL=700, imgW=620, imgH=1240, top=190, F=26, LH=40;
    const cv=document.createElement('canvas'); cv.width=W; cv.height=1754; let x=cv.getContext('2d');
    function wrap(t,maxW){ const words=String(t).split(/\s+/),lines=[];let l='';for(const w of words){const tt=l?l+' '+w:w; if(x.measureText(tt).width>maxW&&l){lines.push(l);l=w;}else l=tt;} if(l)lines.push(l); return lines; }
    function layout(draw){
      let y=top; x.direction='rtl'; x.textAlign='right';
      for(const [h,rows] of secs){ if(!rows.length) continue;
        if(draw){ x.fillStyle='#000'; x.font='bold 30px Tahoma,Arial,sans-serif'; x.fillText(h,colR,y+30); x.fillStyle='#000'; x.fillRect(colL,y+42,colR-colL,3); }
        y+=62;
        for(const [k,v] of rows){ x.font=F+'px Tahoma,Arial,sans-serif'; const ls=wrap(v,colR-colL-190); const hh=Math.max(1,ls.length)*LH;
          if(draw){ x.fillStyle='#222'; x.font='bold '+F+'px Tahoma,Arial,sans-serif'; x.fillText(k,colR,y+28); x.fillStyle='#111'; x.font=F+'px Tahoma,Arial,sans-serif'; ls.forEach((l,i)=>x.fillText(l,colR-190,y+28+i*LH)); }
          y+=hh; }
        y+=18; }
      if(c.notes){ if(draw){ x.fillStyle='#000'; x.font='bold 30px Tahoma,Arial,sans-serif'; x.fillText('ملاحظات',colR,y+30); x.fillStyle='#000'; x.fillRect(colL,y+42,colR-colL,3); } y+=62; x.font=F+'px Tahoma,Arial,sans-serif'; const ls=wrap(c.notes,colR-colL); if(draw){ x.fillStyle='#111'; ls.forEach((l,i)=>x.fillText(l,colR,y+28+i*LH)); } y+=ls.length*LH+10; }
      return y; }
    const need=layout(false); const sigY=Math.max(need,top+imgH+270)+50; const H=Math.max(1754,sigY+230); cv.height=H; x=cv.getContext('2d');
    if(EN){ const _ft=x.fillText.bind(x), _di=x.drawImage.bind(x); x.setTransform(-1,0,0,1,W,0);
      x.fillText=function(t,px,py){ t=I18N.tr(String(t)); const al=x.textAlign; const a2=al==='right'?'left':al==='left'?'right':al; x.save(); x.setTransform(1,0,0,1,0,0); x.direction='ltr'; x.textAlign=a2; _ft(t,W-px,py); x.restore(); };
      x.drawImage=function(im,dx,dy,dw,dh){ x.save(); x.setTransform(1,0,0,1,0,0); _di(im,W-dx-dw,dy,dw,dh); x.restore(); }; }
    x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    x.fillStyle='#fff'; x.fillRect(0,0,W,130); x.fillStyle='#000'; x.fillRect(0,126,W,4); x.direction='rtl'; x.textAlign='right'; x.fillStyle='#000'; x.font='bold 44px Tahoma,Arial,sans-serif';
    x.fillText('ورقة تصميم فستان'+(shopName()?(' | '+shopName()):''),colR,70);
    x.font='24px Tahoma,Arial,sans-serif'; x.fillStyle='#333'; x.fillText(new Date().toLocaleDateString((window.I18N&&I18N.lang==='en'?'en-US':'ar-EG'))+(st._code?(' | '+(EN?'Code: ':'كود: ')+st._code):''),colR,108);
    x.textAlign='left'; x.direction='ltr'; x.fillStyle='#000'; x.font='bold 46px Tahoma,Arial,sans-serif'; x.fillText(st._code||'',40,80); x.font='22px Tahoma,Arial,sans-serif'; x.fillText('كود الموديل',40,110); x.textAlign='right'; x.direction='rtl';
    x.fillStyle='#f4f4f4'; x.fillRect(40,top,imgW,imgH); x.drawImage(comp,40,top,imgW,imgH); x.strokeStyle='#000'; x.lineWidth=3; x.strokeRect(40,top,imgW,imgH);
    layout(true);
    // QR يفتح التصميم
    try{
      const pl=designPayload(); const qp={m:pl.m,neck:pl.neck,bodice:pl.bodice,sleeves:pl.sleeves,waist:pl.waist,skirt:pl.skirt,back:pl.back,train:pl.train,extras:pl.extras,fabric:pl.fabric,color:pl.color,code:pl.code};
      const qurl=location.origin+location.pathname+'#d='+encodeObj(qp);
      const q=qrcode(0,'L'); q.addData(qurl); q.make(); const n=q.getModuleCount(); const qs=Math.floor(190/n)*n; const cell=qs/n;
      let qcx=40+imgW/2; if(EN) qcx=W-qcx; const qx=Math.round(qcx-qs/2), qy=top+imgH+30;
      x.save(); x.setTransform(1,0,0,1,0,0); x.fillStyle='#fff'; x.fillRect(qx-10,qy-10,qs+20,qs+20);
      x.fillStyle='#000'; for(let r=0;r<n;r++) for(let k=0;k<n;k++) if(q.isDark(r,k)) x.fillRect(qx+k*cell,qy+r*cell,cell,cell);
      x.restore();
      x.font='22px Tahoma,Arial,sans-serif'; x.fillStyle='#000'; x.textAlign='center'; x.direction='rtl'; x.fillText('امسحي الكود لفتح التصميم',40+imgW/2,qy+qs+36);
    }catch(e){}
    // خانات التوقيع (بخط اليد بعد الطباعة)
    x.strokeStyle='#000'; x.lineWidth=2; x.fillStyle='#000'; x.textAlign='center'; x.direction='rtl';
    const blocks=[['توقيع المصمم',1030],['توقيع فنية القياس',620],['توقيع الزبونة',210]];
    for(const [lb,cx] of blocks){ x.beginPath(); x.moveTo(cx-185,sigY+90); x.lineTo(cx+185,sigY+90); x.stroke(); x.font='bold 28px Tahoma,Arial,sans-serif'; x.fillText(lb,cx,sigY+130); }
    return cv;
  }
  function jpegToPdf(cv){
    const jp=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]); const jb=new Uint8Array(jp.length); for(let i=0;i<jp.length;i++) jb[i]=jp.charCodeAt(i);
    const pw=595, ph=Math.round(595*cv.height/cv.width); const enc=new TextEncoder(); const parts=[]; const offs=[]; let len=0;
    const push=u=>{parts.push(u);len+=u.length;}; const ps=s=>push(enc.encode(s));
    ps('%PDF-1.4\n'); const obj=(n,body)=>{offs[n]=len; ps(n+' 0 obj\n'+body+'\nendobj\n');};
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>'); obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
    const cs='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q'; obj(4,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    offs[5]=len; ps('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+cv.width+' /Height '+cv.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jb.length+' >>\nstream\n'); push(jb); ps('\nendstream\nendobj\n');
    const xr=len; ps('xref\n0 6\n0000000000 65535 f \n'); for(let n=1;n<=5;n++) ps(String(offs[n]).padStart(10,'0')+' 00000 n \n'); ps('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
    return new Blob(parts,{type:'application/pdf'});
  }
  let shCv=null;
  function sheetModal(){
    let m=$('sheetModal'); if(m) return m;
    m=document.createElement('div'); m.id='sheetModal'; m.style.cssText='position:fixed;inset:0;background:#000000cc;z-index:300;display:none;flex-direction:column;align-items:center;padding:10px;overflow:auto';
    m.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;position:sticky;top:0"><button class="abtn" id="shPdf">⬇️ تحميل PDF</button><button class="abtn" id="shImg">🖼️ تحميل صورة</button><button class="abtn" id="shPrint">🖨️ طباعة</button><button class="abtn" id="shWa" style="background:linear-gradient(135deg,#25d366,#128c7e);color:#fff;border:0">📲 مشاركة واتساب</button><button class="abtn" id="shX">✕ إغلاق</button></div><img id="shPrev" style="max-width:min(100%,640px);background:#fff;border-radius:8px">';
    document.body.appendChild(m); m.querySelector('#shX').onclick=()=>m.style.display='none';
    const nm=()=>'ورقة-تصميم'+(custInfo().name?('-'+custInfo().name):'');
    m.querySelector('#shPdf').onclick=()=>downloadBlob(jpegToPdf(shCv),nm()+'.pdf');
    m.querySelector('#shImg').onclick=()=>shCv.toBlob(b=>downloadBlob(b,nm()+'.png'),'image/png');
    m.querySelector('#shPrint').onclick=()=>{ const fr=document.createElement('iframe'); fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(fr);
      fr.onload=()=>setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){} setTimeout(()=>fr.remove(),60000);},400);
      fr.srcdoc='<!doctype html><meta charset="utf-8"><style>@page{margin:0}body{margin:0}img{width:100%;display:block}</style><img src="'+shCv.toDataURL('image/jpeg',.92)+'">'; };
    m.querySelector('#shWa').onclick=async()=>{
      const file=new File([jpegToPdf(shCv)],nm()+'.pdf',{type:'application/pdf'}); const text='👗 ورقة تصميم'+(shopName()?(' - '+shopName()):'')+(custInfo().name?(' - '+custInfo().name):'');
      if(navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],text}); return; }catch(e){ if(e.name==='AbortError') return; } }
      downloadBlob(file,file.name); const n=($('shopWa').value||'').replace(/\D/g,''); toast('اتحمّل الملف. ابعتيه في واتساب كمرفق'); setTimeout(()=>window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text),'_blank'),600); };
    return m;
  }
  $('sheetBtn').onclick=async()=>{
    toast('جاري تجهيز الورقة…'); try{ shCv=await buildSheet(); }catch(e){ toast('تعذّر تجهيز الورقة'); return; }
    const m=sheetModal(); m.querySelector('#shPrev').src=shCv.toDataURL('image/jpeg',.85); m.style.display='flex';
  };
})();
