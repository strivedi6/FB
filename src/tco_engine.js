/* ================= Together & Co. (tco) =================
   Food menus on a 287 x 400 mm page. Every number below is measured from the supplied PDFs and is in pt.
   Layout model (per column): section rule centre R; items are stacked in "slots".
     name baseline = slot top + b      (b = 15 by default, per item override "b")
     first description baseline = name baseline + 13, then every 10
     slot height = b + 3 + description height + 7  (+ per item "adj")
   The next section rule sits "gap" below the last slot. Items get a thin line between them (or after each: sep:'all'),
   except next to a signature (boxed) item. */
const TCO_ASC={n:.968,d:.251};
function TCO_SVG(k){k=TCO_KEY[k]||k;const I=TCO_ASSETS.icons[k];return I?`<svg viewBox="0 0 10 10" width="10pt" height="10pt" style="display:block"><path d="${I.circle}" fill="${I.bg}"/><path d="${I.glyph}" fill="${I.fg}"/></svg>`:'';}
const TCO_KEY={v:'v',vg:'vg',sg:'sg',n:'nuts',e:'egg',s:'sea',d:'dairy'};
function tcoIcon(k,ml){k=TCO_KEY[k]||k;const I=TCO_ASSETS.icons[k];if(!I)return '';return `<span class="tw"${ml!=null?` style="margin-left:${ml}pt"`:''}><svg class="tic" viewBox="0 0 10 10" width="10pt" height="10pt"><path d="${I.circle}" fill="${I.bg}"/><path d="${I.glyph}" fill="${I.fg}"/></svg></span>`;}
const tcoIcons=list=>(list||[]).map((k,i)=>tcoIcon(k,i?5:10)).join('');
const tcoInline=s=>{let n=0;return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\s*\{(\w+)\}/g,(m,k)=>TCO_ASSETS.icons[TCO_KEY[k]||k]?tcoIcon(k,(n++)?5:10):m);};
function tcoDesc(d){return String(d||'').split(/\n\n/).map(p=>`<p>${p.split('\n').map(tcoInline).join('<br>')}</p>`).join('');}
T.tco={
 render(m){
  const S=m.settings,C=S.tco||{},W=SIZES.tco.w,H=SIZES.tco.h,cx=C.cols||[80,427],cw=C.cw||307,B0=C.B==null?15:+C.B,F0=+C.F||0,G0=C.G==null?47:+C.G,hb0=C.hb==null?7:+C.hb;
  const ink=S.color||'#161816',bg=S.bg||'#CCC7B4';MEAS='t-tco';
  const secs=(m.sections||[]).map(s=>Object.assign({},s));const items=[];
  secs.forEach((s,si)=>(s.items||[]).forEach(it=>items.push({s,it})));
  /* measure description blocks (the only part whose height depends on the text) */
  const blocks=items.map(x=>({w:cw,html:x.it.desc?`<div class="td">${tcoDesc(x.it.desc)}</div>`:'<div></div>'}));
  measureAll(blocks);const dhOf=new Map();items.forEach((x,i)=>dhOf.set(x.it,x.it.desc?blocks[i].h:0));
  const out=[],parts=[];const A_=(l,t,w,h,st,html)=>`<div class="a" style="left:${l}pt;top:${t}pt;${w!=null?'width:'+w+'pt;':''}${h!=null?'height:'+h+'pt;':''}${st||''}">${html||''}</div>`;
  const colTop=ci=>(C.tops&&C.tops[ci]!=null)?+C.tops[ci]:(C.tops&&C.tops.length?+C.tops[0]:208);
  const state={};cx.forEach((_,ci)=>state[ci]={prevEnd:null});
  secs.forEach(s=>{const ci=Math.min(+s.col||0,cx.length-1),x=cx[ci],st=state[ci];
    const R=st.prevEnd==null?colTop(ci):st.prevEnd+(s.gap!=null&&s.gap!==''?+s.gap:G0);
    const hb=s.hb!=null&&s.hb!==''?+s.hb:hb0;
    parts.push(A_(x,R-.5,cw,1,'background:'+ink));
    parts.push(`<div class="a th" style="left:${x}pt;top:${(R-hb-13.43).toFixed(2)}pt">${mix(s.title)}</div>`);
    let T=R+F0;const its=s.items||[];
    its.forEach((it,ii)=>{
      const nm8=!!it.nm8,b=it.b!=null&&it.b!==''?+it.b:(nm8?13:B0),dh=dhOf.get(it)||0;
      const boxed=(it.diet||[]).includes('sg'),hasDesc=!!it.desc,H0=b+(hasDesc?3+dh:0)+7,Hh=H0+(+it.adj||0);
      const label=mix(it.name)+(filled(it.price)?' | '+esc(it.price):'');
      parts.push(`<div class="a ${nm8?'tn8':'tn'}" style="left:${x}pt;top:${(T+b-(nm8?7.118:10.335)).toFixed(2)}pt">${label}${tcoIcons(it.diet)}</div>`);
      if(hasDesc)parts.push(`<div class="a td" style="left:${x}pt;top:${(T+b+13-7.118).toFixed(2)}pt;width:${cw}pt">${tcoDesc(it.desc)}</div>`);
      if(boxed)parts.push(`<svg class="a" style="left:${x-7}pt;top:${T}pt" width="${cw+7}pt" height="${Hh}pt" viewBox="0 0 ${cw+7} ${Hh}"><rect x=".5" y=".5" width="${cw+6}" height="${Hh-1}" fill="none" stroke="#fff" stroke-width="1"/></svg>`);
      const nx=its[ii+1];
      if(C.sep==='all'||(nx&&!boxed&&!(nx.diet||[]).includes('sg')&&!nx.note))parts.push(A_(x,T+Hh-.2,cw,.4,'background:'+ink));
      T+=Hh;});
    st.prevEnd=T;});
  /* header */
  const L=C.logo;const logo=(typeof LOGO_FILES!=='undefined')&&(LOGO_FILES.tc||'');
  if(L&&logo)parts.push(`<img class="a" src="${logo}" style="left:${L.x}pt;top:${L.y}pt;width:${L.w||208}pt;height:${L.h||90}pt" alt="">`);
  if(C.script&&filled(C.script.text))parts.push(`<div class="a ts" style="left:${C.script.x}pt;top:${(C.script.base-.8345*C.script.size).toFixed(2)}pt;font-size:${C.script.size}pt;line-height:${C.script.size}pt">${esc(C.script.text)}</div>`);
  if(C.art&&TCO_ASSETS.art&&TCO_ASSETS.art[C.art.name])parts.push(`<div class="a" style="left:${C.art.x}pt;top:${C.art.y}pt;width:${C.art.w}pt;height:${C.art.h}pt">${TCO_ASSETS.art[C.art.name].replace(/ width="[^"]*" height="[^"]*"/,' width="100%" height="100%"')}</div>`);
  /* legend, footer, stickers */
  (C.legend||[]).forEach(l=>{parts.push(`<div class="a" style="left:${l.x}pt;top:1035pt;width:10pt;height:10pt">${TCO_SVG(l.k)}</div>`);
    parts.push(`<div class="a tl" style="left:${l.x+15}pt;top:${(1043-7.868).toFixed(2)}pt">${esc(l.t)}</div>`);});
  const fy=C.footY||[1062,1074,1083,1092];String(S.footer_en||'').split('\n').forEach((t,i)=>{if(filled(t)&&fy[i]!=null)parts.push(`<div class="a tf" style="left:${cx[0]}pt;top:${(fy[i]-7.009).toFixed(2)}pt">${esc(t)}</div>`);});
  if(C.sticker&&TCO_ASSETS.stickers)parts.push(`<div class="a" style="left:${C.sticker.x}pt;top:${C.sticker.y}pt;width:216.8pt;height:154.5pt">${TCO_ASSETS.stickers}</div>`);
  out.push({label:'Menu',html:`<div class="pg t-tco" style="width:${W}pt;height:${H}pt;background:${bg};color:${ink}">${parts.join('')}</div>`});
  return out;}
};
