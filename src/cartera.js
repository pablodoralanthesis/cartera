/* ===== Cartera: resumen, tabla de posiciones y reparto real frente al plan mensual ===== */
function renderPort(S){
 if(curView!=='portfolio')return;
 const own=S.L.filter(x=>x.a.u>0),by=own.filter(x=>x.v>0).sort((a,b)=>b.v-a.v),R=own.filter(x=>x.pl!=null),cost=R.reduce((s,x)=>s+x.cost,0),pl=R.reduce((s,x)=>s+x.pl,0),top=by[0],now=new Date();
 const due=new Date(now.getFullYear(),now.getMonth()+(now.getDate()>DCA_DAY?1:0),DCA_DAY);
 document.getElementById('ptKpis').innerHTML=dKpi('Valor de tus posiciones',S.total?eur(S.total):'—',`<span>${own.length} activos</span>${S.cash>=.005?` · <span>${eur(S.cash)} en efectivo</span>`:''}`)
  +dKpi('Resultado',R.length?sgn(pl)+eur(pl):'—',R.length?`<span class="${gr(pl)}">${sp2(pl/cost*100)}</span> · <span>coste ${eur(cost)}</span>`:'',R.length?gr(pl):'')
  +dKpi('Mayor posición',top?pct(top.w):'—',top?`<a href="${goT(top.a.t)}">${esc(top.a.t)}</a> · <span>las 3 mayores suman ${pct(by.slice(0,3).reduce((s,x)=>s+x.w,0))}</span>`:'')
  +dKpi('Aportación mensual',fmt(planUsd(),0)+' $',`<span>próxima el ${due.toLocaleDateString('es-ES',{day:'numeric',month:'long'})}</span>`);
 const L=S.L,cur=mvSort||{k:'v',d:-1},mxw=Math.max(1,...L.map(x=>x.w));
 const th=[['name','Activo',''],['v','Peso','hs'],['v','Valor',''],['pl','Resultado',''],['month','1 mes','hs'],['','Tendencia','hm'],['','Precio','hm'],['','Unidades','hm']].map(([k,l,c],i)=>k&&i!==1?`<th class="${c}" aria-sort="${cur.k===k?(cur.d>0?'ascending':'descending'):'none'}"><button type="button" class="thb" data-act="sort" data-k="${k}" data-def="v" title="Ordenar por ${l}">${l}<span aria-hidden="true">${cur.k===k?(cur.d>0?'▲':'▼'):'↕'}</span></button></th>`:`<th class="${c}">${l}</th>`).join('');
 const row=x=>{const a=x.a,q=x.q,px=x.v&&a.u>0?x.v*fxRate()/a.u:q.price>0?suCv(q.price,q.currency||'USD'):null,g=esc(goT(a.t));
  return `<tr data-go="${g}"><td><a href="${g}"><b>${esc(a.t)}</b></a>${a.custom?` <button type="button" class="ptdel" data-act="del" data-t="${esc(a.t)}" title="Quitar de la cartera" aria-label="Quitar ${esc(a.t)} de la cartera">✕</button>`:''}<span class="muted nm">${esc(a.n)}</span></td>
  <td class="hs"><span class="wbar"><i style="width:${(x.w/mxw*100).toFixed(1)}%"></i></span><span class="wn">${x.v?pct(x.w):'—'}</span></td><td>${x.v==null?(a.u>0?'—':'<span class="muted">seguimiento</span>'):eur(x.v)}<small class="muted om">${x.v?pct(x.w):''}</small></td>
  <td>${x.pl==null?'—':`<span class="${gr(x.pl)}">${sgn(x.pl)}${eur(x.pl)}</span><small class="${gr(x.pl)}">${sp2(x.plPct)}</small>`}</td><td class="hs">${x.month==null?'—':`<span class="pill" ${heat(x.month,20)}>${sp2(x.month)}</span>`}</td>
  <td class="hm">${spark(x.cl,96,25,x.month>=0?'var(--up)':'var(--dn)')}</td><td class="hm">${px==null?'—':fmt(px,2)+' $'}${a.u>0&&a.cost>0?`<small class="muted">medio ${fmt(a.cost/a.u,2)} $</small>`:''}</td><td class="hm">${a.u>0?fmt(a.u,4):'—'}</td></tr>`};
 document.getElementById('ptTab').innerHTML=`<div class="card"><div class="sc"><table class="mvt ptt"><thead><tr>${th}</tr></thead><tbody>${sortRows(L,'v').map(row).join('')}</tbody><tfoot><tr><td>Total</td><td class="hs">100 %</td><td>${eur(S.total)}</td><td>${R.length?`<span class="${gr(pl)}">${sgn(pl)}${eur(pl)}</span><small class="${gr(pl)}">${sp2(pl/cost*100)}</small>`:'—'}</td><td class="hs"></td><td class="hm"></td><td class="hm"></td><td class="hm"></td></tr></tfoot></table></div>
 <p class="muted dsub">${realPos?`Posiciones reales de eToro, leídas el ${new Date(realPos.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.${realPos.missing.length?` <span>En eToro también tienes:</span> ${esc(realPos.missing.join(', '))}.`:''}`:`Posiciones según el extracto de eToro del ${STATEMENT.dateEs}.`} <span>El resultado compara el valor de hoy con lo que pagaste.</span></p></div>${planVs(by)}`;
}
// Peso real de cada activo frente a lo que recibe de cada aportación mensual.
function planVs(by){
 const legs=planLegs(),tot=planUsd();if(!by.length||!tot)return '';
 const plan=t=>{const l=legs.find(l=>l.t===t);return l?l.usd/tot*100:0},mx=Math.max(...by.map(x=>Math.max(x.w,plan(x.a.t))));
 return `<div class="card"><span class="lbl">Tu reparto frente a tu plan mensual</span><p class="muted dsub">Cuánto pesa hoy cada activo y qué parte recibe de cada aportación de ${fmt(tot,0)} $.</p>
 <div class="su-leg"><span><i style="background:var(--ac)"></i><span>Peso actual</span></span><span><i class="ptick"></i><span>Parte de tu plan</span></span></div>
 <div class="ctr">${by.map(x=>{const p=plan(x.a.t),d=x.w-p;return `<a class="ctrow pvr" href="${goT(x.a.t)}" title="${esc(x.a.n)}"><b>${esc(x.a.t)}</b><span class="pvb"><i style="width:${(x.w/mx*100).toFixed(1)}%"></i>${p?`<u style="left:${(p/mx*100).toFixed(1)}%"></u>`:''}</span><span class="num">${pct(x.w)}</span><span class="num muted">${p?pct(p):'—'}</span><span class="num hs">${sgn(d)}${fmt(d,1)} <span class="muted">puntos</span></span></a>`}).join('')}</div></div>`;
}
const _renderAppPt=renderApp;renderApp=function(){_renderAppPt();renderPort(allStats())};
