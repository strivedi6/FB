/* ================= LAYOUT ENGINE (all geometry in pt) ================= */
const PX=96/72;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AR_CH='\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF';
const AR_RUN=new RegExp('['+AR_CH+'](?:['+AR_CH+'\\s\\d\\u0660-\\u0669.,\\u060C\\u061B:\\-\\u2013/()]*['+AR_CH+'])?','g');
/* escape text, wrap any Arabic run so it gets the Arabic font, newline -> <br> */
function mix(s){return String(s??'').split('\n').map(line=>{let o='',last=0;line.replace(AR_RUN,(m,off)=>{o+=esc(line.slice(last,off))+'<span class="ar rtl">'+esc(m)+'</span>';last=off+m.length;return m;});return o+esc(line.slice(last));}).join('<br>');}
const txt=s=>esc(s).replace(/\n/g,'<br>');
/* price: words (e.g. "small") and bracketed notes are set smaller than the figures */
function price(p){return String(p??'').split('\n').map(l=>{let o='',last=0;l.replace(/\([^)]*\)|[A-Za-z][A-Za-z ]*[A-Za-z]/g,(m,off)=>{o+=esc(l.slice(last,off))+'<span class="psm">'+esc(m)+'</span>';last=off+m.length;return m;});return o+esc(l.slice(last));}).join('<br>');}
const filled=v=>String(v??'').trim().length>0;
const A=(x,y,w,cls,style,html)=>`<div class="a ${cls||''}" style="left:${x}pt;top:${y}pt;${w!=null?'width:'+w+'pt;':''}${style||''}">${html}</div>`;

/* measure many blocks in one layout pass; returns heights in pt */
let MEAS='';
function measureAll(blocks){
  const M=document.getElementById('measure');M.className='pg '+MEAS;
  M.innerHTML=blocks.map(b=>`<div style="position:relative;display:flow-root;width:${b.w}pt;color:#000">${b.html}</div>`).join('');
  const hs=[];for(const el of M.children)hs.push(el.getBoundingClientRect().height/PX);
  M.innerHTML='';blocks.forEach((b,i)=>{if(b.h==null)b.h=hs[i];});return blocks;}
const pageWrap=(W,H,color,inner,cls,gold,txt)=>`<div class="pg ${cls||''}" style="width:${W}pt;height:${H}pt;--ink:${color};--gold:${gold||color};--txt:${txt||color};color:${color}">${inner}</div>`;
function borderSVG(W,H,inset,r,sw){const x=inset,y=inset,w=W-2*inset,h=H-2*inset;
  return `<svg class="a" style="left:0;top:0" width="${W}pt" height="${H}pt" viewBox="0 0 ${W} ${H}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="currentColor" stroke-width="${sw}"/></svg>`;}

/* markers */
function tagsHtml(it,S){if(S.tags===false||!it.diet||!it.diet.length)return '';
  if(S.tagStyle==='paren')return '<span class="tgs tgp"> '+it.diet.filter(k=>DIETD[k]).map(k=>`(${DIETD[k][1]})`).join(' ')+'</span>';
  return '<span class="tgs">'+it.diet.filter(k=>DIETD[k]).map(k=>`<span class="tg${k==='sg'?' star':''}">${DIETD[k][1]}</span>`).join('')+'</span>';}
const allergenText=it=>(it.all||[]).filter(k=>ALLD[k]).map(k=>ALLD[k][1]).join(' · ');
function legendHtml(m,S){if(S.tags===false||S.legend===false)return '';
  if(filled(S.legendText))return `<div class="lgt">${esc(S.legendText)}</div>`;
  const used=new Set();m.sections.forEach(s=>(s.items||[]).forEach(i=>(i.diet||[]).forEach(k=>used.add(k))));
  const l=DIET.filter(d=>used.has(d[0])).map(d=>`<span class="lgi"><span class="tg${d[0]==='sg'?' star':''}">${d[1]}</span> ${esc(d[2])}</span>`);
  return l.length?`<div class="lg">${l.join('')}</div>`:'';}

