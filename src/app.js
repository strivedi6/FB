/* ================= APP ================= */
const SA=(typeof STANDALONE!=='undefined'&&STANDALONE)||null;  /* set on single-menu pages (e.g. a shared buffet-tag link) */
const KEY='bb-menu-studio-v1'+(SA?':'+SA.menu:''),FKEY='bb-menu-studio-fonts';
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const clone=o=>JSON.parse(JSON.stringify(o));
const IC={
 chev:'<polyline points="9 6 15 12 9 18"/>',up:'<polyline points="6 15 12 9 18 15"/>',down:'<polyline points="6 9 12 15 18 9"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',grip:'<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',pdf:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 18v-6M9 15l3 3 3-3"/>',
 zin:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',zout:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',ul:'<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',font:'<path d="M4 20 10 4h1l6 16M6.5 14h8"/>',
 tag:'<path d="M20 12 12 20a2 2 0 0 1-2.8 0L3 13.8V4h9.8L20 11.2a1 1 0 0 1 0 .8z"/><circle cx="8" cy="8" r="1.2"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>'};
const ico=(n,s)=>`<svg class="ic" viewBox="0 0 24 24" ${s?`style="width:${s}px;height:${s}px"`:''}>${IC[n]}</svg>`;
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in attrs||{}){const v=attrs[k];if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v);}
  for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c));}return e;}
function toast(msg,ms){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),ms||2400);}
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(12);}catch(e){}};

/* ---------- storage ---------- */
function withIds(m){(m.sections||[]).forEach(s=>{s.id=s.id||uid();(s.items||[]).forEach(i=>i.id=i.id||uid());});return m;}
function seed(id){const m=withIds(clone(SEED_MENUS[id]));m.updatedAt=null;return m;}
let DB={menus:{}};
try{DB=JSON.parse(localStorage.getItem(KEY))||DB;}catch(e){}
DB.menus=DB.menus||{};
/* a menu whose content was re-issued (newer contentVersion in the seed) is replaced by the new version */
const staleContent=(data,id)=>{const cv=SEED_MENUS[id]&&SEED_MENUS[id].contentVersion;return !!cv&&(!data||(data.contentVersion||'')<cv);};
for(const id in SEED_MENUS){if(!DB.menus[id])DB.menus[id]=seed(id);
  else if(staleContent(DB.menus[id],id)){DB.menus[id]=seed(id);DB.menus[id].updatedAt=Date.now();}
  else{withIds(DB.menus[id]);const d=SEED_MENUS[id].settings;for(const k in d)if(DB.menus[id].settings[k]===undefined)DB.menus[id].settings[k]=clone(d)[k];}}
let FONTS={};try{FONTS=JSON.parse(localStorage.getItem(FKEY))||{};}catch(e){}
let saveT=null;
function persist(){clearTimeout(saveT);setSave('dirty');saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));if(typeof CLOUD!=='undefined'&&CLOUD.ready){cloudStatus();cloudSoon();}else setSave('ok');}catch(e){setSave('err');toast('Could not save in this browser: '+e.message);}},450);}
function setSave(s){const el=$('#saveState');if(!el)return;el.classList.toggle('dirty',s==='dirty');el.classList.toggle('bad',s==='err'||s==='offline'||s==='unshared');
  el.title=s==='shared'?'Saved in the team’s shared folder — everyone continues from this version':s==='offline'?'No connection: saved on this computer and will upload automatically':s==='ok'?'Saved in this browser':'';
  el.querySelector('span').textContent={ok:'All changes saved',shared:'Saved for everyone',unshared:'Saved on this computer only · click to share',offline:'Offline — saved on this computer',err:'Not saved'}[s]||'Saving…';}

/* ---------- fonts ---------- */
const FSLOTS=[['head-400','UserHead','400','normal','Heading font · Regular','outlet name, section titles'],['head-600','UserHead','600','normal','Heading font · Semibold','dish names, section titles'],
  ['body-400','UserBody','400','normal','Body font · Regular','descriptions, footer'],['body-400i','UserBody','400','italic','Body font · Italic','notes'],
  ['ar-400','UserAr','400','normal','Arabic font · Regular','Arabic text'],['ar-700','UserAr','700','normal','Arabic font · Bold','Arabic titles']];
function injectUserFonts(){let css='';for(const [k,f,w,st] of FSLOTS)if(FONTS[k])css+=`@font-face{font-family:'${f}';font-weight:${w};font-style:${st};src:url(${FONTS[k]});}`;$('#userFontsCss').textContent=css;}
injectUserFonts();
async function fontsReady(){try{if(typeof BT_FIT!=='undefined')for(const k in BT_FIT)delete BT_FIT[k];await Promise.all(['300 11pt "Readex V"','400 11pt "Readex V"','500 11pt "Readex V"','600 11pt "Readex V"','400 11pt "Spectral V"','500 11pt "Spectral V"','700 11pt "Spectral V"','italic 400 11pt "Spectral V"','300 11pt "Carot Display"','300 11pt "Carot Sans"','400 11pt "Carot Sans"','500 11pt "Carot Sans"','700 11pt "Carot Sans"','400 11pt "Janna"','400 11pt "Schibsted"','300 11pt "IvyPresto"','400 11pt "IvyPresto"','400 11pt "Space Grotesk"','500 11pt "Space Grotesk"','600 11pt "Space Grotesk"'].map(f=>document.fonts.load(f,/Readex/.test(f)?'Ab بب':'Ab Ō')));
  for(const [k,f,w,st] of FSLOTS)if(FONTS[k])await document.fonts.load(`${st} ${w} 11pt ${f}`);await document.fonts.ready;}catch(e){}}

/* ---------- routing ---------- */
let route={};
function go(hash){if(location.hash!==hash)location.hash=hash;else render();}
window.addEventListener('hashchange',render);
document.addEventListener('click',e=>{if(e.target.closest('#brand')&&!SA)go('#/');});
function parse(){const p=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);return {hotel:p[0],outlet:p[1],menu:p[2]};}
function crumbs(parts){$('#crumbs').innerHTML='';parts.forEach((p,i)=>{if(i)$('#crumbs').append(h('span',{html:ico('chev',13),style:'color:rgba(232,238,247,.4);display:flex'}));
  $('#crumbs').append(p.href?h('a',{href:p.href},p.t):h('span',{class:'cur'},p.t));});}
