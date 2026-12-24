/* ===== Ideas de moneyheap: ficha del activo, indicadores técnicos, próximos eventos, noticias agrupadas y archivo diario ===== */

// --- Ficha: datos fijos de cada posición (qué es, qué lo suele mover y activos parecidos) ---
const ABOUT={
 'CNDX.L':{k:'ETF · Nasdaq-100',d:'Replica las 100 mayores empresas no financieras del Nasdaq, muy concentradas en tecnología (Apple, Microsoft, Nvidia, Amazon…).',mv:['Resultados de las grandes tecnológicas','Tipos de interés de la Fed: tipos altos castigan a las empresas de crecimiento','Inversión en inteligencia artificial y semiconductores','Cambio EUR/USD (cotiza en dólares)'],sim:['CSPX.L','EQQQ.DE','QQQ']},
 'CSPX.L':{k:'ETF · S&P 500',d:'Replica las 500 mayores empresas de EE. UU.; acumula dividendos.',mv:['Beneficios empresariales de EE. UU.','Decisiones de la Fed y datos de inflación y empleo','Peso alto de tecnología (≈ un tercio del índice)','Cambio EUR/USD'],sim:['VUAA.DE','IUSQ.DE','SPY']},
 'IUSQ.DE':{k:'ETF · MSCI ACWI (mundial)',d:'Acciones de países desarrollados y emergentes; EE. UU. pesa en torno a dos tercios.',mv:['Bolsa de EE. UU.','Crecimiento económico mundial','Dólar frente al euro'],sim:['VWCE.DE','CSPX.L']},
 'TSM':{k:'Acción · Semiconductores',d:'TSMC fabrica chips por encargo para Apple, Nvidia, AMD y otros; es el mayor fabricante de chips avanzados del mundo.',mv:['Demanda de chips para IA','Ventas mensuales (las publica cada mes)','Tensiones entre China, Taiwán y EE. UU.','Aranceles y controles a la exportación'],sim:['NVDA','ASML','AVGO','SMH']},
 'PPFB.DE':{k:'ETC · Oro físico',d:'Cada participación está respaldada por oro guardado en cámaras acorazadas.',mv:['Tipos de interés reales','Fortaleza del dólar','Compras de bancos centrales','Momentos de miedo en los mercados'],sim:['SGLD.L','GLD','WSLV.L']},
 'MEUS.L':{k:'ETF · STOXX Europe 600',d:'600 empresas grandes y medianas de 17 países europeos.',mv:['Decisiones del BCE','Crecimiento de la zona euro','Bancos, salud e industria (los sectores con más peso)'],sim:['VEUR.L','EXSA.DE']},
 'WSLV.L':{k:'ETC · Plata física',d:'Respaldado por plata física. Es más volátil que el oro: parte de la demanda es industrial (placas solares, electrónica).',mv:['Precio del oro','Demanda industrial y solar','Dólar y tipos de interés'],sim:['PPFB.DE','SLV']},
 'SAP.DE':{k:'Acción · Software',d:'Mayor empresa de software de Europa: programas de gestión (ERP) para empresas, cada vez más en la nube.',mv:['Crecimiento de la nube en sus resultados trimestrales','Gasto de las empresas en tecnología','Productos de IA'],sim:['ORCL','MSFT','CRM']},
 'IJPA.L':{k:'ETF · MSCI Japan',d:'Grandes y medianas empresas japonesas.',mv:['Cambio del yen','Política del Banco de Japón','Exportadores (automóvil, electrónica)'],sim:['SJPA.L','EWJ']},
 'ICGA.DE':{k:'ETF · Bolsa china',d:'Acciones de empresas chinas.',mv:['Estímulos del Gobierno chino','Sector inmobiliario chino','Relación comercial con EE. UU.'],sim:['FXI','MCHI']},
 'MC.PA':{k:'Acción · Lujo',d:'LVMH: Louis Vuitton, Dior, Moët Hennessy, Tiffany, Sephora…',mv:['Consumo de lujo en China y EE. UU.','Turismo','Resultados trimestrales de ventas'],sim:['RMS.PA','KER.PA','CFR.SW']}
};

