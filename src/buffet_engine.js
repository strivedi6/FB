/* ================= BUFFET TAGS =================
   Cards printed on A4 sheets with cut marks (as many as fit), or one card per page for a card printer.
   Each card: dish name (English, optional Arabic), dietary markers, allergens. */
const MM=72/25.4;
const BT_SIZES={'80x55':{w:80,h:55,land:true,label:'80 × 55 mm · 9 per A4 (Gourmet Yard)'},'85x55':{w:85,h:55,label:'85 × 55 mm · table / buffet card'},'99x68':{w:99,h:68,label:'99 × 68 mm · large buffet card'},
  '100x140':{w:100,h:140,label:'100 × 140 mm · tall tent card'}};
const BT_FIT={};
function btGeom(S){const Z=BT_SIZES[S.cardSize]||BT_SIZES['85x55'],w=Z.w*MM,h=Z.h*MM,s=w/(85*MM);
  const pad=5*MM; /* keep clear of the printer's non-printable edge */
  const opts=[[297,210],[210,297]].map(([pw,ph])=>{const c=Math.floor((pw*MM-2*pad)/w+1e-6),r=Math.floor((ph*MM-2*pad)/h+1e-6);return {pw:pw*MM,ph:ph*MM,cols:c,rows:r,n:c*r};});
  const best=Z.land?opts[0]:opts.reduce((a,b)=>b.n>a.n?b:a);
  return {w,h,s,sheet:best,label:Z.label,inset:2.6*MM,radius:Math.min(w,h)*.085,padX:Math.max(10,w*.05)};}
/* shrink-to-fit: largest size (≤ start) at which the text fits in maxLines lines */
function btMeasureBox(){let m=document.getElementById('btMeasure');
  if(!m){m=document.createElement('div');m.id='btMeasure';m.className='pg';m.style.cssText='position:absolute;left:-99999px;top:0;width:auto;height:auto;visibility:hidden';document.body.append(m);}
  return m;}
function btFit(text,cls,start,min,lhRatio,maxW,maxLines,extra){
  const key=[text,cls,start,maxW,maxLines,extra].join('|');if(BT_FIT[key])return BT_FIT[key];
  const box=btMeasureBox();box.innerHTML=`<div class="${cls}" style="width:${maxW}pt;text-align:center;${extra||''}">${esc(text)}</div>`;const el=box.firstChild;
  let pt=start;
  for(;pt>min;pt-=.5){el.style.fontSize=pt+'pt';el.style.lineHeight=(pt*lhRatio)+'pt';
    if(el.getBoundingClientRect().height<=pt*lhRatio*maxLines*PX+1)break;}
  return BT_FIT[key]={pt,lh:pt*lhRatio};}
/* The Gourmet Yard tag: solid colour card, Arabic (Janna) over English (Schibsted), allergens under a hairline */
function btTagTgy(it,S,G,m,pos){const MMp=MM,pad=5*MMp,maxW=G.w-2*pad,g=(.26/2)*MMp,p=pos||{col:1,row:1,cols:3,rows:3};
  const bg=S.color||'#2E888D',fg=S.tagFg||'#FFFFFF';
  const en0=filled(it.name)?(S.upper?it.name.toUpperCase():it.name):'';
  const alList=(it.all||[]).filter(k=>ALLD[k]).map(k=>ALLD[k][1]).join('  ·  ');
  const hasAl=S.allergens!==false&&alList!=='';
  const A=filled(it.name_ar)&&S.arabic!==false?btFit(it.name_ar,'bt-ar',17,10,1.35,maxW,2,'direction:rtl;'):null;
  const E=en0?btFit(en0,'bt-en',13,8,1.25,maxW,2):null;
  const L=p.col>0?g:0,T=p.row>0?g:0,R=G.w-(p.col<p.cols-1?g:0),B=G.h-(p.row<p.rows-1?g:0);
  const top=3*MMp,bot=(hasAl?44:52)*MMp,div=A&&E?2.8*MMp:0;
  const fs=hasAl?btFit(alList,'bt-en',7,5,1.2,maxW,1):null;
  return `<div class="a" style="left:${L}pt;top:${T}pt;width:${R-L}pt;height:${B-T}pt;background:${bg}"></div>`+
   `<div class="a" style="left:${pad}pt;top:${top}pt;width:${maxW}pt;height:${bot-top}pt;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:${fg}">`+
   (A?`<div class="bt-ar" style="font-size:${A.pt}pt;line-height:${A.lh}pt;width:100%">${esc(it.name_ar)}</div>`:'')+
   (div?`<div style="width:${18*MMp}pt;height:${.25*MMp}pt;background:${fg};opacity:.55;margin:${div}pt 0"></div>`:'')+
   (E?`<div class="bt-en" style="font-size:${E.pt}pt;line-height:${E.lh}pt;width:100%">${esc(en0)}</div>`:'')+`</div>`+
   (hasAl?`<div class="a" style="left:${pad}pt;top:${45.5*MMp}pt;width:${maxW}pt;height:${.2*MMp}pt;background:${fg};opacity:.35"></div>`+
    `<div class="a bt-en" style="left:${pad}pt;top:${46.6*MMp}pt;width:${maxW}pt;font-size:${fs.pt}pt;line-height:${6*MMp}pt;text-align:center;color:${fg};white-space:nowrap">${esc(alList)}</div>`:'');}
