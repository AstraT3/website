// Visitor currency: catalogue prices remain stored in TRY and are converted for display.
let astraLanguage='tr';
let astraCurrency='TRY';
let astraRates={EUR:0.01816,GBP:0.01521,RUB:1.63,SAR:0.0732,TRY:1,USD:0.01949};
const languageSettings={
 tr:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/tr.png" srcset="https://flagcdn.com/w40/tr.png 2x" width="20" height="15" alt="TR bayrağı">',name:'Türkçe',currency:'TRY',locale:'tr-TR'},
 en:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/gb.png" srcset="https://flagcdn.com/w40/gb.png 2x" width="20" height="15" alt="GB bayrağı">',name:'English',currency:'GBP',locale:'en-GB'},
 de:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/de.png" srcset="https://flagcdn.com/w40/de.png 2x" width="20" height="15" alt="DE bayrağı">',name:'Deutsch',currency:'EUR',locale:'de-DE'},
 fr:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/fr.png" srcset="https://flagcdn.com/w40/fr.png 2x" width="20" height="15" alt="FR bayrağı">',name:'Français',currency:'EUR',locale:'fr-FR'},
 es:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/es.png" srcset="https://flagcdn.com/w40/es.png 2x" width="20" height="15" alt="ES bayrağı">',name:'Español',currency:'EUR',locale:'es-ES'},
 it:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/it.png" srcset="https://flagcdn.com/w40/it.png 2x" width="20" height="15" alt="IT bayrağı">',name:'Italiano',currency:'EUR',locale:'it-IT'},
 ru:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/ru.png" srcset="https://flagcdn.com/w40/ru.png 2x" width="20" height="15" alt="RU bayrağı">',name:'Русский',currency:'RUB',locale:'ru-RU'},
 ar:{flag:'<img class="language-flag-img" src="https://flagcdn.com/w20/sa.png" srcset="https://flagcdn.com/w40/sa.png 2x" width="20" height="15" alt="SA bayrağı">',name:'العربية',currency:'SAR',locale:'ar-SA'}
};
function parseTryPrice(value){return Number(String(value).replace(/[^\d]/g,''))||0;}
function formatModelPrice(value){
 const amount=parseTryPrice(value);
 if(!amount)return value;
 const converted=formatVisitorPrice(amount);
 // Preserve a 'starting from' qualifier after converting its numeric amount.
 return converted + (/(başlayan|starting)/i.test(String(value)) ? (astraLanguage==='tr' ? '’den başlayan' : ' (starting from)') : '');
}

function formatVisitorPrice(tryAmount){
 const amount=tryAmount*(astraRates[astraCurrency]||1);
 return new Intl.NumberFormat(languageSettings[astraLanguage].locale,{style:'currency',currency:astraCurrency,maximumFractionDigits:astraCurrency==='TRY'?0:2}).format(amount);
}
async function refreshAstraRates(){
 try{
  const response=await fetch('https://open.er-api.com/v6/latest/TRY',{cache:'no-store'});
  if(!response.ok)throw new Error('Kur servisi yanıt vermedi');
  const data=await response.json();
  if(data.result==='success'&&data.rates){
   ['EUR','GBP','RUB','SAR','USD'].forEach(code=>{if(data.rates[code])astraRates[code]=data.rates[code];});
   refreshVisiblePrices();
  }
 }catch(error){console.warn('ASTRA döviz kuru güncellenemedi; son yedek kurlar kullanılıyor.',error);}
}
function setAstraLanguage(lang){
 const settings=languageSettings[lang];if(!settings)return;
 astraLanguage=lang;astraCurrency=settings.currency;
 const trigger=document.getElementById('languageTrigger');
 if(trigger)trigger.innerHTML=settings.flag+'<span>'+settings.name+'</span><span aria-hidden="true">⌄</span>';
 refreshVisiblePrices();
 if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();
}
function refreshVisiblePrices(){
 const equipmentView=document.getElementById('equipmentView');
 const active=document.querySelector('.equipment-tab.active');
 if(equipmentView && equipmentView.style.display!=='none' && active)renderEquipment(active.dataset.category);
 // Rebuild model cards so every visible motorcycle price uses the selected currency.
 const modelsView=document.getElementById('modelsView');
 if(modelsView && modelsView.style.display!=='none' && typeof renderGrid==='function')renderGrid();
 // Refresh the currently featured motorcycle and any open detail modal.
 if(typeof renderFeatured==='function' && document.getElementById('homeView')?.style.display!=='none')renderFeatured();
 const modal=document.getElementById('modal');
 if(modal?.classList.contains('open') && typeof window.currentModalModelIndex==='number')openModal(window.currentModalModelIndex);
}

function persistAppView(view, category){
 const state={view,category:category||'Kasklar'};
 try{sessionStorage.setItem('astraRestoreView',JSON.stringify(state));}catch(error){}
 // Keep the current section in the URL as a second restore mechanism. This
 // survives Google Translate's full-page reload even when session storage is blocked.
 try{
  const url=new URL(window.location.href);
  const params=new URLSearchParams();
  params.set('astra-view',view);
  if(view==='equipment')params.set('category',state.category);
  url.hash=params.toString();
  history.replaceState(history.state,'',url.toString());
 }catch(error){}
}