/* page sizes (pt). s = type scale, m = outer margin */
const SIZES={a3:{w:841.89,h:1190.55,m:56,s:1.12,label:'A3 · 297 × 420 mm'},a4:{w:595.28,h:841.89,m:46,s:1,label:'A4 · 210 × 297 mm'},a5:{w:419.53,h:595.28,m:34,s:.9,label:'A5 · 148 × 210 mm'},
  dl:{w:280.63,h:595.28,m:26,s:.84,label:'DL · 99 × 210 mm'},
  tco:{w:813.54,h:1133.86,m:80,s:1,label:'287 × 400 mm · Together & Co.'}};
const dimsOf=m=>T[m.template].dims(m);
/* price columns of a section: 'Country | Glass | Bottle' (3 parts) or 'Small | Large' (2 parts); prices in an item are 'glass | bottle' */
function colsOf(sec){const t=String(sec&&sec.colsText||'').trim();if(!t)return null;const p=t.split('|').map(s=>s.trim());
  if(p.length===2&&/^country$/i.test(p[0]))return {origin:p[0],labels:[p[1]]};
  if(p.length>=3)return {origin:p[0]||'',labels:p.slice(1,3)};return {origin:'',labels:p.slice(0,2)};}
const COLW=30,ORGW=46,COLG=6;
const cdim=P=>P?{w:34,o:P.oW||24}:{w:COLW,o:ORGW};
const colTpl=(c,P)=>{const D=cdim(P);return `minmax(0,1fr) ${c.origin?D.o+'pt ':''}${c.labels.map(()=>D.w+'pt').join(' ')}`;};
function variantsHtml(it,ds,dl,P){const L=String(it.var||'').split('\n').map(s=>s.trim()).filter(Boolean);if(!L.length)return '';
  if(P){const R=L.map(l=>l.split('|').map(x=>x.trim()));
    return `<div class="vr2" style="display:grid;grid-template-columns:${P.textW}pt minmax(0,1fr);column-gap:0;align-items:start"><div class="bd vn" style="font-size:${ds}pt;line-height:${dl}pt">${R.map(r=>`<div>${mix(r[0])}</div>`).join('')}</div>`+
      `<div class="hd pr vp" style="font-size:${P.price}pt;line-height:${P.varLh}pt;height:0;margin-top:${P.varDy}pt;padding-right:${P.varPr}pt">${R.map(r=>`<div>${price(r[1]||'')}</div>`).join('')}</div></div>`;}
  return L.map(l=>{const [n,p]=l.split('|').map(s=>s.trim());return `<div class="row2 vr" style="font-size:${ds}pt;line-height:${dl}pt${P?`;grid-template-columns:${P.textW}pt minmax(0,1fr);column-gap:0`:''}"><div class="bd">${mix(n)}</div><div class="hd pr">${price(p||'')}</div></div>`;}).join('');}

/* Rio Restaurant & Lounge: exact metrics measured from the supplied Food (A3) and Beverage (A4) PDFs, all in pt */
const RIO={
 a3:{mx:85,cg:60,footW:672,tw:38.5,footGap:4,txt:'#1E1E1E',pc:1,gap0:4.5,varLh:12,varDy:-4,varPr:2,top0:82.5,logoTop:18,logoH:42,band:50,bandGap:10,
     ban:30,banFs:17,banMb:11.2,banMbHd:11.2,bandSp:19.5,
     head:17,headLh:20,headPad:3,headMb:10,secGap:13,
     name:10,nameLh:12.5,desc:8,descLh:11,gap:10.5,price:10,note:8,noteLh:11,noteMb:5,
     foot:8,footLh:11,lab:5.5,org:7},
 a4:{parLt:1,mx:40,cg:41,tw:37,footGap:4,txt:'#0C3144',pc:0,gap0:8,varLh:9,varDy:0,varPr:0,footW:515,top0:119.5,logoTop:30,logoH:40,band:40,bandGap:8.5,
     ban:22,banFs:12.5,banMb:8,banMbHd:8,bandSp:16,
     head:12.6,headLh:15,headPad:6.5,headMb:8.5,secGap:21,
     name:8,nameLh:9,desc:6,descLh:7,dsMt:.5,gap:7.5,price:8,note:6,noteLh:8,noteMb:0,
     foot:8,footLs:.45,footLh:10,lab:5.4,labDy:2.5,nmW:131,org:6}};