function btTag(it,S,G,m,pos){if(S.cardStyle==='tgy')return btTagTgy(it,S,G,m,pos);const w=G.w-2*G.inset-2*G.padX,tall=G.h>G.w*1.2;
  const alText=S.allergens&&(it.all||[]).length?'Contains: '+allergenText(it):'';
  const diet=S.tags!==false?(it.diet||[]).filter(k=>DIETD[k]):[];
  const small=G.s<1.05,lines=tall?4:2,ar=!!S.arabic&&filled(it.name_ar);
  const en=filled(it.name)?btFit(S.upper?it.name.toUpperCase():it.name,'hd dish',22*G.s,10*G.s,1.12,w,lines,`letter-spacing:${S.upper?'.06em':'.01em'};`):null;
  const arf=ar?btFit(it.name_ar,'ar rtl',(tall?30:26)*G.s,13*G.s,1.15,w,lines):null;
  const bd=Math.max(11,12*G.s),alLines=alText?(tall?3:2):0,alH=alText?(alLines*8.6*Math.max(1,G.s*.9)+6):0,tgH=diet.length?bd+7:0;
  const olab=S.outletLabel?`<div class="a hd c" style="left:${G.inset+G.padX}pt;top:${G.inset+5*G.s}pt;width:${w}pt;font-size:${5.8*Math.max(1,G.s*.9)}pt;letter-spacing:.24em;text-transform:uppercase;opacity:.75">${esc(outletOf(m).name)}</div>`:'';
  return (S.frame!==false?`<div class="a" style="left:${G.inset}pt;top:${G.inset}pt;width:${G.w-2*G.inset}pt;height:${G.h-2*G.inset}pt;border:.75pt solid currentColor;border-radius:${G.radius}pt;box-sizing:border-box"></div>`:'')+olab+
    `<div class="a" style="left:${G.inset+G.padX}pt;top:${G.inset+(S.outletLabel?9*G.s:0)}pt;width:${w}pt;height:${G.h-2*G.inset-alH-tgH-(S.outletLabel?9*G.s:0)}pt;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">`+
      (en?`<div class="hd dish" style="font-size:${en.pt}pt;line-height:${en.lh}pt;width:100%;letter-spacing:${S.upper?'.06em':'.01em'}">${esc(S.upper?it.name.toUpperCase():it.name)}</div>`:'')+
      (arf?`<div class="ar rtl" style="font-size:${arf.pt}pt;line-height:${arf.lh}pt;width:100%;margin-top:${en?3*G.s:0}pt">${esc(it.name_ar)}</div>`:'')+`</div>`+
    (diet.length?`<div class="a" style="left:${G.inset+G.padX}pt;top:${G.h-G.inset-alH-tgH+2}pt;width:${w}pt;display:flex;gap:4pt;justify-content:center">${diet.map(k=>`<span class="tg big${k==='sg'?' star':''}" style="font-size:${Math.max(6.2,6.4*G.s)}pt;min-width:${bd}pt;height:${bd}pt">${DIETD[k][1]}</span>`).join('')}</div>`:'')+
    (alText?`<div class="a bd c" style="left:${G.inset+G.padX}pt;top:${G.h-G.inset-alH}pt;width:${w}pt;font-size:${Math.max(6.4,6.8*Math.min(G.s,1.4))}pt;line-height:${8.6*Math.max(1,G.s*.9)}pt;letter-spacing:.02em">${esc(alText)}</div>`:'');}