function renderEquipment(category='Kasklar'){
 const items=equipmentItems[category]||[];
 document.querySelectorAll('.equipment-tab').forEach(b=>b.classList.toggle('active',b.dataset.category===category));
 persistAppView('equipment',category);
 $('equipmentGrid').innerHTML=items.map(item=>`<article class="equipment-card"><div class="equipment-card-body"><div class="equipment-brand">${item.brand}</div><div class="equipment-name">${item.name}</div><p class="equipment-desc">${item.desc}</p><div class="equipment-price" data-try-price="${parseTryPrice(item.price)}">${formatVisitorPrice(parseTryPrice(item.price))}</div><a class="equipment-link" href="${item.url}" target="_blank" rel="noopener noreferrer">ÜRÜN / FİYAT BİLGİSİ ↗</a></div></article>`).join('');
 if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();
}

function showEquipment(category='Kasklar'){
 $('homeView').style.display='none';$('modelsView').style.display='none';$('equipmentView').style.display='block';moveLanguagePicker('equipment');renderEquipment(category);window.scrollTo({top:0,behavior:'instant'});if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();
}
const $=id=>document.getElementById(id);
function renderFilters(){[...new Set(models.map(m=>m.brand))].sort().forEach(b=>{const o=document.createElement('option');o.value=b;o.textContent=b;$('brandFilter').append(o)})}
function openModal(i){window.currentModalModelIndex=i;const m=models[i];$('modalBrand').textContent=m.brand+' / ASTRA GARAGE';$('modalName').textContent=m.name;$('modalPhoto').style.display=m.image?'block':'none';if(m.image)$('modalPhoto').src=m.image;$('modalPhoto').alt=m.brand+' '+m.name;$('modalDesc').textContent=m.desc;$('modalPrice').innerHTML=formatModelPrice(m.price)+'<small>'+(m.priceNote||'Fiyat ve stok bilgisi için yetkili bayiden teyit alın.')+'</small>';$('modalCc').textContent=m.cc+' cc';$('modalPower').textContent=m.power;$('modalType').textContent=m.engine;$('modalCat').textContent=m.cat;$('officialLink').href=m.url; $('officialLink').rel='noopener noreferrer';$('modal').classList.add('open');if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation()}
function renderGrid(){const q=$('search').value.toLocaleLowerCase('tr'),brand=$('brandFilter').value,cat=$('catFilter').value;const list=models.map((m,i)=>({...m,index:i})).filter(m=>(m.name+' '+m.brand).toLocaleLowerCase('tr').includes(q)&&(brand==='all'||m.brand===brand)&&(cat==='all'||m.cat===cat));$('count').textContent=list.length+' MODEL';$('modelGrid').innerHTML=list.map(m=>`<button class="model-card" data-index="${m.index}">${m.image?`<img class="card-photo" src="${m.image}" alt="${m.brand} ${m.name}" loading="lazy" onerror="this.outerHTML='<div class=&quot;no-photo&quot;>FOTOĞRAF YÜKLENEMEDİ</div>'">`:`<div class="no-photo">FOTOĞRAF BULUNAMADI</div>`}<div class="card-info"><div class="card-top"><span class="card-brand">${m.brand}</span><span class="card-cat">${m.cat}</span></div><div class="card-name">${m.name}</div><div class="card-cc">${m.cc} cc · ${m.engine}</div><div class="card-bottom"><span class="card-price" data-try-price="${parseTryPrice(m.price)}">${formatModelPrice(m.price)}</span><span class="card-open">İNCELE ↗</span></div></div></button>`).join('');$('modelGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>openModal(+b.dataset.index));if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation()}
$('modalClose').onclick=()=>$('modal').classList.remove('open');$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').classList.remove('open')};document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('modal').classList.remove('open');closeMenu();closeSettings()}});['search','brandFilter','catFilter'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',renderGrid));renderFilters();renderGrid();