// --- Indicadores técnicos calculados con los cierres diarios del último año ---
function rsi14(c){const n=14;if(c.length<n+2)return null;let g=0,l=0;for(let i=1;i<=n;i++){const d=c[i]-c[i-1];if(d>0)g+=d;else l-=d}g/=n;l/=n;for(let i=n+1;i<c.length;i++){const d=c[i]-c[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n}return l===0?100:100-100/(1+g/l)}
function dailySd(c,n){const s=Math.max(1,c.length-n),r=[];for(let i=s;i<c.length;i++)r.push(Math.log(c[i]/c[i-1]));if(r.length<5)return null;const mu=r.reduce((a,b)=>a+b,0)/r.length;return Math.sqrt(r.reduce((a,b)=>a+(b-mu)*(b-mu),0)/(r.length-1))*100}
function techOf(c){
 const last=c.length-1;if(last<20)return null;const px=c[last],avg=n=>c.length>=n?c.slice(-n).reduce((a,b)=>a+b,0)/n:null;
 const m50=avg(50),m200=avg(200),y=c.slice(-252),hi=Math.max(...y),lo=Math.min(...y),sd=dailySd(c,21);
 return {rsi:rsi14(c),m50:m50?(px/m50-1)*100:null,m200:m200?(px/m200-1)*100:null,hi:(px/hi-1)*100,lo:(px/lo-1)*100,vol:sd==null?null:sd*Math.sqrt(252),full:c.length>=240};
}
function techCard(x,I){
 const T=techOf(I.c);if(!T)return '';
 const m=(l,v,s)=>`<div class="metric"><span class="muted">${l}</span><b>${v}</b>${s?`<small class="muted">${s}</small>`:''}</div>`,pc=v=>v==null?'—':`<span class="${v>=0?'g':'r'}">${sgn(v)}${pct(v)}</span>`;
 const rs=T.rsi==null?null:Math.round(T.rsi),rsTxt=rs==null?'':rs>=70?'sobrecompra (≥ 70)':rs<=30?'sobreventa (≤ 30)':'zona normal';
 const notes=[];
 if(T.m50!=null&&T.m200!=null)notes.push(T.m50>=0&&T.m200>=0?'Cotiza por encima de sus medias de 50 y 200 sesiones: tendencia de fondo positiva.':T.m50<0&&T.m200<0?'Cotiza por debajo de sus medias de 50 y 200 sesiones: tendencia de fondo débil.':'Está entre sus medias de 50 y 200 sesiones: señales mixtas.');
 if(T.hi>-2)notes.push('Está cerca de su máximo de '+(T.full?'52 semanas':'el periodo')+'.');
 return `<div class="card"><div class="lbl">Indicadores técnicos</div><div class="mgrid">${m('RSI (14 sesiones)',rs==null?'—':rs,rsTxt)}${m('Frente a la media de 50 sesiones',pc(T.m50))}${m('Frente a la media de 200 sesiones',pc(T.m200),T.m200==null?'hacen falta 200 cierres':'')}${m(T.full?'Desde el máximo de 52 semanas':'Desde el máximo del periodo',pc(T.hi))}${m(T.full?'Desde el mínimo de 52 semanas':'Desde el mínimo del periodo',pc(T.lo))}${m('Volatilidad (1 mes, anualizada)',T.vol==null?'—':pct(T.vol))}</div>${notes.length?`<p class="muted" style="margin:10px 0 0">${notes.join(' ')}</p>`:''}<p class="muted" style="font-size:12px;margin:6px 0 0">Calculado con los cierres diarios de Yahoo Finance en la moneda de cotización.</p></div>`;
}

// --- La respuesta corta: por qué se ha movido en la última sesión ---
function shortAnswer(x,I,news,S){
 if(x.day==null)return '';
 const c=I.c,sd=dailySd(c,63),z=sd?Math.abs(x.day)/sd:0,t=esc(x.a.t);
 const others=S.L.filter(y=>y.day!=null&&y.a.t!==x.a.t),avg=others.length?others.reduce((a,y)=>a+y.day,0)/others.length:null;
 let s=`${t} ${x.day>=0?'sube':'baja'} un ${pct(Math.abs(x.day))} en la última sesión, `+(z>=2?'<b>un movimiento fuerte</b> para lo que suele moverse':z>=1?'algo más de lo habitual':'dentro de su movimiento normal')+(sd?` (suele variar ±${fmt(sd,2)} % al día).`:'.');
 if(avg!=null)s+=Math.sign(avg)===Math.sign(x.day)&&Math.abs(avg)>=Math.abs(x.day)*.5?` Se mueve en línea con el resto de tu cartera (media ${sgn(avg)}${pct(avg)}), así que parece un movimiento general del mercado.`:` El resto de tu cartera hace ${sgn(avg)}${pct(avg)} de media, así que el movimiento es más propio de ${t}.`;
 const n=news.filter(n=>n.ts&&Date.now()/1000-n.ts<3*86400).sort((a,b)=>b.ts-a.ts)[0];
 return `<div class="card shortans"><div class="lbl">La respuesta corta</div><p class="why" style="margin:8px 0 0">${s}</p>${n?`<p class="muted" style="margin:10px 0 0">Titular reciente que puede estar relacionado: <a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a> <span>(${esc(n.pub)}, ${ago(n.ts)})</span></p>`:''}</div>`;
}
function aboutCard(t){
 const A=ABOUT[t];if(!A)return '';
 return `<div class="card"><div class="lbl">Sobre ${esc(t)}</div><p style="margin:8px 0 4px"><span class="tagp">${esc(A.k)}</span></p><p class="why" style="margin:8px 0">${esc(A.d)}</p><div class="lbl" style="margin-top:12px">Qué lo suele mover</div><ul style="margin:6px 0 0">${A.mv.map(v=>`<li>${esc(v)}</li>`).join('')}</ul><div class="lbl" style="margin-top:12px">Parecidos</div><div class="chips">${A.sim.map(s=>`<a class="chip" href="#/t/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div></div>`;
}
// Se añade a la página del activo sin tocar lo que ya había.
const _renderAsset=renderAsset;
renderAsset=function(S){
 _renderAsset(S);
 let x=S.L.find(y=>y.a.t===curAsset),preview=false;
 if(!x){const pt=cleanSym(curAsset);if(!pt||previewState[pt]!=='ok')return;x=assetStats(previewAsset(pt));preview=true}
 const el=document.getElementById('assetBody'),I=insight(x),news=preview?(previewNews[x.a.t]||[]):newsItems.filter(n=>n.t===x.a.t);
 const head=el.querySelector('.since')||el.querySelector('.ahead');if(head)head.insertAdjacentHTML('afterend',shortAnswer(x,I,news,S));
 const disc=el.querySelector('.disc');if(disc)disc.insertAdjacentHTML('beforebegin',techCard(x,I)+aboutCard(x.a.t));
};

// --- Próximos eventos (fechas fijas confirmadas + reglas mensuales orientativas) ---
// Edita esta lista cuando conozcas fechas nuevas: {d:'AAAA-MM-DD', ti, t:[tickers afectados], est:true si es aproximada}
// Datos que actualiza cada pocas horas el workflow «Datos del panel» (src/datos.js): noticias de Google News y calendario económico.
const DATA_URL='https://pablodoralanthesis.github.io/cartera/data/';let remNewsEs=null,remNews=null,remEvents=null,remArc=null,remIdx=null;
(async()=>{for(const [f,set] of [['noticias.json',j=>remNews=j.items],['eventos.json',j=>remEvents=j.items],['dca.json',j=>dcaMergeRemote(j.list)],['archivo.json',j=>remArc=j.days],['posiciones.json',j=>useRealPositions(j)],['divcheck.json',j=>{remDiv=j}],['su-cats.json',j=>{SUCATS=j.items;try{if(curView==='asset')renderApp()}catch(e){}}],['noticias-es.json',j=>{remNewsEs=j.items;try{if(curView==='asset'||curView==='dashboard'||curView==='daily')renderApp()}catch(e){}}],['indices.json',j=>remIdx=j],['rentabilidad.json',j=>{if(j.m&&j.yr&&j.asOf){MR_ETORO.m=j.m;MR_ETORO.yr=j.yr;MR_ETORO.asOf=j.asOf}}]]){try{const r=await fetch(DATA_URL+f+'?v='+Math.floor(Date.now()/6e5),{credentials:'omit'});if(r.ok){const j=await r.json();if(j)set(j)}}catch(e){}}scheduleApp()})();
// Posiciones reales de eToro (API, leídas en GitHub cada 3 h): sustituyen unidades y coste del extracto + compras simuladas.
let realPos=null;
const _applyLegs=applyLegs;applyLegs=function(e,sign){if(realPos)return;_applyLegs(e,sign)};
function useRealPositions(j){
 if(!j||!Array.isArray(j.assets)||!j.assets.length||Date.now()-Date.parse(j.updated)>3*86400e3)return;
 const by={};j.assets.forEach(x=>by[x.symbol]=x);
 realPos={updated:j.updated,by,missing:j.assets.filter(x=>!D.assets.some(a=>a.t===x.symbol)).map(x=>x.symbol)};
 D.assets.forEach(a=>{if(a.custom)return;const x=by[a.t];a.u=x?x.units:0;a.cost=x?x.investedUsd:0;a.first=x&&x.first?x.first.slice(0,10):'';a.exu=x&&x.exu;const q=priceCache[a.t];if(q&&q.unitEur>0)q.eurValue=q.unitEur*a.u});
 eToroPrices();afterDcaChange();
}
// Si no hay un precio de Yahoo más reciente que la lectura de eToro, vale el precio por unidad de eToro (en dólares).
function eToroPrices(){
 if(!realPos)return;const at=Date.parse(realPos.updated);
 D.assets.forEach(a=>{const x=realPos.by[a.t],q=priceCache[a.t]||{};if(a.custom||!x||!(x.units>0&&x.valueUsd>0)||q.fresh||q.mtime*1000>at)return;
  const u=x.valueUsd/x.units,unitEur=usdToEur(u),inEur=q.currency==='EUR';
  priceCache[a.t]=Object.assign(q,{price:inEur?unitEur:u,currency:inEur?'EUR':'USD',unitEur,eurValue:unitEur*a.u,symbol:'eToro',mtime:0,marketTime:new Date(at).toLocaleString('es-ES'),fresh:false})});
}
const _renderDca=renderDca;renderDca=function(){_renderDca();if(!realPos)return;const d=new Date(realPos.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 const an=document.getElementById('allocNote');if(an)an.textContent='Posiciones reales de eToro, leídas el '+d+(realPos.missing.length?' · en eToro también hay: '+realPos.missing.join(', '):'')+'.';
 const el=document.getElementById('dcaCard');if(el&&!el.querySelector('.realnote'))el.insertAdjacentHTML('beforeend',`<p class="muted realnote" style="font-size:12px;margin:6px 0 0"><b>Unidades reales:</b> las posiciones vienen de eToro (${d}), así que las compras de arriba ya están incluidas en ellas y no se suman dos veces.</p>`)};
// Compras mensuales calculadas en GitHub: rellenan los meses que este navegador no tiene (lo marcado como «Deshacer» aquí se respeta).
function dcaMergeRemote(list){
 if(!Array.isArray(list))return;let ch=false;
 list.forEach(e=>{if(!e||!(e.ym>STATEMENT.ym)||!Array.isArray(e.legs)||!e.legs.length||dcaStore.skip.includes(e.ym))return;const loc=dcaStore.list.find(x=>x.ym===e.ym);if(loc&&dcaApplied(loc))return;
  if(loc)dcaStore.list=dcaStore.list.filter(x=>x!==loc);const c=JSON.parse(JSON.stringify(e));dcaStore.list.push(c);applyLegs(c,1);ch=true});
 if(ch){saveDca();afterDcaChange()}
}
const EVENTS=[
 {d:'2026-12-09',ti:'Decisión de tipos de la Fed (reunión del 8 y 9 de diciembre)',t:['CSPX.L','CNDX.L','IUSQ.DE','PPFB.DE','WSLV.L']}
];
function ruleEvents(from,to){
 const out=[],us=['CSPX.L','CNDX.L','IUSQ.DE'];
 for(let d=new Date(from);d<=to;d.setDate(d.getDate()+1)){
  const k=moodDk(d.getTime()/1000),dd=d.getDate(),wd=d.getDay();
  if(dd===2)out.push({d:k,ti:'Tu compra mensual automática (DCA)',t:[],own:true});
  if(wd===5&&!(remEvents||[]).some(e=>/Non-Farm/i.test(e.orig)&&moodDk(e.ts)===k)&&(d.getMonth()===0?dd>=3&&dd<=9:dd<=7))out.push({d:k,ti:'Informe de empleo de EE. UU. (14:30, hora de España)',t:us,est:true});
  if(dd===10)out.push({d:k,ti:'TSMC publica sus ventas del mes',t:['TSM'],est:true});
 }
 return out;
}
function eventsHTML(){
 const now=new Date(),from=new Date(now.getFullYear(),now.getMonth(),now.getDate()),to=new Date(from.getTime()+45*86400e3),f=moodDk(from.getTime()/1000),tk=moodDk(to.getTime()/1000),held=new Set(D.assets.map(a=>a.t));
 const R=(remEvents||[]).map(e=>({d:moodDk(e.ts),h:new Date(e.ts*1000).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}),ti:e.ti,t:e.t||[],orig:e.orig})).filter(e=>e.d>=f&&e.d<=tk);
 const fixed=EVENTS.filter(e=>e.d>=f&&e.d<=tk&&!(/Fed/.test(e.ti)&&R.some(r=>r.d===e.d&&/Federal Funds/i.test(r.orig))));
 const L=fixed.concat(ruleEvents(from,to),R).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.h||'')<(b.h||'')?-1:1);
 if(!L.length)return '<div class="card"><p class="muted">No hay eventos en los próximos 45 días.</p></div>';
 const fd=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})};
 return `<div class="card"><div class="evlist">${L.map(e=>`<div class="ev${e.own?' own':''}"><span class="evd">${fd(e.d)}${e.d===f?' · hoy':''}${e.h?'<br>'+e.h:''}</span><span><b>${esc(e.ti)}</b>${e.est?' <span class="muted">(fecha orientativa)</span>':''}${e.t.length?`<span class="chips">${e.t.filter(t=>held.has(t)).map(t=>`<a class="chip" href="#/t/${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</span>`:''}</span></div>`).join('')}</div><p class="muted" style="font-size:12px;margin:10px 0 0">Los eventos con hora vienen del calendario económico (impacto alto, hora de España) y se actualizan solos; ese calendario solo publica la semana en curso. Las fechas orientativas siguen una regla y pueden variar por festivos.</p></div>`;
}