function render(){route=parse();$('#topActions').innerHTML='';
  if(SA){const id=SA.menu,o=OUTLETS.find(o=>o.id===SEED_MENUS[id].outlet);return editorScreen(o,id);}
  if(!route.hotel)return hotelsScreen();
  const ht=HOTELS.find(x=>x.id===route.hotel);if(!ht)return go('#/');
  if(!route.outlet)return outletsScreen(ht);
  const o=OUTLETS.find(o=>o.id===route.outlet&&o.hotel===ht.id);if(!o)return go('#/'+ht.id);
  if(!route.menu)return menusScreen(ht,o);
  const m=DB.menus[route.menu];if(!m||m.outlet!==o.id)return go('#/'+ht.id+'/'+o.id);
  editorScreen(o,route.menu);}
const hotelById=id=>HOTELS.find(x=>x.id===id);
const ohref=o=>'#/'+o.hotel+'/'+o.id;

/* ---------- screens: hotels → outlets → menus ---------- */
function hotelsScreen(){crumbs([{t:'Hotels'}]);document.title='Menu Studio · Business Bay';
  const app=$('#app');app.innerHTML='';
  const w=h('div',{class:'wrap screen'},h('h1',{class:'h1'},'Menu Studio'),h('p',{class:'sub'},'Choose the hotel, then the outlet and the menu you want to update.'));
  const g=h('div',{class:'grid'});
  HOTELS.forEach(ht=>{const os=OUTLETS.filter(o=>o.hotel===ht.id),n=os.reduce((a,o)=>a+o.menus.length,0);
    g.append(h('div',{class:'card hotel',onclick:()=>go('#/'+ht.id)},h('div',{class:'band',style:`--c:${ht.color}`},h('b',{},ht.code)),
      h('div',{class:'bd2'},h('h3',{},ht.name),h('p',{},os.map(o=>o.name).join(' · ')),h('span',{class:'chip'},os.length+' outlets · '+n+' menus'))));});
  w.append(g);app.append(w);}
function outletsScreen(ht){crumbs([{t:'Hotels',href:'#/'},{t:ht.code}]);document.title=ht.code+' · Menu Studio';
  const app=$('#app');app.innerHTML='';
  const w=h('div',{class:'wrap screen'},h('h1',{class:'h1'},ht.name),h('p',{class:'sub'},ht.code+' · pick the outlet whose menus you want to update.'));
  const g=h('div',{class:'grid'});
  OUTLETS.filter(o=>o.hotel===ht.id).forEach(o=>{g.append(h('div',{class:'card',onclick:()=>go(ohref(o))},h('h3',{},o.name),h('p',{},o.sub),
    h('span',{class:'chip'},o.menus.length+' menus')));});
  w.append(g);app.append(w);}
function counts(m){let s=0,i=0;m.sections.forEach(x=>{s++;i+=(x.items||[]).filter(t=>t.type!=='sub').length;});return {s,i};}
function menusScreen(ht,o){crumbs([{t:'Hotels',href:'#/'},{t:ht.code,href:'#/'+ht.id},{t:o.name}]);document.title=o.name+' · Menu Studio';
  const app=$('#app');app.innerHTML='';
  const w=h('div',{class:'wrap screen'},h('h1',{class:'h1'},o.name),h('p',{class:'sub'},ht.code+' · select the menu to edit. Changes save automatically.'));
  const g=h('div',{class:'grid'});
  o.menus.forEach(id=>{const m=DB.menus[id],t=T[m.template],d=dimsOf(m),c=counts(m);
    const thumb=h('div',{class:'mthumb',style:`--ar:${d.w}/${d.h};--c:${t.ink(m)}`});
    g.append(h('div',{class:'card',onclick:()=>go(ohref(o)+'/'+id)},h('div',{class:'mcard'},thumb,h('div',{},h('h3',{},m.name,hasSample(m)?h('span',{class:'badge-s'},'SAMPLE'):null),h('p',{},d.label),
      h('p',{style:'margin-top:6px'},`${c.s} sections · ${c.i} ${m.template==='buffetTags'?'dishes':'items'}`),
      h('div',{class:'meta'},m.updatedAt?'Edited '+((SYNC[id]&&SYNC[id].by&&!isDirty(id))?'by '+SYNC[id].by+' · ':'')+new Date(m.updatedAt).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'Starter version')))));});
  w.append(g);app.append(w);}

/* ---------- screen: editor ---------- */
let M=null,MID=null,TAB='content',ZOOM=null,SEL=null,hist=[],fut=[],histT=null,lastSnap='';
const SECT_OPEN=new Set();
const isTags=()=>M.template==='buffetTags';
function snap(){return JSON.stringify(M);}
function pushHist(immediate){clearTimeout(histT);const f=()=>{const s=snap();if(s!==lastSnap){hist.push(lastSnap);if(hist.length>80)hist.shift();fut=[];lastSnap=s;updUndo();}};immediate?f():histT=setTimeout(f,600);}
function undo(){if(!hist.length)return;pushHist(true);if(!hist.length)return;fut.push(snap());lastSnap=hist.pop();restore(lastSnap);}
function redo(){if(!fut.length)return;hist.push(snap());lastSnap=fut.pop();restore(lastSnap);}
function restore(s){const o=JSON.parse(s);Object.keys(M).forEach(k=>delete M[k]);Object.assign(M,o);touched(false);buildLeft();updUndo();}
function updUndo(){const u=$('#bUndo'),r=$('#bRedo');if(u)u.disabled=!hist.length&&snap()===lastSnap;if(r)r.disabled=!fut.length;}
let prevT=null;
function touched(hist_){M.updatedAt=Date.now();persist();clearTimeout(prevT);prevT=setTimeout(refreshPreview,140);if(hist_!==false)pushHist(hist_==='now');}