/* list of tags, repeated by quantity */
function btList(m){const out=[];
  m.sections.forEach(sec=>{let first=true;(sec.items||[]).forEach(it=>{if(!filled(it.name)&&!filled(it.name_ar))return;
    const n=Math.max(1,Math.min(99,parseInt(it.qty,10)||1));
    for(let k=0;k<n;k++){out.push({it,brk:first&&m.settings.sectionSheets,sec});first=false;}});});
  return out;}
T.buffetTags={
 dims(m){const G=btGeom(m.settings);return m.settings.layout==='single'?{w:G.w,h:G.h,label:G.label+' · one card per page'}:{w:G.sheet.pw,h:G.sheet.ph,label:`${G.label} · ${G.sheet.n} per A4`};},
 ink(m){return m.settings.color||hotelOf(m).color;},
 render(m){const S=m.settings,G=btGeom(S),C=this.ink(m),list=btList(m),out=[];
  const tagDiv=(x,y,t,pos)=>`<div class="blk hl" data-id="${t.it.id}" style="left:${x}pt;top:${y}pt;width:${G.w}pt;height:${G.h}pt">${btTag(t.it,S,G,m,pos)}</div>`;
  const sz=dimsOf(m);
  if(!list.length)return [{label:'No tags yet',html:pageWrap(sz.w,sz.h,C,`<div class="a hd c" style="left:0;top:45%;width:100%;font-size:14pt;opacity:.5">Add dishes on the left</div>`)}];
  if(S.layout==='single')return list.map(t=>({label:(t.it.name||t.it.name_ar)+(t.sec.title?' · '+t.sec.title:''),html:pageWrap(G.w,G.h,C,tagDiv(0,0,t))}));
  const {pw:W,ph:H,cols,rows,n:per}=G.sheet,MX=(W-cols*G.w)/2,MY=(H-rows*G.h)/2;
  const sheets=[];let cur=null;
  list.forEach(t=>{if(!cur||cur.length===per||(t.brk&&cur.length)){cur=[];sheets.push(cur);}cur.push(t);});
  const g=2*MM,L=Math.min(6*MM,Math.min(MX,MY)-g-1);let marks='';
  if(S.marks!==false&&L>=2*MM){const x1=MX+cols*G.w,y1=MY+rows*G.h;
    for(let i=0;i<=cols;i++){const v=MX+i*G.w;marks+=`M${v} ${MY-g-L}V${MY-g}M${v} ${y1+g}V${y1+g+L}`;}
    for(let i=0;i<=rows;i++){const v=MY+i*G.h;marks+=`M${MX-g-L} ${v}H${MX-g}M${x1+g} ${v}H${x1+g+L}`;}}
  const markSvg=marks?`<svg class="a" style="left:0;top:0" width="${W}pt" height="${H}pt" viewBox="0 0 ${W} ${H}"><path d="${marks}" stroke="#000" stroke-width=".25" fill="none"/></svg>`:'';
  sheets.forEach((sh,si)=>{const secs=[...new Set(sh.map(t=>t.sec.title).filter(Boolean))];
    out.push({label:`Sheet ${si+1} · ${sh.length} card${sh.length>1?'s':''}${secs.length?' · '+secs.join(', '):''}`,
      html:pageWrap(W,H,C,markSvg+sh.map((t,k)=>tagDiv(MX+(k%cols)*G.w,MY+Math.floor(k/cols)*G.h,t,{col:k%cols,row:Math.floor(k/cols),cols,rows})).join(''))});});
  return out;}
};

