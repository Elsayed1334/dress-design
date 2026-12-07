/* محرك رسم الفستان — يبني SVG من اجزاء مختارة */
/* نظام احداثيات: viewBox 0 0 400 800 — محور الفستان x=200 */

const GEO_BASE = {
  cx: 200,
  neckY: 132,
  shoulderY: 152,
  shoulderHalf: 56,
  bustY: 218,
  bustHalf: 63,
  waistY: 336,
  waistHalf: 44,
  hipY: 432,
  hipHalf: 68,
  hemY: 716
};
const GEO_KIDS = {
  cx: 200,
  neckY: 158,
  shoulderY: 178,
  shoulderHalf: 50,
  bustY: 240,
  bustHalf: 51,
  waistY: 318,
  waistHalf: 47,
  hipY: 398,
  hipHalf: 62,
  hemY: 596
};
const GEO = Object.assign({}, GEO_BASE);
let MODE = 'evening';
function setMode(m){
  MODE = m;
  const src = m==='kids' ? GEO_KIDS : GEO_BASE;
  Object.assign(GEO, src);
}
function kidHead(){ return MODE==='kids'; }

/* ---------- وضع «على عارضة» — صورة عارضة واقعية بدل المانيكان ---------- */
const GEO_PHOTO = {cx:200, neckY:148, shoulderY:168, shoulderHalf:70, bustY:250, bustHalf:54, waistY:305, waistHalf:53, hipY:410, hipHalf:74, hemY:740};
let PHOTO_MODE=false, PHOTO_IMG='', PHOTO_IMG_H='';
function setPhotoMode(v){ PHOTO_MODE=!!v; }
function setPhotoImages(a,h){ PHOTO_IMG=a||''; PHOTO_IMG_H=h||''; }
function photoImgFor(mode){ return mode==='hijabi' ? (PHOTO_IMG_H||PHOTO_IMG) : PHOTO_IMG; }
function photoOn(st){ return PHOTO_MODE && st.mode!=='kids' && !!photoImgFor(st.mode); }
function photoTag(mode){ return `<image href="${photoImgFor(mode)}" x="0" y="0" width="400" height="800" preserveAspectRatio="xMidYMid slice"/>`; }

/* أكمام وجلد للوضع الفوتوغرافي: مضلعات على قياس ذراع العارضة الحقيقي */
const PHOTO_SKIN = '#f2c5b0';
const ARM_L=[[178,116,140],[228,108,134],[268,109,137],[308,101,134],[348,98,123],[388,94,114],[420,93,110]];
const ARM_R=[[178,260,284],[228,260,288],[268,260,289],[308,264,296],[348,275,299],[388,283,304],[420,279,299]];
function _edgeAt(arm,y,idx){
  if(y<=arm[0][0]) return arm[0][idx];
  for(let i=0;i<arm.length-1;i++){
    const a=arm[i],b=arm[i+1];
    if(y>=a[0]&&y<=b[0]){const f=(y-a[0])/(b[0]-a[0]);return a[idx]+(b[idx]-a[idx])*f;}
  }
  return arm[arm.length-1][idx];
}
function _sleeveD(arm,yEnd,grow,right,yStart){
  const y0 = yStart||168;
  const N=8;
  let d='';
  for(let i=0;i<=N;i++){
    const y=y0+(yEnd-y0)*i/N;
    const g=grow?grow(y):0;
    const x=_edgeAt(arm,y,1)+(right?g:-g);
    d+=(i===0?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)+' ';
  }
  const gE=grow?grow(yEnd):0;
  const xo=_edgeAt(arm,yEnd,1)+(right?gE:-gE), xi=_edgeAt(arm,yEnd,2)+(right?-gE:gE);
  d+=`Q ${((xo+xi)/2).toFixed(1)} ${(yEnd+12).toFixed(1)}, ${xi.toFixed(1)} ${yEnd.toFixed(1)} `;
  for(let i=N;i>=0;i--){
    const y=y0+(yEnd-y0)*i/N;
    const g=grow?grow(y):0;
    const x=_edgeAt(arm,y,2)+(right?-g:g);
    d+='L'+x.toFixed(1)+' '+y.toFixed(1)+' ';
  }
  return d+'Z';
}
function _bothSleeves(yEnd,grow,yStart){
  return _sleeveD(ARM_L,yEnd,grow,false,yStart)+' '+_sleeveD(ARM_R,yEnd,grow,true,yStart);
}
function photoSleevesPath(kind){
  const lin=(base,extra)=>y=>y<=310?base:base+(y-310)/115*extra;
  switch(kind){
    case 'none': return '';
    case 'cap': return _bothSleeves(240,()=>4);
    case 'elbow': return _bothSleeves(318,()=>3);
    case 'long': return _bothSleeves(432,()=>3);
    case 'bell': return _bothSleeves(426,lin(2,16));
    case 'puff': return 'M 128 184 m -27 0 a 27 30 0 1 0 54 0 a 27 30 0 1 0 -54 0 M 272 184 m -27 0 a 27 30 0 1 0 54 0 a 27 30 0 1 0 -54 0';
    case 'flutter': return _bothSleeves(266,()=>13);
    case 'bishop': return _bothSleeves(430,lin(3,13));
    case 'wide': return _bothSleeves(428,lin(7,16));
    default: return _bothSleeves(432,()=>3);
  }
}
function photoSkinUnder(st){
  const cx=GEO.cx;
  let s='';
  // صدر ورقبة بلون الجلد فوق البديل الرمادي (تحت الفستان) — لا يلزم مع الياقة العالية أو الحجاب
  if(st.mode!=='hijabi' && st.neck!=='high')
  s += `<path d="M ${cx-21} 138 Q ${cx-31} 152 ${cx-34} 172 Q ${cx-36} 192 ${cx-29} 206 Q ${cx} 214 ${cx+29} 206 Q ${cx+36} 192 ${cx+34} 172 Q ${cx+31} 152 ${cx+21} 138 Z" fill="${PHOTO_SKIN}"/>`;
  // ذراعين مكشوفتين لو من غير أكمام
  if(st.sleeves==='none'){
    s += `<path d="${_bothSleeves(446,null,178)}" fill="${PHOTO_SKIN}"/>`;
    // أكتاف مكشوفة للفستان بدون أكمام
    s += `<path d="M ${cx-38} 146 C ${cx-56} 148 ${cx-68} 158 ${cx-73} 176 L ${cx-73} 190 L ${cx+73} 190 L ${cx+73} 176 C ${cx+68} 158 ${cx+56} 148 ${cx+38} 146 Z" fill="${PHOTO_SKIN}"/>`;
  }
  return s;
}