function editorScreen(o,id){M=DB.menus[id];MID=id;hist=[];fut=[];lastSnap=snap();SEL=null;ZOOM=null;
  if(M.sections[0]&&!M.sections.some(s=>SECT_OPEN.has(s.id)))SECT_OPEN.add(M.sections[0].id);
  const ht=hotelById(o.hotel);
  if(SA){crumbs([{t:o.name+' · '+M.name}]);document.title=o.name+' '+M.name+' · Menu Studio';}else{crumbs([{t:'Hotels',href:'#/'},{t:ht.code,href:'#/'+ht.id},{t:o.name,href:ohref(o)},{t:M.name}]);document.title=o.name+' '+M.name+' · Menu Studio';}
  const ta=$('#topActions');ta.innerHTML='';
  ta.append(h('div',{class:'save-state',id:'saveState'},h('i'),h('span',{},'All changes saved')),
    h('button',{class:'btn ghost icon',id:'bUndo',title:'Undo (Ctrl/Cmd+Z)',html:ico('undo'),onclick:undo,disabled:true}),
    h('button',{class:'btn ghost icon',id:'bRedo',title:'Redo (Ctrl/Cmd+Shift+Z)',html:ico('redo'),onclick:redo,disabled:true}),
    moreMenu(),
    h('button',{class:'btn pri',id:'bPdf',onclick:e=>exportPDF(e.currentTarget),html:`<span class="spin"></span><span class="lbl" style="display:flex;gap:7px;align-items:center">${ico('pdf')}Export PDF</span>`}));
  const app=$('#app');app.innerHTML='';
  const left=h('aside',{class:'left'},
    h('div',{class:'tabbar'},h('button',{class:'tab'+(TAB==='content'?' on':''),'data-t':'content',onclick:()=>{TAB='content';buildLeft();}},isTags()?'Dishes':'Menu items'),
      h('button',{class:'tab'+(TAB==='page'?' on':''),'data-t':'page',onclick:()=>{TAB='page';buildLeft();}},isTags()?'Card settings':'Page settings')),
    h('div',{class:'scroll',id:'edScroll'}));
  const right=h('section',{class:'right'},
    h('div',{class:'pbar'},h('span',{class:'pi',id:'pinfo'},''),h('div',{class:'sp'}),
      h('button',{class:'btn ghost sm icon',title:'Zoom out',html:ico('zout'),onclick:()=>zoomBy(-.15)}),
      h('button',{class:'btn ghost sm',id:'zlbl',onclick:()=>{ZOOM=null;refreshPreview();}},'Fit'),
      h('button',{class:'btn ghost sm icon',title:'Zoom in',html:ico('zin'),onclick:()=>zoomBy(.15)})),
    h('div',{class:'pview',id:'pview'}));
  app.append(h('div',{class:'ed screen'},left,right));
  $('#pview').addEventListener('click',e=>{const el=e.target.closest('[data-id]');if(el)selectFromPreview(el.dataset.id);});
  buildLeft();fontsReady().then(refreshPreview);if(CLOUD.ready)cloudStatus();}

function moreMenu(){const wrap=h('div',{style:'position:relative'});
  const b=h('button',{class:'btn ghost icon',title:'More',html:ico('more')});wrap.append(b);
  b.onclick=e=>{e.stopPropagation();const ex=wrap.querySelector('.menu-pop');if(ex){ex.remove();return;}
    const pop=h('div',{class:'menu-pop'},
      h('button',{onclick:()=>importModal(),html:ico('table')+'Import from Excel / CSV…'}),
      h('button',{onclick:()=>download(fileName()+'.csv',tableToCSV(M),'text/csv;charset=utf-8'),html:ico('dl')+'Download as CSV'}),h('hr'),
      h('button',{onclick:historyModal,html:ico('reset')+'Version history…'}),
      SA?null:h('button',{onclick:exportBackup,html:ico('dl')+'Download backup of all menus (.json)'}),
      SA?null:h('button',{onclick:()=>importBackup(),html:ico('ul')+'Restore from backup…'}),
      h('hr'),h('button',{onclick:fontsModal,html:ico('font')+'Brand fonts…'}),
      h('hr'),h('button',{onclick:resetMenu,style:'color:var(--danger)',html:ico('reset')+'Reset this menu to the starter version'}));
    wrap.append(pop);const close=()=>{pop.remove();document.removeEventListener('click',close);};setTimeout(()=>document.addEventListener('click',close),0);};
  return wrap;}

/* ---------- field helpers ---------- */
function field(obj,key,label,o){o=o||{};const rtl=o.rtl;
  const el=h(o.select?'select':'textarea',{class:'inp',dir:rtl?'rtl':null,rows:1,placeholder:o.ph||'',spellcheck:rtl?'false':'true'});
  if(o.select){o.select.forEach(([v,t])=>el.append(h('option',{value:v},t)));}
  el.value=obj[key]??'';
  el.addEventListener('input',()=>{obj[key]=el.value;touched();if(o.rebuild)buildLeft();});
  if(o.select)el.addEventListener('change',()=>{obj[key]=el.value;touched('now');if(o.rebuild!==false)buildLeft();});
  return h('div',{class:'f '+(o.cls||''),style:o.hide?'display:none':null},label?h('label',{},label):null,el);}
function toggle(obj,key,label,o){o=o||{};const inp=h('input',{type:'checkbox'});inp.checked=!!obj[key];
  inp.onchange=()=>{obj[key]=inp.checked;touched('now');if(o.rebuild)buildLeft();};
  return h('label',{class:'tgl',title:o.title||''},inp,h('span',{class:'sw'}),label);}
const AR=()=>!!M.settings.arabic;