// --- Noticias agrupadas: el mismo hecho contado por varios medios aparece una sola vez ---
const NSTOP=new Set('the a an and or of to in on for with at by from as is are was be its it this that after over into amid says said will has have new stock stocks shares etf vs why how what more than about up down el la los las de del y en un una por para con que se'.split(' '));
const nWords=s=>new Set(String(s).toLowerCase().replace(/[^a-z0-9áéíóúñü ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!NSTOP.has(w)));
function storyGroups(items){
 const G=[];
 items.forEach(n=>{const w=nWords(n.title);let best=null,bs=0;
  G.forEach(g=>{let i=0;w.forEach(v=>{if(g.w.has(v))i++});const j=i/(w.size+g.w.size-i||1);if((j>=.34||i>=4)&&j>bs){bs=j;best=g}});
  if(best){best.items.push(n);w.forEach(v=>best.w.add(v))}else G.push({w,items:[n]})});
 return G.map(g=>{const it=g.items.slice().sort((a,b)=>b.ts-a.ts),pubs=[...new Set(it.map(n=>n.pub).filter(Boolean))];return {top:it[it.length-1],last:it[0],items:it,pubs,tks:[...new Set(it.flatMap(n=>n.tks||[n.t]))]}})
  .sort((a,b)=>b.pubs.length-a.pubs.length||b.last.ts-a.last.ts);
}
function storiesHTML(){
 const all=(LANG==='en'?(remNews||[]):esNewsAll()).concat(newsState==='ok'?newsItems:[]);
 if(!all.length)return `<div class="card"><p class="muted">${newsState==='fail'?'No se pudieron cargar las noticias.':'Cargando noticias…'}</p></div>`;
 const G=storyGroups(all.filter(n=>!n.ts||Date.now()/1000-n.ts<14*86400));
 return `<p class="muted" style="margin:0 0 12px">${G.length} historias de tus activos (Google News y Yahoo Finance). Si varios medios cuentan lo mismo, aparece una sola vez; primero las más cubiertas.</p><div class="stories">${G.map(g=>`<div class="card story"><a href="${esc(g.top.link)}" target="_blank" rel="noopener noreferrer"><b>${esc(g.top.title)}</b></a><div class="meta muted">${esc(g.pubs[0]||'')}${g.pubs.length>1?' y '+(g.pubs.length-1)+' más':''} · ${ago(g.last.ts)}</div>${g.items.length>1?`<details><summary class="muted">Ver las ${g.items.length} versiones</summary>${g.items.map(n=>`<a class="muted" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.pub)}: ${esc(n.title)}</a>`).join('')}</details>`:''}<div class="chips"><span class="muted">Afecta a:</span>${g.tks.map(t=>`<a class="chip" href="#/t/${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div></div>`).join('')}</div>`;
}

// --- Archivo diario: una foto por sesión guardada en este navegador ---
const ARC_KEY='carteraArchivo';let arcSel=null;
function arcLoad(){try{const a=JSON.parse(localStorage.getItem(ARC_KEY)||'{}');return a&&typeof a==='object'?a:{}}catch(e){return {}}}
function arcSave(S){
 const L=S.L.filter(x=>x.day!=null&&Array.isArray(x.q.times)&&x.q.times.length);if(L.length<Math.max(1,S.L.length/2))return;
 const day=L.map(x=>moodDk(x.q.times[x.q.times.length-1])).sort().pop(),A=arcLoad();
 const snap={fx:fxRate(),est:S.est,pl:S.pl,plPct:S.plPct,items:L.map(x=>({t:x.a.t,day:x.day,week:x.week,month:x.month})).sort((a,b)=>b.day-a.day),news:newsItems.filter(n=>n.ts&&moodDk(n.ts)===day).slice(0,8).map(n=>({t:n.t,title:n.title,link:n.link,pub:n.pub}))};
 if(A[day]&&!snap.news.length&&A[day].news)snap.news=A[day].news;
 if(JSON.stringify(A[day])===JSON.stringify(snap))return;
 A[day]=snap;const ks=Object.keys(A).sort();ks.slice(0,Math.max(0,ks.length-250)).forEach(k=>delete A[k]);
 try{localStorage.setItem(ARC_KEY,JSON.stringify(A))}catch(e){}
}
// Archivo completo: lo guardado en GitHub cada pocas horas más lo de este navegador.
function arcAll(){const L=arcLoad(),A=Object.assign({},remArc||{});Object.keys(L).forEach(k=>{const r=A[k];A[k]=Object.assign({},r,L[k]);if(r&&(!L[k].news||!L[k].news.length))A[k].news=r.news});return A}
function backupExport(){
 const data={v:1,exported:new Date().toISOString(),dca:dcaStore,archivo:arcLoad()},b=new Blob([JSON.stringify(data,null,1)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download='cartera-copia-'+moodDk(Date.now()/1000)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
async function backupImport(file){
 try{const j=JSON.parse(await file.text());if(!j||j.v!==1)throw 0;
  if(j.dca&&Array.isArray(j.dca.skip))j.dca.skip.forEach(ym=>{if(typeof ym==='string'&&ym>STATEMENT.ym&&!dcaStore.skip.includes(ym)&&!dcaStore.list.some(x=>x.ym===ym))dcaStore.skip.push(ym)});
  if(j.dca&&Array.isArray(j.dca.list))dcaMergeRemote(j.dca.list);saveDca();
  if(j.archivo&&typeof j.archivo==='object'){const A=arcLoad();Object.keys(j.archivo).forEach(k=>{if(!A[k])A[k]=j.archivo[k]});try{localStorage.setItem(ARC_KEY,JSON.stringify(A))}catch(e){}}
  alert('Copia importada.');afterDcaChange();
 }catch(e){alert('Ese archivo no es una copia válida del panel.')}
}
const backupBar=`<div class="arcnav" style="justify-content:flex-end"><button type="button" class="chip" data-act="bkExport">Exportar copia</button><label class="chip" style="cursor:pointer">Importar copia<input type="file" accept="application/json,.json" hidden onchange="if(this.files[0])backupImport(this.files[0]);this.value=''"></label></div>`;
function archiveHTML(){
 const A=arcAll(),ks=Object.keys(A).sort();if(!ks.length)return backupBar+'<div class="card"><p class="muted">El archivo empieza hoy: cada sesión se guarda automáticamente.</p></div>';
 const k=ks.includes(arcSel)?arcSel:ks[ks.length-1],i=ks.indexOf(k),s=A[k],[y,m,d]=k.split('-').map(Number),title=new Date(y,m-1,d).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),top=s.items[0],c=v=>v==null?'<td>—</td>':`<td class="${v>=0?'g':'r'}">${sgn(v)}${pct(v)}</td>`;
 const nav=`<div class="arcnav"><button type="button" class="chip" data-act="arcDay" data-d="${ks[i-1]||''}" ${i>0?'':'disabled'}>← Anterior</button><select aria-label="Elegir día" onchange="arcSel=this.value;renderApp()">${ks.slice().reverse().map(q=>`<option value="${q}" ${q===k?'selected':''}>${q.split('-').reverse().join('/')}</option>`).join('')}</select><button type="button" class="chip" data-act="arcDay" data-d="${ks[i+1]||''}" ${i<ks.length-1?'':'disabled'}>Siguiente →</button></div>`;
 return backupBar+nav+`<div class="card"><div class="lbl">${title.charAt(0).toUpperCase()+title.slice(1)}</div><p class="why" style="margin:8px 0">Cartera ${s.src==='github'?'≈ ':''}${usd(s.est*(s.fx||fxRate()))}${s.pl!=null?` · resultado <span class="${s.pl>=0?'g':'r'}">${sgn(s.pl)}${usd(s.pl*(s.fx||fxRate()))} (${sgn(s.plPct)}${pct(s.plPct)})</span>`:''}${top?` · destacado <a href="#/t/${encodeURIComponent(top.t)}"><b>${esc(top.t)}</b></a> <span class="${top.day>=0?'g':'r'}">${sgn(top.day)}${pct(top.day)}</span>`:''}</p><div class="sc"><table><tr><th>Activo</th><th>Sesión</th><th>5 sesiones</th><th>1 mes</th></tr>${s.items.map(r=>`<tr data-go="#/t/${encodeURIComponent(r.t)}" style="cursor:pointer"><td><b>${esc(r.t)}</b></td>${c(r.day)}${c(r.week)}${c(r.month)}</tr>`).join('')}</table></div>${s.news&&s.news.length?`<div class="lbl" style="margin-top:14px">Noticias de ese día</div><div class="news">${s.news.map(n=>`<a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer"><div class="meta"><span>${esc(n.pub)}</span><span>${esc(n.t)}</span></div><div class="ti">${esc(n.title)}</div></a>`).join('')}</div>`:''}</div><p class="muted" style="font-size:12px">El archivo se guarda en GitHub cada pocas horas (≈ valor estimado allí) y en este navegador. «Exportar copia» descarga tus compras mensuales y el archivo en un archivo; «Importar copia» los recupera en otro navegador.</p>`;
}

