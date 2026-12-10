/* ===== Rentabilidad mensual de la cartera (Edición diaria → pestaña «Rentabilidad mensual») =====
   Cierres mensuales de Yahoo (2 años). Cada mes: media de la rentabilidad de cada activo ponderada por su valor
   al empezar el mes, suponiendo las unidades actuales (compra y mantenimiento). Año = meses encadenados. */
const MR_YEARS=Array.from({length:Math.max(2,new Date().getFullYear()-2024)},(_,i)=>2025+i),MR_MON=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
let MR_EFF=null;const MR_COLS='<colgroup><col style="width:56px"><col style="width:104px">'+'<col>'.repeat(12)+'<col style="width:88px"></colgroup>';
const mrCache={};let mrState='idle';
// Cifras oficiales de eToro (Performance, captura del 21-11-2026). Mandan sobre el cálculo propio; null = sin dato.
const MR_ETORO={asOf:'2026-11-21',since:'26/02/2025',
 m:{2025:[null,-1.70,0,2.13,3.20,4.54,1.62,0.48,3.79,3.38,-0.85,1.39],2026:[2.82,1.44,-7.45,12.16,6.84,0.18,-4.26,4.81,1.09,-4.75,-9.84,null]},
 yr:{2025:19.29,2026:0.95}};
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
 mrState=L.some(x=>mrCache[x.a.t])?'ok':'fail';if(typeof curView!=='undefined'&&curView==='daily')renderApp();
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
function renderMonthRet(S,body){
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
 const cell=c=>c.v==null?'<td class="muted">—</td>':`<td class="${c.v>=0?'g':'r'}"${c.e?' title="Estimación propia con la cartera actual"':c.live?' title="Mes en curso"':''}>${c.e?'≈':''}${sgn(c.v)}${pct(c.v)}${c.live?'*':''}</td>`;
 MR_EFF={m:{},yr:{},e:{}};rows.forEach(r=>{MR_EFF.m[r.y]=r.cells.map(c=>c.v);MR_EFF.yr[r.y]=r.yr;MR_EFF.e[r.y]=r.yrE});
 body.innerHTML=`<div class="card"><div class="sc"><table class="mrt">${MR_COLS}<tr><th>Año</th><th></th>${MR_MON.map(m=>`<th>${m}</th>`).join('')}<th>Año</th></tr>${rows.map(r=>`<tr><td><b>${r.y}</b></td><td class="muted">eToro</td>${r.cells.map(cell).join('')}<td class="mry ${r.yr==null?'':r.yr>=0?'g':'r'}"><b>${r.yr==null?'—':(r.yrE?'≈':'')+sgn(r.yr)+pct(r.yr)}</b></td></tr>`).join('')}</table></div>
 <p class="muted" style="font-size:12.5px;margin:14px 0 0">Rendimiento de la cuenta según eToro (Performance, datos al ${MR_ETORO.asOf.split('-').reverse().join('/')}; operando desde el ${MR_ETORO.since}). * = mes en curso${est?'; ≈ = estimación propia con la cartera actual hasta tener la cifra de eToro':''}.${needEst&&mrState==='loading'?' Cargando cotizaciones para estimar los meses nuevos…':''}${needEst&&mrState==='fail'?' No se pudieron cargar las cotizaciones para estimar los meses nuevos. <button type="button" class="chip" data-act="mrRetry">Reintentar</button>':''}</p></div>`;
}
