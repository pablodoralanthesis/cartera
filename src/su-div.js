/* ===== Pestaña Dividendos como Stock Unlock: datos actuales + rentabilidad histórica, dividendos por año, retornos totales y DRIP ===== */
SU.rr={};SU.spy=null;
const SU_RR=[['1y','1A',1],['3y','3A',3],['5y','5A',5],['10y','10A',10],['max','Máx.',0]];
function suSpy(){if(SU.spy!==null||typeof yahooRange!=='function')return;SU.spy='loading';yahooRange('SPY','max').then(h=>{SU.spy=h.times.map((t,i)=>[Math.floor(t/86400),h.closes[i]]);scheduleApp()}).catch(()=>{SU.spy=false})}
function suRetSeries(t,v,k){
 const H=SU.hist[t];if(!H)return null;let E=H.real0!=null?H.e.filter(x=>x[0]>=H.real0):H.e;if(E.length<3)return null;
 const last=E[E.length-1][0],yrs=(SU_RR.find(r=>r[0]===k)||[0,0,0])[2],a=yrs?last-Math.round(yrs*365.25):E[0][0];E=E.filter(x=>x[0]>=a);if(E.length<3)return null;
 const today=Math.floor(Date.now()/864e5),f0=p=>p[3]&&p[3]!==H.ccy?suRate(p[3])/suRate(H.ccy):1;
 let divs=v.pay.filter(p=>p[1]&&p[2]>0).map(p=>[Math.floor(Date.parse(p[1])/864e5),p[2]*f0(p)]).filter(d=>d[0]<=last).sort((x,y)=>x[0]-y[0]);
 // Si el dividendo está en otra divisa (p. ej. ADR de TSMC), se calibra con la rentabilidad por dividendo actual.
 const diff=v.pay.some(p=>p[3]&&p[3]!==H.ccy);
 if(diff&&v.cur&&v.cur.yield>0){const ttm=divs.filter(d=>d[0]>last-365).reduce((s,d)=>s+d[1],0),kk=ttm>0?(H.e[H.e.length-1][1]*v.cur.yield/100)/ttm:1;if(kk>0.05&&kk<50)divs=divs.map(d=>[d[0],d[1]*kk])}
 const p0=E[0][1];let sh=1,cash=0,di=divs.findIndex(d=>d[0]>E[0][0]);if(di<0)di=divs.length;
 const out=E.map((x,i)=>{if(i){while(di<divs.length&&divs[di][0]<=x[0]){cash+=divs[di][1];sh*=1+divs[di][1]/x[1];di++}}
  return [x[0],(x[1]/p0-1)*100,((x[1]+cash)/p0-1)*100,(sh*x[1]/p0-1)*100]});
 let spy=null;if(Array.isArray(SU.spy)){const S=SU.spy.filter(x=>x[0]>=E[0][0]&&x[0]<=last);if(S.length>2){const b=S[0][1];spy=S.map(x=>[x[0],(x[1]/b-1)*100])}}
 return {pts:out,spy,t0:E[0][0],t1:last};
}
function suDrawRet(t,v){
 const box=document.getElementById('suRet');if(!box)return;const k=SU.rr[t]||'5y',R=suRetSeries(t,v,k);
 if(!R){box.innerHTML=SU.hs[t]==='fail'?'<p class="muted">No hay historial de precios para calcular los retornos.</p>':'<p class="muted">Cargando historial de precios…</p>';return}
 const W=suCw(),Hh=W<500?280:400,pl=52,pr=14,pt=14,pb=30,nx=W<500?3:5,all=R.pts.flatMap(p=>[p[1],p[2],p[3]]).concat(R.spy?R.spy.map(p=>p[1]):[]);
 let mn=Math.min(...all,0),mx=Math.max(...all,0);const pd=(mx-mn)*.06;mn-=pd;mx+=pd;
 const sp=R.t1-R.t0||1,X=d=>pl+(d-R.t0)/sp*(W-pl-pr),Y=y=>pt+(1-(y-mn)/(mx-mn))*(Hh-pt-pb);
 let g='';for(let i=0;i<=4;i++){const y=mn+(mx-mn)*i/4,py=Y(y);g+=`<line x1="${pl}" x2="${W-pr}" y1="${py.toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--bd)"/><text x="${pl-8}" y="${(py+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mu)">${fmt(y,0)} %</text>`}
 g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="var(--mu)" opacity=".5" stroke-dasharray="3 4"/>`;
 const n=sp>1500?Math.ceil(sp/365.25/7):0;
 for(let i=0;i<=nx;i++){const d=R.t0+sp*i/nx,x=X(d),dd=new Date(d*864e5);g+=`<text x="${x.toFixed(1)}" y="${Hh-9}" text-anchor="${i===0?'start':i===nx?'end':'middle'}" font-size="11" fill="var(--mu)">${sp>1000?dd.getUTCFullYear():dd.toLocaleDateString('es-ES',{month:'short',year:'2-digit',timeZone:'UTC'})}</text>`}
 const path=(a,ix)=>a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[ix]).toFixed(1)).join('');
 const L=[['drip',3,'#22c55e',`${t} con reinversión (DRIP)`],['tot',2,'#60a5fa',`${t} retorno total`],['px',1,'#f59e0b',`${t} solo precio`]];
 let lines=L.map(l=>`<path d="${path(R.pts,l[1])}" fill="none" stroke="${l[2]}" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
 if(R.spy)lines+=`<path d="${path(R.spy,1)}" fill="none" stroke="#9ca3af" stroke-width="1.5" stroke-dasharray="5 4"/>`;
 const last=R.pts[R.pts.length-1],leg=L.map(l=>`<span><i style="background:${l[2]}"></i>${esc(l[3])} <b>${suS(last[l[1]],1)}</b></span>`).join('')+(R.spy?`<span><i style="background:#9ca3af"></i>SPY solo precio <b>${suS(R.spy[R.spy.length-1][1],1)}</b></span>`:'');
 SU.ret={t,R,X,Y,W,Hh,pl,pr,L};
 box.innerHTML=`<div class="su-chbox"><svg id="suRetSvg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Retornos totales y con reinversión">${g}${lines}<line id="suRx" x1="0" x2="0" y1="${pt}" y2="${Hh-pb}" stroke="var(--mu)" stroke-dasharray="4 4" visibility="hidden"/></svg><div id="suRtip" class="su-tip" hidden></div></div><div class="su-leg su-retleg">${leg}</div>`;
}
function suRetHover(e){
 const c=SU.ret,svg=document.getElementById('suRetSvg');if(!c||!svg)return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.W;
 const tip=document.getElementById('suRtip'),cx=svg.querySelector('#suRx');if(x<c.pl||x>c.W-c.pr){cx.setAttribute('visibility','hidden');tip.hidden=true;return}
 const d=c.R.t0+(x-c.pl)/(c.W-c.pl-c.pr)*(c.R.t1-c.R.t0);let b=0,bd=1e9;c.R.pts.forEach((p,i)=>{const z=Math.abs(p[0]-d);if(z<bd){bd=z;b=i}});const p=c.R.pts[b],px=c.X(p[0]);
 cx.setAttribute('x1',px);cx.setAttribute('x2',px);cx.setAttribute('visibility','visible');
 tip.innerHTML=`<b>${suIso(p[0])}</b>`+c.L.map(l=>`<br><span style="color:${l[2]}">●</span> ${esc(l[3])}: <b>${suS(p[l[1]],1)}</b>`).join('');tip.hidden=false;
 const bw=svg.parentElement.getBoundingClientRect().width,left=px/c.W*r.width;tip.style.left=Math.min(Math.max(left+12,0),bw-260)+'px';tip.style.top='8px';
}
document.addEventListener('mousemove',e=>{if(e.target.closest&&e.target.closest('#suRetSvg'))suRetHover(e);else{const t=document.getElementById('suRtip');if(t)t.hidden=true;const x=document.getElementById('suRx');if(x)x.setAttribute('visibility','hidden')}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-su="rr"]');if(!b)return;SU.rr[b.dataset.t]=b.dataset.k;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));suDrawRet(b.dataset.t,SU.data[b.dataset.t]&&SU.det&&SU.det[b.dataset.t]&&SU.det[b.dataset.t].div)});
const suDl=rows=>`<div class="su-dl">${rows.map(r=>`<div class="su-dr"><span>${r[0]}${r[2]?` <i title="${esc(SUH[r[2]]||r[2])}">?</i>`:''}</span><b>${r[1]}</b></div>`).join('')}</div>`;
function suYearTotals(v,ccyTo){
 const today=new Date().toISOString().slice(0,10),m={};v.pay.forEach(p=>{if(!p[1]||!(p[2]>0)||p[1]>today)return;const y=p[1].slice(0,4);m[y]=(m[y]||0)+suCv(p[2],p[3])});
 return Object.keys(m).sort().map(y=>[y,+m[y].toFixed(4)]);
}

/* Rentabilidad por dividendo de todo el historial: pagos (ex-dividendo, últimos 12 meses) / precio de cierre, sin depender del límite de Stock Unlock */
function suYieldFull(t,v){
 const H=SU.hist[t];if(!H||!v.pay||!v.pay.length)return null;const E=H.real0!=null?H.e.filter(x=>x[0]>=H.real0):H.e;if(E.length<60)return null;
 if(v.pay.some(p=>p[3]&&p[3]!==H.ccy))return null;   // pagos en otra divisa (p. ej. ADR): sin tipo de cambio histórico no se calcula
 const last=E[E.length-1][0];
 const divs=v.pay.filter(p=>p[1]&&p[2]>0).map(p=>[Math.floor(Date.parse(p[1])/864e5),+p[2]]).filter(d=>d[0]<=last).sort((a,b)=>a[0]-b[0]);
 if(!divs.length)return null;
 // Suma de los últimos k pagos (k = pagos por año habituales): evita saltos cuando un pago anual se retrasa unos días
 const cnt={};divs.forEach(d=>{const y=new Date(d[0]*864e5).getUTCFullYear();cnt[y]=(cnt[y]||0)+1});
 const ys=Object.keys(cnt).map(Number).sort((a,b)=>a-b),cy=new Date(last*864e5).getUTCFullYear(),hist=ys.filter(y=>y<cy).slice(-8).map(y=>cnt[y]).sort((a,b)=>a-b);
 const k=hist.length?hist[Math.floor(hist.length/2)]:1;if(!(k>=1&&k<=12)||divs.length<k+1)return null;
 const out=[],start=divs[k-1][0];let hi=0,lastM='';
 E.forEach(x=>{if(x[0]<start)return;const m=new Date(x[0]*864e5).toISOString().slice(0,7);if(m===lastM&&x!==E[E.length-1])return;lastM=m;
  while(hi<divs.length&&divs[hi][0]<=x[0])hi++;if(hi<k||!(x[1]>0))return;
  let sum=0;for(let q=hi-k;q<hi;q++)sum+=divs[q][1];const y=sum/x[1]*100;if(y>=0&&y<40)out.push([new Date(x[0]*864e5).toISOString().slice(0,10),+y.toFixed(3)])});
 return out.length>=24?out:null;
}
/* Nota propia de dividendos (0-5): cobertura, crecimiento, constancia y rentabilidad. No es la «Dividend Insight Score» de Stock Unlock. */
function suDivScore(v,d){
 const c=v.cur||{},yt=suYearTotals(v),y0=new Date().getUTCFullYear(),full=yt.filter(x=>+x[0]<y0).slice(-10),parts=[];
 const po=[c.payout,c.fcfPayout].filter(x=>x>0);if(po.length){const p=Math.min(...po);parts.push(p<=40?5:p<=60?4:p<=80?3:p<=100?2:1)}
 const g=(v.cagr.find(z=>z[0]===5)||v.cagr.find(z=>z[0]===3)||[])[1];if(g!=null)parts.push(g>=10?5:g>=6?4:g>=3?3:g>=0?2:1);
 if(full.length>=4){let ok=0;for(let i=1;i<full.length;i++)if(full[i][1]>=full[i-1][1]*.95)ok++;parts.push(1+4*ok/(full.length-1))}
 if(c.yield!=null)parts.push(c.yield>=4?5:c.yield>=2.5?4:c.yield>=1.5?3:c.yield>=.5?2:1);
 return parts.length>=3?+(parts.reduce((a,b)=>a+b,0)/parts.length).toFixed(1):null;
}
function suDiv(d,D){
 const v=D.div;if(!v||!v.cur||(!(v.pay&&v.pay.length)&&!(v.cur.yield>0)))return suNoDiv(d,d.k==='etf'?'No se han encontrado pagos de dividendos para este ETF (acumula: reinvierte dentro del fondo).':'');
 const t=d.t;suEnsureHist(t);suSpy();const yFull=suYieldFull(t,v),sc=suDivScore(v,d);
 const c=v.cur,cg=y=>{const x=v.cagr.find(z=>z[0]===y);return x?suP(x[1],1):'—'},ccy=(v.pay[v.pay.length-1]||[])[3]||'',today=new Date().toISOString().slice(0,10),k=SU.rr[t]||'5y';
 const cur=`<div class="card su-dcur"><div class="su-ph"><h3>Datos de dividendo actuales</h3>${d.k==='stock'&&d.stock.primary&&d.stock.primary!==d.t?`<span class="muted">Datos de ${esc(d.stock.primary)}</span>`:''}</div>${suDl([
  ['Rentabilidad por dividendo',suP(c.yield),'yield'],['Dividendo por acción (12 m)',c.rate==null?'—':suPrice(c.rate,ccy)],['CAGR del dividendo 3 años',cg(3)],['CAGR del dividendo 5 años',cg(5)],['CAGR del dividendo 10 años',cg(10)],
  ['Payout',suP(c.payout),'payout'],['Payout sobre FCF',suP(c.fcfPayout),'fcfpay'],['Payout sobre flujo operativo',suP(c.ocfPayout)],['Payout sobre EBITDA',suP(c.ebitdaPayout)],
  ['Frecuencia',esc(SU_FQ[c.freq]||c.freq||'—')],['Ex-dividendo',suDate(c.exDiv)],['Fecha de pago',suDate(c.payDate)],...(sc!=null?[['Nota de dividendos (propia)',`<b style="color:var(--bl)">${fmt(sc,1)}</b><span class="muted"> /5</span>`,'Nota propia de 0 a 5: media de cobertura del pago (payout), crecimiento del dividendo (CAGR 5 años), constancia (años sin recorte en la última década) y rentabilidad actual. No es la nota de Stock Unlock.']]:[])])}</div>`;
 const yl=`<div class="card"><div class="su-ph"><h3>Rentabilidad por dividendo histórica</h3>${yFull?`<span class="muted">desde ${yFull[0][0].slice(0,4)} · calculada con pagos y precios</span>`:''}</div>${suLine(yFull||v.yld,{fmt:x=>fmt(x,2)+' %',H:440,label:'Rentabilidad por dividendo',avg:d.k==='stock'?d.stock.dy5:null})}</div>`;
 const yt=suYearTotals(v),tot=yt.reduce((s,x)=>s+x[1],0);
 const yearly=yt.length?`<div class="card"><div class="su-ph"><h3>Dividendos pagados por año</h3><span class="muted">por acción · ${yt[0][0]}–${yt[yt.length-1][0]} · suma total ${fmt(tot,2)} $</span></div>${suCols(yt.map(x=>[x[0].slice(2),x[1]]),x=>fmt(x,2),'#10b981',true)}</div>`:'';
 const ret=`<div class="card"><div class="su-ph"><h3>Retornos totales y con reinversión (DRIP)</h3><div class="su-rb su-rr">${SU_RR.map(r=>`<button type="button" class="${k===r[0]?'on':''}" data-su="rr" data-t="${esc(t)}" data-k="${r[0]}">${r[1]}</button>`).join('')}</div></div><div id="suRet"></div><p class="muted su-src">Retorno total = precio + dividendos cobrados sin reinvertir. DRIP = dividendos reinvertidos en el activo el día ex-dividendo. Cálculo propio con precios de Stock Unlock${SU.spy===false?'':' y SPY (Yahoo)'}; sin impuestos ni comisiones.</p></div>`;
 const pays=`<div class="card"><div class="su-ph"><h3>Pagos de dividendos</h3><span class="muted">${v.pay.length} pagos</span></div><div class="su-scroll">${suTbl(['Fecha de pago','Ex-dividendo','Importe','Frecuencia'],v.pay.slice().reverse().map(p=>`<tr><td>${suDate(p[0])}${p[0]>today?' <span class="su-score sc">próximo</span>':''}</td><td>${suDate(p[1])}</td><td>${p[2]==null?'—':fmt(suCv(p[2],p[3]),4)+' $'}</td><td>${esc(SU_FQ[p[4]]||p[4]||'—')}</td></tr>`))}</div></div>`;
 return `<div class="su-two su-dtop">${cur}${yl}</div>${yearly}${ret}${pays}`;
};
const _renderAssetDiv=renderAsset;renderAsset=function(S){_renderAssetDiv(S);const t=curAsset,D=SU.det&&SU.det[t];if(document.getElementById('suRet')&&D)suDrawRet(t,D.div)};
