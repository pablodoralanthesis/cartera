/* ===== Cartera: resumen, tabla de posiciones y reparto real frente al plan mensual ===== */
// Lo que cobran al año las gestoras de tus fondos; null si falta la comisión de alguno.
function fundCost(S){
 let c=0;for(const x of S.L){if(!(x.v>0))continue;const d=SU.data[x.a.t];if(!d||d.k==='etf'&&d.etf.ter==null)return null;if(d.k==='etf')c+=x.v*d.etf.ter/100}
 return S.total>0?{v:c,p:c/S.total*100}:null;
}
// La misma empresa con otro ticker (otra bolsa u otra clase de acción).
const COS={'2330.TW':'TSM',GOOG:'GOOGL','ASML.AS':'ASML'};
function topCos(S){
 const M={},add=(k,n,v,t)=>{const m=M[k]||(M[k]={n,v:0,by:[]});m.v+=v;if(!m.by.includes(t))m.by.push(t)};
 for(const x of S.L){if(!(x.v>0))continue;const d=SU.data[x.a.t];if(!d)return [];if(suMetal(d))continue;
  if(d.k==='etf')d.etf.holdings.forEach(h=>{if(h[0]&&h[3]>0)add(COS[h[0]]||h[0],h[1],x.v*h[3]/100,x.a.t)});else add(x.a.t,d.name,x.v,x.a.t)}
 return Object.values(M).sort((a,b)=>b.v-a.v).slice(0,5);
}
function topCosHTML(S){
 const T=topCos(S);if(!T.length)return '';
 return `<div class="card"><span class="lbl">Tus 5 mayores empresas, sumando fondos y acciones</span><div class="glist" style="margin-top:12px">${T.map(m=>`<div class="grow co"><span>${esc(m.n.replace(/ (Class [A-C]\b.*|ADR|Ordinary Shares)$/,''))}<small class="muted" data-noi18n>${esc(m.by.join(' · '))}</small></span><span class="wbar"><i style="width:${(m.v/T[0].v*100).toFixed(1)}%"></i></span><b>${pct(m.v/S.total*100)}<small class="muted">${eur(m.v)}</small></b></div>`).join('')}</div><p class="muted dsub">Cuenta las 100 mayores empresas de cada fondo.</p></div>`;
}
let warnTk=new Set();   // activos sin precio nuevo; lo rellena avisos.js, que carga después
function renderPort(S){
 if(curView!=='portfolio')return;
 const own=S.L.filter(x=>x.a.u>0),by=own.filter(x=>x.v>0).sort((a,b)=>b.v-a.v),R=own.filter(x=>x.pl!=null),cost=R.reduce((s,x)=>s+x.cost,0),pl=R.reduce((s,x)=>s+x.pl,0),now=new Date(),fc=fundCost(S),ds=dayStats();
 let due=dcaDate(now.getFullYear(),now.getMonth());if(dayKeyOf(now)>dayKeyOf(due))due=dcaDate(now.getFullYear(),now.getMonth()+1);
 document.getElementById('ptKpis').innerHTML=dKpi('Valor de tus posiciones',S.total?eur(S.total):'—',`<span>${own.length} activos</span>${S.cash>=.005?` · <span>${eur(S.cash)} en efectivo</span>`:''}`)
  +dKpi('Resultado'+helpIcon('Lo que valen tus posiciones menos lo que te costaron. El % compara esa ganancia con todo lo que has puesto, incluido lo que metiste hace poco y casi no ha tenido tiempo de crecer. Por eso no coincide con «Tu rentabilidad frente al mercado».'),R.length?sgn(pl)+eur(pl):'—',R.length?`<span class="${gr(pl)}">${sp2(pl/cost*100)}</span> · <span>coste ${eur(cost)}</span>`:'',R.length?gr(pl):'')
  +dKpi('Coste anual de tus fondos',fc?eur(fc.v):'—',fc?`<span>${pct(fc.p)} de tu cartera</span> · <span>ya descontado del precio</span>`:'falta la comisión de algún fondo')
  +dKpi('Aportación mensual',fmt(planUsd(),0)+' $',`<span>próxima el ${due.toLocaleDateString('es-ES',{day:'numeric',month:'long'})}</span>`);
 const L=S.L,cur=mvSort||{k:'v',d:-1},mxw=Math.max(1,...L.map(x=>x.w));
 const th=[['name','Activo',''],['v','Peso','hs'],['v','Valor',''],['pl','Resultado',''],['day','1 día','hs'],['week','5 sesiones','hm'],['month','1 mes','hs'],['','Tendencia','hm'],['','Precio','hm'],['','Unidades','hm']].map(([k,l,c],i)=>k&&i!==1?`<th class="${c}" aria-sort="${cur.k===k?(cur.d>0?'ascending':'descending'):'none'}"><button type="button" class="thb" data-act="sort" data-k="${k}" data-def="v" title="Ordenar por ${l}">${l}<span aria-hidden="true">${cur.k===k?(cur.d>0?'▲':'▼'):'↕'}</span></button></th>`:`<th class="${c}">${l}</th>`).join('');
 const row=x=>{const a=x.a,q=x.q,px=x.v&&a.u>0?x.v*fxRate()/a.u:q.price>0?suCv(q.price,q.currency||'USD'):null,g=esc(goT(a.t));
  return `<tr data-go="${g}"><td><a href="${g}"><b>${esc(a.t)}</b></a>${warnTk.has(a.t)?' <span class="wmk" title="Sin precio nuevo">⚠</span>':''}${a.custom?` <button type="button" class="ptdel" data-act="del" data-t="${esc(a.t)}" title="Quitar de la cartera" aria-label="Quitar ${esc(a.t)} de la cartera">✕</button>`:''}<span class="muted nm">${esc(a.n)}</span></td>
  <td class="hs"><span class="wbar"><i style="width:${(x.w/mxw*100).toFixed(1)}%"></i></span><span class="wn">${x.v?pct(x.w):'—'}</span></td><td>${x.v==null?(a.u>0?'—':'<span class="muted">seguimiento</span>'):eur(x.v)}${x.day==null?`<small class="muted om">${x.v?pct(x.w):''}</small>`:`<small class="om"><span class="muted">1 día</span> <span class="${gr(x.day)}">${sp2(x.day)}</span></small>`}</td>
  <td>${x.pl==null?'—':`<span class="${gr(x.pl)}">${sgn(x.pl)}${eur(x.pl)}</span><small class="${gr(x.pl)}">${sp2(x.plPct)}</small>`}</td><td class="hs">${x.day==null?'—':`<span class="pill" ${heat(x.day,8)}>${sp2(x.day)}</span>`}</td><td class="hm">${x.week==null?'—':`<span class="pill" ${heat(x.week,12)}>${sp2(x.week)}</span>`}</td><td class="hs">${x.month==null?'—':`<span class="pill" ${heat(x.month,20)}>${sp2(x.month)}</span>`}</td>
  <td class="hm">${spark(x.cl,96,25,x.month>=0?'var(--up)':'var(--dn)')}</td><td class="hm">${px==null?'—':fmt(px,2)+' $'}${a.u>0&&a.cost>0?`<small class="muted">medio ${fmt(a.cost/a.u,2)} $</small>`:''}</td><td class="hm">${a.u>0?fmt(a.u,4):'—'}</td></tr>`};
 document.getElementById('ptTab').innerHTML=`<div class="card"><div class="sc"><table class="mvt ptt"><thead><tr>${th}</tr></thead><tbody>${sortRows(L,'v').map(row).join('')}</tbody><tfoot><tr><td>Total</td><td class="hs">100 %</td><td>${eur(S.total)}</td><td>${R.length?`<span class="${gr(pl)}">${sgn(pl)}${eur(pl)}</span><small class="${gr(pl)}">${sp2(pl/cost*100)}</small>`:'—'}</td><td class="hs">${ds.L.length?`<span class="${gr(ds.ch)}">${sp2(ds.ch/ds.base*100)}</span>`:''}</td><td class="hm"></td><td class="hs"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td></tr></tfoot></table></div>
 <p class="muted dsub">${realPos?`Posiciones reales de eToro, leídas el ${new Date(realPos.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.${realPos.missing.length?` <span>En eToro también tienes:</span> ${esc(realPos.missing.map(x=>x.symbol).join(', '))}.`:''}`:`Sin lectura reciente de eToro: extracto del ${STATEMENT.dateEs} más las compras mensuales calculadas.`} <span>El resultado compara el valor de hoy con lo que pagaste.</span></p></div>${topCosHTML(S)}${planVs(by)}`;
}
// Peso real de cada activo frente a lo que recibe de cada aportación mensual.
function planVs(by){
 const legs=planLegs(),tot=planUsd();if(!by.length||!tot)return '';
 const plan=t=>{const l=legs.find(l=>l.t===t);return l?l.usd/tot*100:0},mx=Math.max(...by.map(x=>Math.max(x.w,plan(x.a.t))));
 return `<div class="card"><span class="lbl">Tu reparto frente a tu plan mensual</span><p class="muted dsub">Cuánto pesa hoy cada activo y qué parte recibe de cada aportación de ${fmt(tot,0)} $.</p>
 <div class="su-leg"><span><i style="background:var(--ac)"></i><span>Peso actual</span></span><span><i class="ptick"></i><span>Parte de tu plan</span></span></div>
 <div class="ctr">${by.map(x=>{const p=plan(x.a.t),d=x.w-p;return `<a class="ctrow pvr" href="${goT(x.a.t)}" title="${esc(x.a.n)}"><b>${esc(x.a.t)}</b><span class="pvb"><i style="width:${(x.w/mx*100).toFixed(1)}%"></i>${p?`<u style="left:${(p/mx*100).toFixed(1)}%"></u>`:''}</span><span class="num">${pct(x.w)}</span><span class="num muted">${p?pct(p):'—'}</span><span class="num hs">${sgn(d)}${fmt(d,1)} <span class="muted">puntos</span></span></a>`}).join('')}</div></div>`;
}
const _renderAppPt=renderApp;renderApp=function(){_renderAppPt();renderPort(allStats());if(curView==='portfolio')window.labPerf?.()};