// --- ¿Le ganas al índice? Tu rentabilidad oficial de eToro frente al MSCI World y el S&P 500 (con dividendos, en dólares) ---
let benchCur='USD';   // todo en dólares, como lo da eToro (eurMonths queda por si se quiere volver a euros)
function benchHTML(){
 if(!remIdx||!remIdx.m)return '';
 const FX=remIdx.m['EURUSD=X']||{},inEur=benchCur==='EUR'&&FX,cv=(v,y,i)=>{if(v==null||!inEur)return v;const f=FX[y]&&FX[y][i];return f==null?null:((1+v/100)/(1+f/100)-1)*100};
 const E0=(typeof MR_EFF!=='undefined'&&MR_EFF)?MR_EFF.m:MR_ETORO.m,E={};Object.keys(E0).forEach(y=>E[y]=E0[y].map((v,i)=>cv(v,+y,i)));
 const syms=Object.keys(remIdx.m).filter(s=>s!=='EURUSD=X'),nm=remIdx.names||{},now=new Date(),cy=now.getFullYear(),cm=now.getMonth();
 const keys=[];Object.keys(E).sort().forEach(y=>E[y].forEach((v,i)=>{if(v!=null)keys.push([+y,i])}));
 const cmp=keys.slice(1);if(!cmp.length)return '';                       // el primer mes de la cuenta es parcial: no se compara
 const val=(src,y,i)=>src&&src[y]?cv(src[y][i],y,i):null,chain=f=>{let a=1,n=0;cmp.forEach(([y,i])=>{const v=f(y,i);if(v!=null){a*=1+v/100;n++}});return n?(a-1)*100:null};
 const me=chain((y,i)=>E[y][i]),ref=syms.map(s=>({s,n:nm[s]||s,tot:chain((y,i)=>val(remIdx.m[s],y,i))}));
 const w=syms[0],beat=cmp.filter(([y,i])=>{const r=val(remIdx.m[w],y,i);return r!=null&&E[y][i]>r}).length,tot=cmp.filter(([y,i])=>val(remIdx.m[w],y,i)!=null).length;
 const [fy,fi]=cmp[0],from=MR_MON[fi].toLowerCase()+' '+fy,cell=(v,b)=>v==null?'<td class="muted">—</td>':`<td class="${v>=0?'g':'r'}"${b?' style="font-weight:700"':''}>${sgn(v)}${pct(v)}</td>`;
 const years=[...new Set(cmp.map(k=>k[0]))];
 const rows=years.map(y=>{const yi=cmp.filter(k=>k[0]===y).map(k=>k[1]),yr=f=>{let a=1,n=0;yi.forEach(i=>{const v=f(i);if(v!=null){a*=1+v/100;n++}});return n?(a-1)*100:null};
  const mine=`<tr><td rowspan="${syms.length+1}"><b>${y}</b></td><td><b>Tú</b></td>${MR_MON.map((_,i)=>{if(!yi.includes(i))return (y===keys[0][0]&&i===keys[0][1])?`<td class="${E[y][i]>=0?'g':'r'}" style="opacity:.6" title="Mes parcial: la cuenta empezó a operar a final de mes">${sgn(E[y][i])}${pct(E[y][i])}*</td>`:'<td></td>';const v=E[y][i],r=val(remIdx.m[w],y,i);return cell(v,r!=null&&v>r)}).join('')}${cell(MR_EFF&&MR_EFF.yr[y]!=null?MR_EFF.yr[y]:yr(i=>E[y][i]),false)}</tr>`;
  return mine+syms.map(s=>`<tr><td class="muted">${esc(nm[s]||s)}</td>${MR_MON.map((_,i)=>yi.includes(i)?cell(val(remIdx.m[s],y,i)):'<td></td>').join('')}${cell(yr(i=>val(remIdx.m[s],y,i)))}</tr>`).join('')}).join('');
 const best=ref.filter(r=>r.tot!=null).sort((a,b)=>b.tot-a.tot)[0],ahead=me!=null&&ref.every(r=>r.tot==null||me>=r.tot);
 return `<div class="card" style="margin-top:18px"><div class="lbl">¿Le ganas al índice? <span style="text-transform:none;letter-spacing:0">· ${benchCur==='EUR'?'en euros':'en dólares'}</span></div>
 <p class="why" style="margin:8px 0">Desde ${from}: <b class="${me>=0?'g':'r'}">tú ${sgn(me)}${pct(me)}</b>${ref.map(r=>r.tot==null?'':` · ${esc(r.n)} <b class="${r.tot>=0?'g':'r'}">${sgn(r.tot)}${pct(r.tot)}</b>`).join('')}. ${ahead?'<b>Vas por delante de los índices.</b>':`<b>Vas por detrás del ${esc(best.n)}</b> por ${pct(best.tot-me)} (puntos).`} Has superado al ${esc(nm[w]||w)} en <b>${beat} de ${tot}</b> meses.</p>
 <div class="sc"><table class="mrt">${MR_COLS}<tr><th>Año</th><th></th>${MR_MON.map(m=>`<th>${m}</th>`).join('')}<th>Total</th></tr>${rows}</table></div>
 <p class="muted" style="font-size:12px;margin:8px 0 0">${benchCur==='EUR'?'En euros: tu rentabilidad oficial de eToro (que eToro da en dólares, sin contar aportaciones) y la de los índices, pasadas a euros con el cambio EUR/USD de cada fin de mes. Es lo que ve un inversor en euros: cuando el dólar sube frente al euro (como en 2026) suma a todo lo que cotiza en dólares, y cuando baja (como en 2025) resta.':'En dólares, como los da eToro: tu rentabilidad oficial (sin contar aportaciones) y la de los índices.'} Índices: ETF URTH (MSCI World) y SPY (S&P 500) con dividendos reinvertidos. En negrita, los meses en que superaste al MSCI World. El primer mes de la cuenta no se compara porque fue parcial; el mes en curso cambia hasta que acabe.</p><p class="muted" style="font-size:12px;margin:4px 0 0">* Mes parcial (la cuenta empezó a operar a final de mes): cuenta en el total anual de eToro, pero no en la comparación con los índices.</p></div>`;
}
// Un único selector de moneda para la tabla de eToro y la comparación: siempre cuadran entre sí.
function eurMonths(m){const FX=remIdx&&remIdx.m&&remIdx.m['EURUSD=X'];if(!FX)return null;const o={};Object.keys(m).forEach(y=>o[y]=m[y].map((v,i)=>{if(v==null)return null;const f=FX[y]&&FX[y][i];return f==null?null:+(((1+v/100)/(1+f/100)-1)*100).toFixed(2)}));return o}
const _renderMonthRet=renderMonthRet;renderMonthRet=function(S,body){
 const em=benchCur==='EUR'?eurMonths(MR_ETORO.m):null,save={m:MR_ETORO.m,yr:MR_ETORO.yr};
 if(em){MR_ETORO.m=em;MR_ETORO.yr={};Object.keys(em).forEach(y=>{const v=em[y].filter(x=>x!=null);if(v.length)MR_ETORO.yr[y]=+((v.reduce((a,x)=>a*(1+x/100),1)-1)*100).toFixed(2)})}
 try{_renderMonthRet(S,body)}finally{MR_ETORO.m=save.m;MR_ETORO.yr=save.yr}
 const FXok=!!(remIdx&&remIdx.m&&remIdx.m['EURUSD=X']);
 if(false&&FXok&&!body.querySelector('.curbar'))body.insertAdjacentHTML('afterbegin',`<div class="curbar" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px"><span class="muted">${benchCur==='EUR'?'Cifras en euros: las de eToro (que las da en dólares) convertidas con el cambio EUR/USD de cada fin de mes.':'Cifras en dólares, tal como las da eToro.'}</span><div class="seg" role="group" aria-label="Moneda"><button type="button" data-act="benchCur" data-c="EUR" class="${benchCur==='EUR'?'on':''}">En euros</button><button type="button" data-act="benchCur" data-c="USD" class="${benchCur==='USD'?'on':''}">En dólares</button></div></div>`);
const h=benchHTML();if(h&&!body.querySelector('.benchmark'))body.insertAdjacentHTML('beforeend',h.replace('class="card"','class="card benchmark"'))};