/* ---------- items ---------- */
function itemFields(sec,it){const ar=AR();
  if(isTags())return [['name','Dish (EN)',{cls:'w2',ph:'e.g. Hummus'}],['qty','Copies',{ph:'1'}],ar?['name_ar','Dish (AR)',{rtl:1,cls:'w3'}]:null].filter(Boolean);
  if(it.type==='sub')return [['name','Subheading (EN)',{cls:ar?'w2':'w3',ph:'e.g. From the grill'}],ar?['name_ar','Subheading (AR)',{rtl:1,cls:'w3'}]:null].filter(Boolean);
  return [['name','Name (EN)',{cls:'w2'}],['price','Price',{ph:'e.g. 65 or 38↵48'}],['desc','Description (EN)',{cls:'w3'}],['origin','Country (wine lists)',{ph:'e.g. France'}],['var','Variants (one per line: name | price)',{cls:'w3',ph:'Chicken | 69'}],
    ar?['name_ar','Name (AR)',{rtl:1,cls:'w3'}]:null,ar?['desc_ar','Description (AR)',{rtl:1,cls:'w3'}]:null].filter(Boolean);}
function blankItem(type){const it={id:uid(),type:type||'item',name:'',name_ar:'',diet:[],all:[]};
  if(isTags()){it.qty='1';return it;}it.price='';if(type!=='sub'){it.desc='';it.desc_ar='';}return it;}
function secLabel(sec){return sec.title||(isTags()?'Untitled group':'Untitled section');}

/* ---------- left panel ---------- */
function buildLeft(){const sc=$('#edScroll');if(!sc)return;const st=sc.scrollTop;sc.innerHTML='';
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===TAB));
  if(TAB==='page')buildPage(sc);else buildContent(sc);sc.scrollTop=st;updUndo();}
function buildContent(sc){
  if(hasSample(M))sc.append(h('div',{class:'note warn2'},'This is a starter version with sample dishes. Replace them with the real dishes and prices (or use ⋯ › Import from Excel / CSV) before printing.'));
  sc.append(h('div',{class:'note'},isTags()?'One card per dish. Set “Copies” when a dish needs more than one card. Use the tag icon on a dish to add dietary markers and allergens. Groups are only for organizing — they are not printed.'
    :'Pages are created automatically as sections fill up. Use the tag icon on a dish to add dietary markers (V, VG, GF…) and allergens. Turn on Arabic under Page settings for a bilingual menu.'));
  M.sections.forEach((sec,si)=>sc.append(secCard(sec,si)));
  const row=h('div',{class:'addrow'});
  row.append(h('button',{class:'btn',onclick:()=>addSection({title:isTags()?'NEW GROUP':'NEW SECTION',title_ar:'',note:'',newPage:false,items:[blankItem()]}),html:ico('plus')+(isTags()?'Add group':'Add section')}),
    h('button',{class:'btn',onclick:()=>importModal(),html:ico('table')+'Import list…'}));
  sc.append(row);}
function addSection(s){s.id=uid();(s.items||[]).forEach(i=>i.id=i.id||uid());M.sections.push(s);SECT_OPEN.add(s.id);touched('now');buildLeft();
  setTimeout(()=>{const el=document.querySelector(`[data-sec="${s.id}"]`);el&&el.scrollIntoView({behavior:'smooth',block:'start'});},50);}
function secCard(sec,si){const open=SECT_OPEN.has(sec.id);
  const card=h('div',{class:'sec'+(open?' open':''),'data-sec':sec.id});
  const n=(sec.items||[]).filter(i=>i.type!=='sub').length;
  const acts=h('div',{class:'acts'},
    h('button',{class:'btn ghost sm icon',title:'Move up',html:ico('up'),disabled:si===0,onclick:e=>{e.stopPropagation();mv(M.sections,si,-1);}}),
    h('button',{class:'btn ghost sm icon',title:'Move down',html:ico('down'),disabled:si===M.sections.length-1,onclick:e=>{e.stopPropagation();mv(M.sections,si,1);}}),
    h('button',{class:'btn ghost sm icon',title:'Delete section',html:ico('trash'),onclick:e=>{e.stopPropagation();if(confirm('Delete “'+secLabel(sec)+'” and its '+n+' items?')){M.sections.splice(si,1);touched('now');buildLeft();toast('Deleted — press Undo to bring it back');}}}));
  card.append(h('div',{class:'sec-h',onclick:()=>{if(SECT_OPEN.has(sec.id))SECT_OPEN.delete(sec.id);else SECT_OPEN.add(sec.id);card.classList.toggle('open');}},
    h('span',{class:'chev',html:ico('chev')}),h('div',{class:'t'},secLabel(sec),h('small',{},n+' item'+(n===1?'':'s'))),acts));
  const b=h('div',{class:'sec-b'});
  const g=h('div',{class:'fgrid'});
  if(isTags())g.append(field(sec,'title','Group name (not printed)',{cls:'full',ph:'e.g. Breakfast · Hot station',rebuild:false}));
  else{g.append(...[field(sec,'title','Section title (EN)'),AR()?field(sec,'title_ar','Section title (AR)',{rtl:1}):h('div'),
    field(sec,'note','Note under title (optional)',{cls:AR()?'':'full',ph:'e.g. Served with fries or salad'}),AR()?field(sec,'note_ar','Note (AR)',{rtl:1}):null].filter(Boolean));}
  b.append(g);
  if(!isTags())b.append(h('div',{class:'row'},toggle(sec,'newPage','Start on a new page'),toggle(sec,'banner','Full-width banner'),toggle(sec,'colBreak','Start next column'),toggle(sec,'priceTop','Prices level with dish name')),field(sec,'colsText','Price column headings (optional)',{cls:'full',ph:'Country | Glass | Bottle   or   Small | Large'}));
  b.append(itemList(sec,sec.items));
  card.append(b);return card;}
function mv(arr,i,d){const j=i+d;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];touched('now');buildLeft();}

