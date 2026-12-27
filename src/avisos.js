/* ===== Avisos: franja amarilla arriba, en todas las páginas, cuando un dato falla o se queda antiguo ===== */
// archivo de data/ → [nombre, qué significa que falle]. Se actualizan cada 12 h: con más de 36 h es que han fallado al menos dos veces.
const WARN_F={
 'posiciones.json':['Posiciones de eToro','Las unidades y el coste pueden no incluir tus últimas compras.'],
 'rentabilidad.json':['Rentabilidad de eToro','El último mes puede estar incompleto o ser una estimación (≈).'],
 'indices.json':['MSCI World y S&P 500','La comparación con el mercado no llega hasta hoy.'],
 'eventos.json':['Calendario económico','Pueden faltar eventos de esta semana.'],
 'dca.json':['Compras mensuales','Puede faltar la última aportación.'],
 'divcheck.json':['Comprobación de dividendos','No se ha podido comparar con Yahoo Finance.'],
 'noticias-es.json':['Noticias','Pueden ser de hace unos días.'],'noticias.json':['Noticias','Pueden ser de hace unos días.'],
 'stockunlock.json':['Métricas y notas','Los ratios y las notas usan los últimos datos conocidos.'],
 'resultados.json':['Fechas de resultados del buscador','En las acciones que no tienes se usa la fecha de Stock Unlock.']};
const warnAgo=ms=>{const h=Math.floor(ms/36e5);return h<48?`sin actualizar desde hace ${h} h`:`sin actualizar desde hace ${Math.floor(h/24)} días`};
let warnPx=[];   // los de precios se quedan como estaban mientras se consulta a Yahoo, para que la franja no parpadee
function pxWarnings(now){
 const P=[],A=D.assets,tk=L=>L.map(a=>a.t).join(', '),bad=A.filter(a=>!(priceCache[a.t]||{}).fresh),old=A.filter(a=>{const q=priceCache[a.t]||{};return q.fresh&&q.mtime>0&&now/1000-q.mtime>6*86400});
 if(bad.length&&bad.length===A.length)P.push(['Precios','Yahoo Finance no responde',savedPx?'Ves los últimos precios guardados en este navegador.':'Ves los precios de la última lectura de eToro.']);
 else if(bad.length)P.push(['Sin precio nuevo',tk(bad),'Se mantiene su último precio conocido.']);
 if(old.length)P.push(['Precio parado',tk(old),'Yahoo Finance no da una cotización nueva desde hace más de 6 días.']);
 if(statementFxRate===1.1195)P.push(['Cambio euro/dólar','no se ha podido consultar','Se usa un cambio provisional de 1,1195.']);
 warnTk=new Set(bad.concat(old).map(a=>a.t));return P;
}
function warnList(now=Date.now()){
 if(!document.getElementById('refreshPrices').disabled)warnPx=pxWarnings(now);
 const P=warnPx.slice();
 if(dataReady){
  const at={...DATA_AT};if(SU.fileState==='fail')at['stockunlock.json']=null;else if(SU.updated)at['stockunlock.json']=Date.parse(SU.updated);
  const F=Object.keys(WARN_F).filter(f=>f in at),pub=F.filter(f=>!PRIV[f]),todo=pub.length>1&&pub.every(f=>at[f]===null);   // lo cifrado llega antes, con la contraseña
  if(todo)P.push(['Datos del panel','no se han podido descargar','Revisa tu conexión. Tus posiciones sí están; faltan noticias, eventos y métricas.']);
  F.forEach(f=>{if(todo&&!PRIV[f])return;const [n,tx]=WARN_F[f];if(at[f]===null)P.push([n,'no se ha podido descargar',tx]);else if(now-at[f]>36*36e5)P.push([n,warnAgo(now-at[f]),tx])});
  const viejas=SU.updated?D.assets.filter(a=>{const d=SU.data[a.t];return d&&Date.parse(SU.updated)-Date.parse(d.at)>36*36e5}):[];
  if(viejas.length)P.push(['Ficha sin datos nuevos',viejas.map(a=>a.t).join(', '),'Stock Unlock no ha respondido para estos activos.']);
  if(DATA_AT['eventos.json'])Object.entries(BANCOS).forEach(([k,b])=>{const x=remBancos&&remBancos[k],hoy=moodDk(now/1000),lim=moodDk(now/1000+80*86400);
   if(!x||!x.d.some(d=>d>=hoy&&d<=lim))P.push(['Reuniones '+b.n,'faltan las próximas fechas','Su web no las ha publicado o ha cambiado de formato.']);
   else if(now-Date.parse(x.at)>7*864e5)P.push(['Reuniones '+b.n,warnAgo(now-Date.parse(x.at)),'Se usan las últimas fechas conocidas.'])});
  if(DATA_AT['eventos.json']){const v=D.assets.filter(a=>a.u>0&&SU.data[a.t]&&SU.data[a.t].k==='stock'&&!(remRes&&remRes[a.t]&&now-Date.parse(remRes[a.t].at)<7*864e5)).map(a=>a.t);
   if(v.length)P.push(['Fechas de resultados',v.join(', '),'Yahoo Finance no las ha dado esta semana. Se usan las últimas conocidas o las de Stock Unlock.'])}
  const div=remDiv&&remDiv.items?D.assets.filter(a=>a.u>0&&remDiv.items[a.t]&&remDiv.items[a.t].s!=='ok').map(a=>a.t):[];
  if(div.length)P.push(['Dividendos sin confirmar',div.join(', '),'Stock Unlock y Yahoo Finance no coinciden, o uno de los dos no ha respondido.']);
  if(realPos&&realPos.missing.length)P.push(['Activos sin añadir',realPos.missing.map(x=>x.symbol).join(', '),'Los tienes en eToro, pero no salen en el panel.']);
 }
 return P.concat(window._err.map(m=>['Error en la página',m,'Si se repite al recargar, copia este texto para poder arreglarlo.']));
}
let warnHtml='';
function paintWarn(){
 const P=warnList(),el=document.getElementById('avisos'),one=P[0];
 const h=P.length?`<details class="avisos"${el.querySelector('details[open]')?' open':''}><summary><i aria-hidden="true">⚠</i>${P.length===1?`<b>${esc(one[0])}</b> <span>${esc(one[1])}</span>`:`<b>${P.length} avisos</b> <span class="avn">${[...new Set(P.map(p=>p[0]))].map(n=>`<span>${esc(n)}</span>`).join(' · ')}</span>`}</summary><ul>${P.map(p=>`<li><b>${esc(p[0])}</b> · <span>${esc(p[1])}</span><small>${esc(p[2])}</small></li>`).join('')}</ul><button type="button" class="chip" onclick="location.reload()">Reintentar</button></details>`:'';
 const k=JSON.stringify(P);if(k===warnHtml)return;warnHtml=k;el.innerHTML=h;
}
const _renderAppWarn=renderApp;renderApp=function(){_renderAppWarn();paintWarn()};
new MutationObserver(()=>{paintWarn();scheduleApp()}).observe(document.getElementById('refreshPrices'),{attributes:true,attributeFilter:['disabled']});
