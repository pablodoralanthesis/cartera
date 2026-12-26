/* ===== Inicio: rentabilidad acumulada frente a los índices y tarjetas «Última sesión» y «Rentabilidad del año» ===== */
let evoCur=null;
const EVO_COL=['var(--ac)','#d97706','#0d9488'];
// Mismos meses que «¿Le ganas al índice?»: se salta el primero, que fue parcial, y solo cuenta los que tienen dato en todas las series.
function evoSeries(){
 const I=remIdx&&remIdx.m||{},S=[{n:'Tú',m:MR_ETORO.m}].concat(Object.keys(I).filter(s=>s!=='EURUSD=X').map(s=>({n:remIdx.names&&remIdx.names[s]||s,m:I[s]})));
 const ks=Object.keys(MR_ETORO.m).sort().flatMap(y=>MR_ETORO.m[y].map((v,i)=>v==null?null:[+y,i])).filter(Boolean).slice(1).filter(([y,i])=>S.every(s=>s.m[y]&&s.m[y][i]!=null));
 return {ks,S:S.map(s=>{let a=1;return {n:s.n,v:[0].concat(ks.map(([y,i])=>((a*=1+s.m[y][i]/100)-1)*100))}})};
}
function renderEvo(){
 const box=document.getElementById('evo');if(!box||!box.clientWidth)return;
 if(!dataReady){box.innerHTML='<p class="muted">Cargando rentabilidad…</p>';return}
 const {ks,S}=evoSeries();if(ks.length<2){box.innerHTML='<p class="muted">Todavía no hay meses suficientes para dibujar el gráfico.</p>';return}
 const W=box.clientWidth,H=260,l=46,r=10,t=10,b=26,all=S.flatMap(s=>s.v),lo=Math.min(...all),hi=Math.max(...all),st=[5,10,20,25,50,100,200,500].find(s=>(hi-lo)/s<=5)||1000,mn=Math.floor(lo/st)*st,mx=Math.ceil(hi/st)*st,n=ks.length;
 const X=i=>l+i/n*(W-l-r),Y=v=>t+(mx-v)/(mx-mn)*(H-t-b),lab=i=>i?MR_MON[ks[i-1][1]].toLowerCase()+' '+ks[i-1][0]:'Inicio';
 let g='';for(let v=mn;v<=mx;v+=st)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v?'var(--bd)':'var(--mu)'}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${fmt(v,0)} %</text>`;
 const q=Math.min(W<500?3:6,n);for(let j=1;j<=q;j++){const i=Math.round(1+(j-1)*(n-1)/(q-1));g+=`<text x="${X(i)}" y="${H-6}" text-anchor="${j===q?'end':'middle'}">${lab(i)}</text>`}
 evoCur={S,X,Y,W,l,r,n,lab};
 box.innerHTML=`<div class="su-leg">${S.map((s,k)=>`<span><i style="background:${EVO_COL[k]}"></i><span>${esc(s.n)}</span><b>${sgn(s.v[n])}${pct(s.v[n])}</b></span>`).join('')}</div>
 <div class="su-chbox"><svg id="evoSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rentabilidad acumulada de tu cartera y de los índices" font-size="11.5" fill="var(--mu)">${g}${S.map((s,k)=>[k,`<path d="${s.v.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}" fill="none" stroke="${EVO_COL[k]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`]).reverse().map(x=>x[1]).join('')}<g id="evoX" visibility="hidden"><line y1="${t}" y2="${H-b}" stroke="var(--mu)"/>${S.map((s,k)=>`<circle r="4.5" fill="${EVO_COL[k]}" stroke="var(--card)" stroke-width="2"/>`).join('')}</g><rect width="${W}" height="${H}" fill="transparent"/></svg><div id="evoTip" class="su-tip" hidden></div></div>
 <p class="muted" style="font-size:12px;margin:6px 0 0">Acumulado desde ${lab(1)}, en dólares. Tu rentabilidad es la oficial de eToro al ${MR_ETORO.asOf.split('-').reverse().join('/')}, sin contar aportaciones; la de los índices incluye dividendos.</p>`;
}
function evoHover(e){
 const svg=e.target.closest&&e.target.closest('#evoSvg'),x=document.getElementById('evoX'),tip=document.getElementById('evoTip');if(!x||!evoCur)return;
 if(!svg){x.setAttribute('visibility','hidden');tip.hidden=true;return}
 const c=evoCur,R=svg.getBoundingClientRect(),i=Math.max(0,Math.min(c.n,Math.round(((e.clientX-R.left)/R.width*c.W-c.l)/(c.W-c.l-c.r)*c.n))),px=c.X(i);
 const ln=x.querySelector('line');ln.setAttribute('x1',px);ln.setAttribute('x2',px);x.querySelectorAll('circle').forEach((o,k)=>{o.setAttribute('cx',px);o.setAttribute('cy',c.Y(c.S[k].v[i]))});x.setAttribute('visibility','visible');
 tip.innerHTML=`<b>${c.lab(i)}</b>`+c.S.map((s,k)=>`<div><span style="color:${EVO_COL[k]}">●</span> <span>${esc(s.n)}</span> <b>${sgn(s.v[i])}${pct(s.v[i])}</b></div>`).join('');tip.hidden=false;
 tip.style.top='8px';tip.style.left=(px+12+tip.offsetWidth>c.W?px-12-tip.offsetWidth:px+12)+'px';
}
document.addEventListener('pointermove',evoHover);document.addEventListener('pointerdown',evoHover);
window.addEventListener('resize',()=>{if(curView==='dashboard')renderEvo()});
// Última sesión en euros. Solo cuenta precios de Yahoo (mtime): el de eToro no trae la variación de la sesión.
function dayStats(){
 const own=allStats().L.filter(x=>x.v>0),L=own.filter(x=>x.day!=null&&x.q.mtime>0),base=L.reduce((s,x)=>s+x.v/(1+x.day/100),0),last=L.length?moodDk(Math.max(...L.map(x=>x.q.mtime))):'';
 return {own,L,base,ch:L.reduce((s,x)=>s+x.v,0)-base,last,today:last===moodDk(Date.now()/1000)};
}
function kpiExtra(){
 const {own,L,base,ch,last,today}=dayStats();
 const y=Object.keys(MR_ETORO.yr).sort().pop(),yr=dataReady?MR_ETORO.yr[y]:null,c=v=>v>=0?'g':'r';
 return `<div class="metric"><span class="muted"><span>${today?'Variación de hoy':'Última sesión'}</span>${helpIcon('Lo que ha cambiado el valor de tus posiciones desde el cierre anterior de cada activo, según Yahoo Finance. No incluye el movimiento del euro frente al dólar.')}</span>${L.length?`<b class="${c(ch)}">${sgn(ch)}${peur(ch)}</b><small class="muted"><span class="${c(ch)}">${sgn(ch)}${pct(ch/base*100)}</span> · ${L.length<own.length?`<span>${L.length} de ${own.length} activos</span>`:`<span>al ${last.split('-').reverse().join('/')}</span>`}</small>`:'<b>—</b><small class="muted">Sin datos de Yahoo Finance</small>'}</div>
 <div class="metric"><span class="muted"><span>Rentabilidad ${y}</span>${helpIcon('Rentabilidad oficial de tu cuenta en eToro en lo que va de año, sin contar aportaciones.')}</span>${yr==null?'<b>—</b>':`<b class="${c(yr)}">${sgn(yr)}${pct(yr)}</b><small class="muted">eToro, al ${MR_ETORO.asOf.split('-').reverse().join('/')}</small>`}</div>`;
}
// Línea de estado: de cuándo son los precios que se ven.
function statusLine(L){
 const yahoo=L.some(x=>x.q.fresh||x.q.mtime>0),ts=yahoo&&savedPx?savedPx.ts:realPos?Date.parse(realPos.updated):0;if(!ts)return '<span>Precios de referencia, sin conexión</span>';
 const m=Math.floor((Date.now()-ts)/6e4),a=m<1?'ahora mismo':'hace '+(m<60?m+' min':m<2880?Math.floor(m/60)+' h':Math.floor(m/1440)+' d');
 return `<i class="dot"></i><span>Actualizado ${a}</span><span class="muted">${yahoo?'Yahoo Finance':'precios de eToro'}</span>`;
}