let DRAG=null;
function itemList(sec,arr){const list=h('div',{class:'items'});
  arr.forEach((it,ii)=>list.append(itemCard(sec,arr,it,ii)));
  const nm=isTags()||/drink|bever/i.test(M.name)?(isTags()?'Add dish':'Add drink'):'Add dish';
  const add=h('div',{class:'addrow'},h('button',{class:'btn sm',onclick:()=>{const n=blankItem();arr.push(n);touched('now');buildLeft();focusItem(n.id);},html:ico('plus')+nm}));
  if(!isTags())add.append(h('button',{class:'btn sm',onclick:()=>{const n=blankItem('sub');arr.push(n);touched('now');buildLeft();focusItem(n.id);},html:ico('plus')+'Add subheading'}));
  list.append(add);return list;}
function chipBlock(it){const box=h('div',{class:'chips'});
  const mk=(arr,key)=>arr.map(([k,lbl])=>{const c=h('button',{class:'chip2'+((it[key]||[]).includes(k)?' on':''),type:'button',onclick:()=>{it[key]=it[key]||[];const i=it[key].indexOf(k);if(i>-1)it[key].splice(i,1);else it[key].push(k);c.classList.toggle('on');updCnt();touched('now');}},lbl);return c;});
  const updCnt=()=>{const n=(it.diet||[]).length+(it.all||[]).length,b=box.parentNode&&box.parentNode.querySelector('.tagbtn .cnt');if(b){b.textContent=n;b.style.display=n?'':'none';}};
  box.append(h('h5',{},'Dietary & information markers'),h('div',{class:'chipset'},mk(DIET.map(d=>[d[0],d[1]+' · '+d[2]]),'diet')),
    h('h5',{},'Allergens (contains)'),h('div',{class:'chipset'},mk(ALLERGENS,'all')));return box;}
