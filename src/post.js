
/* ===== Panel: navegación y eventos ===== */
const railItem=(tag,attrs,ico,label,short)=>`<${tag} ${attrs} title="${label}" aria-label="${label}">${ico}<span class="rl">${label}</span><span class="rs">${short||label}</span></${tag}>`;   // rs: el texto corto del menú del móvil
document.querySelector('.rail').innerHTML=`<a class="logo" href="#/dashboard" aria-label="Inicio"><span class="mark">${ICO.trend}</span><span class="rl" style="font-weight:700">Mi cartera</span></a>
<button type="button" class="railtog" data-act="railToggle" aria-label="Desplegar o contraer el menú" aria-expanded="false">${svgIco('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
${railItem('button','type="button" data-act="search"',ICO.search,'Buscar')}
${railItem('a','data-view="dashboard" href="#/dashboard"',ICO.dash,'Panel')}
${railItem('a','data-view="portfolio" href="#/portfolio"',ICO.brief,'Cartera')}
${railItem('a','data-view="daily" href="#/daily"',ICO.news,'Edición diaria','Diaria')}
${railItem('a','data-view="proyeccion" href="#/proyeccion"',ICO.trend,'Proyección')}
${railItem('a','data-view="extracto" href="#/extracto"',ICO.file,'Extracto eToro','Extracto')}
<hr>${railItem('button','type="button" data-act="refresh"',ICO.refresh,'Actualizar precios')}
`;
const SUN='<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function paintTools(){const t=document.getElementById('themeBtn'),l=document.getElementById('langBtn'),c=document.getElementById('ccyBtn');c.textContent=PROJ_EUR?'$':'€';c.title=c.ariaLabel=LANG==='en'?(PROJ_EUR?'Show in dollars':'Show in euros'):(PROJ_EUR?'Ver en dólares':'Ver en euros');if(t)t.innerHTML=document.documentElement.dataset.theme==='light'?MOON:SUN;if(l){l.innerHTML=LANG==='en'?'ES':'EN';l.title=l.ariaLabel=LANG==='en'?'Cambiar a español':'Switch to English'}}
paintTools();
// Solo el botón del menú cambia la preferencia del usuario.
function setRail(open,save=true){
 const r=document.querySelector('.rail');
 r.classList.toggle('open',open);
 document.body.classList.toggle('railExpanded',open);
 r.querySelector('.railtog').setAttribute('aria-expanded',String(open));
 if(save)try{localStorage.setItem('carteraRailExpanded',open?'1':'0')}catch{}
}
let railSaved=false;
try{railSaved=localStorage.getItem('carteraRailExpanded')==='1'}catch{}
setRail(railSaved,false);
// Panel ordenado: las cifras clave van bajo el saludo.
document.getElementById('kpiTop').appendChild(document.getElementById('liveKpis'));
document.getElementById('varLbl').insertAdjacentHTML('beforeend',helpIcon('Compara el cierre más antiguo de cada periodo con el último, con las unidades actuales y el cambio de hoy. No incluye compras ni ventas hechas en el periodo y solo cuenta activos con histórico disponible.'));
document.addEventListener('click',e=>{
 if(e.target.id==='searchOverlay'){closeSearch();return}
 if(e.target.id==='addOverlay'){closeAdd();return}
 const b=e.target.closest('[data-act]');
 if(b){
  const act=b.dataset.act;
  if(act==='del'){e.preventDefault();removeAsset(b.dataset.t);return}
  if(act==='refresh'){const r=document.getElementById('refreshPrices');if(r&&!r.disabled)r.click()}
  else if(act==='search')openSearch();
  else if(act==='add')openAdd();
  else if(act==='plan')openPlan();
  else if(act==='addClose')closeAdd();
  else if(act==='railToggle')setRail(!document.querySelector('.rail').classList.contains('open'));
  else if(act==='dcaUndo')dcaUndo(b.dataset.ym);
  else if(act==='dcaRedo')dcaRedo(b.dataset.ym);
  else if(act==='priceRange'){priceRange=HINT[b.dataset.r]?b.dataset.r:'1mo';renderApp()}
  else if(act==='histRetry'){delete histState[curAsset+'|'+b.dataset.r];renderApp()}
  else if(act==='addPrev'){const t=b.dataset.t;openAdd();showAddForm2({t,n:previewNames[t]||t,ex:''})}
  else if(act==='prevRetry'){delete previewState[b.dataset.t];delete SU.state[b.dataset.t];renderApp()}
  else if(act==='add2Back'){addBack();document.getElementById('addQ').focus()}
  else if(act==='addPick'){const t=b.dataset.t;showAddForm2(addRes.find(r=>r.t===t)||POPULAR.find(r=>r.t===t))}
  else if(act==='insRange'){insRange=Number(b.dataset.r)===7?7:30;renderApp()}
  else if(act==='pal')runPal(Number(b.dataset.i));
  else if(act==='palAdd'){e.preventDefault();e.stopPropagation();const it=palItems[Number(b.dataset.i)];if(it&&it.pick)showAddForm(it.pick)}
  else if(act==='palType'){palType=['stock','etf'].includes(b.dataset.v)?b.dataset.v:'all';palSel=0;fillSearch(document.getElementById('searchInput').value);document.getElementById('searchInput').focus()}
  else if(act==='closeSearch')closeSearch();
  else if(act==='addOk')confirmAdd();
  else if(act==='addCancel'){hideAddForm();document.getElementById('searchInput').focus()}
  else if(act==='mrRetry'){for(const k in mrCache)if(!mrCache[k])delete mrCache[k];mrState='idle';renderApp()}
  else if(act==='theme'){toggleTheme();paintTools()}
  else if(act==='ccy'){toggleCcy();paintTools();renderApp()}
  else if(act==='lang'){try{localStorage.setItem('carteraLang',LANG==='en'?'es':'en')}catch(e){}location.reload()}
  else if(act==='tab'){dailyTab=b.dataset.tab;mvSort=null;renderApp()}
  else if(act==='sort'){const k=b.dataset.k,cur=mvSort||{k:b.dataset.def,d:-1};mvSort=cur.k===k?{k,d:-cur.d}:{k,d:k==='name'?1:-1};renderApp()}
  return;
 }
 const g=e.target.closest('[data-go]');if(g)location.hash=g.dataset.go;
});
document.getElementById('searchInput').addEventListener('input',e=>{
 const v=e.target.value;palSel=0;fillSearch(v);clearTimeout(remoteT);
 if(v.trim().length>=2)remoteT=setTimeout(()=>searchRemote(v),350);
});
document.getElementById('palFilt').addEventListener('change',e=>{if(e.target.id==='palExch'){palExc=e.target.value;palSel=0;fillSearch(document.getElementById('searchInput').value);document.getElementById('searchInput').focus()}});
document.getElementById('searchInput').addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(palItems.length){palSel=(palSel+(e.key==='ArrowDown'?1:-1)+palItems.length)%palItems.length;fillSearch(e.target.value)}}
 else if(e.key==='Enter'){e.preventDefault();runPal(palSel)}
});
document.getElementById('addForm').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();confirmAdd()}});
document.getElementById('investedStart').addEventListener('input',e=>{e.target.dataset.touched='1'});
document.getElementById('pm').addEventListener('input',scheduleApp);
dcaInit();
document.getElementById('addQ').addEventListener('input',e=>{
 addQv=e.target.value;clearTimeout(addT);
 if(addQv.trim().length>=2){addState='loading';renderAddList();addT=setTimeout(()=>addSearch(addQv),350)}else renderAddList();
});
document.getElementById('addForm2').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();confirmAdd()}});
window.addEventListener('hashchange',closeAdd);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSearch();closeAdd()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
window.addEventListener('hashchange',route);
if(customCost()>0)syncInvested();
route();loadNews();
// Al repintar una vista se conservan el desplazamiento de las tablas y los apartados abiertos.
let keepKey='';
const _renderAppKeep=renderApp;renderApp=function(){
 const v=document.getElementById('v-'+curView),k=[curView,curAsset,dailyTab,SU.tab[curAsset]].join('|'),q=s=>[...v.querySelectorAll(s)],same=k===keepKey,sc=same?q('.sc').map(e=>e.scrollLeft):[],op=same?q('details').map(e=>e.open):[];
 _renderAppKeep();keepKey=k;if(!same)return;
 const S=q('.sc'),O=q('details');
 if(S.length===sc.length)S.forEach((e,i)=>{if(sc[i])e.scrollLeft=sc[i]});
 if(O.length===op.length)O.forEach((e,i)=>{if(e.open!==op[i])e.open=op[i]});
};
// Y el foco del teclado vuelve al control equivalente cuando el que lo tenía se ha repintado.
{const F='button,a[href],select,input,[tabindex]';let el,box,i,k;
document.addEventListener('focusin',e=>{el=e.target;box=el.closest('.view');i=box?[...box.querySelectorAll(F)].indexOf(el):-1;k=JSON.stringify(el.dataset)});
document.addEventListener('pointerdown',()=>{el=null},true);
new MutationObserver(()=>{if(!el||el.isConnected||document.activeElement!==document.body||!box||box.hidden)return;const L=[...box.querySelectorAll(F)],x=L.find(x=>k!=='{}'&&JSON.stringify(x.dataset)===k)||L[i];if(x)x.focus({preventScroll:true})}).observe(document.querySelector('main'),{childList:true,subtree:true})}
// Con un diálogo abierto, lo de detrás no recibe el foco; al cerrarlo, vuelve a donde estaba.
{const D=[...document.querySelectorAll('#searchOverlay,#addOverlay')],R=[...document.querySelectorAll('.rail,main')];let last=null,back=null;
document.addEventListener('focusin',e=>{if(!e.target.closest('#searchOverlay,#addOverlay'))last=e.target});
new MutationObserver(()=>{const on=D.some(d=>!d.hidden);if(on===R[0].inert)return;if(on)back=last;R.forEach(e=>{e.inert=on});if(!on&&back&&back.isConnected)back.focus({preventScroll:true})}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']})}
// Al volver a la pestaña: precios nuevos si tienen más de 10 min y, si lleva 6 h abierta, se recarga para traer posiciones, rentabilidad y ratios del día.
{const at=Date.now();document.addEventListener('visibilitychange',()=>{if(document.hidden)return;
 if(Date.now()-at>216e5&&!document.querySelector('details[open] form,#searchOverlay:not([hidden]),#addOverlay:not([hidden])'))return location.reload();
 const b=document.getElementById('refreshPrices');if(!b.disabled&&!(savedPx&&Date.now()-savedPx.ts<6e5))refreshPrices(true)})}