/* ---------- خامات القماش ---------- */
function shade(hex, f){ // f>0 افتح, f<0 اغمق
  const n = parseInt(hex.slice(1), 16);
  let r = (n>>16)&255, g=(n>>8)&255, b=n&255;
  const t = f>0 ? 255 : 0, a = Math.abs(f);
  r = Math.round(r+(t-r)*a); g = Math.round(g+(t-g)*a); b = Math.round(b+(t-b)*a);
  return `rgb(${r},${g},${b})`;
}

function fabricDefs(fabric, color, img){
  const base = color, light = shade(color,.32), dark = shade(color,-.28), darkest = shade(color,-.45);
  let defs = '';
  if(img){
    defs += `<pattern id="pPhoto" patternUnits="userSpaceOnUse" x="0" y="0" width="400" height="800">
      <image href="${img}" x="0" y="0" width="400" height="800" preserveAspectRatio="xMidYMid slice"/></pattern>
      <linearGradient id="gPhotoShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="rgba(0,0,0,.28)"/><stop offset=".3" stop-color="rgba(0,0,0,0)"/>
      <stop offset=".5" stop-color="rgba(255,255,255,.16)"/><stop offset=".72" stop-color="rgba(0,0,0,0)"/>
      <stop offset="1" stop-color="rgba(0,0,0,.28)"/></linearGradient>`;
  }
  defs += `<linearGradient id="gSatin" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${dark}"/><stop offset=".28" stop-color="${base}"/>
    <stop offset=".5" stop-color="${light}"/><stop offset=".72" stop-color="${base}"/>
    <stop offset="1" stop-color="${dark}"/></linearGradient>`;
  defs += `<linearGradient id="gVelvet" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${darkest}"/><stop offset=".5" stop-color="${dark}"/>
    <stop offset="1" stop-color="${darkest}"/></linearGradient>`;
  defs += `<linearGradient id="gChiffon" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${dark}"/><stop offset=".5" stop-color="${light}"/>
    <stop offset="1" stop-color="${dark}"/></linearGradient>`;
  defs += `<pattern id="pLace" width="26" height="26" patternUnits="userSpaceOnUse">
    <rect width="26" height="26" fill="${base}"/>
    <circle cx="13" cy="13" r="5.5" fill="none" stroke="${shade(color,.55)}" stroke-width="1.4"/>
    <circle cx="13" cy="13" r="1.8" fill="${shade(color,.55)}"/>
    <circle cx="0" cy="0" r="3.2" fill="none" stroke="${shade(color,.4)}" stroke-width="1"/>
    <circle cx="26" cy="0" r="3.2" fill="none" stroke="${shade(color,.4)}" stroke-width="1"/>
    <circle cx="0" cy="26" r="3.2" fill="none" stroke="${shade(color,.4)}" stroke-width="1"/>
    <circle cx="26" cy="26" r="3.2" fill="none" stroke="${shade(color,.4)}" stroke-width="1"/></pattern>`;
  defs += `<pattern id="pTulle" width="14" height="14" patternUnits="userSpaceOnUse">
    <rect width="14" height="14" fill="${base}" fill-opacity=".55"/>
    <circle cx="3.5" cy="3.5" r="1.1" fill="${shade(color,.5)}" fill-opacity=".8"/>
    <circle cx="10.5" cy="10.5" r="1.1" fill="${shade(color,.5)}" fill-opacity=".8"/></pattern>`;
  defs += `<pattern id="pSequin" width="18" height="18" patternUnits="userSpaceOnUse">
    <rect width="18" height="18" fill="${dark}"/>
    <circle cx="4" cy="5" r="2" fill="${shade(color,.65)}"/><circle cx="13" cy="12" r="2" fill="${shade(color,.8)}"/>
    <circle cx="9" cy="2.5" r="1.1" fill="#fff" fill-opacity=".9"/><circle cx="16.5" cy="6.5" r="1" fill="#fff" fill-opacity=".7"/></pattern>`;
  return defs;
}

function fabricFill(fabric, img){
  if(img) return 'url(#pPhoto)';
  return {satin:'url(#gSatin)', velvet:'url(#gVelvet)', lace:'url(#pLace)',
          tulle:'url(#pTulle)', chiffon:'url(#gChiffon)', sequin:'url(#pSequin)'}[fabric] || 'url(#gSatin)';
}
function fabricOpacity(fabric){ return fabric==='tulle' ? .8 : fabric==='chiffon' ? .88 : 1; }

/* ---------- الياقة (الرقبة) — الحافة العلوية للصدر ---------- */
/* ترجع: { top: مسار الحافة العلوية من الكتف الايسر للايمن, straps: عناصر اضافية, bare: هل الاكتاف مكشوفة } */
function necklineTop(kind){
  const {cx, neckY, shoulderY, shoulderHalf} = GEO;
  const L = cx-shoulderHalf, R = cx+shoulderHalf;
  switch(kind){
    case 'sweetheart':
      return {top:`L ${L} ${shoulderY+8} C ${L+16} ${shoulderY+34}, ${cx-14} ${shoulderY+38}, ${cx} ${shoulderY+20} C ${cx+14} ${shoulderY+38}, ${R-16} ${shoulderY+34}, ${R} ${shoulderY+8}`};
    case 'v':
      return {top:`L ${L} ${shoulderY+4} L ${cx} ${shoulderY+62} L ${R} ${shoulderY+4}`};
    case 'scoop':
      return {top:`L ${L} ${shoulderY+6} Q ${cx} ${shoulderY+52}, ${R} ${shoulderY+6}`};
    case 'square':
      return {top:`L ${L} ${shoulderY+34} L ${R} ${shoulderY+34}`};
    case 'offshoulder':
      return {top:`L ${L-6} ${shoulderY+30} L ${R+6} ${shoulderY+30}`, band:true};
    case 'halter':
      return {top:`L ${L+14} ${neckY+6} Q ${cx} ${neckY+30}, ${R-14} ${neckY+6}`,
              straps:`M ${L+14} ${neckY+6} L ${L+26} ${shoulderY+30} L ${R-26} ${shoulderY+30} L ${R-14} ${neckY+6}`};
    case 'oneshoulder':
      return {top:`L ${L+4} ${shoulderY+2} Q ${cx} ${shoulderY+44}, ${R} ${shoulderY+34}`, onesided:true};
    case 'high':
      return {top:`L ${L+20} ${neckY-2} Q ${cx} ${neckY+18}, ${R-20} ${neckY-2}`, highneck:true};
    case 'boat':
      return {top:`L ${L-2} ${shoulderY+4} Q ${cx} ${shoulderY+34}, ${R+2} ${shoulderY+4}`};
    case 'illusion':
      return {top:`L ${L+20} ${neckY-2} Q ${cx} ${neckY+18}, ${R-20} ${neckY-2}`, highneck:true, illusion:true};
  }
  return {top:`L ${L} ${shoulderY+6} Q ${cx} ${shoulderY+52}, ${R} ${shoulderY+6}`};
}

