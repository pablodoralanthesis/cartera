/* ===== Fichas estilo Stock Unlock: métricas de cada activo en Cartera y en la página del activo =====
   Datos: data/stockunlock.json (lo genera GitHub cada 12 h con src/stockunlock.js) y, para cualquier otro
   ticker, la API de Stock Unlock a través del mismo proxy CORS que Yahoo. Normalización en su-core.js. */
const SU={data:{},state:{},fileState:'idle',updated:null,sort:{k:'score',d:-1},page:{},rows:{},busy:{}};
const SU_PAL=['#6366f1','#22c55e','#06b6d4','#f59e0b','#ec4899','#a855f7','#14b8a6','#ef4444','#84cc16','#64748b'];
const suSym=c=>({USD:'$',EUR:'€',GBP:'£',JPY:'¥',CNY:'¥',KRW:'₩',INR:'₹'}[String(c||'').toUpperCase()]||String(c||''));
const suF=(v,d=2)=>v==null?'—':fmt(v,d);
const suP=(v,d=2)=>v==null?'—':fmt(v,d)+' %';
const suS=(v,d=2)=>v==null?'—':(v>=0?'+':'')+fmt(v,d)+' %';
const SUFX={usd:{EUR:0,GBP:1.27,TWD:0.0305,JPY:0.0066,CHF:1.12,HKD:0.128,CNY:0.138,CAD:0.72,AUD:0.65,KRW:0.00072,INR:0.012,SEK:0.095,DKK:0.15,NOK:0.093}};
const suRate=c=>{c=String(c||'USD');if(c==='USD'||c==='')return 1;if(c==='GBp'||c==='GBX')return suRate('GBP')/100;if(c==='EUR')return fxRate();const k=fxExtra[c];if(k>0)return k*fxRate();return SUFX.usd[c]||1};
fetch(DATA_URL+'fx.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.usd){Object.assign(SUFX.usd,j.usd);renderPriceSummary();simulate()}}).catch(()=>{});
const suCv=(v,c)=>v==null?v:v*suRate(c);
function suBig(v,c){
 if(v==null)return '—';if(c)v=suCv(v,c);const a=Math.abs(v);
 return (a>=1e12?fmt(v/1e12,2)+' B':a>=1e9?fmt(v/1e9,2)+(LANG==='en'&&!c?' B':' mil M'):a>=1e6?fmt(v/1e6,2)+' M':a>=1e3?fmt(v/1e3,1)+' k':fmt(v,2))+(c?' $':'');
}
const suPrice=(v,c)=>v==null?'—':fmt(c?suCv(v,c):v,2)+(c?' $':'');
const suDate=s=>{if(!s)return '—';const d=new Date(s.length<=5?'2000-'+s:s);return isNaN(d)?esc(s):d.toLocaleDateString('es-ES',s.length<=5?{day:'numeric',month:'short'}:{day:'numeric',month:'short',year:'numeric'})};
const suBand=s=>s==null?'':s>=4.5?'a':s>=3.5?'b':s>=2.5?'c':s>=1.5?'d':'e';
const suLab=s=>s==null?'Sin puntuación':s>=4.5?'Muy buena':s>=3.5?'Buena':s>=2.5?'Media':s>=1.5?'Mala':'Muy mala';
const suBadge=s=>s==null?'<span class="su-score">—</span>':`<span class="su-score s${suBand(s)}" title="Puntuación global de Stock Unlock (de 1 a 5): ${suLab(s)}">${fmt(s,2)}<small>/5</small></span>`;
const SUH={
 aum:'Patrimonio gestionado: el dinero total que tiene el fondo. Más grande suele significar más liquidez y menos riesgo de cierre.',
 nav:'Valor liquidativo por participación: lo que valen sus activos divididos entre las participaciones.',
 ter:'Gastos corrientes anuales que cobra el fondo. Cuanto más bajo, mejor: se descuentan de tu rentabilidad cada año.',
 pe:'Precio/Beneficio: cuántos años de beneficios pagas por la acción (o la media de las empresas del ETF).',
 pb:'Precio/Valor contable: cuánto pagas por cada dólar de patrimonio de la empresa.',
 yield:'Dividendos de los últimos 12 meses entre el precio. Los ETF de acumulación reinvierten y muestran 0 %.',
 mcap:'Capitalización: valor total de la empresa en bolsa (precio × acciones).',
 eps:'Beneficio por acción de los últimos 12 meses.',fpe:'PER calculado con el beneficio que esperan los analistas.',
 peg:'PER dividido entre el crecimiento esperado del beneficio. Por debajo de 1 suele considerarse barato respecto al crecimiento.',
 ps:'Precio/Ventas: cuánto pagas por cada dólar de ingresos.',pfcf:'Precio/Flujo de caja libre.',
 fcfy:'Flujo de caja libre entre capitalización: el «dividendo potencial» que genera la empresa.',
 ey:'Beneficio por acción entre precio (inverso del PER).',
 payout:'Porcentaje del beneficio que se reparte como dividendo.',fcfpay:'Porcentaje del flujo de caja libre que se reparte como dividendo.',
 roe:'Rentabilidad sobre recursos propios: beneficio entre patrimonio.',roic:'Rentabilidad sobre el capital invertido (deuda + recursos propios).',
 cr:'Activo corriente entre pasivo corriente. Por encima de 1 puede pagar sus deudas a corto plazo.',de:'Deuda total entre recursos propios.'
};
const SU_SEC={'Information Technology':'Tecnología','Financials':'Finanzas','Industrials':'Industriales','Health Care':'Salud','Consumer Discretionary':'Consumo discrecional','Communication Services':'Comunicaciones','Consumer Staples':'Consumo básico','Energy':'Energía','Materials':'Materiales','Utilities':'Servicios públicos','Real Estate':'Inmobiliario'};
const SU_GR={Excellent:'Excelente',Good:'Buena',Average:'Media',Poor:'Mala','Very Poor':'Muy mala'};
const suSec=n=>LANG==='en'?n:SU_SEC[n]||n;
// Países: nombres distintos para el mismo país y su nombre en español (también los usa el mapa de lab.html).
const SU_ALIAS={'United States':'United States of America',US:'United States of America',USA:'United States of America',UK:'United Kingdom','United Kingdom of Great Britain and Northern Ireland':'United Kingdom',Korea:'South Korea','Czech Republic':'Czechia','Korea (South)':'South Korea','Korea, Republic of':'South Korea',TW:'Taiwan',FR:'France',DE:'Germany',CN:'China',JP:'Japan'},SU_PAIS={'United States of America':'Estados Unidos','United Kingdom':'Reino Unido',Germany:'Alemania',France:'Francia',Japan:'Japón','South Korea':'Corea del Sur',Taiwan:'Taiwán',Spain:'España',Switzerland:'Suiza',Netherlands:'Países Bajos',Canada:'Canadá',Italy:'Italia',Sweden:'Suecia',Brazil:'Brasil',Denmark:'Dinamarca',Singapore:'Singapur',Finland:'Finlandia','South Africa':'Sudáfrica',Belgium:'Bélgica',Mexico:'México',Ireland:'Irlanda',Norway:'Noruega',Poland:'Polonia',Malaysia:'Malasia',Thailand:'Tailandia',Greece:'Grecia',Turkey:'Turquía','New Zealand':'Nueva Zelanda',Hungary:'Hungría',Peru:'Perú',Philippines:'Filipinas',Czechia:'Chequia','Hong Kong':'Hong Kong',Austria:'Austria'};
const suPais=n=>{if(!n)return '—';if(/^[A-Z]{2}$/.test(n))try{return new Intl.DisplayNames([LANG],{type:'region'}).of(n)}catch(e){return n}n=SU_ALIAS[n]||n;return LANG==='en'?n.replace(' of America',''):SU_PAIS[n]||n};
const SU_SEG={'Large Cap':'Grandes empresas','Mid Cap':'Empresas medianas','Small Cap':'Empresas pequeñas','Total Market':'Todo el mercado','Broad Market':'Todo el mercado',Gold:'Oro',Silver:'Plata','Precious Metals':'Metales preciosos'};
const suSeg=n=>LANG==='en'?n:SU_SEG[n]||n;
// Acciones ordinarias que hay en cada ADR: Stock Unlock da los datos por acción de Taiwán y el panel enseña el ADR.
const SU_ADR={TSM:5};
// Deja los datos por acción en la misma unidad que el precio del panel (ficha del listado).
const suPorAdr=(t,d)=>{const k=SU_ADR[t],s=d.stock;if(k&&s&&!s.adr){['eps','divRate','hi52','lo52','lp'].forEach(f=>{if(s[f]!=null)s[f]*=k});s.adr=k}return d};
// Lo mismo con el detalle, y quita el primer punto ficticio (6,9 % / 4,2) con que Stock Unlock rellena el tramo bloqueado.
const suPorAdrDet=(t,D)=>{
 const k=SU_ADR[t],v=D.div;if(v){if(v.yld?.[0]?.[1]===6.9)v.yld.shift();if(v.dps?.[0]?.[1]===4.2)v.dps.shift()}
 if(!k||D.adr)return D;D.adr=k;
 if(v){v.pay.forEach(p=>p[2]*=k);v.dps.forEach(p=>p[1]*=k);if(v.cur?.rate)v.cur.rate*=k}
 for(const f of ['eps','dps'])(D.an?.est?.[f]||[]).forEach(x=>[1,2,3,5].forEach(i=>{if(x[i]!=null)x[i]*=k}));
 Object.values(D.fin?.sec||{}).flat().forEach(r=>{const m=SU_PS.test(r[0])?k:/SharesOutstanding$/.test(r[0])?1/k:1;if(m!==1)[5,6,7].forEach(i=>r[i].forEach(x=>{if(x[1]!=null)x[1]*=m}))});
 // El dividendo por acción de las cuentas ya viene en otra unidad: se rehace con lo pagado entre las acciones (ADR).
 const R=Object.values(D.fin?.sec||{}).flat(),pd=R.find(r=>r[0]==='dividendsPaid'),sh=R.find(r=>r[0]==='dilutedAverageSharesOutstanding');
 if(pd&&sh)R.filter(r=>r[0]==='dividendPerShare').forEach(r=>[5,6,7].forEach(i=>r[i].forEach(x=>{const a=pd[i].find(y=>y[0]===x[0]),b=sh[i].find(y=>y[0]===x[0]);x[1]=a&&b&&b[1]>0?Math.abs(a[1])*1e3/b[1]:null})));
 return D};
// Oro y plata: el fondo guarda metal, no empresas. No tienen PER, dividendos ni puntuación.
const suMetal=d=>d.k==='etf'&&/^(Gold|Silver|Precious Metals)$/.test(d.etf.segment||'');
const SU_PS=/^dilutedEps|PerShare$/;
// Ancho real de una tarjeta de la ficha (entera o media): así el texto de los gráficos no se encoge al escalar el SVG.
const suCw=half=>{const w=document.getElementById('assetBody').clientWidth||1100;return Math.max(260,Math.round(half&&innerWidth>=960?(w-16)/2-48:w-(innerWidth<=640?48:48)))};
const suM=(l,v,h)=>`<div class="su-m"><span>${l}${h?helpIcon(SUH[h]||h):''}</span><b>${v}</b></div>`;
/* --- carga: archivo de GitHub primero, API en vivo (vía proxy) para el resto --- */
/* Traducciones al español de textos de Stock Unlock (descripciones y avisos): archivo de GitHub, caché del navegador y, si falta, traducción en vivo */
const SU_TR={file:{},busy:{},ls:(()=>{try{return JSON.parse(localStorage.getItem('carteraTr')||'{}')}catch(e){return {}}})()};
fetch(DATA_URL+'desc-es.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j){SU_TR.file=j;scheduleApp()}}).catch(()=>{});
function suTr(t){
 if(!t||LANG==='en')return t;const k=suHash(t),v=SU_TR.file[k]||SU_TR.ls[k];if(v)return v;
 if(!SU_TR.busy[k]){SU_TR.busy[k]=1;suGtx(t).then(o=>{if(o){SU_TR.ls[k]=o;try{localStorage.setItem('carteraTr',JSON.stringify(SU_TR.ls))}catch(e){}scheduleApp()}})}
 return t;
}
let suFile=null;
const suLoadFile=()=>suFile||(suFile=suReadFile());
async function suReadFile(){
 SU.fileState='loading';
 try{const r=await fetch(DATA_URL+'stockunlock.json',{cache:'no-cache'});if(!r.ok)throw 0;const j=await r.json();Object.keys(j.items||{}).forEach(t=>{if(!SU.data[t])SU.data[t]=suPorAdr(t,j.items[t])});SU.updated=j.updated;SU.fileState='ok'}
 catch(e){SU.fileState='fail';suFile=null}   // así el siguiente intento vuelve a descargarlo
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
 if(!t||SU.data[t]||SU.busy[t]||SU.state[t]==='fail')return;SU.busy[t]=1;SU.state[t]='loading';
 const to=setTimeout(()=>{if(SU.busy[t]&&!SU.data[t]){SU.state[t]='fail';scheduleApp()}},12000);   // si tarda demasiado, se enseña la vista de respaldo en vez de esperar sin fin
 try{await suLoadFile();if(!SU.data[t]){const d=await suLive(t);if(d)SU.data[t]=suPorAdr(t,d)}}catch(e){}
 clearTimeout(to);SU.state[t]=SU.data[t]?'ok':'fail';SU.busy[t]=0;scheduleApp();
}
/* --- gráficos --- */
function suDonut(items){
 const L=items.filter(x=>x[1]>0),top=L.slice(0,9),rest=100-top.reduce((s,x)=>s+x[1],0);if(rest>0.05)top.push(['Otros',rest]);
 const R=64,C=2*Math.PI*R;let off=0;
 const arcs=top.map((x,i)=>{const len=Math.max(0,x[1]/100*C),s=`<circle cx="80" cy="80" r="${R}" fill="none" stroke="${SU_PAL[i%SU_PAL.length]}" stroke-width="24" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 80 80)"><title>${esc(x[0])}: ${fmt(x[1],2)} %</title></circle>`;off+=len;return s}).join('');
 return `<div class="su-donut"><svg viewBox="0 0 160 160" role="img" aria-label="Reparto">${arcs}</svg><ul>${top.map((x,i)=>`<li><i style="background:${SU_PAL[i%SU_PAL.length]}"></i><span>${esc(x[0])}</span><b>${fmt(x[1],2)} %</b></li>`).join('')}</ul></div>`;
}
function suBars(f,half){
 const yrs=(f.rev.length?f.rev:f.ni).map(x=>x[0]);if(!yrs.length)return '';
 const S=[['Ingresos',f.rev,'#10b981'],['Beneficio',f.ni,'#6366f1'],['Flujo de caja libre',f.fcf,'#f87171']],val=(a,y)=>{const r=a.find(x=>x[0]===y);return r?r[1]:null};
 const mx=Math.max(...S.flatMap(s=>s[1].map(x=>x[1])),1),W=suCw(half),H=230,pl=84,pb=24,gw=(W-pl)/yrs.length,bw=Math.min(34,gw/4);
 let g='';[0,.5,1].forEach(k=>{const y=H-pb-k*(H-pb-14);g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--bd)"/><text x="${pl-6}" y="${y+3}" text-anchor="end" font-size="11" fill="var(--mu)">${k?suBig(mx*k,f.ccy).replace(/,\d+/,''):'0'}</text>`});
 yrs.forEach((y,i)=>{const cx=pl+gw*i+gw/2;S.forEach((s,j)=>{const v=val(s[1],y);if(v==null)return;const h=Math.max(0,v/mx*(H-pb-14)),x=cx+(j-1)*(bw+3)-bw/2;g+=`<rect x="${x.toFixed(1)}" y="${(H-pb-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${s[2]}"><title>${s[0]} ${esc(y)}: ${suBig(v,f.ccy)}</title></rect>`});g+=`<text x="${cx}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mu)">${esc(y)}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ingresos, beneficio y flujo de caja por año" class="su-bars">${g}</svg><div class="su-leg">${S.map(s=>`<span><i style="background:${s[2]}"></i>${s[0]}</span>`).join('')}</div>`;
}
/* --- bloques de la ficha --- */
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
 ${H.slice(pg*rows,pg*rows+rows).map(h=>`<tr${h[0]?` data-go="#/t/${encodeURIComponent(h[0])}" style="cursor:pointer"`:''}><td>${h[0]?`<a href="${goT(h[0])}"><b>${esc(h[0])}</b></a>`:'—'}</td><td>${esc(h[1])}</td><td>${suBadge(h[2])}</td><td>${suP(h[3])}</td><td>${h[4]==null?'—':fmt(h[4],0)+' $'}</td><td>${h[5]==null?'—':fmt(h[5],0)}</td></tr>`).join('')}</table></div>
 <div class="su-pg"><button type="button" class="chip" data-su="pg" data-t="${esc(d.t)}" data-d="-1"${pg?'':' disabled'}>Anterior</button><span class="muted">Página ${pg+1} de ${pages}</span><button type="button" class="chip" data-su="pg" data-t="${esc(d.t)}" data-d="1"${pg<pages-1?'':' disabled'}>Siguiente</button>
 <label class="muted">Filas <select data-su="rows" data-t="${esc(d.t)}">${[10,25,50,100].map(n=>`<option${n===rows?' selected':''}>${n}</option>`).join('')}</select></label></div></div>`;
}
function suAnalyst(s,price){
 const a=s.an;if(!a)return '';const cur=price>0?price:a.cur,vs=v=>cur>0&&v!=null?` <span class="${v>=cur?'g':'r'}">${suS((v/cur-1)*100,1)}</span>`:'';
 const T=a.tr,tot=T?T.reduce((x,y)=>x+y,0):0,names=['Compra fuerte','Compra','Mantener','Venta','Venta fuerte'],cols=['#15803d','#4ade80','#f59e0b','#f97316','#ef4444'];
 return `<div class="card"><div class="su-ph"><h3>Objetivos y recomendaciones</h3><span class="muted">A 1 año${a.date?', hasta '+suDate(a.date):''}</span></div>
 <div class="su-mg one">${suM('Precio actual',suPrice(cur,a.ccy))}${suM('Objetivo alto',suPrice(a.hi,a.ccy)+vs(a.hi))}${suM('Objetivo medio',suPrice(a.mean,a.ccy)+vs(a.mean))}${suM('Objetivo bajo',suPrice(a.lo,a.ccy)+vs(a.lo))}</div>
 ${tot?`<div class="lbl" style="margin:14px 0 8px">Recomendaciones de ${tot} analistas</div><div class="su-stack">${T.map((n,i)=>n?`<i style="width:${n/tot*100}%;background:${cols[i]}" title="${names[i]}: ${n}"></i>`:'').join('')}</div>
 <ul class="su-rl">${T.map((n,i)=>`<li><i style="background:${cols[i]}"></i><span>${names[i]}</span><b>${n}</b><span class="muted">${fmt(n/tot*100,0)} %</span></li>`).join('')}</ul>`:''}</div>`;
}
function suPeers(s){
 const P=s.peers.filter(p=>p[0]!==s.primary);if(!P.length)return '';
 return `<div class="card"><div class="su-ph"><h3>Competidores</h3></div><div class="su-peers">${P.map(p=>`<a href="#/t/${encodeURIComponent(p[0])}"><b>${esc(p[0])}</b><span>${esc(suInd(p[1]))}</span><em>${p[2]==null?'—':suPrice(p[2],p[3])}</em><small class="${(p[4]||0)>=0?'g':'r'}">${suS(p[4])}</small>${p[5]!=null?suBadge(p[5]):''}</a>`).join('')}</div></div>`;
}
const suWait=t=>`<div class="card su-wrap"><p class="muted" style="margin:0">${SU.state[t]==='fail'?'No hay ficha de Stock Unlock para '+esc(t)+' (o no se pudo cargar).':'Cargando métricas de Stock Unlock…'}</p></div>`;
/* --- Cartera: tabla comparativa con las métricas de todos tus activos --- */
const SU_COLS=[
 ['name','Activo',d=>d.t,0],['score','Puntuación',d=>d.score,1],['px','Precio',d=>suCv(suCurPx(d),d.price.ccy),1],['day','1 día',d=>suCurPct(d),1],['w','Peso',d=>SU.w[d.t],1],
 ['ter','Coste anual (TER)',d=>d.k==='etf'?d.etf.ter:null,1],['dy','Dividendo',d=>(d.k==='etf'?d.etf.yield:d.stock.divYield)||null,1],['pe','PER',d=>d.k==='etf'?d.etf.pe:d.stock.pe,1],['pb','P/B',d=>d.k==='etf'?d.etf.pb:d.stock.pb,1],
 ['size','Tamaño',d=>d.k==='etf'?suCv(d.etf.aum,d.etf.aumCcy):d.stock.mcapUsd||suCv(d.stock.mcap,d.stock.mcapCcy),1],['seg','Segmento / sector',d=>(d.k==='etf'?suSeg(d.etf.segment):suSec(d.stock.sector))||null,0]
];
function renderSuPort(){
 const host=document.getElementById('suPort');if(!host)return;
 const L=D.assets.map(a=>a.t);L.forEach(suEnsure);
 const S=allStats(),fc=fundCost(S);SU.w={};S.L.forEach(x=>{if(x.v>0)SU.w[x.a.t]=x.w});
 const rows=L.map(t=>SU.data[t]).filter(Boolean),bad=L.filter(t=>!SU.data[t]&&SU.state[t]==='fail').length,wait=L.length-rows.length-bad;
 const col=SU_COLS.find(c=>c[0]===SU.sort.k)||SU_COLS[1],s=SU.sort.d;
 rows.sort((a,b)=>{const x=col[2](a),y=col[2](b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (typeof x==='string'?x.localeCompare(y):x-y)*s});
 const th=SU_COLS.map(c=>`<th aria-sort="${c[0]===SU.sort.k?(s>0?'ascending':'descending'):'none'}"><button type="button" class="thb" data-su="sort" data-k="${c[0]}">${c[1]} <span>${c[0]===SU.sort.k?(s>0?'▲':'▼'):'↕'}</span></button></th>`).join('');
 const tr=rows.map(d=>{const e=d.k==='etf',x=e?d.etf:d.stock;return `<tr data-go="#/t/${encodeURIComponent(d.t)}" style="cursor:pointer"><td><a href="${goT(d.t)}"><b>${esc(d.t)}</b></a><br><span class="muted">${esc(d.name)}</span></td><td>${suBadge(d.score)}${d.warn&&d.warn.n?` <span class="su-warn sm" title="Avisos de Stock Unlock: ${d.warn.n}">⚠ ${d.warn.n}</span>`:''}</td><td>${suPrice(suCurPx(d),d.price.ccy)}</td><td class="${(suCurPct(d)||0)>=0?'g':'r'}">${suS(suCurPct(d))}</td>
  <td>${SU.w[d.t]?pct(SU.w[d.t]):'—'}</td><td>${e&&x.ter!=null?pct(x.ter):'—'}</td><td>${(e?x.yield:x.divYield)?suP(e?x.yield:x.divYield):'—'}</td><td>${suF(e?x.pe:x.pe)}</td><td>${suF(x.pb)}</td>
  <td>${e?suBig(x.aum,x.aumCcy):suBig(x.mcapUsd||x.mcap,x.mcapUsd?'USD':x.mcapCcy)}</td><td>${esc((e?suSeg(x.segment):suSec(x.sector))||'—')}</td></tr>`}).join('');
 host.innerHTML=`<div class="card"${wait?` style="min-height:${L.length*62+130}px"`:''}><div class="su-ph"><h3>Métricas de tus activos</h3><span class="muted">${rows.length} de ${L.length}${wait?' · cargando '+wait+'…':''}${bad?' · '+bad+' sin ficha':''}${SU.updated?' · Stock Unlock, '+new Date(SU.updated).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}</span></div>
 ${rows.length?`<div class="sc"><table class="su-t"><tr>${th}</tr>${tr}</table></div>${fc?`<p class="muted dsub">Coste medio de tu cartera: ${pct(fc.p)} al año. Las acciones no tienen comisión de gestión.</p>`:''}<p class="muted dsub">Pulsa un activo para ver su ficha completa: perfil, puntuación, composición y posiciones principales.</p>`:'<p class="muted">Cargando métricas…</p>'}</div>`;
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
 if(d){const s=el.querySelector('.su-act');head.querySelectorAll('.tagp,.chip').forEach(b=>s.appendChild(b));head.style.display='none'}   // un solo encabezado: el de la ficha
 if(d){const r=el.querySelector('#suRoot');if(r)r.classList.add('su-only')}   // acciones y ETF: solo la ficha de Stock Unlock, sin la vista antigua debajo
 if(!d&&SU.state[t]!=='fail'){const w=head.nextElementSibling;if(w)for(let n=w.nextElementSibling;n;n=n.nextElementSibling)n.style.display='none'}   // cargando: solo cabecera y aviso, sin la vista antigua debajo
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
