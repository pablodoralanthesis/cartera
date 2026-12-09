/* ===== Fichas estilo Stock Unlock: métricas de cada activo en Cartera y en la página del activo =====
   Datos: data/stockunlock.json (lo genera GitHub cada 12 h con src/stockunlock.js) y, para cualquier otro
   ticker, la API de Stock Unlock a través del mismo proxy CORS que Yahoo. Normalización en su-core.js. */
const SU={data:{},state:{},fileState:'idle',updated:null,sort:{k:'score',d:-1},page:{},rows:{},busy:{}};
const SU_PAL=['#6366f1','#22c55e','#06b6d4','#f59e0b','#ec4899','#a855f7','#14b8a6','#ef4444','#84cc16','#64748b'];
const suSym=c=>({USD:'$',EUR:'€',GBP:'£',JPY:'¥',CNY:'¥',KRW:'₩',INR:'₹'}[String(c||'').toUpperCase()]||String(c||''));
const suF=(v,d=2)=>v==null?'—':fmt(v,d);
const suP=(v,d=2)=>v==null?'—':fmt(v,d)+' %';
const suS=(v,d=2)=>v==null?'—':(v>=0?'+':'')+fmt(v,d)+' %';
function suBig(v,c){
 if(v==null)return '—';const a=Math.abs(v);
 return (a>=1e12?fmt(v/1e12,2)+' B':a>=1e9?fmt(v/1e9,2)+' mil M':a>=1e6?fmt(v/1e6,2)+' M':a>=1e3?fmt(v/1e3,1)+' k':fmt(v,2))+(c?' '+suSym(c):'');
}
const suPrice=(v,c)=>v==null?'—':fmt(v,2)+(c?' '+suSym(c):'');
const suDate=s=>{if(!s)return '—';const d=new Date(s.length<=5?'2000-'+s:s);return isNaN(d)?esc(s):d.toLocaleDateString('es-ES',s.length<=5?{day:'numeric',month:'short'}:{day:'numeric',month:'short',year:'numeric'})};
const suBand=s=>s==null?'':s>=4.5?'a':s>=3.5?'b':s>=2.5?'c':s>=1.5?'d':'e';
const suLab=s=>s==null?'Sin puntuación':s>=4.5?'Muy buena':s>=3.5?'Buena':s>=2.5?'Media':s>=1.5?'Mala':'Muy mala';
const suBadge=s=>s==null?'<span class="su-score">—</span>':`<span class="su-score s${suBand(s)}" title="Puntuación global de Stock Unlock (de 1 a 5): ${suLab(s)}">${fmt(s,2)}<small>/5</small></span>`;
const SUH={
 aum:'Patrimonio gestionado: el dinero total que tiene el fondo. Más grande suele significar más liquidez y menos riesgo de cierre.',
 nav:'Valor liquidativo por participación: lo que valen sus activos divididos entre las participaciones.',
 ter:'Gastos corrientes anuales que cobra el fondo. Cuanto más bajo, mejor: se descuentan de tu rentabilidad cada año.',
 pe:'Precio/Beneficio: cuántos años de beneficios pagas por la acción (o la media de las empresas del ETF).',
 pb:'Precio/Valor contable: cuánto pagas por cada euro de patrimonio de la empresa.',
 yield:'Dividendos de los últimos 12 meses entre el precio. Los ETF de acumulación reinvierten y muestran 0 %.',
 mcap:'Capitalización: valor total de la empresa en bolsa (precio × acciones).',
 eps:'Beneficio por acción de los últimos 12 meses.',fpe:'PER calculado con el beneficio que esperan los analistas.',
 peg:'PER dividido entre el crecimiento esperado del beneficio. Por debajo de 1 suele considerarse barato respecto al crecimiento.',
 ps:'Precio/Ventas: cuánto pagas por cada euro de ingresos.',pfcf:'Precio/Flujo de caja libre.',
 fcfy:'Flujo de caja libre entre capitalización: el «dividendo potencial» que genera la empresa.',
 ey:'Beneficio por acción entre precio (inverso del PER).',
 payout:'Porcentaje del beneficio que se reparte como dividendo.',fcfpay:'Porcentaje del flujo de caja libre que se reparte como dividendo.',
 roe:'Rentabilidad sobre recursos propios: beneficio entre patrimonio.',roic:'Rentabilidad sobre el capital invertido (deuda + recursos propios).',
 cr:'Activo corriente entre pasivo corriente. Por encima de 1 puede pagar sus deudas a corto plazo.',de:'Deuda total entre recursos propios.'
};
const SU_SEC={'Information Technology':'Tecnología','Financials':'Finanzas','Industrials':'Industriales','Health Care':'Salud','Consumer Discretionary':'Consumo discrecional','Communication Services':'Comunicaciones','Consumer Staples':'Consumo básico','Energy':'Energía','Materials':'Materiales','Utilities':'Servicios públicos','Real Estate':'Inmobiliario'};
const SU_GR={Excellent:'Excelente',Good:'Buena',Average:'Media',Poor:'Mala','Very Poor':'Muy mala'};
const suSec=n=>SU_SEC[n]||n;
const suM=(l,v,h)=>`<div class="su-m"><span${h?` title="${esc(SUH[h]||h)}"`:''}>${l}${h?' <i>?</i>':''}</span><b>${v}</b></div>`;
/* --- carga: archivo de GitHub primero, API en vivo (vía proxy) para el resto --- */
async function suLoadFile(){
 if(SU.fileState!=='idle')return;SU.fileState='loading';
 try{const r=await fetch(DATA_URL+'stockunlock.json',{cache:'no-cache'});if(!r.ok)throw 0;const j=await r.json();Object.keys(j.items||{}).forEach(t=>{if(!SU.data[t])SU.data[t]=j.items[t]});SU.updated=j.updated;SU.fileState='ok'}
 catch(e){SU.fileState='fail'}
}
async function suLive(t){
 const key='carteraSU:'+t;
 try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.ts<216e5&&c.d){return c.d}}catch(e){}
 const get=async u=>{try{const r=await fetch(YF_PROXY+SU_API+u,{credentials:'omit'});return r.ok?await r.json():null}catch(e){return null}};
 const d=suNormalize(t,await suFetchAll(t,get));
 if(d)try{sessionStorage.setItem(key,JSON.stringify({ts:Date.now(),d}))}catch(e){}
 return d;
}
async function suEnsure(t){
 if(!t||SU.data[t]||SU.busy[t])return;SU.busy[t]=1;SU.state[t]='loading';
 try{await suLoadFile();if(!SU.data[t]){const d=await suLive(t);if(d)SU.data[t]=d}}catch(e){}
 SU.state[t]=SU.data[t]?'ok':'fail';SU.busy[t]=0;scheduleApp();
}
/* --- gráficos --- */
function suDonut(items){
 const L=items.filter(x=>x[1]>0),top=L.slice(0,9),rest=L.slice(9).reduce((s,x)=>s+x[1],0);if(rest>0.05)top.push(['Otros',rest]);
 const R=64,C=2*Math.PI*R;let off=0;
 const arcs=top.map((x,i)=>{const len=Math.max(0,x[1]/100*C),s=`<circle cx="80" cy="80" r="${R}" fill="none" stroke="${SU_PAL[i%SU_PAL.length]}" stroke-width="24" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 80 80)"><title>${esc(x[0])}: ${fmt(x[1],2)} %</title></circle>`;off+=len;return s}).join('');
 return `<div class="su-donut"><svg viewBox="0 0 160 160" role="img" aria-label="Reparto">${arcs}</svg><ul>${top.map((x,i)=>`<li><i style="background:${SU_PAL[i%SU_PAL.length]}"></i><span>${esc(x[0])}</span><b>${fmt(x[1],2)} %</b></li>`).join('')}</ul></div>`;
}
function suBars(f){
 const yrs=(f.rev.length?f.rev:f.ni).map(x=>x[0]);if(!yrs.length)return '';
 const S=[['Ingresos',f.rev,'#10b981'],['Beneficio',f.ni,'#6366f1'],['Flujo de caja libre',f.fcf,'#f87171']],val=(a,y)=>{const r=a.find(x=>x[0]===y);return r?r[1]:null};
 const mx=Math.max(...S.flatMap(s=>s[1].map(x=>x[1])),1),W=900,H=230,pl=78,pb=24,gw=(W-pl)/yrs.length,bw=Math.min(34,gw/4);
 let g='';[0,.5,1].forEach(k=>{const y=H-pb-k*(H-pb-14);g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--bd)"/><text x="${pl-6}" y="${y+3}" text-anchor="end" font-size="12" fill="var(--mu)">${suBig(mx*k,f.ccy)}</text>`});
 yrs.forEach((y,i)=>{const cx=pl+gw*i+gw/2;S.forEach((s,j)=>{const v=val(s[1],y);if(v==null)return;const h=Math.max(0,v/mx*(H-pb-14)),x=cx+(j-1)*(bw+3)-bw/2;g+=`<rect x="${x.toFixed(1)}" y="${(H-pb-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${s[2]}"><title>${s[0]} ${y}: ${suBig(v,f.ccy)}</title></rect>`});g+=`<text x="${cx}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mu)">${y}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ingresos, beneficio y flujo de caja por año" class="su-bars">${g}</svg><div class="su-leg">${S.map(s=>`<span><i style="background:${s[2]}"></i>${s[0]}</span>`).join('')}</div>`;
}
/* --- bloques de la ficha --- */
function suHead(d){
 const p=d.price,c=p.chg!=null?p.chg>=0:null,E=d.k==='etf'?d.etf:d.stock,tags=[d.k==='etf'?'ETF':'Acción',d.k==='etf'?E.segment:suSec(E.sector),d.k==='etf'?(E.country?'Domicilio '+E.country:''):E.exchange].filter(Boolean);
 const logo=d.logo?`<img class="su-logo" src="${esc(d.logo)}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none'">`:'';
 return `<div class="card su-head">${logo}<div class="su-id"><b>${esc(d.name)}</b><span>${esc(d.t)} · ${tags.map(esc).join(' · ')}</span></div>
 <div class="su-px"><b>${suPrice(p.p,p.ccy)}</b>${c==null?'':`<span class="${c?'g':'r'}">${suS(p.pct)} (${(c?'+':'')+fmt(p.chg,2)})</span>`}${p.ext!=null&&p.extPct!=null?`<small>Fuera de horario ${suPrice(p.ext,p.ccy)} <span class="${p.extPct>=0?'g':'r'}">${suS(p.extPct)}</span></small>`:''}</div>${suBadge(d.score)}</div>`;
}
function suProfile(d){
 if(d.k==='etf'){const e=d.etf;
  return `<div class="card su-prof"><div class="su-ph"><h3>Perfil del ETF</h3>${e.primary&&e.primary!==d.t?`<span class="muted">Datos de ${esc(e.primary)}</span>`:''}</div><div class="su-mg">
  ${suM('Patrimonio (AUM)',suBig(e.aum,e.aumCcy),'aum')}${suM('Valor liquidativo (NAV)',e.nav==null?'—':suPrice(e.nav,e.aumCcy),'nav')}
  ${suM('Gastos anuales (TER)',e.ter==null?'—':fmt(e.ter,2)+' %'+(e.terGrade?` <em class="su-grade g${esc(e.terGrade)}">${esc(e.terGrade)} · ${esc(SU_GR[e.terLabel]||e.terLabel)}</em>`:''),'ter')}${suM('PER medio',suF(e.pe),'pe')}
  ${suM('P/B medio',suF(e.pb),'pb')}${suM('Rentab. por dividendo',e.yield?suP(e.yield):'0 % (acumula)','yield')}
  ${suM('Volumen medio',e.avgVol==null?'—':suBig(e.avgVol,''))}${suM('Segmento',esc(e.segment||'—'))}
  ${suM('País de domicilio',esc(e.country||'—'))}${suM('Fecha de inicio',suDate(e.inception))}
  ${suM('Nº de posiciones',e.hCount?fmt(e.hCount,0):'—')}${suM('Web',e.site?`<a href="${esc(e.site)}" target="_blank" rel="noopener noreferrer">Ver fondo ↗</a>`:'—')}
  </div></div>`}
 const s=d.stock;
 return `<div class="card su-prof"><div class="su-ph"><h3>Perfil de la acción</h3>${s.primary&&s.primary!==d.t?`<span class="muted">Datos de ${esc(s.primary)} (${esc(s.mcapCcy||s.repCcy)})</span>`:''}</div><div class="su-mg">
  ${suM('Capitalización',suBig(s.mcap,s.mcapCcy),'mcap')}${suM('Industria',esc(s.industry||'—'))}
  ${suM('BPA (12 m)',suF(s.eps),'eps')}${suM('PER (12 m)',suF(s.pe),'pe')}${suM('PER futuro',suF(s.fpe),'fpe')}${suM('PEG',suF(s.peg),'peg')}
  ${suM('P/B',suF(s.pb),'pb')}${suM('P/Ventas',suF(s.ps),'ps')}${suM('P/FCF',suF(s.pfcf),'pfcf')}${suM('Rend. flujo de caja',suP(s.fcfYield),'fcfy')}
  ${suM('Rend. beneficios',suP(s.earnYield),'ey')}${suM('Dividendo / rentab.',s.divRate?suPrice(s.divRate,s.mcapCcy)+' ('+suP(s.divYield)+')':'—','yield')}
  ${suM('Payout',suP(s.payout),'payout')}${suM('Payout sobre FCF',suP(s.fcfPayout),'fcfpay')}
  ${suM('Ex-dividendo',suDate(s.exDiv))}${suM('Próx. resultados',suDate(s.nextEarn))}
  ${suM('Crec. ingresos (12 m)',suS(s.revYoy))}${suM('CAGR ingresos 3 a',suP(s.rev3))}${suM('CAGR BPA 3 a',suP(s.eps3))}${suM('CAGR FCF 3 a',suP(s.fcf3))}
  ${suM('Margen bruto',suP(s.gm))}${suM('Margen operativo',suP(s.om))}${suM('Margen neto',suP(s.nm))}${suM('Margen FCF',suP(s.fm))}
  ${suM('ROE',suP(s.roe),'roe')}${suM('ROIC',suP(s.roic),'roic')}${suM('Ratio corriente',suF(s.cr),'cr')}${suM('Deuda / capital',suF(s.de),'de')}
  ${suM('Máx. 52 sem.',s.hi52==null?'—':suPrice(s.hi52,s.mcapCcy))}${suM('Mín. 52 sem.',s.lo52==null?'—':suPrice(s.lo52,s.mcapCcy))}
  ${suM('Variación 1 año',suS(s.ch1))}${suM('Variación 3 años',suS(s.ch3))}${suM('Variación 5 años',suS(s.ch5))}${suM('Variación 10 años',suS(s.ch10))}
  ${suM('Empleados',s.employees?fmt(s.employees,0):'—')}${suM('Salida a bolsa',suDate(s.ipo))}
  </div></div>`;
}
function suScoreCard(d){
 if(d.score==null)return '';const s=d.score,R=52,C=2*Math.PI*R,f=Math.min(1,s/5);
 const note=d.k==='etf'?'Media ponderada de la puntuación de las empresas que componen el ETF.':'Puntuación global de Stock Unlock a partir de valoración, crecimiento, rentabilidad, salud financiera, dividendos, rendimiento y analistas.';
 return `<div class="card su-scorecard"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--bd)" stroke-width="10"/><circle cx="70" cy="70" r="${R}" fill="none" class="su-arc s${suBand(s)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(f*C*.75).toFixed(1)} ${C}" transform="rotate(135 70 70)"/><text x="70" y="76" text-anchor="middle" font-size="30" font-weight="700" fill="var(--tx)">${fmt(s,2)}</text></svg>
 <div><div class="lbl">Puntuación Stock Unlock</div><p class="su-lab s${suBand(s)}">${suLab(s)} · ${fmt(s,2)} de 5</p><p class="muted">${note}</p></div></div>`;
}
function suHoldings(d){
 const H=d.etf.holdings;if(!H.length||(H.length===1&&!H[0][0]))return '';
 const rows=SU.rows[d.t]||10,pages=Math.max(1,Math.ceil(H.length/rows)),pg=Math.min(SU.page[d.t]||0,pages-1);
 return `<div class="card"><div class="su-ph"><h3>Principales posiciones</h3><span class="muted">${H.length} de ${fmt(d.etf.hCount||H.length,0)} · a ${suDate(d.etf.hDate)}</span></div>
 <div class="sc"><table class="su-t"><tr><th>Ticker</th><th>Empresa</th><th>Puntuación</th><th>% del ETF</th><th>Valor de mercado</th><th>Acciones</th></tr>
 ${H.slice(pg*rows,pg*rows+rows).map(h=>`<tr${h[0]?` data-go="#/t/${encodeURIComponent(h[0])}" style="cursor:pointer"`:''}><td><b>${esc(h[0]||'—')}</b></td><td>${esc(h[1])}</td><td>${suBadge(h[2])}</td><td>${suP(h[3])}</td><td>${h[4]==null?'—':'$'+fmt(h[4],0)}</td><td>${h[5]==null?'—':fmt(h[5],0)}</td></tr>`).join('')}</table></div>
 <div class="su-pg"><button type="button" class="chip" data-su="pg" data-t="${esc(d.t)}" data-d="-1"${pg?'':' disabled'}>Anterior</button><span class="muted">Página ${pg+1} de ${pages}</span><button type="button" class="chip" data-su="pg" data-t="${esc(d.t)}" data-d="1"${pg<pages-1?'':' disabled'}>Siguiente</button>
 <label class="muted">Filas <select data-su="rows" data-t="${esc(d.t)}">${[10,25,50,100].map(n=>`<option${n===rows?' selected':''}>${n}</option>`).join('')}</select></label></div></div>`;
}
function suAnalyst(s,price){
 const a=s.an;if(!a)return '';const cur=a.cur||price,vs=v=>cur>0&&v!=null?` <span class="${v>=cur?'g':'r'}">${suS((v/cur-1)*100,1)}</span>`:'';
 const T=a.tr,tot=T?T.reduce((x,y)=>x+y,0):0,names=['Compra fuerte','Compra','Mantener','Venta','Venta fuerte'],cols=['#15803d','#4ade80','#f59e0b','#f97316','#ef4444'];
 return `<div class="card"><div class="su-ph"><h3>Objetivos y recomendaciones</h3><span class="muted">A 1 año${a.date?', hasta '+suDate(a.date):''}</span></div>
 <div class="su-mg one">${suM('Precio actual',suPrice(cur,a.ccy))}${suM('Objetivo alto',suPrice(a.hi,a.ccy)+vs(a.hi))}${suM('Objetivo medio',suPrice(a.mean,a.ccy)+vs(a.mean))}${suM('Objetivo bajo',suPrice(a.lo,a.ccy)+vs(a.lo))}</div>
 ${tot?`<div class="lbl" style="margin:14px 0 8px">Recomendaciones de ${tot} analistas</div><div class="su-stack">${T.map((n,i)=>n?`<i style="width:${n/tot*100}%;background:${cols[i]}" title="${names[i]}: ${n}"></i>`:'').join('')}</div>
 <ul class="su-rl">${T.map((n,i)=>`<li><i style="background:${cols[i]}"></i><span>${names[i]}</span><b>${n}</b><span class="muted">${fmt(n/tot*100,0)} %</span></li>`).join('')}</ul>`:''}</div>`;
}
function suPeers(s){
 if(!s.peers.length)return '';
 return `<div class="card"><div class="su-ph"><h3>Competidores</h3></div><div class="su-peers">${s.peers.map(p=>`<a href="#/t/${encodeURIComponent(p[0])}"><b>${esc(p[0])}</b><span>${esc(p[1])}</span><em>${p[2]==null?'—':suPrice(p[2],p[3])}</em><small class="${(p[4]||0)>=0?'g':'r'}">${suS(p[4])}</small>${p[5]!=null?suBadge(p[5]):''}</a>`).join('')}</div></div>`;
}
function suPage(d){
 let h=`<div class="su-wrap">${suHead(d)}<div class="su-top">${suProfile(d)}${suScoreCard(d)}</div>`;
 if(d.k==='etf'){
  const e=d.etf;
  h+=`<div class="su-two">${e.sectors.length?`<div class="card"><div class="su-ph"><h3>Sectores</h3></div>${suDonut(e.sectors.map(x=>[suSec(x[0]),x[1]]))}</div>`:''}${e.countries.length?`<div class="card"><div class="su-ph"><h3>Países</h3></div>${suDonut(e.countries)}</div>`:''}</div>`+suHoldings(d);
 }else{
  const s=d.stock;
  if(s.fin.rev.length||s.fin.ni.length)h+=`<div class="card"><div class="su-ph"><h3>Cuentas anuales</h3><span class="muted">${esc(s.fin.ccy)}</span></div>${suBars(s.fin)}</div>`;
  h+=`<div class="su-two">${suAnalyst(s,d.price.p)}${s.desc?`<div class="card"><div class="su-ph"><h3>Sobre la empresa</h3></div><p class="why" style="margin:0 0 10px">${esc(s.desc)}…</p><div class="su-mg one">${suM('Sector',esc(suSec(s.sector)||'—'))}${suM('Industria GICS',esc(s.gics||'—'))}${suM('Bolsa',esc(s.exchange||'—'))}${suM('Web',s.site?`<a href="${esc(s.site)}" target="_blank" rel="noopener noreferrer">${esc(s.site.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))} ↗</a>`:'—')}</div></div>`:''}</div>`+suPeers(s);
 }
 return h+`<p class="muted su-src">Fuente: Stock Unlock${d.at?' · datos del '+new Date(d.at).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}. Informativo, no es asesoramiento de inversión.</p></div>`;
}
const suWait=t=>`<div class="card su-wrap"><p class="muted" style="margin:0">${SU.state[t]==='fail'?'No hay ficha de Stock Unlock para '+esc(t)+' (o no se pudo cargar).':'Cargando métricas de Stock Unlock…'}</p></div>`;
/* --- Cartera: tabla comparativa con las métricas de todos tus activos --- */
const SU_COLS=[
 ['name','Activo',d=>d.t,0],['score','Puntuación',d=>d.score,1],['px','Precio',d=>d.price.p,1],['day','Hoy',d=>d.price.pct,1],
 ['cost','TER / Dividendo',d=>d.k==='etf'?d.etf.ter:d.stock.divYield,1],['pe','PER',d=>d.k==='etf'?d.etf.pe:d.stock.pe,1],['pb','P/B',d=>d.k==='etf'?d.etf.pb:d.stock.pb,1],
 ['size','Tamaño',d=>d.k==='etf'?d.etf.aum:d.stock.mcapUsd||d.stock.mcap,1],['seg','Segmento / sector',d=>d.k==='etf'?d.etf.segment:d.stock.sector,0]
];
function renderSuPort(){
 const host=document.getElementById('suPort');if(!host)return;
 const L=D.assets.map(a=>a.t);L.forEach(suEnsure);
 const rows=L.map(t=>SU.data[t]).filter(Boolean),wait=L.length-rows.length;
 const col=SU_COLS.find(c=>c[0]===SU.sort.k)||SU_COLS[1],s=SU.sort.d;
 rows.sort((a,b)=>{const x=col[2](a),y=col[2](b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (typeof x==='string'?x.localeCompare(y):x-y)*s});
 const th=SU_COLS.map(c=>`<th aria-sort="${c[0]===SU.sort.k?(s>0?'ascending':'descending'):'none'}"><button type="button" class="thb" data-su="sort" data-k="${c[0]}">${c[1]} <span>${c[0]===SU.sort.k?(s>0?'▲':'▼'):'↕'}</span></button></th>`).join('');
 const tr=rows.map(d=>{const e=d.k==='etf',x=e?d.etf:d.stock;return `<tr data-go="#/t/${encodeURIComponent(d.t)}" style="cursor:pointer"><td><b>${esc(d.t)}</b><br><span class="muted">${esc(d.name)}</span></td><td>${suBadge(d.score)}</td><td>${suPrice(d.price.p,d.price.ccy)}</td><td class="${(d.price.pct||0)>=0?'g':'r'}">${suS(d.price.pct)}</td>
  <td>${e?(x.ter==null?'—':fmt(x.ter,2)+' % <span class="muted">TER</span>'):(x.divYield?suP(x.divYield)+' <span class="muted">div.</span>':'—')}</td><td>${suF(e?x.pe:x.pe)}</td><td>${suF(x.pb)}</td>
  <td>${e?suBig(x.aum,x.aumCcy):suBig(x.mcapUsd||x.mcap,x.mcapUsd?'USD':x.mcapCcy)}</td><td>${esc((e?x.segment:suSec(x.sector))||'—')}</td></tr>`}).join('');
 host.innerHTML=`<div class="card"><div class="su-ph"><h3>Métricas de tus activos</h3><span class="muted">${rows.length} de ${L.length}${wait?' · cargando '+wait+'…':''}${SU.updated?' · Stock Unlock, '+new Date(SU.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}</span></div>
 ${rows.length?`<div class="sc"><table class="su-t"><tr>${th}</tr>${tr}</table></div><p class="muted" style="margin:10px 0 0;font-size:12.5px">Pulsa un activo para ver su ficha completa: perfil, puntuación, composición y posiciones principales.</p>`:'<p class="muted">Cargando métricas…</p>'}</div>`;
}
/* --- enganches --- */
const _renderAppSU=renderApp;
renderApp=function(){_renderAppSU();if(curView==='portfolio')renderSuPort()};
const _renderAssetSU=renderAsset;
renderAsset=function(S){
 _renderAssetSU(S);
 const t=curAsset,el=document.getElementById('assetBody');if(!t||!el)return;
 const head=el.querySelector('.ahead');if(!head)return;
 suEnsure(t);const d=SU.data[t];
 head.insertAdjacentHTML('afterend',d?suTabbed(d):suWait(t));
 const root=el.querySelector('#suRoot');
 if(root&&(SU.tab[t]||'general')!=='general')for(let n=root.nextElementSibling;n;n=n.nextElementSibling)n.style.display='none';
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-su]');if(!b)return;
 const a=b.dataset.su;
 if(a==='sort'){SU.sort=SU.sort.k===b.dataset.k?{k:b.dataset.k,d:-SU.sort.d}:{k:b.dataset.k,d:b.dataset.k==='name'||b.dataset.k==='seg'?1:-1};scheduleApp()}
 else if(a==='pg'){const t=b.dataset.t;SU.page[t]=Math.max(0,(SU.page[t]||0)+Number(b.dataset.d));scheduleApp()}
});
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-su="rows"]');if(!b)return;SU.rows[b.dataset.t]=Number(b.value)||10;SU.page[b.dataset.t]=0;scheduleApp()});