/* ---------- جسم الصدر ---------- */
function bodicePath(kind, neck){
  const g = GEO, cx = g.cx;
  const Ls = cx-g.shoulderHalf, Rs = cx+g.shoulderHalf;
  const n = necklineTop(neck);
  const seamY = kind==='empire' ? g.bustY+26 : g.waistY;
  const seamHalf = kind==='empire' ? g.bustHalf-8 : g.waistHalf;
  let p = `M ${Ls} ${g.shoulderY} `;
  // الجانب الايسر نازل
  p += `C ${cx-g.bustHalf-6} ${g.bustY-10}, ${cx-g.bustHalf} ${g.bustY+8}, ${cx-g.bustHalf} ${g.bustY+18} `;
  p += `C ${cx-g.bustHalf+6} ${(g.bustY+seamY)/2}, ${cx-seamHalf-8} ${seamY-16}, ${cx-seamHalf} ${seamY} `;
  p += `L ${cx+seamHalf} ${seamY} `;
  // الجانب الايمن طالع
  p += `C ${cx+seamHalf+8} ${seamY-16}, ${cx+g.bustHalf-6} ${(g.bustY+seamY)/2}, ${cx+g.bustHalf} ${g.bustY+18} `;
  p += `C ${cx+g.bustHalf} ${g.bustY+8}, ${cx+g.bustHalf+6} ${g.bustY-10}, ${Rs} ${g.shoulderY} `;
  // الحافة العلوية (من اليمين لليسار) — نعكس مسار الياقة
  p += mirrorX(n.top) + ' Z';
  return {path:p, seamY, seamHalf, neckInfo:n};
}

/* عكس اتجاه مسار SVG حول المحور x=200 (لرسم الحافة العلوية من اليمين لليسار) */
function mirrorX(p){
  const tokens = p.match(/[MLCQZ]|-?\d+\.?\d*/g) || [];
  let out = '', xi = 0;
  for(const t of tokens){
    if(/^[MLCQZ]$/.test(t)){ out += t + ' '; xi = 0; continue; }
    const v = parseFloat(t);
    out += (xi % 2 === 0 ? (400 - v) : v) + ' ';
    xi++;
  }
  return out.trim();
}


/* ---------- الاكمام ---------- */
function sleevesPath(kind){
  const g = GEO, cx = g.cx;
  const Ls = cx-g.shoulderHalf, Rs = cx+g.shoulderHalf;
  const sy = g.shoulderY;
  switch(kind){
    case 'none': return '';
    case 'cap':
      return `M ${Ls} ${sy} Q ${Ls-16} ${sy+8}, ${Ls-12} ${sy+34} L ${Ls+6} ${sy+30} Q ${Ls} ${sy+14}, ${Ls} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+16} ${sy+8}, ${Rs+12} ${sy+34} L ${Rs-6} ${sy+30} Q ${Rs} ${sy+14}, ${Rs} ${sy} Z`;
    case 'elbow':
      return `M ${Ls} ${sy} Q ${Ls-18} ${sy+10}, ${Ls-14} ${sy+120} L ${Ls+4} ${sy+122} Q ${Ls+4} ${sy+40}, ${Ls+2} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+18} ${sy+10}, ${Rs+14} ${sy+120} L ${Rs-4} ${sy+122} Q ${Rs-4} ${sy+40}, ${Rs-2} ${sy} Z`;
    case 'long':
      return `M ${Ls} ${sy} Q ${Ls-16} ${sy+10}, ${Ls-12} ${sy+120} Q ${Ls-10} ${sy+200}, ${Ls-8} ${sy+250} L ${Ls+8} ${sy+250} Q ${Ls+8} ${sy+120}, ${Ls+2} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+16} ${sy+10}, ${Rs+12} ${sy+120} Q ${Rs+10} ${sy+200}, ${Rs+8} ${sy+250} L ${Rs-8} ${sy+250} Q ${Rs-8} ${sy+120}, ${Rs-2} ${sy} Z`;
    case 'bell':
      return `M ${Ls} ${sy} Q ${Ls-20} ${sy+10}, ${Ls-34} ${sy+150} L ${Ls-2} ${sy+158} Q ${Ls+6} ${sy+60}, ${Ls+2} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+20} ${sy+10}, ${Rs+34} ${sy+150} L ${Rs+2} ${sy+158} Q ${Rs-6} ${sy+60}, ${Rs-2} ${sy} Z`;
    case 'puff':
      return `M ${Ls} ${sy} Q ${Ls-34} ${sy+6}, ${Ls-30} ${sy+52} Q ${Ls-14} ${sy+62}, ${Ls+4} ${sy+52} Q ${Ls+4} ${sy+20}, ${Ls} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+34} ${sy+6}, ${Rs+30} ${sy+52} Q ${Rs+14} ${sy+62}, ${Rs-4} ${sy+52} Q ${Rs-4} ${sy+20}, ${Rs} ${sy} Z`;
    case 'flutter':
      return `M ${Ls} ${sy} Q ${Ls-38} ${sy+10}, ${Ls-44} ${sy+78} Q ${Ls-22} ${sy+96}, ${Ls+2} ${sy+82} Q ${Ls+4} ${sy+30}, ${Ls} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+38} ${sy+10}, ${Rs+44} ${sy+78} Q ${Rs+22} ${sy+96}, ${Rs-2} ${sy+82} Q ${Rs-4} ${sy+30}, ${Rs} ${sy} Z`;
    case 'bishop':
      return `M ${Ls} ${sy} Q ${Ls-28} ${sy+12}, ${Ls-36} ${sy+140} Q ${Ls-38} ${sy+210}, ${Ls-26} ${sy+248} L ${Ls+2} ${sy+248} Q ${Ls+16} ${sy+140}, ${Ls+6} ${sy+50} Q ${Ls+4} ${sy+18}, ${Ls} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+28} ${sy+12}, ${Rs+36} ${sy+140} Q ${Rs+38} ${sy+210}, ${Rs+26} ${sy+248} L ${Rs-2} ${sy+248} Q ${Rs-16} ${sy+140}, ${Rs-6} ${sy+50} Q ${Rs-4} ${sy+18}, ${Rs} ${sy} Z`;
    case 'wide':
      return `M ${Ls} ${sy} Q ${Ls-32} ${sy+14}, ${Ls-46} ${sy+140} L ${Ls-42} ${sy+255} L ${Ls+4} ${sy+255} Q ${Ls+10} ${sy+120}, ${Ls+4} ${sy+20} L ${Ls} ${sy} Z
              M ${Rs} ${sy} Q ${Rs+32} ${sy+14}, ${Rs+46} ${sy+140} L ${Rs+42} ${sy+255} L ${Rs-4} ${sy+255} Q ${Rs-10} ${sy+120}, ${Rs-4} ${sy+20} L ${Rs} ${sy} Z`;
  }
  return '';
}

