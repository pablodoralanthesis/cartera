/* ===== Rentabilidad mensual de la cartera (Edición diaria → pestaña «Rentabilidad mensual») =====
   Cierres mensuales de Yahoo (2 años). Cada mes: media de la rentabilidad de cada activo ponderada por su valor
   al empezar el mes, suponiendo las unidades actuales (compra y mantenimiento). Año = meses encadenados. */
const MR_YEARS=Array.from({length:Math.max(2,new Date().getFullYear()-2024)},(_,i)=>2025+i),MR_MON=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const mrCache={};let mrState='idle';
// Cifras oficiales de eToro (etoro.js). Mandan sobre el cálculo propio; null = sin dato.
const MR_ETORO=PRIV['rentabilidad.json'];
// La comparación con los índices empieza en mayo de 2025 (año·100 + mes desde 0), el primer mes completo con dinero invertido.
const MR_FROM=202504;
async function mrFetch(t){
 const url='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(t)+'?range=5y&interval=1mo';
 const r=await fetch(YF_PROXY+url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('HTTP '+r.status);
 const j=await r.json(),res=j&&j.chart&&j.chart.result&&j.chart.result[0],cl=res&&res.indicators&&res.indicators.quote&&res.indicators.quote[0]&&res.indicators.quote[0].close,ts=res&&res.timestamp;
 if(!cl||!ts)throw new Error('Sin histórico');
 const m={};ts.forEach((s,i)=>{const v=Number(cl[i]);if(v>0){const d=new Date(s*1000+12*3600e3);m[d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')]=v}});
 return m;
}
async function mrLoad(L){
 if(mrState==='loading')return;mrState='loading';
 await Promise.all(L.map(async x=>{if(mrCache[x.a.t])return;try{mrCache[x.a.t]=await mrFetch(x.a.t)}catch(e){mrCache[x.a.t]=null}}));
 mrState=L.some(x=>mrCache[x.a.t])?'ok':'fail';if(typeof curView!=='undefined'&&curView==='portfolio')renderApp();
}
function mrPrevYm(ym){let[y,m]=ym.split('-').map(Number);m--;if(!m){m=12;y--}return y+'-'+String(m).padStart(2,'0')}
function mrCompute(L){
 const held=L.filter(x=>x.v>0&&mrCache[x.a.t]),out={},now=new Date(),curYm=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 MR_YEARS.forEach(y=>{out[y]={m:[],yr:null,n:0};let acc=1,any=false;
  for(let k=1;k<=12;k++){const ym=y+'-'+String(k).padStart(2,'0'),pv=mrPrevYm(ym);let sw=0,sr=0;
   if(ym<=curYm)held.forEach(x=>{const c=mrCache[x.a.t],a=c[pv],b=c[ym],last=c[curYm]||x.q.price;if(a>0&&b>0&&last>0){const w=x.v*a/last;sw+=w;sr+=w*(b/a-1)}});
   const r=sw>0?sr/sw*100:null;out[y].m.push({r,live:ym===curYm});if(r!=null){acc*=1+r/100;any=true;out[y].n++}}
  out[y].yr=any?(acc-1)*100:null});
 return {out,used:held.length};
}
// Mes con dato de eToro → eToro; los posteriores a su última lectura → estimación propia.
function mrEff(S){
 const L=S.L.filter(x=>x.v>0);
 const today=new Date().toISOString().slice(0,10),asOfYm=MR_ETORO.asOf.slice(0,7);
 // Yahoo solo hace falta para estimar meses posteriores a la captura de eToro.
 const needEst=today.slice(0,7)>asOfYm;
 if(needEst&&mrState==='idle'&&L.some(x=>!(x.a.t in mrCache)))mrLoad(L);
 const {out}=mrCompute(L);let est=false;
 // Mes con dato eToro → eToro. Meses posteriores a la captura (o el mes de la captura ya pasado ese día) → estimación propia (≈).
 const rows=MR_YEARS.map(y=>{const E=MR_ETORO.m[y]||[];let acc=1,any=false,allE=true;
  const cells=out[y].m.map((c,k)=>{const ym=y+'-'+String(k+1).padStart(2,'0'),useE=ym<=asOfYm;
   let v=null,e=false;if(useE)v=E[k];else if(c.r!=null){v=c.r;e=true;est=true;allE=false}
   if(v!=null){acc*=1+v/100;any=true}return {v,e,live:c.live}});
  const yr=allE&&MR_ETORO.yr[y]!=null?MR_ETORO.yr[y]:any?(acc-1)*100:null;return {y,cells,yr,yrE:!allE}});
 return {R:rows,needEst,est};
}
/* --- Rentabilidad: tú, los índices y la diferencia, mes a mes. Cada mes es una fila; en pantallas anchas el CSS la gira a columna. --- */
// Devuelve por separado las cifras, las tablas de cada año y la nota: las coloca Cartera → Rentabilidad (lab.html).
function returnsParts(S){
 const {R,needEst,est}=mrEff(S),I=remIdx&&remIdx.m||{},syms=Object.keys(I).filter(s=>s!=='EURUSD=X'),nm=s=>remIdx.names&&remIdx.names[s]||s,w=syms[0];
 const ix=(s,y,i)=>I[s][y]&&I[s][y][i]!=null?I[s][y][i]:null,chain=a=>a.length?(a.reduce((p,v)=>p*(1+v/100),1)-1)*100:null,lab=k=>MR_MON[k[1]].toLowerCase()+' '+k[0];
 const all=R.flatMap(r=>r.cells.map((c,i)=>c.v==null?null:[r.y,i,c.v])).filter(Boolean),first=all[0],full=all.filter(k=>k[0]*100+k[1]>=MR_FROM),cmp=full.filter(k=>syms.every(s=>ix(s,k[0],k[1])!=null)),me=chain(cmp.map(k=>k[2]));
 if(!all.length)return null;
 const ref=syms.map(s=>({n:nm(s),v:chain(cmp.map(k=>ix(s,k[0],k[1])))})),beat=w?cmp.filter(k=>k[2]>ix(w,k[0],k[1])).length:0,sorted=full.slice().sort((a,b)=>b[2]-a[2]),hi=sorted[0],lo=sorted[sorted.length-1],pts=v=>sgn(v)+fmt(v,2);
 const kpis=(cmp.length?dKpi('Rentabilidad acumulada',sp2(me),`<span>en dólares</span> · <span>desde ${lab(cmp[0])}</span>`,gr(me)):'')
  +(w&&cmp.length?dKpi('Diferencia con los índices',`${pts(me-ref[0].v)} <small>puntos</small>`,'<span>en dólares</span> · '+ref.map(r=>`<span>${esc(r.n)}</span> <span>${sp2(r.v)}</span>`).join(' · '),gr(me-ref[0].v))+dKpi('Meses por encima',`${beat} <small>de ${cmp.length}</small>`,`<span>frente al ${esc(nm(w))}</span>`):'')
  +(hi?dKpi('Mejor y peor mes',`<span class="g">${sp2(hi[2])}</span>`,`<span>${lab(hi)}</span> · <span class="r">${sp2(lo[2])}</span> <span>${lab(lo)}</span>`):'');
 const cell=(v,o='')=>`<span role="cell"${v==null?' class="muted">—':` ${heat(v,8)}>${o}${pts(v)}`}</span>`,dif=v=>`<span role="cell" class="${v==null?'muted':gr(v)}">${v==null?'—':pts(v)}</span>`;
 const yr=r=>{const ks=cmp.filter(k=>k[0]===r.y),d=w&&ks.length?chain(ks.map(k=>k[2]))-chain(ks.map(k=>ix(w,k[0],k[1]))):null;
  const rows=r.cells.map((c,i)=>{const on=c.v!=null,part=first[0]===r.y&&first[1]===i,ok=ks.some(k=>k[1]===i);return `<div role="row" class="yc${on?'':' off'}"><span role="rowheader"><span>${MR_MON[i]}</span>${c.live?'<small>en curso</small>':part?'<small>parcial</small>':''}</span>${cell(c.v,c.e?'≈':'')}${syms.map(s=>cell(ok?ix(s,r.y,i):null)).join('')}${w?dif(ok?c.v-ix(w,r.y,i):null):''}</div>`}).join('');
  return `<div class="card"><span class="lbl"><span>${r.y}</span> <small class="uni">en dólares</small></span><div class="ytab" role="table" aria-label="Rentabilidad mensual" style="--n:${1+syms.length+(w?1:0)}"><div role="row" class="yc yh"><span role="columnheader">%</span><span role="columnheader">Tú</span>${syms.map(s=>`<span role="columnheader">${esc(nm(s))}</span>`).join('')}${w?'<span role="columnheader">Diferencia</span>':''}</div>${rows}<div role="row" class="yc yt"><span role="rowheader">Año</span>${cell(r.yr,r.yrE?'≈':'')}${syms.map(s=>cell(chain(ks.map(k=>ix(s,k[0],k[1]))))).join('')}${w?dif(d):''}</div></div></div>`};
 return {kpis:`<div class="grid dkpi">${kpis}</div>`,years:R.filter(r=>r.cells.some(c=>c.v!=null)).reverse().map(yr).join(''),note:`<p class="muted dsub"><span>En dólares. Tu rentabilidad es la oficial de eToro al ${MR_ETORO.asOf.split('-').reverse().join('/')}, sin contar aportaciones; la de los índices incluye dividendos (ETF URTH y SPY).</span>${w?` <span>La diferencia es con el ${esc(nm(w))}, en puntos.</span> <span>La comparación empieza en mayo de 2025, el primer mes completo con dinero invertido; los anteriores solo cuentan en tu total del año.</span>`:''}${est?' <span>≈ es una estimación con tu cartera actual, hasta tener la cifra de eToro.</span>':''}${needEst&&mrState==='fail'?' <span>No se han podido estimar los meses nuevos.</span> <button type="button" class="chip" data-act="mrRetry">Reintentar</button>':''}</p>`};
}