function itemCard(sec,arr,it,ii){
  const card=h('div',{class:'it'+(it.type==='sub'?' sub':''),'data-item':it.id});
  const grip=h('div',{class:'grip',title:'Drag to reorder',html:ico('grip',14)});
  grip.onmousedown=()=>card.draggable=true;grip.ontouchstart=()=>card.draggable=true;
  card.ondragstart=e=>{DRAG={arr,ii};card.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',it.id);};
  card.ondragend=()=>{card.draggable=false;card.classList.remove('dragging');document.querySelectorAll('.dropb,.dropa').forEach(x=>x.classList.remove('dropb','dropa'));DRAG=null;};
  card.ondragover=e=>{if(!DRAG||DRAG.arr!==arr)return;e.preventDefault();const r=card.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;card.classList.toggle('dropa',after);card.classList.toggle('dropb',!after);};
  card.ondragleave=()=>card.classList.remove('dropb','dropa');
  card.ondrop=e=>{if(!DRAG||DRAG.arr!==arr)return;e.preventDefault();const r=card.getBoundingClientRect();let to=ii+(e.clientY>r.top+r.height/2?1:0);const from=DRAG.ii;const [x]=arr.splice(from,1);if(from<to)to--;arr.splice(to,0,x);touched('now');buildLeft();};
  const flds=h('div',{class:'flds'});
  itemFields(sec,it).forEach(([k,l,o])=>flds.append(field(it,k,l,o)));
  const nTag=(it.diet||[]).length+(it.all||[]).length;
  const tools=h('div',{class:'tools'},
    it.type==='sub'?h('span',{class:'tag'},'Subheading'):h('button',{class:'btn ghost tagbtn',title:'Dietary markers & allergens',onclick:()=>card.classList.toggle('chipsopen'),html:ico('tag',13)+'Tags & allergens'+`<span class="cnt" style="${nTag?'':'display:none'}">${nTag}</span>`}),
    (!isTags())?toggle(it,'breakBefore','New page',{title:'Force this dish to start a new page'}):null,
    h('div',{class:'sp'}),
    h('button',{class:'btn ghost',title:'Move up',html:ico('up',13),disabled:ii===0,onclick:()=>mv(arr,ii,-1)}),
    h('button',{class:'btn ghost',title:'Move down',html:ico('down',13),disabled:ii===arr.length-1,onclick:()=>mv(arr,ii,1)}),
    h('button',{class:'btn ghost',title:'Duplicate',html:ico('copy',13),onclick:()=>{const c=clone(it);c.id=uid();arr.splice(ii+1,0,c);touched('now');buildLeft();focusItem(c.id);}}),
    h('button',{class:'btn ghost',title:'Delete',html:ico('trash',13),style:'color:var(--danger)',onclick:()=>{arr.splice(ii,1);touched('now');buildLeft();toast('Deleted — press Undo to bring it back');}}));
  card.append(grip,flds,tools);
  if(it.type!=='sub'){const cb=chipBlock(it);card.append(cb);}
  card.addEventListener('focusin',()=>setSel(it.id,false));
  return card;}
function focusItem(id){setTimeout(()=>{const c=document.querySelector(`[data-item="${id}"]`);if(!c)return;c.scrollIntoView({behavior:'smooth',block:'center'});const i=c.querySelector('.inp');i&&i.focus({preventScroll:true});},60);}

/* ---------- page / card settings ---------- */
function resizeImage(file,maxW,cb){const fr=new FileReader();
  fr.onload=()=>{if(/svg/.test(file.type)){if(fr.result.length>260000){alert('That SVG is large. Please use a PNG or a lighter SVG.');return;}return cb(fr.result);}
    const im=new Image();im.onload=()=>{const k=Math.min(1,maxW/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/png'));};im.onerror=()=>alert('Could not read that image.');im.src=fr.result;};
  fr.readAsDataURL(file);}
function buildPage(sc){const S=M.settings;const G=(t,...k)=>h('div',{class:'grp'},h('h3',{},t),...k);
  const fg=(...k)=>h('div',{class:'fgrid'},...k);
  const hot=hotelOf(M);
  const colorGrp=()=>{const inp=h('input',{type:'color',value:S.color||hot.color});inp.oninput=()=>{S.color=inp.value;touched();};
    return G('Color',h('div',{class:'colorrow'},inp,h('span',{style:'font-size:12.5px;color:var(--mut);flex:1'},S.color?'Custom color for this menu':'Using the '+hot.code+' color'),
      S.color?h('button',{class:'btn sm',onclick:()=>{S.color='';touched('now');buildLeft();}},'Use '+hot.code+' color'):null),
      h('p',{class:'note',style:'margin:8px 0 0'},'Print color for text and lines. Change the hotel default in src/data/studio.json.'));};
  const impBtns=()=>G('Import & export',h('p',{class:'note',style:'margin:0 0 10px'},isTags()?'Copy the dishes from Excel (columns Section, English, Arabic, Allergens, Dietary, Qty) and paste them, or load a CSV file.':'Copy the rows from Excel (columns Section, Name, Description, Price, Arabic name, Arabic description, Allergens, Dietary) and paste them, or load a CSV file.'),
    h('div',{class:'row'},h('button',{class:'btn sm',onclick:()=>importModal()},'Import from Excel / CSV…'),h('button',{class:'btn sm ghost',onclick:()=>download(fileName()+'.csv',tableToCSV(M),'text/csv;charset=utf-8')},'Download as CSV')));
  if(!isTags()){
    const lg=h('div',{class:'row',style:'align-items:center'});
    const logo=logoOf(M);if(logo)lg.append(h('img',{class:'logoprev',src:logo,alt:''}));
    const fi=h('input',{type:'file',accept:'image/png,image/jpeg,image/svg+xml',class:'hidden'});
    fi.onchange=()=>{const f=fi.files[0];if(f)resizeImage(f,560,d=>{S.logo=d;touched('now');buildLeft();});};
    lg.append(...[fi,h('button',{class:'btn sm',onclick:()=>fi.click()},S.logo?'Replace logo…':'Upload logo…'),S.logo?h('button',{class:'btn sm ghost',onclick:()=>{S.logo='';touched('now');buildLeft();}},'Remove'):null].filter(Boolean));
    sc.append(G('Title',fg(field(S,'title','Menu title (EN)',{cls:AR()?'':'full'}),AR()?field(S,'title_ar','Menu title (AR)',{rtl:1}):null,
        field(S,'subtitle','Line under the title (optional)',{cls:AR()?'':'full',ph:'e.g. Served daily 12:00 – 23:00'}),AR()?field(S,'subtitle_ar','Line under the title (AR)',{rtl:1}):null),
      h('div',{class:'row'},toggle(S,'showHeader','Show header on the first page'),toggle(S,'cover','Add a cover page'))),
      G('Logo',h('p',{class:'note',style:'margin:0 0 10px'},logo?'Shown above the outlet name. Upload a PNG with a transparent background for best results.':'No logo yet — the hotel name is printed as text. Upload one here, or add DXBAI.png / DXBPI.png to src/assets/logos/ and rebuild.'),lg),
      G('Layout',fg(field(S,'size','Page size',{select:[['a4','A4 · 210 × 297 mm'],['a5','A5 · 148 × 210 mm'],['dl','DL · 99 × 210 mm (one column)']]}),
          field(S,'columns','Columns',{select:[['1','1 column'],['2','2 columns']]}),
          field(S,'style','Item style',{select:[['list','Left-aligned · price on the right'],['centered','Centered · price below']]}),
          field(S,'textSize','Text size',{select:[['xs','Extra small'],['small','Small'],['regular','Regular'],['large','Large']]}),
          field(S,'density','Spacing',{select:[['compact','Compact'],['regular','Regular'],['airy','Airy']]}),h('div')),
        h('div',{class:'row'},toggle(S,'border','Page border'))),
      G('Language',h('div',{class:'row'},toggle(S,'arabic','Bilingual · show Arabic (adds Arabic fields)',{rebuild:true})),h('p',{class:'note',style:'margin:0'},'When off, any Arabic already typed is kept but not printed.')),
      G('Markers & allergens',h('div',{class:'row'},toggle(S,'tags','Show dietary markers (V, VG, GF…)'),toggle(S,'legend','Legend at the bottom of the page'),toggle(S,'allergens','Print “Contains: …” under dishes'))),
      G('Currency & footer',fg(field(S,'currency','Currency label (top right of each page)',{cls:'full',ph:'AED — leave empty to hide'}),field(S,'footer_en','Footer (EN)',{cls:'full'}),AR()?field(S,'footer_ar','Footer (AR)',{rtl:1,cls:'full'}):null)),
      colorGrp(),impBtns());
    return;}
  const link=!SA&&typeof SHARE_LINKS!=='undefined'&&SHARE_LINKS[MID];
  if(link){const url=new URL(link,location.href).href;
    sc.append(G('Share with the team',h('p',{class:'note',style:'margin:0 0 10px'},'A separate page with only these buffet tags. People with this link can edit and print the tags, but cannot open the other menus. Edits made there show up here too.'),
      h('div',{class:'row'},h('button',{class:'btn sm pri',onclick:()=>window.open(url,'_blank','noopener')},h('span',{class:'lbl'},'Open in new window ↗')),
        h('button',{class:'btn sm',onclick:async()=>{try{await navigator.clipboard.writeText(url);toast('Link copied');}catch(e){prompt('Copy this link:',url);}}},'Copy link'))));}
  sc.append(G('Card & printing',fg(field(S,'cardSize','Card size',{cls:'full',select:Object.entries(BT_SIZES).map(([k,v])=>[k,v.label])}),
      field(S,'layout','Layout',{cls:'full',select:[['sheet','A4 sheets · as many cards per page as fit, with cut marks'],['single','One card per page · for card printers']]})),
      h('div',{class:'row'},toggle(S,'marks','Cut marks'),toggle(S,'frame','Rounded frame'),toggle(S,'sectionSheets','Each group starts a new sheet'))),
    G('Card content',h('div',{class:'row'},toggle(S,'tags','Dietary markers'),toggle(S,'allergens','Allergens (“Contains: …”)'),toggle(S,'upper','English in capitals'),toggle(S,'outletLabel','Outlet name on the card'),
      toggle(S,'arabic','Arabic name',{rebuild:true}))),
    colorGrp(),impBtns(),
    h('div',{class:'note'},'When printing, choose Actual size / 100% and turn off headers and footers. Long dish names shrink automatically to fit the card.'));}

/* ---------- preview ---------- */
function zoomBy(d){ZOOM=Math.max(.3,Math.min(2.5,(ZOOM||curFit())+d));refreshPreview();}
function curFit(){const pv=$('#pview');const W=dimsOf(M).w*PX;return Math.max(.3,Math.min(1.1,(pv.clientWidth-56)/W));}
function renderMenu(m){return T[m.template].render(m);}
function refreshPreview(){const pv=$('#pview');if(!pv||!M)return;
  let pages;try{pages=renderMenu(M);}catch(e){console.error(e);pv.innerHTML=`<div class="warn">Preview error: ${esc(e.message)}</div>`;return;}
  const z=ZOOM||curFit();$('#zlbl').textContent=ZOOM?Math.round(z*100)+'%':'Fit';
  const over=pages.some(p=>p.html.includes(' ovf'));
  const st=pv.scrollTop;
  pv.innerHTML=(over?`<div class="warn">Some text is taller than the space on its page (shown with red stripes). Shorten it or split it into separate items.</div>`:'')+
    pages.map((p,i)=>`<div class="pwrap"><div class="pshadow" style="zoom:${z}">${p.html}</div><div class="plabel">Page ${i+1} · ${esc(p.label)}</div></div>`).join('');
  pv.scrollTop=st;
  $('#pinfo').textContent=`${pages.length} page${pages.length>1?'s':''} · ${dimsOf(M).label}`;
  if(SEL)markSel(SEL,false);}
function markSel(id,scroll){document.querySelectorAll('.pview .sel').forEach(x=>x.classList.remove('sel'));
  const el=document.querySelector(`.pview [data-id="${id}"]`);if(!el)return;el.classList.add('sel');
  if(scroll){const pv=$('#pview'),r=el.getBoundingClientRect(),pr=pv.getBoundingClientRect();if(r.top<pr.top+40||r.bottom>pr.bottom-40)pv.scrollTo({top:pv.scrollTop+r.top-pr.top-pr.height/3,behavior:'smooth'});}}
function setSel(id,fromPreview){SEL=id;markSel(id,!fromPreview);}
function selectFromPreview(id){SEL=id;markSel(id,false);
  if(TAB!=='content'){TAB='content';buildLeft();}
  let secId=null;M.sections.forEach(s=>{if(s.id===id)secId=s.id;(s.items||[]).forEach(i=>{if(i.id===id)secId=s.id;});});
  if(secId&&!SECT_OPEN.has(secId)){SECT_OPEN.add(secId);buildLeft();}
  setTimeout(()=>{const c=document.querySelector(`[data-item="${id}"]`)||document.querySelector(`[data-sec="${id}"]`);if(!c)return;
    c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash');
    const i=c.querySelector('.inp');i&&setTimeout(()=>i.focus({preventScroll:true}),350);},40);}
window.addEventListener('resize',()=>{if(M&&!ZOOM&&$('#pview')){clearTimeout(prevT);prevT=setTimeout(refreshPreview,150);}});

/* ---------- import (Excel paste / CSV) ---------- */
function importModal(){const kind=isTags()?'tags':'menu';
  const bg=h('div',{class:'modal-bg',onclick:e=>{if(e.target===bg)bg.remove();}});
  const ta=h('textarea',{class:'inp',placeholder:isTags()?'Section\tEnglish\tArabic\tAllergens\tDietary\tQty\nHot station\tChicken biryani\t\tMilk, Nuts\t\t1':'Section\tName\tDescription\tPrice\nAPPETIZERS\tHummus\tChickpeas, tahini, olive oil\t38'});
  const info=h('p',{style:'font-size:12.5px;margin:0 0 10px'},'');
  const fi=h('input',{type:'file',accept:'.csv,.tsv,.txt,text/csv,text/plain',class:'hidden'});
  fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{ta.value=r.result;check();};r.readAsText(f,'UTF-8');};
  const parsed=()=>ta.value.trim()?itemsFromTable(ta.value,kind):[];
  const check=()=>{const s=parsed(),n=s.reduce((a,x)=>a+x.items.length,0);info.textContent=n?`Found ${n} ${isTags()?'dishes':'items'} in ${s.length} section${s.length>1?'s':''}.`:(ta.value.trim()?'No rows found. Check the first row has headings such as Section, Name, Price.':'');};
  ta.addEventListener('input',check);
  const apply=replace=>{const s=parsed();if(!s.length){alert('Nothing to import yet.');return;}
    if(replace&&!confirm('Replace everything in “'+M.name+'” with the imported list?'))return;
    if(replace)M.sections=s;else M.sections.push(...s);s.forEach(x=>SECT_OPEN.add(x.id));touched('now');bg.remove();buildLeft();toast('Imported');};
  bg.append(h('div',{class:'modal'},h('h2',{},'Import from Excel or CSV'),
    h('p',{},isTags()?'In Excel, select the cells (with the heading row) and copy, then paste below. Headings it understands: Section, English, Arabic, Allergens, Dietary, Qty. Without headings it reads columns as English, Arabic, Allergens, Qty.'
      :'In Excel, select the cells (with the heading row) and copy, then paste below. Headings it understands: Section, Name, Description, Price, Arabic name, Arabic description, Allergens, Dietary. Without headings it reads columns as Name, Description, Price, Dietary.'),
    ta,info,fi,h('div',{style:'display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap'},
      h('button',{class:'btn',onclick:()=>fi.click()},'Choose a CSV file…'),h('div',{class:'sp'}),h('button',{class:'btn',onclick:()=>bg.remove()},'Cancel'),
      h('button',{class:'btn',onclick:()=>apply(true)},'Replace all'),h('button',{class:'btn pri',onclick:()=>apply(false)},h('span',{class:'lbl'},'Add to this menu')))));
  document.body.append(bg);setTimeout(()=>ta.focus(),50);}

/* ---------- export ---------- */
function fileName(){const o=outletOf(M),ht=hotelById(o.hotel)||{code:''};const d=new Date();const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return `${ht.code} ${o.name} ${M.name} ${ds}`.replace(/[&/\\:*?"<>|]/g,'and').replace(/\s+/g,' ').trim();}
async function exportPDF(btn){
  if(hasSample(M)&&!confirm('This menu still contains sample dishes (“Sample …”). Export anyway?'))return;
  if(!localStorage.getItem('bb-print-tip')){const ok=await printTip();if(!ok)return;}
  btn.classList.add('loading');buzz();await fontsReady();
  try{const pages=renderMenu(M);const d=dimsOf(M);
    $('#printRoot').innerHTML=pages.map(p=>p.html).join('');
    $('#pageSizeCss').textContent=`@page{size:${d.w}pt ${d.h}pt;margin:0}`;
    const old=document.title;document.title=fileName();
    await new Promise(r=>setTimeout(r,350));
    window.print();
    setTimeout(()=>{document.title=old;$('#printRoot').innerHTML='';},800);
  }finally{setTimeout(()=>btn.classList.remove('loading'),600);}}
function printTip(){return new Promise(res=>{const bg=h('div',{class:'modal-bg'});
  const m=h('div',{class:'modal'},h('h2',{},'Saving your PDF'),h('p',{},'The print window opens with the pages already at the correct size. To save the file:'),
    h('ol',{},h('li',{},'Destination: ',h('b',{},'Save as PDF')),h('li',{},'Margins: ',h('b',{},'None'),' · Scale: ',h('b',{},'100% / Default')),h('li',{},'Turn on ',h('b',{},'Background graphics'),' and turn off ',h('b',{},'Headers and footers')),h('li',{},'Click ',h('b',{},'Save'),' — the file name is filled in for you')),
    h('p',{style:'font-size:12.5px'},'Works best in Google Chrome or Microsoft Edge.'),
    h('div',{style:'display:flex;gap:8px;justify-content:flex-end'},h('button',{class:'btn',onclick:()=>{bg.remove();res(false);}},'Cancel'),
      h('button',{class:'btn pri',onclick:()=>{localStorage.setItem('bb-print-tip','1');bg.remove();res(true);}},h('span',{class:'lbl'},'Got it, continue'))));
  bg.append(m);document.body.append(bg);});}
function download(name,text,type){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type})),download:name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function exportBackup(){download('Menu Studio backup '+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({app:'bb-menu-studio',version:1,saved:new Date().toISOString(),menus:DB.menus},null,1),'application/json');toast('Backup downloaded');}
function importBackup(){const inp=h('input',{type:'file',accept:'.json,application/json'});inp.onchange=async()=>{try{const d=JSON.parse(await inp.files[0].text());if(!d.menus)throw new Error('Not a Menu Studio backup');
  if(!confirm('Replace the menus in this browser with the ones in the backup?'))return;for(const id in d.menus)if(SEED_MENUS[id])DB.menus[id]=withIds(d.menus[id]);persist();toast('Backup restored');render();}catch(e){alert('Could not restore: '+e.message);}};inp.click();}
function resetMenu(){if(!confirm('Reset “'+M.name+'” to the starter version? Your edits to this menu will be lost.'))return;DB.menus[MID]=seed(MID);persist();toast('Menu reset');render();}
function fontsModal(){const bg=h('div',{class:'modal-bg',onclick:e=>{if(e.target===bg)bg.remove();}});
  const m=h('div',{class:'modal'},h('h2',{},'Brand fonts'),h('p',{},'The studio ships with free fonts (Readex Pro for headings and Arabic, Spectral for descriptions). To print with the hotel’s own typefaces, upload the font files (.otf, .ttf or .woff2) from your licensed copy. They are stored in this browser only — nothing is uploaded.'));
  FSLOTS.forEach(([k,f,w,st,n,use])=>{const stt=h('span',{class:'st'},FONTS[k]?'Added ✓':'Using free font');
    const inp=h('input',{type:'file',accept:'.otf,.ttf,.woff,.woff2',class:'hidden'});
    inp.onchange=()=>{const file=inp.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{FONTS[k]=r.result;try{localStorage.setItem(FKEY,JSON.stringify(FONTS));}catch(e){alert('Font file is too large to store in this browser.');delete FONTS[k];return;}injectUserFonts();stt.textContent='Added ✓';fontsReady().then(refreshPreview);};r.readAsDataURL(file);};
    m.append(h('div',{class:'fontslot'},h('div',{style:'flex:1'},h('b',{},n),h('div',{class:'st'},'Used for '+use)),stt,inp,
      h('button',{class:'btn sm',onclick:()=>inp.click()},'Upload'),FONTS[k]?h('button',{class:'btn sm ghost',onclick:()=>{delete FONTS[k];localStorage.setItem(FKEY,JSON.stringify(FONTS));injectUserFonts();bg.remove();fontsReady().then(refreshPreview);}},'Remove'):null));});
  m.append(h('div',{style:'display:flex;justify-content:flex-end;margin-top:14px'},h('button',{class:'btn pri',onclick:()=>bg.remove()},h('span',{class:'lbl'},'Done'))));
  bg.append(m);document.body.append(bg);}

document.addEventListener('keydown',e=>{if(!M||!$('#pview'))return;const k=e.key.toLowerCase();
  if((e.metaKey||e.ctrlKey)&&k==='z'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();e.shiftKey?redo():undo();}
  if((e.metaKey||e.ctrlKey)&&k==='p'){e.preventDefault();exportPDF($('#bPdf'));}});
window.addEventListener('beforeprint',()=>{if(!$('#printRoot').innerHTML&&M&&$('#pview')){const d=dimsOf(M);$('#printRoot').innerHTML=renderMenu(M).map(p=>p.html).join('');$('#pageSizeCss').textContent=`@page{size:${d.w}pt ${d.h}pt;margin:0}`;}});
window.addEventListener('afterprint',()=>{setTimeout(()=>$('#printRoot').innerHTML='',300);});
render();
cloudInit();