const TGY={};
Object.assign(TGY,{a4:Object.assign({},RIO.a4,{parLt:0,txt:'#1E1E1E',nmW:0,head:14.4,headLh:17,headMb:8.5,secGap:11,footDy:1.5,dsMt:0,gap:8,descLh:8,noteMb:9,footLs:0,sub:7.5,band:0,labDy:1.5,oW:16,ruleH:.6,logoTop:129.5,logoH:84})});
const rioGap=(P,pv)=>(pv&&(filled(pv.desc)||filled(pv.var))?P.gap:P.gap0)+(+(pv&&pv.after)||0);
const rioP=S=>{if(!(S&&(S.theme==='rio'||S.theme==='tgy')))return null;const P=S.theme==='tgy'?Object.assign({},TGY.a4,S.nameLh!=null&&S.nameLh!==''?{nameLh:+S.nameLh}:{},S.gap0!=null&&S.gap0!==''?{gap0:+S.gap0}:{}):(RIO[S.size]||RIO.a4),Z=SIZES[S.size]||SIZES.a4;P.textW=(Z.w-2*P.mx-P.cg)/2-P.tw;if(P.top0d==null)P.top0d=P.top0;P.top0=S.top0!=null&&S.top0!==''?+S.top0:P.top0d;return P;};
const T={};
/* ------------------------------------------------------------------ MENU (food, beverages, kids, in-room dining…) */
T.menu={
 dims(m){const Z=SIZES[m.settings.size]||SIZES.a4;return {w:Z.w,h:Z.h,label:Z.label+((m.settings.size!=='dl'&&+m.settings.columns===2)?' · 2 columns':'')};},
 ink(m){return m.settings.color||hotelOf(m).color;},
 itemHtml(it,S,k,dn,ar,sec){
  const P=rioP(S),ns=P?P.name:10.5*k,ds=P?P.desc:8.8*k,lh=P?P.nameLh:ns*1.4,dl=P?P.descLh:ds*1.5,center=S.style==='centered';
  if(it.type==='sub')return `<div class="hd sub${center?' c':''}" style="font-size:${P?(P.sub||P.name):9.5*k}pt;line-height:${lh}pt${P?';color:var(--txt);margin:0':''}">${mix(it.name)}${ar&&filled(it.name_ar)?` <span class="ar rtl">${esc(it.name_ar)}</span>`:''}</div>`;
  const body=(P&&filled(it.pre)?`<div class="bd pre" style="font-size:${P.org}pt;line-height:9pt">${mix(it.pre)}</div>`:'')+`<div class="hd nm" style="font-size:${ns}pt;line-height:${lh}pt${it.lgt?';font-weight:300':''}">${P&&P.parLt?mix(it.name).replace(/\(([^)]*)\)/g,'<span style="font-weight:300">($1)</span>'):mix(it.name)}${tagsHtml(it,S)}</div>`+
    (ar&&filled(it.name_ar)?`<div class="ar rtl nmar${center?' c':''}" style="font-size:${ns*1.28}pt;line-height:${lh}pt">${esc(it.name_ar)}</div>`:'')+
    (filled(it.desc)?`<div class="bd ds" style="font-size:${ds}pt;line-height:${dl}pt${P?';margin-top:'+(P.dsMt||0)+'pt':''}">${mix(it.desc)}</div>`:'')+
    (ar&&filled(it.desc_ar)?`<div class="ar rtl dsar${center?' c':''}" style="font-size:${ds*1.28}pt;line-height:${dl*1.12}pt">${txt(it.desc_ar)}</div>`:'')+
    (S.allergens&&(it.all||[]).length?`<div class="bd alg" style="font-size:${7.4*k}pt;line-height:${9.6*k}pt">Contains: ${esc(allergenText(it))}</div>`:'');
  const cd=colsOf(sec);
  if(cd){const pp=String(it.price||'').split('|').map(s=>s.trim());
    const cells=(cd.origin?`<div class="bd org" style="font-size:${P?P.org:6.6*k}pt;line-height:${lh}pt${P&&filled(it.pre)?';margin-top:9pt':''}">${mix(it.origin||'')}</div>`:'')+
      cd.labels.map((_,i)=>`<div class="hd pr" style="font-size:${ns}pt;line-height:${lh}pt${P&&filled(it.pre)?';margin-top:9pt':''}">${price(pp[i]||'')}</div>`).join('');
    return `<div class="rowc" style="grid-template-columns:${colTpl(cd,P)};column-gap:${COLG}pt"><div style="min-width:0${P&&P.nmW?';max-width:'+P.nmW+'pt':''}">${body}</div>${cells}</div>`;}
  const vr=variantsHtml(it,ds,dl,P);
  const pr=filled(it.price)?`<div class="hd pr" style="font-size:${ns}pt;line-height:${lh}pt">${price(it.price)}</div>`:'';
  if(vr&&!center)return `<div>${body}<div class="vrs">${vr}</div></div>`;
  if(center)return `<div class="c">${body}${pr}</div>`;
  if(!pr)return body;
  return `<div class="row2"${P?` style="grid-template-columns:${(sec&&+sec.textW)||P.textW}pt minmax(0,1fr);column-gap:0${P.pc&&!(sec&&sec.priceTop)?';align-items:center':''}"`:''}><div style="min-width:0">${body}</div>${pr}</div>`;},
 secHead(sec,S,k,dn,ar){const P=rioP(S),center=S.style==='centered',hs=P?P.head:11.5*k;
  if(sec.banner)return `<div class="ban" style="font-size:${P?P.banFs:hs*1.05}pt;line-height:${P?P.ban:hs*1.4}pt;height:${P?P.ban:hs*1.4+11*k}pt;padding:${P?0:5.5*k}pt 0">${mix(sec.title)}</div>`;
  const cd=colsOf(sec);
  const lab=cd&&!sec.hideLabels?`<span class="cl" style="display:grid;grid-template-columns:${(cd.origin?cdim(P).o+'pt ':'')+cd.labels.map(()=>cdim(P).w+'pt').join(' ')};column-gap:${COLG}pt;font-size:${P?P.lab:5.4*k}pt;line-height:1;letter-spacing:.06em;position:relative;top:${P?P.labDy||0:0}pt">${cd.origin?`<span style="text-align:center">${esc(cd.origin)}</span>`:''}${cd.labels.map(l=>`<span style="text-align:right">${esc(l)}</span>`).join('')}</span>`:'';
  const t=`<span>${mix(sec.title)}</span>`+(ar&&filled(sec.title_ar)?`<span class="ar rtl" style="font-size:${hs*1.3}pt">${esc(sec.title_ar)}</span>`:'')+lab;
  if(P)return `<div class="hd sh" style="font-size:${hs}pt;line-height:${P.headLh}pt;padding-bottom:${P.headPad}pt;border-bottom:0">${t}</div><div style="height:${P.ruleH||1}pt;background:var(--gold);margin-bottom:${P.headMb+1-(P.ruleH||1)}pt"></div>`+
    (filled(sec.note)?`<div class="bd sn" style="font-size:${P.note}pt;line-height:${P.noteLh}pt;width:${P.textW}pt;margin-top:1pt;margin-bottom:${P.noteMb-1}pt">${mix(sec.note)}</div>`:'');
  return `<div class="hd sh${center?' c':''}" style="font-size:${hs}pt;line-height:${hs*1.4}pt;padding-bottom:${5*k}pt;margin-bottom:${(filled(sec.note)?3:9*dn)*k}pt">${t}</div>`+
    (filled(sec.note)?`<div class="bd sn${center?' c':''}" style="font-size:${8.6*k}pt;line-height:${12*k}pt;margin-bottom:${8*dn*k}pt">${mix(sec.note)}${ar&&filled(sec.note_ar)?` <span class="ar rtl">${esc(sec.note_ar)}</span>`:''}</div>`:'');},
 bandFlow(blocks,P,RP){const {cols,colW,cg,mg,top,bottom,dn,k}=P,pages=[];let pg,y;
  const open=()=>{pg={placed:[]};pages.push(pg);y=top(pages.length-1);};open();
  const bands=[];let cur=null;
  blocks.forEach(b=>{if(b.banner){cur={ban:b,its:[]};bands.push(cur);}else{if(!cur){cur={ban:null,its:[]};bands.push(cur);}cur.its.push(b);}});
  const X=c=>mg+c*(colW+cg);
  const trial=(its,bt,lim,atomic)=>{let c=0,yy=bt,mx=bt;const pos=[];
    const group=i=>{let n=its[i].h;for(let j=i+1;j<its.length&&!its[j].hd;j++)n+=(its[j].gap||0)+its[j].h;return n;};
    for(let i=0;i<its.length;i++){const b=its[i];let gap=(yy<=bt+.5)?0:b.gap,need=b.h;
      if(atomic&&b.hd)need=group(i);else if(b.keep&&its[i+1])need+=(its[i+1].gap||0)+its[i+1].h;
      if(!(atomic&&!b.hd)&&yy>bt+.5&&yy+gap+need>bt+lim+.01){c++;yy=bt;gap=0;}
      else if(atomic&&!b.hd&&yy+gap+b.h>bt+lim+.01)return null;
      if(c>=cols)return null;pos.push({b,x:X(c),y:yy+gap});yy+=gap+b.h;mx=Math.max(mx,yy);}
    return {pos,end:mx};};
  const search=(its,bt,avail,atomic)=>{let lo=0,hi=avail,best=trial(its,bt,hi,atomic);if(!best)return null;
    for(let n=0;n<26;n++){const mid=(lo+hi)/2,t=trial(its,bt,mid,atomic);if(t){best=t;hi=mid;}else lo=mid;}return best;};
  bands.forEach(bd=>{
    const gapB=bd.ban?(bd.ban.h+(RP?(bd.its[0]&&bd.its[0].hd?RP.banMbHd:RP.banMb):12*dn*k)):0;let done=false;
    for(let attempt=0;attempt<2&&!done;attempt++){
      const tp=top(pages.length-1),y0=y+(y>tp+.5?(RP?RP.bandSp:24*dn*k):0),bt=y0+gapB,avail=bottom-bt;
      const hasHd=bd.its.some(b=>b.hd);const r=avail>20?((hasHd&&search(bd.its,bt,avail,true))||search(bd.its,bt,avail,false)):null;
      if(r){if(bd.ban)pg.placed.push({b:bd.ban,x:mg,y:y0});r.pos.forEach(p=>pg.placed.push(p));y=r.end;done=true;}
      else if(y>tp+.5)open();else break;}
    if(!done){ /* a band taller than a page: fill the columns one after another */
      let tp=top(pages.length-1),y0=y+(y>tp+.5?(RP?RP.bandSp:24*dn*k):0),col=0;
      if(bd.ban){pg.placed.push({b:bd.ban,x:mg,y:y0});y0+=gapB;}
      let yy=y0;bd.its.forEach((b,i)=>{let gap=(yy<=y0+.5)?0:b.gap;
        if(yy>y0+.5&&yy+gap+b.h>bottom){col++;gap=0;if(col>=cols){open();col=0;}tp=top(pages.length-1);yy=tp;y0=tp;}
        pg.placed.push({b,x:X(col),y:yy+gap});yy+=gap+b.h;});y=yy;}
  });
  return pages;},
 render(m){
  if(m.settings.theme==='tco')return T.tco.render(m);
  const S=m.settings,Z=SIZES[S.size]||SIZES.a4,W=Z.w,H=Z.h,RP=rioP(S),k=RP?1:Z.s*({xs:.8,small:.92,regular:1,large:1.1}[S.textSize]||1);
  const mg=RP?RP.mx:Z.m+(S.border?12:0);;const ink=this.ink(m),ar=!!S.arabic,o=outletOf(m),hot=hotelOf(m);
  const cols=(S.size==='dl')?1:(+S.columns===2?2:1),cg=cols>1?(RP?RP.cg:22):0,colW=(W-2*mg-cg*(cols-1))/cols,innerW=W-2*mg;
  const dn={compact:.78,regular:1,airy:1.28}[S.density]||1;
  const logo=logoOf(m),out=[];MEAS=S.theme?'t-'+S.theme+(S.theme==='tgy'?' t-rio':''):'';const gold=S.accent||ink,pw=inner=>pageWrap(W,H,ink,inner,S.theme?'t-'+S.theme+(S.theme==='tgy'?' t-rio':''):'',gold,RP?RP.txt:'');
  const brd=S.border?borderSVG(W,H,mg-16,6,.75):'';
  const title=filled(S.title)?S.title:m.name;
  const head=(big)=>{const ls=big?1.35:1;
    if(S.logoOnly&&logo)return `<div class="c"><img class="lgo" src="${logo}" style="height:${(big?64:38)*k}pt" alt=""></div>`;
    return `<div class="c">${logo?`<img class="lgo" src="${logo}" style="height:${(big?64:40)*k}pt" alt="">`:`<div class="hd hot" style="font-size:${7.4*k*ls}pt">${esc(hot.name)}</div>`}`+
    `<div class="hd out" style="font-size:${(big?34:24)*k}pt;line-height:${(big?40:29)*k}pt;margin-top:${(logo?8:7)*k}pt">${mix(o.name)}</div>`+
    `<div class="hd ttl" style="font-size:${9.2*k*ls}pt;margin-top:${7*k}pt">${mix(title)}</div>`+
    (ar&&filled(S.title_ar)?`<div class="ar rtl" style="font-size:${13*k*ls}pt;margin-top:${2*k}pt">${esc(S.title_ar)}</div>`:'')+
    (filled(S.subtitle)?`<div class="bd subt" style="font-size:${9.2*k*ls}pt;line-height:${13*k*ls}pt;margin-top:${6*k}pt">${mix(S.subtitle)}</div>`:'')+
    (ar&&filled(S.subtitle_ar)?`<div class="ar rtl" style="font-size:${11*k*ls}pt;margin-top:${2*k}pt">${txt(S.subtitle_ar)}</div>`:'')+
    `<div class="orn" style="margin:${(big?20:12)*k}pt auto 0"></div></div>`;};
  /* cover page */
  if(S.cover){out.push({label:'Cover',html:pw(brd+A(mg,H*.3,innerW,'',``,head(true)))});}
  /* measure header and footer */
  const hdr=(RP||S.showHeader===false)?null:measureAll([{w:innerW,html:head(false)}])[0];
  const foot=(RP?(filled(S.legendText)?`<div class="lgt" style="font-size:${RP.foot}pt;line-height:${RP.footLh}pt">${esc(S.legendText)}</div>`:''):legendHtml(m,S))+(filled(S.footer_en)?`<div class="bd ft" style="${RP?`width:${RP.footW}pt;margin:0 auto;${RP.footLs?'letter-spacing:'+RP.footLs+'pt;':''}`:''}font-size:${RP?RP.foot:7*k}pt;line-height:${RP?RP.footLh:9.6*k}pt">${txt(S.footer_en)}</div>`:'')+
    (ar&&filled(S.footer_ar)?`<div class="ar rtl ft" style="font-size:${8.6*k}pt;line-height:${11*k}pt;margin-top:${3*k}pt">${txt(S.footer_ar)}</div>`:'');
  const fh=filled(foot)?measureAll([{w:innerW,html:`<div>${foot}</div>`}])[0].h:0;
  const bandH=RP?RP.band:(S.band?+S.band*k:0),footBottom=(bandH?H-bandH-(RP?RP.bandGap:14*k):H-mg)+(RP&&RP.footDy||0);
  const bottom=footBottom-fh-(fh?(RP?RP.footGap:12*k):0);
  const top0=RP?RP.top0:mg+(hdr?hdr.h+16*k:12*k),topN=RP?RP.top0:mg+24*k;
  const top=i=>(i===0?top0:topN);
  /* blocks */
  const blocks=[];
  m.sections.forEach((sec,si)=>{
    if(filled(sec.title)||filled(sec.note))blocks.push({id:sec.id,w:sec.banner?innerW:colW,html:this.secHead(sec,S,k,dn,ar),gap:si?(RP?(sec.gapTop!=null?+sec.gapTop:RP.secGap):(sec.banner?26:28)*dn*k):0,brk:!!sec.newPage,cbrk:!!sec.colBreak,keep:true,hd:!sec.banner,banner:!!sec.banner});
    (sec.items||[]).forEach((it,ii)=>blocks.push({id:it.id,w:colW,html:this.itemHtml(it,S,k,dn,ar,sec),
      gap:ii?(RP?rioGap(RP,sec.items[ii-1]):(it.type==='sub'?18:12)*dn*k):((filled(sec.title)||filled(sec.note))?0:(si?(RP?RP.secGap:28*dn*k):0)),brk:!!it.breakBefore,keep:it.type==='sub'}));});
  measureAll(blocks);
  let pages=[];const bandMode=cols>1&&blocks.some(b=>b.banner);
  if(bandMode){pages=this.bandFlow(blocks,{cols,colW,cg,mg,top,bottom,dn,k},RP);}else{let pg=null,col=0,y=0;
  const open=()=>{pg={placed:[]};pages.push(pg);col=0;y=top(pages.length-1);};
  blocks.forEach((b,i)=>{
    if(!pg||(b.brk&&(y>top(pages.length-1)+.5||col>0)))open();
    if(b.cbrk&&y>top(pages.length-1)+.5){if(col+1<cols){col++;y=top(pages.length-1);}else open();}
    const tp=top(pages.length-1);let gap=(y<=tp+.5)?0:b.gap;
    let need=b.h;if(b.keep){const nx=blocks[i+1];if(nx&&!nx.brk)need+=(nx.gap||0)+nx.h;}
    if(y>tp+.5&&y+gap+need>bottom+.01){if(col+1<cols){col++;y=tp;}else open();gap=0;}
    const yy=y+gap;b.over=(b.h>bottom-tp+1);
    pg.placed.push({b,x:mg+col*(colW+cg),y:yy});y=yy+b.h;});
  if(!pages.length)open();
  if(cols>1&&!blocks.some(b=>b.cbrk)){ /* balance the columns of the last page, keeping each section together when it fits */
    const idx=pages.length-1,lp=pages[idx],tp=top(idx),its=lp.placed.map(x=>x.b);
    const group=i=>{let n=its[i].h;for(let j=i+1;j<its.length&&!its[j].hd;j++)n+=(its[j].gap||0)+its[j].h;return n;};
    const trial=(lim,atomic)=>{let c=0,y=tp;const pos=[];
      for(let i=0;i<its.length;i++){const b=its[i];let gap=(y<=tp+.5)?0:b.gap,need=b.h;
        if(atomic&&b.hd)need=group(i);else if(b.keep&&its[i+1])need+=(its[i+1].gap||0)+its[i+1].h;
        if(!(atomic&&!b.hd)&&y>tp+.5&&y+gap+need>tp+lim+.01){c++;y=tp;gap=0;}
        else if(atomic&&!b.hd&&y+gap+b.h>tp+lim+.01){return null;}
        if(c>=cols)return null;pos.push({b,x:mg+c*(colW+cg),y:y+gap});y+=gap+b.h;}
      return pos;};
    const search=atomic=>{let lo=0,hi=bottom-tp,best=trial(hi,atomic);if(!best)return null;
      for(let n=0;n<26;n++){const mid=(lo+hi)/2,t=trial(mid,atomic);if(t){best=t;hi=mid;}else lo=mid;}return best;};
    const best=search(true)||search(false);if(best)lp.placed=best;}
  }
  pages.forEach((p,i)=>{
    const runHead=(i===0||(RP&&S.logoEvery))?(RP?(logo&&!S.noLogo?A(mg,RP.logoTop,innerW,'c','',`<img class="lgo" src="${logo}" style="height:${RP.logoH}pt" alt="">`):''):hdr?A(mg,mg,innerW,'',``,head(false)):''):S.logoOnly?'':
      A(mg,mg,innerW,'hd c rh',`font-size:${7*k}pt`,`${mix(o.name)} · ${mix(title)}`)+`<div class="rule a" style="left:${mg}pt;top:${mg+15*k}pt;width:${innerW}pt"></div>`;
    const cur=filled(S.currency)?A(mg,top(i)-12*k-(i===0?0:0),innerW,'hd r cur',`font-size:${6.6*k}pt`,esc(S.currency)):'';
    const body=p.placed.map(({b,x,y})=>`<div class="blk ${b.id?'hl':''} ${b.over?'ovf':''}" ${b.id?`data-id="${b.id}"`:''} style="left:${x}pt;top:${y.toFixed(2)}pt;width:${b.w}pt">${b.html}</div>`).join('');
    out.push({label:i===0&&!S.cover?'Menu':'Menu · page '+(i+1),html:pw(brd+runHead+cur+body+(fh?A(mg,footBottom-fh,innerW,'c',``,foot):'')+(bandH?A(0,H-bandH,W,'band',`height:${bandH}pt`,''):''))});});
  return out;}
};
function logoOf(m){const o=outletOf(m);return m.settings.logo||(typeof LOGO_FILES!=='undefined'&&(LOGO_FILES[m.outlet]||LOGO_FILES[o.hotel]))||'';}
