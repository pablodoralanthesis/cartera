/* ===== Inicio: rentabilidad acumulada frente a los índices y tarjetas «Última sesión» y «Rentabilidad del año» ===== */
const EVO_COL=['var(--ac)','#d97706','#0d9488'];
// Mismos meses que Edición diaria → Rentabilidad: desde MR_FROM y solo los que tienen dato en todas las series.
function evoSeries(){
 const I=remIdx&&remIdx.m||{},S=[{n:'Tú',m:MR_ETORO.m}].concat(Object.keys(I).filter(s=>s!=='EURUSD=X').map(s=>({n:remIdx.names&&remIdx.names[s]||s,m:I[s]})));
 const ks=Object.keys(MR_ETORO.m).sort().flatMap(y=>MR_ETORO.m[y].map((v,i)=>v==null?null:[+y,i])).filter(Boolean).filter(([y,i])=>y*100+i>=MR_FROM&&S.every(s=>s.m[y]&&s.m[y][i]!=null));
 return {ks,S:S.map(s=>{let a=1;return {n:s.n,v:[0].concat(ks.map(([y,i])=>((a*=1+s.m[y][i]/100)-1)*100))}})};
}
// Gráfico de líneas común (Inicio, Cartera → Rentabilidad y Proyección). o: {S:[{n,v,c,b}], lab(i), fy(v), ft(v), from, H, aria}.
const niceStep=raw=>{const m=10**Math.floor(Math.log10(raw));return [1,2,5,10].find(k=>k*m>=raw*.999)*m};
function axChart(box,o){
 const W=box.clientWidth;if(!W)return;
 const S=o.S,H=o.H||260,all=S.flatMap(s=>s.v),lo=Math.min(...all),hi=Math.max(...all),st=niceStep((hi-lo||1)/5),mn=Math.floor(lo/st)*st,mx=Math.ceil(hi/st)*st,n=S[0].v.length-1,f=o.from||0;
 const T=[];for(let v=mn;v<=mx+st/9;v+=st)T.push(v);
 const l=14+7*Math.max(...T.map(v=>o.fy(v).length)),r=10,t=10,b=26,X=i=>l+i/n*(W-l-r),Y=v=>t+(mx-v)/(mx-mn)*(H-t-b);
 let g=T.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<st/9?'var(--mu)':'var(--bd)'}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${o.fy(v)}</text>`).join('');
 const q=Math.min(W<500?3:6,n);for(let j=0;j<q;j++){const i=Math.round(f+j*(n-f)/(q-1||1));g+=`<text x="${X(i)}" y="${H-6}" text-anchor="${j===q-1?'end':'middle'}">${o.lab(i)}</text>`}
 box.innerHTML=`${S.length>1?`<div class="su-leg">${S.map(s=>`<span><i style="background:${s.c}"></i><span>${esc(s.n)}</span>${s.b?`<b>${s.b}</b>`:''}${s.h?helpIcon(s.h):''}</span>`).join('')}</div>`:''}
 <div class="su-chbox axbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria}" font-size="11.5" fill="var(--mu)">${g}${S.map(s=>`<path d="${s.v.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).reverse().join('')}<g class="axx" visibility="hidden"><line y1="${t}" y2="${H-b}" stroke="var(--mu)"/>${S.map(s=>`<circle r="4.5" fill="${s.c}" stroke="var(--card)" stroke-width="2"/>`).join('')}</g></svg><div class="su-tip" hidden></div></div>`;
 box.querySelector('.axbox')._ax={o,X,Y,W,l,r,n};
}
let milestoneTimer;
function axHover(e){
 const hit=e.target.closest?.('#keyDates button[data-year-index]');
 const box=hit?document.querySelector('#projection .axbox'):e.target.closest?.('.axbox');
 clearTimeout(milestoneTimer);
 if(hit)milestoneTimer=setTimeout(()=>axHover({target:document}),3000);
 document.querySelectorAll('.axbox').forEach(k=>{if(k!==box){k.querySelector('.axx').setAttribute('visibility','hidden');k.querySelector('.su-tip').hidden=true}});
 if(!box||!box._ax)return;
 const c=box._ax,o=c.o,x=box.querySelector('.axx'),tip=box.querySelector('.su-tip'),R=box.querySelector('svg').getBoundingClientRect(),u=(e.clientX-R.left)/R.width*c.W,i=hit?Number(hit.dataset.yearIndex):c.ix?c.ix(u):Math.max(0,Math.min(c.n,Math.round((u-c.l)/(c.W-c.l-c.r)*c.n))),px=c.X(i);
 const ln=x.querySelector('line');ln.setAttribute('x1',px);ln.setAttribute('x2',px);x.querySelectorAll('circle').forEach((q,k)=>{q.setAttribute('cx',px);q.setAttribute('cy',c.Y(o.S[k].v[i]))});x.setAttribute('visibility','visible');
 tip.innerHTML=o.tip?o.tip(i):`<b>${o.lab(i)}</b>`+o.S.map(s=>`<div><span style="color:${s.c}">●</span> <span>${esc(s.n)}</span> <b>${o.ft(s.v[i])}</b></div>`).join('');tip.hidden=false;
 tip.style.top='8px';tip.style.left=Math.max(0,px+12+tip.offsetWidth>c.W?px-12-tip.offsetWidth:px+12)+'px';
}
const keyDatesBox=document.getElementById('keyDates');
for(const event of ['focusin','click','pointerover'])keyDatesBox.addEventListener(event,axHover);
for(const event of ['focusout','pointerleave'])keyDatesBox.addEventListener(event,e=>{
 if(e.pointerType!=='touch')axHover({target:document});
});
document.addEventListener('pointermove',axHover);document.addEventListener('pointerdown',axHover);
const chartMain=document.querySelector('main');
let axW=chartMain.clientWidth,chartTimer;
function resizeCharts(){
 if(chartMain.clientWidth===axW)return;
 axW=chartMain.clientWidth;if(curView==='dashboard')renderEvo();else if(curView==='proyeccion')simulate();else if(curView==='extracto')renderMonthly();else if(curView==='asset')scheduleApp()}
if(window.ResizeObserver)new ResizeObserver(()=>{clearTimeout(chartTimer);chartTimer=setTimeout(resizeCharts,90)}).observe(chartMain);
else window.addEventListener('resize',resizeCharts);
function renderEvo(){
 const box=document.getElementById('evo');if(!box||!box.clientWidth)return;
 if(!dataReady){box.innerHTML='<p class="muted">Cargando rentabilidad…</p>';return}
 const {ks,S}=evoSeries(),n=ks.length;if(n<2){box.innerHTML='<p class="muted">Todavía no hay meses suficientes para dibujar el gráfico.</p>';return}
 const lab=i=>i?MR_MON[ks[i-1][1]].toLowerCase()+' '+ks[i-1][0]:'Inicio';
 axChart(box,{H:Math.round(Math.max(260,Math.min(520,box.clientWidth*.34))),S:S.map((s,k)=>({n:s.n,v:s.v,c:EVO_COL[k],b:sp2(s.v[n]),h:k?'':'Cómo han ido tus inversiones mes a mes, sin importar cuánto dinero tenías en cada momento. Sirve para compararte con el mercado. Lo que has ganado sobre lo que has puesto está arriba, en «Ganancia».'})),lab,from:1,fy:v=>fmt(v,0)+' %',ft:sp2,aria:'Rentabilidad acumulada de tu cartera y de los índices'});
 box.insertAdjacentHTML('beforeend',`<p class="muted" style="font-size:12px;margin:6px 0 0">Acumulado desde ${lab(1)}, el primer mes completo con dinero invertido, en dólares. Tu rentabilidad es la oficial de eToro al ${MR_ETORO.asOf.split('-').reverse().join('/')}, sin contar aportaciones; la de los índices incluye dividendos.</p>`);
}
// Última sesión en euros. Solo cuenta precios de Yahoo (mtime; el de eToro no trae la variación) y activos con sesión ese mismo día.
function dayStats(){
 const own=allStats().L.filter(x=>x.v>0),C=own.filter(x=>x.day!=null&&x.q.mtime>0),last=C.length?moodDk(Math.max(...C.map(x=>x.q.mtime))):'',L=C.filter(x=>moodDk(x.q.mtime)===last),base=L.reduce((s,x)=>s+x.v/(1+x.day/100),0);
 return {own,L,base,ch:L.reduce((s,x)=>s+x.v,0)-base,last,today:last===moodDk(Date.now()/1000)};
}
function kpiExtra(){
 const {own,L,base,ch,last,today}=dayStats();
 const y=Object.keys(MR_ETORO.yr).sort().pop(),yr=dataReady?MR_ETORO.yr[y]:null,c=v=>v>=0?'g':'r';
 return `<div class="metric"><span class="muted"><span>${today?'Variación de hoy':'Última sesión'}</span>${helpIcon('Lo que ha cambiado el valor de tus posiciones desde el cierre anterior de cada activo, según Yahoo Finance. No incluye el movimiento del euro frente al dólar.')}</span>${L.length?`<b class="${c(ch)}">${sgn(ch)}${peur(ch)}</b><small class="muted"><span class="${c(ch)}">${sgn(ch)}${pct(ch/base*100)}</span> · <span>al ${last.split('-').reverse().join('/')}</span>${L.length<own.length?` · <span>${L.length} de ${own.length} activos</span>`:''}</small>`:'<b>—</b><small class="wmsg">Sin datos de Yahoo Finance</small>'}</div>
 <div class="metric"><span class="muted"><span>Rentabilidad ${y}</span>${helpIcon('Rentabilidad oficial de tu cuenta en eToro en lo que va de año, sin contar aportaciones.')}</span>${yr==null?'<b>—</b>':`<b class="${c(yr)}">${sgn(yr)}${pct(yr)}</b><small class="muted"><span>en dólares</span> · <span>eToro, al ${MR_ETORO.asOf.split('-').reverse().join('/')}</span></small>`}</div>`;
}
// Línea de estado: de cuándo son los precios que se ven.
function statusLine(L){
 const yahoo=L.some(x=>x.q.fresh||x.q.mtime>0),ts=yahoo&&savedPx?savedPx.ts:realPos?Date.parse(realPos.updated):0;if(!ts)return '<span>Precios de referencia, sin conexión</span>';
 const m=Math.floor((Date.now()-ts)/6e4),a=m<1?'ahora mismo':'hace '+(m<60?m+' min':m<2880?Math.floor(m/60)+' h':Math.floor(m/1440)+' d');
 const part=yahoo&&savedPx&&savedPx.ok<D.assets.length,est=dataReady&&!realPos,off=!yahoo&&dataReady&&!document.getElementById('refreshPrices').disabled;
 return `<i class="dot${part||est||off?' w':''}"></i><span>Actualizado ${a}</span><span class="muted">${part?`Precios nuevos: ${savedPx.ok} de ${D.assets.length}`:yahoo?'Yahoo Finance':'precios de eToro'}</span>${est?'<span class="muted">posiciones estimadas</span>':''}`;
}
