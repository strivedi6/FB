/* ================= STUDIO DATA: hotels, outlets, starter menus =================
   The content lives in src/data/studio.json (injected by build.py as STUDIO).
   Each menu there only lists its sections and items; the page settings come from the preset below. */
const FOOT_EN='Please inform your server of any food allergies or dietary requirements. Our dishes may contain traces of allergens. All prices are in UAE Dirham and are inclusive of all applicable service charges and taxes.';
const FOOT_AR='يرجى إبلاغ النادل بأي حساسية غذائية أو متطلبات خاصة. قد تحتوي أطباقنا على آثار من مسببات الحساسية. جميع الأسعار بالدرهم الإماراتي وتشمل الرسوم والضرائب المطبقة.';

/* dietary / information tags (printed as small round markers) and the 14 major allergens */
const DIET=[['v','V','Vegetarian'],['vg','VG','Vegan'],['gf','GF','Gluten free'],['df','DF','Dairy free'],
  ['sp','S','Spicy'],['pk','P','Contains pork'],['al','A','Contains alcohol'],['sg','★','Chef’s signature'],
  ['d','D','Dairy'],['g','G','Gluten'],['n','N','Nuts'],['e','E','Egg'],['s','S','Seafood'],['r','R','Raw']];
const DIETD=Object.fromEntries(DIET.map(d=>[d[0],d]));
const ALLERGENS=[['gluten','Gluten'],['crustaceans','Crustaceans'],['eggs','Eggs'],['fish','Fish'],['peanuts','Peanuts'],['soy','Soy'],
  ['milk','Milk'],['nuts','Tree nuts'],['celery','Celery'],['mustard','Mustard'],['sesame','Sesame'],['sulfites','Sulfites'],['lupin','Lupin'],['molluscs','Molluscs']];
const ALLD=Object.fromEntries(ALLERGENS.map(a=>[a[0],a]));

const PRESETS={
  food:{template:'menu',settings:{size:'a4',columns:1,style:'list',textSize:'regular',density:'regular',showHeader:true,cover:false,arabic:false,
    tags:true,allergens:false,legend:true,border:false,currency:'AED',subtitle:'',subtitle_ar:'',title_ar:'',footer_en:FOOT_EN,footer_ar:FOOT_AR,color:'',logo:''}},
  drinks:{template:'menu',settings:{size:'a4',columns:2,style:'list',textSize:'regular',density:'regular',showHeader:true,cover:false,arabic:false,
    tags:true,allergens:false,legend:true,border:false,currency:'AED',subtitle:'',subtitle_ar:'',title_ar:'',footer_en:FOOT_EN,footer_ar:FOOT_AR,color:'',logo:''}},
  buffet:{template:'buffetTags',settings:{layout:'sheet',cardSize:'85x55',marks:true,frame:true,tags:true,allergens:true,upper:false,
    outletLabel:false,arabic:false,sectionSheets:false,color:''}}
};

const HOTELS=STUDIO.hotels;
const OUTLETS=STUDIO.outlets.map(o=>({id:o.id,hotel:o.hotel,name:o.name,sub:o.sub||'',menus:o.menus.map(m=>o.id+'-'+m.key)}));
const SEED_MENUS={};
STUDIO.outlets.forEach(o=>o.menus.forEach(m=>{
  const p=PRESETS[m.preset||'food'],id=o.id+'-'+m.key;
  const settings=Object.assign({},JSON.parse(JSON.stringify(p.settings)),m.settings||{});
  if(p.template==='menu'){settings.title=m.title||m.name.toUpperCase();}
  SEED_MENUS[id]={template:p.template,outlet:o.id,name:m.name,name_ar:m.name_ar||'',sample:!!m.sample,contentVersion:m.contentVersion||'',
    settings,sections:JSON.parse(JSON.stringify(m.sections||[]))};
  if(!m.contentVersion)delete SEED_MENUS[id].contentVersion;
}));
const outletOf=m=>OUTLETS.find(o=>o.id===m.outlet)||{name:'',hotel:HOTELS[0].id};
const hotelOf=m=>HOTELS.find(h=>h.id===outletOf(m).hotel)||HOTELS[0];
const hasSample=m=>(m.sections||[]).some(s=>(s.items||[]).some(i=>/^sample\b/i.test(String(i.name||'').trim())));