/* ---------- التنورة ---------- */
function skirtPath(style, seamY, seamHalf){
  const g = GEO, cx = g.cx;
  const hemY = g.hemY;
  switch(style){
    case 'mermaid': {
      const kneeY = 580, kneeHalf = 54, hemHalf = 108;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-6} ${seamY+40}, ${cx-g.hipHalf} ${g.hipY}, ${cx-kneeHalf-4} ${kneeY}
        Q ${cx-hemHalf-14} ${(kneeY+hemY)/2+30}, ${cx-hemHalf} ${hemY}
        L ${cx+hemHalf} ${hemY}
        Q ${cx+hemHalf+14} ${(kneeY+hemY)/2+30}, ${cx+kneeHalf+4} ${kneeY}
        C ${cx+g.hipHalf} ${g.hipY}, ${cx+g.hipHalf+6} ${seamY+40}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'aline': {
      const hemHalf = 112;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-4} ${seamY+50}, ${cx-hemHalf+18} ${hemY-160}, ${cx-hemHalf} ${hemY}
        L ${cx+hemHalf} ${hemY}
        C ${cx+hemHalf-18} ${hemY-160}, ${cx+g.hipHalf+4} ${seamY+50}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'ballgown': {
      const hemHalf = 152;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-hemHalf+10} ${seamY+60}, ${cx-hemHalf-10} ${hemY-120}, ${cx-hemHalf} ${hemY}
        Q ${cx} ${hemY+16}, ${cx+hemHalf} ${hemY}
        C ${cx+hemHalf+10} ${hemY-120}, ${cx+hemHalf-10} ${seamY+60}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'sheath': {
      const hemHalf = 70;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf} ${seamY+45}, ${cx-hemHalf-2} ${g.hipY+40}, ${cx-hemHalf} ${hemY}
        L ${cx+hemHalf} ${hemY}
        C ${cx+hemHalf+2} ${g.hipY+40}, ${cx+g.hipHalf} ${seamY+45}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'trumpet': {
      const kneeY = 470, kneeHalf = 56, hemHalf = 122;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-6} ${seamY+40}, ${cx-g.hipHalf} ${g.hipY}, ${cx-kneeHalf-4} ${kneeY}
        Q ${cx-hemHalf-16} ${(kneeY+hemY)/2+40}, ${cx-hemHalf} ${hemY}
        L ${cx+hemHalf} ${hemY}
        Q ${cx+hemHalf+16} ${(kneeY+hemY)/2+40}, ${cx+kneeHalf+4} ${kneeY}
        C ${cx+g.hipHalf} ${g.hipY}, ${cx+g.hipHalf+6} ${seamY+40}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'highlow': {
      const hemHalf = 110, sideY = 505, midY = 545;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-4} ${seamY+50}, ${cx-hemHalf+14} ${sideY-120}, ${cx-hemHalf} ${sideY}
        Q ${cx} ${midY+22}, ${cx+hemHalf} ${sideY}
        C ${cx+hemHalf-14} ${sideY-120}, ${cx+g.hipHalf+4} ${seamY+50}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'tiered': {
      const hemHalf = 118;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-4} ${seamY+50}, ${cx-hemHalf+18} ${hemY-160}, ${cx-hemHalf} ${hemY}
        Q ${cx} ${hemY+12}, ${cx+hemHalf} ${hemY}
        C ${cx+hemHalf-18} ${hemY-160}, ${cx+g.hipHalf+4} ${seamY+50}, ${cx+seamHalf} ${seamY} Z`;
    }
    case 'short': {
      const sHemY = 492, hemHalf = 92;
      return `M ${cx-seamHalf} ${seamY}
        C ${cx-g.hipHalf-2} ${seamY+40}, ${cx-hemHalf+8} ${sHemY-60}, ${cx-hemHalf} ${sHemY}
        Q ${cx} ${sHemY+14}, ${cx+hemHalf} ${sHemY}
        C ${cx+hemHalf-8} ${sHemY-60}, ${cx+g.hipHalf+2} ${seamY+40}, ${cx+seamHalf} ${seamY} Z`;
    }
  }
  return '';
}

/* ---------- الذيل ---------- */
function trainPath(kind, seamY, seamHalf, skirtStyle){
  if(kind==='none') return '';
  const g = GEO, cx = g.cx;
  const hemY = g.hemY;
  const len = {sweep:60, court:95, chapel:130, cathedral:210}[kind] || 60;
  const wTop = skirtStyle==='ballgown' ? 120 : 86;
  const wBot = wTop + len*.55;
  const endY = hemY + len;
  return `M ${cx-wTop} ${g.hipY+60}
    C ${cx-wTop-14} ${hemY-60}, ${cx-wBot} ${endY-40}, ${cx-wBot+10} ${endY}
    Q ${cx} ${endY+26}, ${cx+wBot-10} ${endY}
    C ${cx+wBot} ${endY-40}, ${cx+wTop+14} ${hemY-60}, ${cx+wTop} ${g.hipY+60} Z`;
}

/* ---------- الظهر ---------- */
function backTopPath(kind){
  const g = GEO, cx = g.cx;
  const Ls = cx-g.shoulderHalf, Rs = cx+g.shoulderHalf;
  switch(kind){
    case 'closed': return `L ${Ls+18} ${g.neckY} Q ${cx} ${g.neckY+16}, ${Rs-18} ${g.neckY}`;
    case 'vback': return `L ${Ls} ${g.shoulderY+6} L ${cx} ${g.waistY-40} L ${Rs} ${g.shoulderY+6}`;
    case 'scoopback': return `L ${Ls} ${g.shoulderY+8} Q ${cx} ${g.waistY-70}, ${Rs} ${g.shoulderY+8}`;
    case 'laceback': return `L ${Ls+14} ${g.neckY+2} Q ${cx} ${g.neckY+20}, ${Rs-14} ${g.neckY+2}`;
    case 'keyhole': return `L ${Ls+18} ${g.neckY} Q ${cx} ${g.neckY+16}, ${Rs-18} ${g.neckY}`;
    case 'crisscross': return `L ${Ls+6} ${g.shoulderY+2} Q ${cx} ${g.waistY-95}, ${Rs+6} ${g.shoulderY+2}`;
  }
  return '';
}

/* ---------- الاكسسوارات ---------- */
function extrasSvg(extras, seamY, seamHalf, color){
  const cx = GEO.cx;
  let s = '';
  if(extras.belt){
    s += `<rect x="${cx-seamHalf-3}" y="${seamY-9}" width="${seamHalf*2+6}" height="18" rx="8" fill="${shade(color,-.4)}" stroke="${shade(color,.5)}" stroke-width="1.2"/>`;
  }
  if(extras.bow){
    const by = seamY + (extras.belt? 0 : 4);
    s += `<g fill="${shade(color,.25)}" stroke="${shade(color,-.3)}" stroke-width="1.5">
      <path d="M ${cx} ${by} C ${cx-26} ${by-16}, ${cx-38} ${by+16}, ${cx} ${by+4} Z"/>
      <path d="M ${cx} ${by} C ${cx+26} ${by-16}, ${cx+38} ${by+16}, ${cx} ${by+4} Z"/>
      <circle cx="${cx}" cy="${by+2}" r="5" fill="${shade(color,-.2)}"/>
      <path d="M ${cx-4} ${by+6} L ${cx-10} ${by+34} M ${cx+4} ${by+6} L ${cx+10} ${by+34}" fill="none"/></g>`;
  }
  return s;
}

/* طبقة التل العلوية فوق التنورة */
function overlaySvg(skirtD){
  if(!skirtD) return '';
  return `<path d="${skirtD}" fill="url(#pTulle)" opacity=".5"/>`;
}

/* ترتر موزع */
function sparkleSvg(seamY, hemY, spread){
  let s = '<g fill="#fff">';
  const pts = [[-40,420],[30,450],[-60,520],[55,540],[0,600],[-80,600],[80,630],[-30,660],[40,690],[-15,480],[70,470],[-70,450],[15,380],[-45,370]];
  for(const [dx,y] of pts){
    if(y<seamY+14||y>hemY-8) continue;
    const r = 1.4+((dx*dx+y)%3);
    s += `<circle cx="${GEO.cx+dx*(spread/100)}" cy="${y}" r="${r}" opacity=".85"/>`;
  }
  return s+'</g>';
}

/* ---------- التطريز اليدوي (مسارات حرة) ---------- */
function strokesSvg(strokes){
  if(!strokes || !strokes.length) return '';
  let s = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
  for(const k of strokes){
    if(!k.pts || k.pts.length < 2) continue;
    s += `<polyline points="${k.pts}" stroke="${k.c}" stroke-width="${k.w}" opacity=".92"/>`;
  }
  return s + '</g>';
}

function photoShade(paths){
  let s = '';
  for(const d of paths){ if(d) s += `<path d="${d}" fill="url(#gPhotoShade)"/>`; }
  return s;
}

/* ---------- التجميع الكامل ---------- */
function buildDress(st){
  const usePhoto = photoOn(st);
  if(usePhoto) Object.assign(GEO, GEO_PHOTO);
  const fill = fabricFill(st.fabric, st.fabricImg);
  const op = st.fabricImg ? .96 : fabricOpacity(st.fabric);
  const b = bodicePath(st.waist==='empire'?'empire':'natural', st.neck);
  const sk = skirtPath(st.skirt, b.seamY, b.seamHalf);
  const tr = trainPath(st.train, b.seamY, b.seamHalf, st.skirt);
  const sl = usePhoto ? photoSleevesPath(st.sleeves) : sleevesPath(st.sleeves);
  const isShort = st.skirt==='short';
  const hemY = isShort?492:GEO.hemY;

  let inner = '';
  if(usePhoto) inner += photoSkinUnder(st);
  // الذيل خلف كل حاجة
  if(tr) inner += `<path d="${tr}" fill="${fill}" opacity="${op*0.92}" stroke="${shade(st.color,-.35)}" stroke-width="1.4"/>`;
  // التنورة
  inner += `<path d="${sk}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.6"/>`;
  if(st.extras.overlay) inner += overlaySvg(sk);
  // طيات التنورة
  inner += skirtFolds(st.skirt, b.seamY, b.seamHalf, hemY);
  // الاكمام والصدر (في الوضع الفوتوغرافي الكم فوق الصدر عشان يغطي التقاء الذراع)
  if(usePhoto){
    inner += `<path d="${b.path}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.8"/>`;
    if(sl) inner += `<path d="${sl}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.5"/>`;
  } else {
    if(sl) inner += `<path d="${sl}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.5"/>`;
    inner += `<path d="${b.path}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.8"/>`;
  }
  if(st.fabricImg) inner += photoShade([tr, sk, sl, b.path]);
  // ياقة شفافة تل
  if(b.neckInfo.illusion){
    const cxI = GEO.cx, LsI = cxI-GEO.shoulderHalf+20, RsI = cxI+GEO.shoulderHalf-20;
    inner += `<path d="M ${LsI} ${GEO.neckY-2} Q ${cxI} ${GEO.neckY+18}, ${RsI} ${GEO.neckY-2} L ${RsI-10} ${GEO.shoulderY+30} Q ${cxI} ${GEO.shoulderY+56}, ${LsI+10} ${GEO.shoulderY+30} Z" fill="url(#pTulle)" opacity=".8" stroke="${shade(st.color,.3)}" stroke-width=".8"/>`;
  }
  inner += bodiceDetails(st, b);
  // بيبلم: كشكشة عند الخصر
  if(st.bodice==='peplum'){
    const cxP = GEO.cx, sH = b.seamHalf;
    inner += `<path d="M ${cxP-sH} ${b.seamY-4} C ${cxP-sH-26} ${b.seamY+30}, ${cxP-sH-30} ${b.seamY+52}, ${cxP-sH-24} ${b.seamY+64} Q ${cxP} ${b.seamY+84}, ${cxP+sH+24} ${b.seamY+64} C ${cxP+sH+30} ${b.seamY+52}, ${cxP+sH+26} ${b.seamY+30}, ${cxP+sH} ${b.seamY-4} Z" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.4"/>`;
  }
  // تنورة طبقات: خطوط الطبقات
  if(st.skirt==='tiered'){
    const cxT = GEO.cx, hemY2 = isShort?492:GEO.hemY;
    inner += '<g stroke="'+shade(st.color,-.28)+'" stroke-width="1.4" fill="none" opacity=".8">';
    for(let i=1;i<=3;i++){
      const ty = b.seamY + (hemY2-b.seamY)*i/4;
      const hw = b.seamHalf + (118-b.seamHalf)*i/4;
      inner += `<path d="M ${cxT-hw} ${ty} Q ${cxT} ${ty+22}, ${cxT+hw} ${ty}"/>`;
    }
    inner += '</g>';
  }
  // عباية: خط الوسط (مغلقة) او فتحة الامام (مفتوحة)
  if(st.bodice==='abayaClosed'){
    const cxA = GEO.cx, hemY3 = isShort?492:GEO.hemY;
    inner += `<line x1="${cxA}" y1="${GEO.neckY+16}" x2="${cxA}" y2="${hemY3-6}" stroke="${shade(st.color,-.4)}" stroke-width="1.6"/>`;
  }
  if(st.bodice==='abayaOpen'){
    const cxA = GEO.cx, hemY3 = isShort?492:GEO.hemY;
    inner += `<path d="M ${cxA-8} ${GEO.neckY+16} C ${cxA-16} ${b.seamY}, ${cxA-22} ${hemY3-220}, ${cxA-18} ${hemY3-4}" stroke="${shade(st.color,-.45)}" stroke-width="2" fill="none"/>
              <path d="M ${cxA+8} ${GEO.neckY+16} C ${cxA+16} ${b.seamY}, ${cxA+22} ${hemY3-220}, ${cxA+18} ${hemY3-4}" stroke="${shade(st.color,-.45)}" stroke-width="2" fill="none"/>
              <path d="M ${cxA-8} ${GEO.neckY+16} C ${cxA-16} ${b.seamY}, ${cxA-22} ${hemY3-220}, ${cxA-18} ${hemY3-4} L ${cxA+18} ${hemY3-4} C ${cxA+22} ${hemY3-220}, ${cxA+16} ${b.seamY}, ${cxA+8} ${GEO.neckY+16} Z" fill="${shade(st.color,-.3)}" opacity=".55"/>`;
  }
  // حزام اوف شولدر
  if(b.neckInfo.band){
    const L=GEO.cx-GEO.shoulderHalf-6, R=GEO.cx+GEO.shoulderHalf+6;
    inner += `<rect x="${L}" y="${GEO.shoulderY+24}" width="${R-L}" height="13" rx="6" fill="${shade(st.color,-.3)}"/>`;
  }
  // خط فاصل الخصر/الامباير
  if(st.waist!=='natural' || st.extras.belt || st.extras.bow){
    inner += `<line x1="${GEO.cx-b.seamHalf}" y1="${b.seamY}" x2="${GEO.cx+b.seamHalf}" y2="${b.seamY}" stroke="${shade(st.color,-.35)}" stroke-width="1.6"/>`;
  }
  inner += extrasSvg(st.extras, b.seamY, b.seamHalf, st.color);
  if(st.extras.sparkle) inner += sparkleSvg(b.seamY, hemY, st.skirt==='ballgown'?140:100);
  inner += strokesSvg(st.strokes);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" dir="ltr">
  <defs>${fabricDefs(st.fabric, st.color, st.fabricImg)}</defs>
  ${usePhoto ? photoTag(st.mode) : mannequin(st.color, st.mode)}
  ${inner}
  </svg>`;
  return svg;
}

/* مجسم خفيف تحت الفستان يدي شكل انساني — يدعم الحجاب وراس الطفل الاكبر */
function mannequin(color, mode, back){
  const kid = mode==='kids';
  const skin = '#f0c8a2', hairC = '#4a3226';
  const g = GEO, cx = g.cx;
  const headRx = kid?32:24, headRy = kid?36:29;
  const headCy = kid?92:96;
  const shoulderY = g.shoulderY, sH = g.shoulderHalf, hipY = g.hipY;
  const ankleY = kid ? 640 : 748;
  let s = '';
  // رجلين
  const legGap = kid?11:15, legW = kid?13:15;
  s += `<g stroke="${skin}" stroke-width="${legW}" stroke-linecap="round" fill="none">
    <path d="M ${cx-legGap} ${hipY-10} L ${cx-legGap+2} ${ankleY}"/>
    <path d="M ${cx+legGap} ${hipY-10} L ${cx+legGap-2} ${ankleY}"/></g>`;
  // حذاء
  s += `<g fill="#3a2a3f">
    <ellipse cx="${cx-legGap+2}" cy="${ankleY+13}" rx="13" ry="7"/>
    <ellipse cx="${cx+legGap-2}" cy="${ankleY+13}" rx="13" ry="7"/></g>`;
  // ذراعين
  const aw = kid?11:13;
  s += `<g stroke="${skin}" stroke-width="${aw}" stroke-linecap="round" fill="none">
    <path d="M ${cx-sH+2} ${shoulderY+6} Q ${cx-sH-16} ${shoulderY+90}, ${cx-sH-8} ${hipY-60}"/>
    <path d="M ${cx+sH-2} ${shoulderY+6} Q ${cx+sH+16} ${shoulderY+90}, ${cx+sH+8} ${hipY-60}"/></g>`;
  // كفوف
  s += `<g fill="${skin}">
    <ellipse cx="${cx-sH-8}" cy="${hipY-50}" rx="8" ry="11"/>
    <ellipse cx="${cx+sH+8}" cy="${hipY-50}" rx="8" ry="11"/></g>`;
  // رقبة
  s += `<rect x="${cx-11}" y="${headCy+headRy-8}" width="22" height="${shoulderY-headCy-headRy+18}" rx="9" fill="${skin}"/>`;
  // شعر خلف الراس
  if(mode!=='hijabi'){
    if(back){
      s += `<path d="M ${cx} ${headCy-headRy-10} C ${cx-36} ${headCy-headRy-10} ${cx-40} ${headCy+24} ${g.cx-35} ${headCy+80} C ${cx-31} ${headCy+140} ${cx-27} ${headCy+180} ${cx-25} ${headCy+205} L ${cx+25} ${headCy+205} C ${cx+27} ${headCy+180} ${cx+31} ${headCy+140} ${cx+35} ${headCy+80} C ${cx+40} ${headCy+24} ${cx+36} ${headCy-headRy-10} ${cx} ${headCy-headRy-10} Z" fill="${hairC}"/>`;
    } else {
      s += `<path d="M ${cx} ${headCy-headRy-10} C ${cx-38} ${headCy-headRy-10} ${cx-42} ${headCy+18} ${cx-37} ${headCy+64} C ${cx-34} ${headCy+100} ${cx-39} ${headCy+114} ${cx-43} ${headCy+130} L ${cx-24} ${headCy+130} C ${cx-21} ${headCy+102} ${cx-22} ${headCy+68} ${cx-23} ${headCy+42} L ${cx+23} ${headCy+42} C ${cx+22} ${headCy+68} ${cx+21} ${headCy+102} ${cx+24} ${headCy+130} L ${cx+43} ${headCy+130} C ${cx+39} ${headCy+114} ${cx+34} ${headCy+100} ${cx+37} ${headCy+64} C ${cx+42} ${headCy+18} ${cx+38} ${headCy-headRy-10} ${cx} ${headCy-headRy-10} Z" fill="${hairC}"/>`;
    }
  }
  // الوش
  s += `<ellipse cx="${cx}" cy="${headCy}" rx="${headRx}" ry="${headRy}" fill="${skin}"/>`;
  if(mode==='hijabi'){
    const hc = shade(color||'#7b1e3b', .18);
    s += `<path d="M ${cx} 52 C 162 52 146 88 148 120 C 150 146 158 162 152 182 L 248 182 C 242 162 250 146 252 120 C 254 88 238 52 ${cx} 52 Z" fill="${hc}" stroke="${shade(color||'#7b1e3b',-.2)}" stroke-width="1.5"/>`;
    s += `<ellipse cx="${cx}" cy="${headCy}" rx="${headRx-4}" ry="${headRy-4}" fill="${skin}"/>`;
    const ey = headCy-2;
    s += `<g fill="#3a2a22">
      <ellipse cx="${cx-8}" cy="${ey}" rx="2.4" ry="3"/>
      <ellipse cx="${cx+8}" cy="${ey}" rx="2.4" ry="3"/></g>
    <path d="M ${cx-5} ${headCy+12} Q ${cx} ${headCy+16} ${cx+5} ${headCy+12} Q ${cx} ${headCy+19} ${cx-5} ${headCy+12} Z" fill="#c97f7f"/>`;
    s += `<path d="M ${cx-headRx-4} ${headCy-2} Q ${cx} ${headCy-headRy-16} ${cx+headRx+4} ${headCy-2} L ${cx+headRx+2} ${headCy+10} Q ${cx} ${headCy-headRy+6} ${cx-headRx-2} ${headCy+10} Z" fill="${shade(color||'#7b1e3b', .18)}"/>`;
  } else if(!back){
    // غرة
    s += `<path d="M ${cx-headRx+2} ${headCy-12} Q ${cx} ${headCy-headRy-6} ${cx+headRx-2} ${headCy-12} L ${cx+headRx-2} ${headCy-21} Q ${cx} ${headCy-headRy-14} ${cx-headRx+2} ${headCy-21} Z" fill="${hairC}"/>`;
    const ey = headCy-2;
    s += `<g fill="#3a2a22">
      <ellipse cx="${cx-9}" cy="${ey}" rx="2.6" ry="3.2"/>
      <ellipse cx="${cx+9}" cy="${ey}" rx="2.6" ry="3.2"/></g>
    <g stroke="#3a2a22" stroke-width="1.4" fill="none" stroke-linecap="round">
      <path d="M ${cx-14} ${ey-8} Q ${cx-9} ${ey-11} ${cx-4} ${ey-8}"/>
      <path d="M ${cx+4} ${ey-8} Q ${cx+9} ${ey-11} ${cx+14} ${ey-8}"/></g>
    <path d="M ${cx-5} ${headCy+13} Q ${cx} ${headCy+17} ${cx+5} ${headCy+13} Q ${cx} ${headCy+20} ${cx-5} ${headCy+13} Z" fill="#c97f7f"/>`;
  }
  return `<g opacity=".98">${s}</g>`;
}

function skirtFolds(style, seamY, seamHalf, hemY){
  if(style==='sheath'||style==='short') return '';
  const cx = GEO.cx;
  let s = `<g stroke="rgba(0,0,0,.12)" stroke-width="2" fill="none">`;
  const n = style==='ballgown'?6:4;
  for(let i=1;i<=n;i++){
    const t = i/(n+1);
    const x0 = cx-seamHalf+2*seamHalf*t;
    const hemHalf = style==='ballgown'?152:style==='aline'?112:108;
    const x1 = cx-hemHalf+2*hemHalf*t;
    s += `<path d="M ${x0} ${seamY+6} Q ${(x0+x1)/2+8} ${(seamY+hemY)/2}, ${x1} ${hemY-6}"/>`;
  }
  return s+'</g>';
}

function bodiceDetails(st, b){
  let s = '';
  const cx = GEO.cx;
  if(st.bodice==='wrap'){
    s += `<path d="M ${cx-GEO.bustHalf+8} ${GEO.bustY-24} L ${cx+GEO.waistHalf-6} ${b.seamY-4}" stroke="${shade(st.color,-.35)}" stroke-width="1.6" fill="none"/>`;
  } else if(st.bodice==='ruched'){
    s += `<g stroke="${shade(st.color,-.25)}" stroke-width="1.3" fill="none">`;
    for(let y=GEO.bustY-8; y<b.seamY-8; y+=13){
      s += `<path d="M ${cx-GEO.bustHalf+12} ${y} Q ${cx} ${y+9}, ${cx+GEO.bustHalf-12} ${y}"/>`;
    }
    s += '</g>';
  } else if(st.bodice==='corset'){
    s += `<g stroke="${shade(st.color,-.45)}" stroke-width="1.5" fill="none">`;
    for(let y=GEO.bustY-14; y<b.seamY-14; y+=15){
      s += `<path d="M ${cx-13} ${y} L ${cx+13} ${y+15} M ${cx+13} ${y} L ${cx-13} ${y+15}"/>`;
    }
    s += '</g>';
    s += `<line x1="${cx-13}" y1="${GEO.bustY-16}" x2="${cx-13}" y2="${b.seamY-6}" stroke="${shade(st.color,-.45)}" stroke-width="1.4"/>
          <line x1="${cx+13}" y1="${GEO.bustY-16}" x2="${cx+13}" y2="${b.seamY-6}" stroke="${shade(st.color,-.45)}" stroke-width="1.4"/>`;
  } else if(st.bodice==='draped'){
    s += `<g stroke="${shade(st.color,-.22)}" stroke-width="1.4" fill="none">`;
    for(let i=0;i<4;i++){
      const y0 = GEO.bustY-16+i*16, y1 = b.seamY-10-i*10;
      s += `<path d="M ${cx-GEO.bustHalf+10} ${y0} Q ${cx} ${y0+22}, ${cx+GEO.waistHalf-4} ${Math.max(y1, y0+10)}"/>`;
    }
    s += '</g>';
  } else if(st.bodice==='princess'){
    s += `<path d="M ${cx-24} ${GEO.bustY-30} Q ${cx-30} ${(GEO.bustY+b.seamY)/2}, ${cx-20} ${b.seamY}" stroke="${shade(st.color,-.3)}" stroke-width="1.5" fill="none"/>
          <path d="M ${cx+24} ${GEO.bustY-30} Q ${cx+30} ${(GEO.bustY+b.seamY)/2}, ${cx+20} ${b.seamY}" stroke="${shade(st.color,-.3)}" stroke-width="1.5" fill="none"/>`;
  }
  return s;
}

/* ---------- رسم الظهر ---------- */
function buildDressBack(st){
  const fill = fabricFill(st.fabric, st.fabricImg);
  const op = st.fabricImg ? .96 : fabricOpacity(st.fabric);
  const g = GEO, cx = g.cx;
  const seamY = g.waistY, seamHalf = g.waistHalf;
  const sk = skirtPath(st.skirt, seamY, seamHalf);
  const tr = trainPath(st.train, seamY, seamHalf, st.skirt);
  const sl = sleevesPath(st.sleeves);
  const isShort = st.skirt==='short';
  const hemY = isShort?492:g.hemY;

  const Ls = cx-g.shoulderHalf, Rs = cx+g.shoulderHalf;
  let bp = `M ${Ls} ${g.shoulderY} C ${cx-g.bustHalf-6} ${g.bustY-10}, ${cx-g.bustHalf} ${g.bustY+8}, ${cx-g.bustHalf} ${g.bustY+18}
    C ${cx-g.bustHalf+6} ${(g.bustY+seamY)/2}, ${cx-seamHalf-8} ${seamY-16}, ${cx-seamHalf} ${seamY}
    L ${cx+seamHalf} ${seamY}
    C ${cx+seamHalf+8} ${seamY-16}, ${cx+g.bustHalf-6} ${(g.bustY+seamY)/2}, ${cx+g.bustHalf} ${g.bustY+18}
    C ${cx+g.bustHalf} ${g.bustY+8}, ${cx+g.bustHalf+6} ${g.bustY-10}, ${Rs} ${g.shoulderY} `;
  bp += mirrorX(backTopPath(st.back)) + ' Z';

  let inner = '';
  if(tr) inner += `<path d="${tr}" fill="${fill}" opacity="${op*0.92}" stroke="${shade(st.color,-.35)}" stroke-width="1.4"/>`;
  inner += `<path d="${sk}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.6"/>`;
  inner += skirtFolds(st.skirt, seamY, seamHalf, hemY);
  if(sl) inner += `<path d="${sl}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.5"/>`;
  inner += `<path d="${bp}" fill="${fill}" opacity="${op}" stroke="${shade(st.color,-.35)}" stroke-width="1.8"/>`;
  if(st.fabricImg) inner += photoShade([tr, sk, sl, bp]);
  // الظهر الشفاف دانتيل
  if(st.back==='laceback'){
    inner += `<path d="M ${Ls+16} ${g.neckY+4} Q ${cx} ${g.neckY+22}, ${Rs-16} ${g.neckY+4} L ${Rs-20} ${g.bustY-6} Q ${cx} ${g.bustY+16}, ${Ls+20} ${g.bustY-6} Z" fill="url(#pLace)" opacity=".85" stroke="${shade(st.color,.4)}" stroke-width="1"/>`;
  }
  // ظهر ثقب المفتاح
  if(st.back==='keyhole'){
    inner += `<path d="M ${cx} ${g.neckY+26} Q ${cx-13} ${g.neckY+58}, ${cx} ${g.neckY+92} Q ${cx+13} ${g.neckY+58}, ${cx} ${g.neckY+26} Z" fill="#efe6dd" opacity=".95" stroke="${shade(st.color,-.3)}" stroke-width="1.2"/>`;
  }
  // ظهر اربطة متقاطعة
  if(st.back==='crisscross'){
    const Lc = cx-g.shoulderHalf+8, Rc = cx+g.shoulderHalf-8, y0 = g.shoulderY+6, y1 = seamY-10;
    inner += `<g stroke="${shade(st.color,-.4)}" stroke-width="4" fill="none">
      <path d="M ${Lc} ${y0} L ${Rc-4} ${y1}"/>
      <path d="M ${Rc} ${y0} L ${Lc+4} ${y1}"/>
      <path d="M ${Lc+4} ${(y0+y1)/2-10} L ${Rc-8} ${(y0+y1)/2+40}"/>
      <path d="M ${Rc-4} ${(y0+y1)/2-10} L ${Lc+8} ${(y0+y1)/2+40}"/></g>`;
  }
  // سستة الظهر
  inner += `<line x1="${cx}" y1="${st.back==='closed'||st.back==='keyhole'?g.neckY+14:g.bustY+10}" x2="${cx}" y2="${seamY+60}" stroke="${shade(st.color,-.45)}" stroke-width="1.6" stroke-dasharray="3 4"/>`;
  // فيونكة الظهر لو مختارة
  if(st.extras.bow) inner += extrasSvg({bow:true,belt:false}, seamY, seamHalf, st.color);
  if(st.extras.sparkle) inner += sparkleSvg(seamY, hemY, st.skirt==='ballgown'?140:100);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" dir="ltr">
  <defs>${fabricDefs(st.fabric, st.color, st.fabricImg)}</defs>
  ${mannequin(st.color, st.mode, true)}
  ${inner}
  </svg>`;
}