let current=0;
const featuredSlugs=['yamaha-mt07','yamaha-mt09','honda-cbr650r','kawasaki-z900','bmw-r1300gs'];
const featured=featuredSlugs.map(slug=>models.find(m=>m.slug===slug)).filter(Boolean);
function renderFeatured(){
 const m=featured[current];
 $('number').textContent='ASTRA / '+String(current+1).padStart(2,'0');
 $('name').textContent=m.name;
 $('visualModel').textContent=m.brand+' '+m.name;
 $('featuredVisual').style.backgroundImage=m.image?`linear-gradient(0deg,#101116cc,transparent 72%),url("${m.image}")`:'linear-gradient(145deg,#333640,#171920)';
 $('visualMark').textContent=m.brand;
 $('description').textContent=m.desc;
 $('price').innerHTML=formatModelPrice(m.price)+'<small>'+(m.priceNote||'Türkiye satış fiyatı için bayiyle teyit edin')+'</small>';
 $('engine').textContent=m.cc+' cc'; $('power').textContent=m.power; $('type').textContent=m.engine; $('category').textContent=m.cat;
 $('dots').innerHTML=featured.map((x,i)=>`<button class="dot ${i===current?'active':''}" aria-label="${x.name}" data-i="${i}"></button>`).join('');
 $('dots').querySelectorAll('button').forEach(b=>b.onclick=()=>{current=+b.dataset.i;renderFeatured()});
 $('featuredDetails').onclick=()=>openModal(models.indexOf(m));
 if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();
}
function moveLanguagePicker(viewName){
 const picker=document.querySelector('.language-picker');
 const slot=document.querySelector('#'+viewName+'View .language-slot');
 if(picker && slot && picker.parentElement!==slot)slot.appendChild(picker);
}
function showModels(){document.getElementById('homeView').style.display='none';document.getElementById('equipmentView').style.display='none';document.getElementById('modelsView').style.display='block';moveLanguagePicker('models');persistAppView('models');window.scrollTo({top:0,behavior:'instant'});if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();}
function showHome(){document.getElementById('modelsView').style.display='none';document.getElementById('equipmentView').style.display='none';document.getElementById('homeView').style.display='block';moveLanguagePicker('home');persistAppView('home');window.scrollTo({top:0,behavior:'instant'});if(typeof window.reapplyGoogleTranslation==='function')window.reapplyGoogleTranslation();}
// Keep navigation and appearance controls inside this single HTML document.
const menuBackdrop=$('menuBackdrop'),settingsBackdrop=$('settingsBackdrop');
function openMenu(){menuBackdrop.classList.add('open');menuBackdrop.setAttribute('aria-hidden','false')}
function closeMenu(){menuBackdrop.classList.remove('open');menuBackdrop.setAttribute('aria-hidden','true')}
function openSettings(){closeMenu();settingsBackdrop.classList.add('open')}
function closeSettings(){settingsBackdrop.classList.remove('open')}
['menuBtn','archiveMenuBtn2'].forEach(id=>{const el=$(id);if(el)el.onclick=openMenu});
$('drawerClose').onclick=closeMenu;
menuBackdrop.addEventListener('click',e=>{if(e.target===menuBackdrop)closeMenu()});
$('drawerHome').onclick=()=>{closeMenu();showHome()};
$('drawerModels').onclick=()=>{closeMenu();showModels()};
$('drawerEquipment').onclick=()=>{closeMenu();showEquipment()};
document.querySelectorAll('.equipment-tab').forEach(b=>b.onclick=()=>renderEquipment(b.dataset.category));
$('equipmentMenuBtn').onclick=openMenu;
$('equipmentBackHome').onclick=showHome;
$('drawerSettings').onclick=openSettings;
$('settingsClose').onclick=closeSettings;
settingsBackdrop.addEventListener('click',e=>{if(e.target===settingsBackdrop)closeSettings()});
function applyTheme(theme){document.body.classList.remove('theme-winter','theme-purple','theme-sunset');if(theme!=='default')document.body.classList.add('theme-'+theme);document.querySelectorAll('.theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===theme));try{localStorage.setItem('astraTheme',theme)}catch(e){}}
document.querySelectorAll('.theme-choice').forEach(b=>b.onclick=()=>applyTheme(b.dataset.theme));
let savedTheme='purple';try{savedTheme=localStorage.getItem('astraTheme')||'purple'}catch(e){}applyTheme(savedTheme);
const back=document.querySelector('.back-home');if(back){back.removeAttribute('href');back.href='#';back.onclick=(e)=>{e.preventDefault();showHome();};}
const prev=document.getElementById('prev'), next=document.getElementById('next');
if(prev)prev.onclick=()=>{current=(current+featured.length-1)%featured.length;renderFeatured()};
if(next)next.onclick=()=>{current=(current+1)%featured.length;renderFeatured()};
renderFeatured();

// Restore the current view and selected category after Google Translate reloads
// the original Turkish document.
(function restoreViewAfterLanguageReload(){
 try {
  let state=null;
  // Prefer the URL hash: it remains available after a full reload even when
  // browser storage is disabled or cleared by a translation service.
  const hash=window.location.hash.replace(/^#/, '');
  if(hash.startsWith('astra-view=')){
   const params=new URLSearchParams(hash);
   state={view:params.get('astra-view'),category:params.get('category')||'Kasklar'};
  }
  if(!state){
   const saved=sessionStorage.getItem('astraRestoreView');
   if(saved)state=JSON.parse(saved);
  }
  try{sessionStorage.removeItem('astraRestoreView');}catch(error){}
  if(!state)return;
  if(state.view==='equipment')showEquipment(state.category||'Kasklar');
  else if(state.view==='models')showModels();
  else if(state.view==='home')showHome();
 } catch (error) {
  console.warn('ASTRA sayfa durumu geri yüklenemedi.',error);
 }
})();