/* ================= TABLES IN / OUT (Excel paste, CSV) ================= */
function parseDelim(text,d){text=text.replace(/^﻿/,'');const rows=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
    else if(c==='"'&&f==='')q=true;else if(c===d){row.push(f);f='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f='';}else f+=c;}
  if(f!==''||row.length){row.push(f);rows.push(row);}
  return rows.filter(r=>r.some(v=>v.trim()!==''));}
/* Excel copies tab-separated cells; saved files are comma- or semicolon-separated */
function parseTable(text){const first=text.split(/\r?\n/).find(l=>l.trim())||'';
  const d=first.includes('\t')?'\t':((first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':',');return parseDelim(text,d);}
const norm=s=>String(s||'').trim().toLowerCase();
function splitList(s){return String(s||'').split(/[,;|\/]+/).map(norm).filter(Boolean);}
const dietKey=s=>{const x=norm(s);const d=DIET.find(d=>d[0]===x||norm(d[1])===x||norm(d[2])===x);return d?d[0]:(/^veg(etarian)?$/.test(x)?'v':/^vegan$/.test(x)?'vg':/gluten.?free/.test(x)?'gf':/dairy.?free/.test(x)?'df':/spic/.test(x)?'sp':/pork/.test(x)?'pk':/alcohol/.test(x)?'al':/signature|chef/.test(x)?'sg':'');};
const ALL_ALIAS={sulphites:'sulfites',sulphite:'sulfites',dairy:'milk','milk/dairy':'milk','tree nut':'nuts','tree nuts':'nuts',nut:'nuts',shellfish:'crustaceans',wheat:'gluten',egg:'eggs',peanut:'peanuts'};
const allKey=s=>{let x=norm(s);x=ALL_ALIAS[x]||x;const a=ALLERGENS.find(a=>a[0]===x||norm(a[1])===x);return a?a[0]:'';};
const uniq=a=>[...new Set(a.filter(Boolean))];
/* header names -> column index */
function colMap(hd,defs){const map={};hd=hd.map(norm);for(const k in defs){map[k]=hd.findIndex(x=>defs[k].some(w=>x===w||x.includes(w)));}return map;}
function itemsFromTable(text,kind){const rows=parseTable(text);if(!rows.length)return [];
  const defs=kind==='tags'?{section:['section','category','station','group'],name:['english','name','dish'],ar:['arabic','عربي'],all:['allergen'],diet:['diet','tag','dietary'],qty:['qty','quantity','copies','count']}
    :{section:['section','category','group'],name:['english name','name','dish','item'],desc:['description','desc'],price:['price','aed'],ar:['arabic name','arabic'],desc_ar:['arabic desc'],all:['allergen'],diet:['diet','tag','dietary']};
  let cm=colMap(rows[0],defs),start=1;
  if(cm.name<0&&cm.ar<0){ /* no header: guess the column order */
    start=0;cm=kind==='tags'?{section:-1,name:0,ar:1,all:2,diet:-1,qty:3}:{section:-1,name:0,desc:1,price:2,ar:-1,desc_ar:-1,all:-1,diet:3};}
  const secs=[],by={};
  for(let r=start;r<rows.length;r++){const g=i=>i>-1&&rows[r][i]!=null?String(rows[r][i]).trim():'';
    const name=g(cm.name),ar=g(cm.ar);if(!name&&!ar)continue;
    const it=kind==='tags'?{id:uid(),type:'item',name,name_ar:ar,qty:String(parseInt(g(cm.qty),10)>0?parseInt(g(cm.qty),10):1)}
      :{id:uid(),type:'item',name,name_ar:ar,desc:g(cm.desc),desc_ar:g(cm.desc_ar),price:g(cm.price)};
    it.all=uniq(splitList(g(cm.all)).map(allKey));it.diet=uniq(splitList(g(cm.diet)).map(dietKey));
    const s=g(cm.section)||(kind==='tags'?'Dishes':'Items');
    if(!by[s]){by[s]={id:uid(),title:s,items:[]};secs.push(by[s]);}by[s].items.push(it);}
  return secs;}
function tableToCSV(m){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const dn=it=>(it.diet||[]).map(k=>DIETD[k][2]).join(', '),an=it=>(it.all||[]).map(k=>ALLD[k][1]).join(', ');
  if(m.template==='buffetTags')return '﻿Section,English,Arabic,Allergens,Dietary,Qty\n'+m.sections.flatMap(s=>(s.items||[]).map(it=>[s.title||'',it.name,it.name_ar,an(it),dn(it),it.qty||1].map(q).join(','))).join('\n');
  return '﻿Section,Name,Description,Price,Arabic name,Arabic description,Allergens,Dietary\n'+m.sections.flatMap(s=>(s.items||[]).filter(it=>it.type!=='sub').map(it=>[s.title||'',it.name,it.desc,it.price,it.name_ar,it.desc_ar,an(it),dn(it)].map(q).join(','))).join('\n');}
