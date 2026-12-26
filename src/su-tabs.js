/* ===== Pestañas de la ficha (como Stock Unlock): General, Puntuaciones, Financieros, Valoración, Dividendos, Analistas, Insiders, Novedades, Previsiones =====
   Los datos pesados (data/su/<TICKER>.json) se cargan solo al abrir una pestaña; si el ticker no está, se piden en vivo. */
SU.tab={};SU.det={};SU.dstate={};SU.fsec='is';SU.fper='y';SU.vkey='priceToEarnings';
const SU_TABS={stock:[['general','General'],['scores','Puntuaciones'],['fin','Financieros y KPIs'],['val','Valoración'],['div','Dividendos'],['an','Analistas'],['ins','Insiders'],['up','Novedades'],['fc','Previsiones']],etf:[['general','General'],['scores','Puntuaciones'],['div','Dividendos']]};
const SU_ES={bankNonInterestExpense:'Gastos no financieros',bankNonInterestIncome:'Ingresos no financieros',benefitsClaimsLossAdjustment:'Siniestros y prestaciones',cashDueFromBanks:'Efectivo y depósitos en bancos',fundsFromOperations:'Fondos de operaciones (FFO)',grossPremiumsEarned:'Primas brutas devengadas',insurancePolicyLiabilities:'Pasivos por pólizas de seguro',insuranceReceivables:'Cuentas a cobrar de seguros',loanLossProvision:'Provisión por pérdidas de préstamos',netInterestIncome:'Margen de intereses',netLoans:'Préstamos netos',otherAssets:'Otros activos',otherEquity:'Otro patrimonio',otherFundsFinancingItems:'Otras partidas de financiación',otherOperatingExpenses:'Otros gastos operativos',policyAcquisitionExpense:'Costes de adquisición de pólizas',shortTermBorrowings:'Deuda a corto plazo',tangibleBookValuePerShare:'Valor contable tangible por acción',totalDeposits:'Depósitos totales',totalEquity:'Patrimonio neto (valor contable)',revenue:'Ingresos totales',costOfGoodsSold:'Coste de ventas',grossIncome:'Beneficio bruto',totalOperatingExpense:'Gastos operativos',researchDevelopment:'I+D',sgaExpense:'Ventas, generales y administración',operatingIncome:'Resultado operativo',interestExpense:'Gastos por intereses',netInterestExpense:'Resultado financiero neto',nonRecurringItems:'Partidas no recurrentes',totalOtherIncomeExpenseNet:'Otros ingresos/gastos',pretaxIncome:'Beneficio antes de impuestos',provisionforIncomeTaxes:'Impuesto sobre beneficios',netIncome:'Beneficio neto',adjustedNetIncome:'Beneficio neto ajustado',netIncomeAfterTaxes:'Beneficio tras impuestos',dilutedAverageSharesOutstanding:'Acciones diluidas',dilutedEps:'BPA diluido',dilutedEpsWithoutNri:'BPA sin no recurrentes',ebit:'EBIT',ebitda:'EBITDA',
 totalAssets:'Activos totales',currentAssets:'Activo corriente',cashOnHand:'Efectivo',shortTermInvestments:'Inversiones a corto plazo',cashShortTermInvestments:'Total caja',accountsReceivables:'Cuentas a cobrar',otherReceivables:'Otras cuentas a cobrar',totalReceivables:'Total a cobrar',inventory:'Existencias',otherCurrentAssets:'Otros activos corrientes',totalNonCurrentAssets:'Activo no corriente',propertyPlantEquipment:'Inmovilizado material',longTermInvestments:'Inversiones a largo plazo',goodwill:'Fondo de comercio',intangiblesAssets:'Intangibles',minorityInterest:'Intereses minoritarios',otherLongTermAssets:'Otros activos a largo plazo',totalLiabilities:'Pasivos totales',currentLiabilities:'Pasivo corriente',currentPortionLongTermDebt:'Parte corriente de deuda LP',shortTermDebt:'Deuda a corto plazo',accruedLiability:'Pasivos acumulados',accountsPayable:'Cuentas a pagar',otherCurrentliabilities:'Otros pasivos corrientes',totalNonCurrentLiabilities:'Pasivo no corriente',longTermDebt:'Deuda a largo plazo',otherLiabilities:'Otros pasivos',bookValue:'Patrimonio neto',retainedEarnings:'Beneficios acumulados',tangibleAssets:'Activos tangibles',totalIntangibleAssets:'Total intangibles',tangibleBookValue:'Patrimonio tangible',liabilitiesShareholdersEquity:'Pasivo + patrimonio',
 netOperatingCashFlow:'Flujo de caja operativo',netIncomeStartingLine:'Beneficio neto (punto de partida)',stockBasedCompensation:'Remuneración en acciones',depreciationAmortization:'Amortizaciones',deferredTaxesInvestmentTaxCredit:'Impuestos diferidos',changesinWorkingCapital:'Variación del capital circulante',cashInterestPaid:'Intereses pagados',cashTaxesPaid:'Impuestos pagados',otherFundsNonCashItems:'Otras partidas sin caja',netInvestingCashFlow:'Flujo de inversión',capex:'Inversiones (capex)',otherInvestingCashFlowItemsTotal:'Otros flujos de inversión',netCashFinancingActivities:'Flujo de financiación',issuanceReductionDebtNet:'Emisión/reducción de deuda',netCommonStockIssuance:'Emisión/recompra de acciones',dividendsPaid:'Dividendos pagados',changeInCash:'Variación de caja',freeCashFlow:'Flujo de caja libre',ocfExcludingSbc:'Flujo operativo sin remuneración en acciones',fcfExcludingSbc:'FCF sin remuneración en acciones',sbcFcfMargin:'Remuneración en acciones / FCF',
 margins:'Márgenes',grossMargin:'Margen bruto',sgaMargin:'Margen de gastos generales',operatingMargin:'Margen operativo',ebitdaMargin:'Margen EBITDA',netMargin:'Margen neto',freeCashFlowMargin:'Margen de flujo de caja libre',operatingCashFlowMargin:'Margen de flujo operativo',valuationRatios:'Valoración',marketCap:'Capitalización',enterpriseValue:'Valor de empresa',priceToBook:'Precio / valor contable',priceToTangibleBook:'Precio / contable tangible',priceToSales:'Precio / ventas',priceToGross:'Precio / beneficio bruto',priceToOperatingCashFlow:'Precio / flujo operativo',priceToOperatingCashFlowExcludingSbc:'Precio / flujo operativo sin SBC',priceToOperatingIncome:'Precio / resultado operativo',priceToEbitda:'Precio / EBITDA',priceToEarnings:'PER',priceToFreeCashFlow:'Precio / FCF',priceToFreeCashFlowExcludingSbc:'Precio / FCF sin SBC',management:'Gestión',returnOnAssets:'ROA',returnOnCapitalEmployed:'ROCE',returnOnEquity:'ROE',returnOnInvestedCapital:'ROIC',dividends:'Dividendos',dividendPerShare:'Dividendo por acción',fcfPayoutRatio:'Payout sobre FCF',payoutRatio:'Payout',stockBasedCompensationMargins:'Remuneración en acciones',sbcOcfMargin:'SBC / flujo operativo',sbcRevenueMargin:'SBC / ingresos',fcfExcludingSbcYield:'Rend. FCF sin SBC',ocfExcludingSbcYield:'Rend. flujo operativo sin SBC',perShare:'Por acción',bookValuePerShare:'Valor contable por acción',cashPerShare:'Caja por acción',freeCashFlowPerShare:'FCF por acción',operatingCashFlowPerShare:'Flujo operativo por acción',revenuePerShare:'Ingresos por acción',employeeData:'Empleados',employeeCount:'Nº de empleados',revenuePerEmployee:'Ingresos por empleado',ebitPerEmployee:'EBIT por empleado',netIncomePerEmployee:'Beneficio neto por empleado',operatingCashFlowPerEmployee:'Flujo operativo por empleado',freeCashFlowPerEmployee:'FCF por empleado',financialHealth:'Salud financiera',currentRatio:'Ratio corriente',debtToEbitdaRatio:'Deuda / EBITDA',debtToEquityRatio:'Deuda / capital',interestCoverageRatio:'Cobertura de intereses',netDebt:'Deuda neta',totalDebt:'Deuda total'};
const SU_VN={priceToEarnings:'PER',priceToEbitda:'P/EBITDA',priceToFreeCashFlow:'P/FCF',priceToOperatingCashFlow:'P/OCF',priceToOperatingIncome:'P/RO',priceToSales:'P/Ventas',priceToBook:'P/B',evToEarnings:'EV/Beneficio',evToEbit:'EV/EBIT',evToEbitda:'EV/EBITDA',evToFreeCashFlow:'EV/FCF',evToOperatingCashFlow:'EV/OCF',evToSales:'EV/Ventas',forwardPe:'PER futuro'};
const SU_FQ={Quarterly:'Trimestral',Annually:'Anual','Semi-Annually':'Semestral','Semi-annually':'Semestral',Special:'Extraordinario',Monthly:'Mensual',Irregular:'Irregular'};
// Cuentas en las que subir no es ni bueno ni malo por sí mismo: su variación no lleva color.
const SU_NEU=/^(cost|research|sga|provision|capex|stockBased|sbc|price|ev[A-Z]|enterprise|payout|fcfPayout|dividendsPaid|accountsPayable|accrued|cash(Interest|Taxes)Paid|loanLoss|policyAcq|benefits|changesin|deferred|depreciation|nonRecurring|inventory|netInvesting|netCashFinancing|other|issuance|netCommonStock)|Expense|Liabilit|liabilit|Debt|debt|SharesOutstanding/;
const SU_ACT={Init:'Inicia cobertura',Upgrade:'Mejora',Downgrade:'Rebaja',Maintain:'Mantiene',Reiterate:'Reitera',Initiate:'Inicia cobertura'};
const suYM=s=>s?new Date(String(s).slice(0,7)+'-15').toLocaleDateString('es-ES',{month:'short',year:'numeric'}):'—';
const suAgo=ts=>{if(!ts)return '';const h=(Date.now()/1000-ts)/3600;return h<1?'hace minutos':h<24?'hace '+Math.floor(h)+' h':h<48?'ayer':'hace '+Math.floor(h/24)+' d'};
const suOk=u=>/^https:\/\//.test(u||'')?esc(u):'#';
const suNoDiv=(d,why)=>{const e=d.k==='etf',w=e?'este ETF':'esta acción';
 return `<div class="su-banner">${why||'No se han encontrado pagos de dividendos para '+w+'.'}</div>`};
const suMsg=t=>`<div class="card"><p class="muted" style="margin:0">${t}</p></div>`;
const suTbl=(head,rows,cls)=>`<div class="sc"><table class="su-t ${cls||''}"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.join('')}</table></div>`;
/* --- gráficos --- */
function suLine(pts,o){
 o=o||{};const v=pts.map(p=>p[1]).filter(x=>x!=null);if(v.length<2)return '<p class="muted">Sin datos suficientes.</p>';
 const W=suCw(1),H=Math.round((o.H||230)*(o.H?1:.95)),pl=52,pr=10,pt=12,pb=24,all=o.avg!=null?v.concat(o.avg):v;let mn=Math.min(...all),mx=Math.max(...all);if(mn===mx){mn-=1;mx+=1}const pad=(mx-mn)*.06;mn-=pad;mx+=pad;
 const X=i=>pl+i/(pts.length-1)*(W-pl-pr),Y=x=>pt+(1-(x-mn)/(mx-mn))*(H-pt-pb),f=o.fmt||(x=>fmt(x,2));
 let g='',d='',pen=false;[0,.5,1].forEach(k=>{const y=pt+k*(H-pt-pb);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="var(--bd)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mu)">${f(mx-k*(mx-mn))}</text>`});
 pts.forEach((p,i)=>{if(p[1]==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1);pen=true});
 [0,Math.floor((pts.length-1)/2),pts.length-1].forEach((i,j)=>{g+=`<text x="${X(i)}" y="${H-6}" text-anchor="${j===0?'start':j===2?'end':'middle'}" font-size="11" fill="var(--mu)">${suYM(pts[i][0])}</text>`});
 if(o.avg!=null)g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(o.avg)}" y2="${Y(o.avg)}" stroke="var(--gold)" stroke-dasharray="5 4"/><text x="${W-pr}" y="${Y(o.avg)-6}" text-anchor="end" font-size="11" fill="var(--gold)" stroke="var(--card)" stroke-width="4" paint-order="stroke">media ${f(o.avg)}</text>`;
 const dots=pts.map((p,i)=>p[1]==null?'':`<circle cx="${X(i).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="5" fill="transparent"><title>${suYM(p[0])}: ${f(p[1])}</title></circle>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" class="su-bars" role="img" aria-label="${esc(o.label||'Serie')}"><path d="${d}" fill="none" stroke="${o.color||'var(--ac)'}" stroke-width="2" stroke-linejoin="round"/>${g}${dots}</svg>`;
}
function suCols(items,fm,col,full){ // [[etiqueta, valor, estimado?]]
 v=items.map(x=>x[1]).filter(x=>x!=null);if(!v.length)return '';const W=suCw(!full),H=210,pl=8,pb=24,pt=14,mx=Math.max(...v,0),mn=Math.min(...v,0),r=(mx-mn)||1,gw=(W-pl)/items.length,lab=Math.ceil((items.length>16?24:34)/gw),bw=Math.min(54,gw*.6),Z=pt+(mx/r)*(H-pt-pb);
 let g=`<line x1="${pl}" x2="${W}" y1="${Z}" y2="${Z}" stroke="var(--bd)"/>`;
 items.forEach((x,i)=>{if(x[1]==null)return;const h=Math.abs(x[1])/r*(H-pt-pb),cx=pl+gw*i+gw/2,y=x[1]>=0?Z-h:Z;g+=`<rect x="${cx-bw/2}" y="${y}" width="${bw}" height="${Math.max(1,h)}" rx="4" fill="${x[2]?'var(--ac)':col||'#10b981'}" opacity="${x[2]?.55:1}"><title>${esc(x[0])}: ${fm(x[1])}${x[2]?' (estimado)':''}</title></rect>${i%lab===0||i===items.length-1?`<text x="${cx}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mu)">${items.length>16&&/^\d{4}$/.test(x[0])?"'"+x[0].slice(2):esc(x[0])}</text>`:''}${gw>=34?`<text x="${cx}" y="${(x[1]>=0?y-4:y+h+11)}" text-anchor="middle" font-size="11" fill="var(--tx)">${fm(x[1])}</text>`:''}`});
 return `<svg viewBox="0 0 ${W} ${H}" class="su-bars" role="img">${g}</svg>`;
}
const SU_RC=['#15803d','#4ade80','#f59e0b','#f97316','#ef4444'],SU_RN=['Compra fuerte','Compra','Mantener','Venta','Venta fuerte'];
function suStackCols(tr){
 const W=suCw(1),H=200,pl=8,pb=22,gw=(W-pl)/tr.length,bw=Math.max(3,gw*.7),mx=Math.max(...tr.map(r=>r.slice(1).reduce((a,b)=>a+b,0)),1);let g='';
 tr.forEach((r,i)=>{let y=H-pb;const x=pl+gw*i+(gw-bw)/2;for(let k=1;k<=5;k++){const h=r[k]/mx*(H-pb-8);y-=h;if(h>0)g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${SU_RC[k-1]}"><title>${suYM(r[0])} · ${SU_RN[k-1]}: ${r[k]}</title></rect>`}});
 [0,Math.floor(tr.length/2),tr.length-1].forEach((i,j)=>{g+=`<text x="${pl+gw*i+gw/2}" y="${H-6}" text-anchor="${j===0?'start':j===2?'end':'middle'}" font-size="11" fill="var(--mu)">${suYM(tr[i][0])}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" class="su-bars" role="img" aria-label="Recomendaciones por mes">${g}</svg><div class="su-leg">${SU_RN.map((n,i)=>`<span><i style="background:${SU_RC[i]}"></i>${n}</span>`).join('')}</div>`;
}
/* --- carga del detalle --- */
async function suEnsureDet(t,k){
 if(SU.det[t]||SU.dstate[t]==='loading')return;SU.dstate[t]='loading';
 let d=null;
 try{const r=await fetch(DATA_URL+'su/'+encodeURIComponent(t)+'.json',{cache:'no-cache'});if(r.ok)d=await r.json()}catch(e){}
 if(!d){
  const key='carteraSUD:'+t;try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.ts<216e5)d=c.d}catch(e){}
  if(!d){const get=async u=>{try{const r=await fetch(YF_PROXY+SU_API+u,{credentials:'omit'});return r.ok?await r.json():null}catch(e){return null}};
   try{d=suNormDetail(t,await suFetchDetail(t,k,get));if(d&&d.k==='stock'&&suVac(d.div)&&suVac(d.fin.sec))d=null;if(d)try{sessionStorage.setItem(key,JSON.stringify({ts:Date.now(),d}))}catch(e){}}catch(e){}}
 }
 if(d)SU.det[t]=suPorAdrDet(t,d);SU.dstate[t]=d?'ok':'fail';scheduleApp();
}
/* --- General (lo que ya había) + barra de pestañas --- */
function suTabBar(d){if(suMetal(d))return '';const cur=SU.tab[d.t]||'general';return `<div class="tabs su-tabs" role="tablist" aria-label="Secciones de la ficha">${SU_TABS[d.k].map(x=>`<button type="button" role="tab" aria-selected="${cur===x[0]}" class="${cur===x[0]?'on':''}" data-su="tab" data-t="${esc(d.t)}" data-k="${x[0]}">${x[1]}</button>`).join('')}</div>`}
function suTabbed(d){
 const tab=suMetal(d)?'general':SU.tab[d.t]||'general';let body;
 if(tab==='general')body=suPage(d);
 else if(tab==='scores')body=suScores(d);
 else{
  suEnsureDet(d.t,d.k);const D=SU.det[d.t];
  body=!D?suMsg(SU.dstate[d.t]==='fail'?'No se pudieron cargar los datos de esta sección.':'Cargando datos…'):({fin:suFin,val:suVal,div:suDiv,an:suAn,ins:suIns,up:suUp,fc:suFc}[tab]||suPage)(d,D);
 }
 return `<div id="suRoot">${suHead(d)}${suTabBar(d)}${tab==='general'?body:`<div class="su-wrap">${body}</div>`}</div>`;
}
/* --- Puntuaciones --- */
function suReading(d){
 const s=d.stock,ok=[],ko=[],f=suF;
 if(s.revYoy!=null)(s.revYoy>=15?ok:s.revYoy<0?ko:[]).push(`Ingresos ${s.revYoy>=0?'creciendo':'cayendo'} un ${fmt(Math.abs(s.revYoy),1)} % en 12 meses.`);
 if(s.eps3!=null&&s.eps3>=15)ok.push(`El beneficio por acción crece un ${fmt(s.eps3,1)} % anual en 3 años.`);else if(s.eps3<0)ko.push(`El beneficio por acción cae un ${fmt(-s.eps3,1)} % anual en 3 años.`);
 if(s.roe!=null)(s.roe>=15?ok:s.roe<5?ko:[]).push(`${s.roe<0?'Pierde':'Gana'} ${fmt(Math.abs(s.roe),1)} $ al año por cada 100 $ de sus accionistas (ROE).`);
 if(s.om!=null)(s.om>=20?ok:s.om<5?ko:[]).push(s.om<0?`Por cada 100 $ que vende, pierde ${fmt(-s.om,1)} $ tras los gastos del negocio (margen operativo).`:`De cada 100 $ que vende, le quedan ${fmt(s.om,1)} $ tras los gastos del negocio (margen operativo).`);
 if(s.de!=null)(s.de<0?ko:s.de<=.6?ok:s.de>=1.5?ko:[]).push(s.de<0?'Debe más de lo que tiene: su patrimonio es negativo.':`Debe ${f(s.de)} $ por cada dólar propio.`);
 if(s.cr!=null)(s.cr>=1.5?ok:s.cr<1?ko:[]).push(`Tiene ${f(s.cr)} $ por cada dólar que debe pagar en un año.`);
 if(s.pe>0&&s.pe5>0)(s.pe<=s.pe5*.9?ok:s.pe>=s.pe5*1.15?ko:[]).push(`Se paga a ${f(s.pe,1)} veces su beneficio; su media de 5 años es ${f(s.pe5,1)} (PER).`);
 if(s.fcfYield!=null&&s.fcfYield<2)ko.push(s.fcfYield<0?'No genera caja libre: gasta más de lo que ingresa.':`Genera ${fmt(s.fcfYield,1)} $ de caja libre al año por cada 100 $ que cuesta: poco.`);else if(s.fcfYield>=5)ok.push(`Genera ${fmt(s.fcfYield,1)} $ de caja libre al año por cada 100 $ que cuesta: mucho.`);
 if(s.payout!=null&&s.payout>=90)ko.push(`Reparte el ${fmt(s.payout,0)} % de su beneficio: poco margen.`);
 if(s.an&&s.an.mean&&s.an.cur){const u=(s.an.mean/s.an.cur-1)*100;(u>=15?ok:u<=-5?ko:[]).push(`Objetivo medio de analistas ${u>=0?'un '+fmt(u,0)+' % por encima':'un '+fmt(-u,0)+' % por debajo'} del precio.`)}
 return {ok,ko};
}
function suScores(d){
 let h=`<div class="su-top">${suScoreCard(d)}`;
 if(d.k==='stock'){const R=suReading(d);
  h+=`<div class="card"><div class="su-ph"><h3>Lectura rápida</h3><span class="muted">Cálculo propio con sus métricas</span></div>${R.ok.length?`<div class="lbl g" style="margin-bottom:6px">A favor</div><ul class="su-pts g">${R.ok.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${R.ko.length?`<div class="lbl r" style="margin:12px 0 6px">A vigilar</div><ul class="su-pts r">${R.ko.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${!R.ok.length&&!R.ko.length?'<p class="muted">Sin datos suficientes.</p>':''}</div></div>`;
  if(suCatsOf(d))h=h.replace(`<div class="su-top">${suScoreCard(d)}`,`<div class="su-top">${suScoreCard(d)}`)+`<div class="card su-catcard"><div class="su-ph"><h3>Puntuación por categorías</h3><span class="muted">1 a 5 · Stock Unlock</span></div><div class="su-cat su-catn">${suCatRows(d)}</div></div>`;
  h+=suWarnCard(d);
  h+=suCatsOf(d)?`<p class="muted su-src">Se muestra la puntuación de cada categoría; el detalle de los indicadores que la forman lo bloquea Stock Unlock sin plan de pago.</p>`:`<p class="muted su-src">Stock Unlock solo da gratis la puntuación global; las subpuntuaciones (valoración, crecimiento, rentabilidad, salud financiera, dividendos, analistas…) las bloquea sin cuenta y no se muestran aquí.</p>`;
  return `<div class="su-wrap">${h}</div>`;
 }
 const H=d.etf.holdings.filter(x=>x[2]!=null&&x[3]!=null),bands=[['Muy buena',4.5,9],['Buena',3.5,4.5],['Media',2.5,3.5],['Mala',1.5,2.5],['Muy mala',0,1.5]],cls=['a','b','c','d','e'],tot=H.reduce((a,x)=>a+x[3],0)||1;
 h+=`<div class="card"><div class="su-ph"><h3>Calidad de lo que contiene</h3><span class="muted">${fmt(tot,1)} % del ETF con puntuación (top 100)</span></div>${bands.map((b,i)=>{const w=H.filter(x=>x[2]>=b[1]&&x[2]<b[2]).reduce((a,x)=>a+x[3],0)/tot*100;return `<div class="su-bar"><span>${b[0]}</span><div><i class="s${cls[i]}" style="width:${w}%"></i></div><b>${fmt(w,1)} %</b></div>`}).join('')}</div></div>`;
 h+=`<div class="card"><div class="su-ph"><h3>Peso frente a calidad</h3><span class="muted">Mayores posiciones</span></div>${suTbl(['Empresa','Peso','','Puntuación'],d.etf.holdings.slice(0,15).map(x=>`<tr><td><b>${esc(x[0]||'—')}</b> <span class="muted">${esc(x[1])}</span></td><td>${suP(x[3])}</td><td style="min-width:120px"><div class="su-bar"><div><i style="width:${Math.min(100,(x[3]||0)*8)}%;background:var(--ac)"></i></div></div></td><td>${suBadge(x[2])}</td></tr>`))}</div>`;
 return `<div class="su-wrap">${h}</div>`;
}
/* --- Financieros y KPIs --- */
const suFv=(f,v,c)=>v==null?'—':f==='currency'?suBig(v*1e6,c):f==='percent'?suP(v,1):Math.abs(v)>=1e5?suBig(v,''):fmt(v,Math.abs(v)<10?2:1);
function suFin(d,D){
 const F=D.fin,secs=[['is','Cuenta de resultados'],['bs','Balance'],['cf','Flujo de caja'],['mt','Métricas']],per=[['y','Anual'],['q','Trimestral'],['t','12 meses (TTM)']],pi={y:4,q:5,t:4}[SU.fper],ix={y:5,q:6,t:7}[SU.fper];
 const rows=F.sec[SU.fsec]||[],dates=[...new Set(rows.flatMap(r=>r[ix].map(x=>x[0])))].sort().reverse().slice(0,pi);
 const body=rows.map(r=>{
  const dup=rows.some(z=>z!==r&&z[0]===r[0]&&z[2]>r[2]),nm=(dup&&({Assets:'Activos',Liabilities:'Pasivos'}[r[1]]))||SU_ES[r[0]]||r[1];if(r[4]==='displayOnly')return `<tr class="su-grp"><td colspan="${dates.length+2}">${esc(nm)}</td></tr>`;
  const m=Object.fromEntries(r[ix]),v0=m[dates[0]],v1=m[dates[1]],up=v0!=null&&v1!=null?v0-v1:null,ch=up==null?null:r[4]==='percent'?up:v0*v1>0?(v0/v1-1)*100:null;   // con signos distintos un % no dice nada
  return `<tr class="${r[3]?'su-b':''}"><td style="padding-left:${10+r[2]*14}px">${esc(nm)}</td>${dates.map(x=>`<td>${m[x]!=null&&SU_PS.test(r[0])?suPrice(m[x],F.ccy):m[x]!=null&&/SharesOutstanding$/.test(r[0])?suBig(m[x]*1e3,''):suFv(r[4],m[x],F.ccy)}</td>`).join('')}<td class="${ch==null||SU_NEU.test(r[0])?'':up>=0?'g':'r'}">${ch==null?'—':(r[4]==='percent'?(ch>=0?'+':'')+fmt(ch,1)+' pp':suS(ch,1))}</td></tr>`}).join('');
 return `<div class="card"><div class="su-ph"><h3>Financieros</h3><span class="muted">Importes en dólares${F.ccy&&F.ccy!=='USD'?' · la empresa presenta en '+esc(F.ccy):''}</span></div>
 <div class="su-chips">${secs.map(s=>`<button type="button" class="chip${SU.fsec===s[0]?' on':''}" data-su="fsec" data-k="${s[0]}">${s[1]}</button>`).join('')}<span class="su-sp"></span>${per.map(s=>`<button type="button" class="chip${SU.fper===s[0]?' on':''}" data-su="fper" data-k="${s[0]}">${s[1]}</button>`).join('')}</div>
 ${dates.length?`<div class="sc"><table class="su-t su-fin"><tr><th></th>${dates.map(x=>`<th>${suYM(x)}</th>`).join('')}<th>${dates[1]?'Var. frente a '+suYM(dates[1]):'Var.'}</th></tr>${body}</table></div>`:'<p class="muted">Sin datos para este periodo.</p>'}
 <p class="muted su-src" style="margin-top:10px">Stock Unlock solo muestra gratis los últimos 4 años / trimestres. Los KPI propios de cada empresa (por segmento o región) no se incluyen.</p></div>`;
}
/* --- Valoración --- */
/* --- Valoración: gráfico de ratios históricos (varias series, rango de fechas, recuadro con todas) --- */
const SU_VG=[['Ratios de precio',['priceToEarnings','priceToSales','priceToBook','priceToFreeCashFlow','priceToOperatingCashFlow','priceToEbitda','priceToOperatingIncome','forwardPe']],['Ratios de valor de empresa (EV)',['evToEarnings','evToEbitda','evToSales','evToEbit','evToFreeCashFlow','evToOperatingCashFlow']]];
const SU_VCOL=['#22c55e','#22d3ee','#f59e0b','#a78bfa','#f472b6','#60a5fa','#f97316','#84cc16','#e879f9','#2dd4bf','#facc15','#fb7185','#38bdf8','#a3e635'];
SU.vsel={};SU.vr={};
const suVcol=k=>`color-mix(in srgb,${SU_VCOL[SU_VG.flatMap(g=>g[1]).indexOf(k)%SU_VCOL.length]} var(--serie,100%),#000)`;   // más oscuros con el tema claro
// Una serie solo vale si tiene valores positivos (un ratio ≤ 0 no significa nada).
const suVok=(V,k)=>!!(V.s[k]&&V.s[k].some(x=>x!=null&&x>0));
function suVsel(t,V){
 let sel=(SU.vsel[t]||[]).filter(k=>suVok(V,k));
 if(!SU.vsel[t]){sel=[];if(suVok(V,'priceToEarnings'))sel.push('priceToEarnings');const ev=['evToEbitda','evToEarnings','evToSales'].find(k=>suVok(V,k));if(ev)sel.push(ev);if(!sel.length){const f=SU_VG.flatMap(g=>g[1]).find(k=>suVok(V,k));if(f)sel.push(f)}SU.vsel[t]=sel}
 return sel;
}
function suVrange(t,V){
 const r=SU.vr[t]||(SU.vr[t]={k:'all'}),n=V.dates.length,last=V.dates[n-1],first=V.dates[0];
 const back=m=>{const d=new Date(last+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-m);return d.toISOString().slice(0,10)};
 let a=first,b=last;if(r.k==='6m')a=back(6);else if(r.k==='1y')a=back(12);else if(r.k==='2y')a=back(24);else if(r.k==='custom'){a=r.a||first;b=r.b||last}
 if(a<first)a=first;if(b>last)b=last;if(a>=b)a=first;
 return {a,b,first,last};
}
function suVal(d,D){
 const V=D.val;if(!V||!Object.keys(V.s).length)return suMsg('No hay histórico de ratios de valoración para este activo.');
 const t=d.t,sel=suVsel(t,V),R=suVrange(t,V),rk=(SU.vr[t]||{}).k||'all';
 const last=a=>{for(let i=a.length-1;i>=0;i--)if(a[i]!=null)return a[i];return null};
 const rows=Object.keys(V.s).map(q=>{const c=last(V.s[q]),a=V.avg[q],a5=V.avg[q+'5'],df=c!=null&&a?(c/a-1)*100:null;return `<tr><td>${SU_VN[q]||q}</td><td>${suF(c)}</td><td>${suF(a)}</td><td class="${df==null||Math.abs(df)<=5?'':df<0?'g':'r'}">${df==null?'—':suS(df,1)}</td><td>${suF(a5)}</td></tr>`});
 const groups=SU_VG.map(g=>{const ks=g[1].filter(k=>V.s[k]);if(!ks.length)return '';
  return `<div class="su-vg"><div class="lbl">${g[0]}</div><div class="su-chips">${ks.map(k=>{const ok=suVok(V,k),on=sel.includes(k);return `<button type="button" class="chip su-vchip${on?' on':''}"${ok?'':' disabled'} data-su="vsel" data-t="${esc(t)}" data-k="${k}" ${on?`style="--vc:${suVcol(k)}"`:''}><i style="background:${suVcol(k)}"></i>${esc(SU_VN[k]||k)}</button>`}).join('')}</div></div>`}).join('');
 const rb=[['6m','6 M'],['1y','1 A'],['2y','2 A'],['all','Todo']].map(x=>`<button type="button" class="${rk===x[0]?'on':''}" data-su="vrg" data-t="${esc(t)}" data-k="${x[0]}">${x[1]}</button>`).join('');
 return `<div class="card"><div class="su-ph"><h3>Ratios de valoración históricos</h3><span class="muted">${suYM(V.dates[0])} → ${suYM(V.dates[V.dates.length-1])}</span></div>
 <div class="su-vbar"><label>Desde <input type="date" id="suVa" data-t="${esc(t)}" min="${R.first}" max="${R.last}" value="${R.a}"></label><label>Hasta <input type="date" id="suVb" data-t="${esc(t)}" min="${R.first}" max="${R.last}" value="${R.b}"></label><span class="su-rb su-vrb">${rb}</span></div>
 ${sel.length?`<div class="su-chbox"><svg id="suVsvg" role="img" aria-label="Ratios de valoración históricos"></svg><div id="suVtip" class="su-tip" hidden></div></div><div class="su-leg" id="suVleg"></div>`:'<p class="muted">Elige al menos un ratio.</p>'}
 ${groups}</div>
 <div class="card"><div class="su-ph"><h3>Ratios actuales frente a su media</h3><span class="muted">Verde: más barato que su media de 2 años · rojo: más caro</span></div>${suTbl(['Ratio','Actual','Media 2 años','Frente a la media','Media 5 años'],rows)}<p class="muted su-src" style="margin-top:10px">Hasta un 5 % de diferencia no lleva color. La media de 5 años aparece cuando Stock Unlock la da.</p></div>`;
}
function suDrawVal(){
 const svg=document.getElementById('suVsvg');if(!svg)return;const t=curAsset,D=SU.det[t],V=D&&D.val;if(!V)return;
 const sel=suVsel(t,V),R=suVrange(t,V),W=suCw(),H=W<500?280:380,pl=46,pr=12,pt=12,pb=28,nx=W<500?3:5;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const i0=V.dates.findIndex(x=>x>=R.a);let i1=V.dates.length-1;while(i1>0&&V.dates[i1]>R.b)i1--;if(i0<0||i1-i0<2){svg.innerHTML='';return}
 const idx=[];for(let i=i0;i<=i1;i++)idx.push(i);
 const ser=sel.map(k=>({k,col:suVcol(k),n:SU_VN[k]||k,v:idx.map(i=>{const x=V.s[k][i];return x!=null&&x>0?x:null})}));
 // Escala: un pico absurdo (p. ej. un PER de 300 por beneficios casi nulos) aplastaría el resto; se limita al percentil 98 con un margen.
 const all=ser.flatMap(s2=>s2.v.filter(x=>x!=null)).sort((x,y)=>x-y);if(all.length<2){svg.innerHTML='<text x="20" y="40" fill="var(--mu)">Sin datos en este rango.</text>';return}
 const hi=all[Math.min(all.length-1,Math.floor(all.length*.98))]*1.12;let mn=Math.max(0,all[0]*.9),mx=Math.min(all[all.length-1],hi);if(mx<=mn){mn=all[0]*.9;mx=all[all.length-1]*1.05}
 const X=i=>pl+i/(idx.length-1)*(W-pl-pr),Y=v=>pt+(1-(Math.min(Math.max(v,mn),mx)-mn)/(mx-mn))*(H-pt-pb),f=v=>fmt(v,Math.abs(v)>=100?0:1);
 let g='';for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--bd)"/><text x="${pl-8}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mu)">${f(v)}</text>`}
 const sp=idx.length;for(let k=0;k<=nx;k++){const i=Math.round(k*(sp-1)/nx),dd=new Date(V.dates[idx[i]]+'T00:00:00Z');g+=`<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${pt}" y2="${H-pb}" stroke="var(--bd)" opacity=".5"/><text x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="${k===0?'start':k===nx?'end':'middle'}" font-size="11" fill="var(--mu)">${dd.toLocaleDateString('es-ES',{month:'short',year:'2-digit',timeZone:'UTC'})}</text>`}
 const paths=ser.map(s2=>{let d='',pen=false;s2.v.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true});return `<path d="${d}" fill="none" stroke="${s2.col}" stroke-width="1.8" stroke-linejoin="round"/><circle id="suVd${s2.k}" r="4" fill="${s2.col}" stroke="var(--card)" stroke-width="2" visibility="hidden"/>`}).join('');
 svg.innerHTML=g+paths+`<line id="suVx" x1="0" x2="0" y1="${pt}" y2="${H-pb}" stroke="var(--mu)" stroke-dasharray="4 4" visibility="hidden"/>`;
 document.getElementById('suVleg').innerHTML=ser.map(s2=>{const l=[...s2.v].reverse().find(x=>x!=null);return `<span><i style="background:${s2.col}"></i>${esc(s2.n)} <b>${l==null?'—':fmt(l,2)}</b>${V.avg[s2.k]!=null?` <small>(media ${fmt(V.avg[s2.k],2)})</small>`:''}</span>`}).join('');
 SU.vc={t,V,idx,ser,X,Y,W,H,pl,pr,mx,mn};
}
function suValHover(e){
 const c=SU.vc,svg=document.getElementById('suVsvg');if(!c||!svg)return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.W;
 const tip=document.getElementById('suVtip'),cx=svg.querySelector('#suVx');
 if(x<c.pl||x>c.W-c.pr){suValOff();return}
 const i=Math.max(0,Math.min(c.idx.length-1,Math.round((x-c.pl)/(c.W-c.pl-c.pr)*(c.idx.length-1)))),px=c.X(i);
 cx.setAttribute('x1',px);cx.setAttribute('x2',px);cx.setAttribute('visibility','visible');
 let rows='';c.ser.forEach(s2=>{const dot=svg.querySelector('#suVd'+s2.k),v=s2.v[i];if(v==null){if(dot)dot.setAttribute('visibility','hidden');return}
  if(dot){dot.setAttribute('cx',px);dot.setAttribute('cy',c.Y(v));dot.setAttribute('visibility','visible')}rows+=`<br><span style="color:${s2.col}">●</span> ${esc(s2.n)}: <b>${fmt(v,2)}</b>`});
 tip.innerHTML=`<b>${c.V.dates[c.idx[i]]}</b>${rows}`;tip.hidden=false;
 const bw=svg.parentElement.getBoundingClientRect().width,left=px/c.W*r.width;tip.style.left=Math.min(Math.max(left+12,0),bw-170)+'px';tip.style.top='8px';
}
function suValOff(){const svg=document.getElementById('suVsvg'),tip=document.getElementById('suVtip');if(svg)svg.querySelectorAll('#suVx,[id^="suVd"]').forEach(n=>n.setAttribute('visibility','hidden'));if(tip)tip.hidden=true}
document.addEventListener('mousemove',e=>{if(e.target.closest&&e.target.closest('#suVsvg'))suValHover(e);else if(SU.vc)suValOff()});
document.addEventListener('change',e=>{const el0=e.target;if(el0&&el0.dataset&&el0.dataset.su==='am'){SU.am=el0.value;scheduleApp();return}const el=e.target;if(!el||(el.id!=='suVa'&&el.id!=='suVb'))return;const t=el.dataset.t,r=SU.vr[t]||(SU.vr[t]={});r.k='custom';if(el.id==='suVa')r.a=el.value;else r.b=el.value;scheduleApp()});

/* Textos que Stock Unlock da en inglés: valoraciones de analistas, cargos de directivos e industrias (en inglés se dejan tal cual) */
const SU_GRD={'buy':'Comprar','strong buy':'Compra fuerte','conviction buy':'Compra de convicción','long-term buy':'Comprar a largo plazo','accumulate':'Acumular','add':'Añadir','outperform':'Superar al mercado','outperformer':'Superar al mercado','market outperform':'Superar al mercado','sector outperform':'Superar al sector','overweight':'Sobreponderar','hold':'Mantener','neutral':'Neutral','equal-weight':'Ponderación igual','market weight':'Ponderación de mercado','sector weight':'Ponderación del sector','in-line':'En línea','market perform':'Como el mercado','sector perform':'Como el sector','peer perform':'Como sus pares','perform':'Como el mercado','underperform':'Peor que el mercado','sector underperform':'Peor que el sector','underweight':'Infraponderar','reduce':'Reducir','sell':'Vender','positive':'Positivo','negative':'Negativo','cautious':'Cauto'};
const suGrd=g=>{if(!g||LANG==='en')return g;return SU_GRD[String(g).trim().toLowerCase()]||g};
const SU_JOB=[['Chief Marketing and Customer Commercial Officer','Dir. de marketing y comercial'],['Global Chief Technical and Innovation Officer','Dir. técnico y de innovación global'],['Global Chief Communications, Sustainability and Strategic Partnerships Officer','Dir. global de comunicación, sostenibilidad y alianzas'],['Chief Executive Officer','CEO'],['Chief Financial Officer','CFO'],['Chief Operating Officer','COO'],['Co-Chief Operating Officer','Co-COO'],['Chief Information Officer','CIO'],['Chief Risk Officer','Dir. de riesgos'],['Chief Technology Officer','CTO'],['Chief Legal Officer','Dir. jurídico'],['Chief Accounting Officer','Dir. de contabilidad'],['Corporate Governance Officer','Resp. de gobierno corporativo'],['Executive Vice President','Vicepresidente ejecutivo'],['Executive VP','Vicepresidente ejecutivo'],['Senior Vice President','Vicepresidente sénior'],['Vice President','Vicepresidente'],['Vice Chairman','Vicepresidente del consejo'],['Co-President','Copresidente'],['Executive Chairman of the Board','Presidente ejecutivo del consejo'],['Chairman of the Board','Presidente del consejo'],['Executive Chairman','Presidente ejecutivo'],['Chairman','Presidente'],['President','Presidente'],['Lead Independent Director','Consejero independiente principal'],['Independent Director','Consejero independiente'],['Non-Executive Director','Consejero no ejecutivo'],['Director','Consejero'],['Member of the Executive Committee','miembro del comité ejecutivo'],['Executive Committee','comité ejecutivo'],['Representing the Employees','en representación de los empleados'],['Senior Deputy General Manager','Director general adjunto sénior'],['Executive Deputy General Manager','Director general adjunto ejecutivo'],['Deputy General Manager','Director general adjunto'],['General Manager','Director general'],['Deputy CEO','CEO adjunto'],['General Counsel','Asesor jurídico general'],['Wines and Spirits Division','división de Vinos y Licores'],['Division','división'],['Operating Unit','unidad operativa'],['Latin America','Latinoamérica'],['North America','Norteamérica'],['Europe','Europa'],['Asset and Wealth Management','Gestión de activos y patrimonios'],['Consumer& Investment Banking','Banca de consumo e inversión'],['Consumer & Investment Banking','Banca de consumo e inversión'],['Commercial & Investment Bank','Banca comercial y de inversión'],['Information Technology & Materials Management','Tecnología de la información y gestión de materiales'],['Information Technology','Tecnología de la información'],['Legal Affairs','Asuntos legales'],['Finance','Finanzas'],['of the','del'],['of','de'],['and','y'],['Global','Global'],['Board','consejo'],['Independent Deputy Chairman of the Supervisory Board','Vicepresidente independiente del consejo de supervisión'],['Independent Chairman of the Supervisory Board','Presidente independiente del consejo de supervisión'],['Independent Member of the Supervisory Board','Miembro independiente del consejo de supervisión'],['Member of the Supervisory Board','Miembro del consejo de supervisión'],['Member of the Executive Board','miembro del comité ejecutivo'],['Chairperson of the Executive Board','presidente del comité ejecutivo'],['Employee Representative','representante de los empleados'],['Employee Represntative','representante de los empleados'],['Chief People Officer','Dir. de personas'],['Labor Director','consejero laboral'],['Head','Responsable'],['Customer Services & Delivery','servicios al cliente'],['SAP product Engineering','ingeniería de producto de SAP'],['Research & Development / Pathfinding','I+D'],['Risk Management','gestión de riesgos'],['Corporate Information Technology','informática corporativa']];
const SU_JOBRE=new RegExp(SU_JOB.map(x=>x[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length).join('|').replace(/^/,'\\b(?:')+')\\b','g'),SU_JOBM=Object.fromEntries(SU_JOB);
const suJob=t=>{if(!t||LANG==='en')return t;return String(t).replace(/Manager-/g,'Manager - ').replace(SU_JOBRE,m=>SU_JOBM[m]||m)};
const SU_IND={'Banking':'Banca','Beverages':'Bebidas','Real Estate':'Inmobiliario','Semiconductors':'Semiconductores','Technology':'Tecnología','Software':'Software','Insurance':'Seguros','Biotechnology':'Biotecnología','Pharmaceuticals':'Farmacéuticas','Textiles, Apparel & Luxury Goods':'Textil, moda y lujo','Oil & Gas':'Petróleo y gas','Utilities':'Servicios públicos','Retail':'Comercio minorista','Automobiles':'Automóviles','Aerospace & Defense':'Aeroespacial y defensa','Telecommunication':'Telecomunicaciones','Media':'Medios','Healthcare':'Salud','Food Products':'Alimentación','Chemicals':'Químicas','Machinery':'Maquinaria','Hotels, Restaurants & Leisure':'Hoteles, restauración y ocio','Capital Markets':'Mercados de capitales','Financial Services':'Servicios financieros','Consumer Products':'Productos de consumo','Metals & Mining':'Metales y minería','Transportation':'Transporte','Electrical Equipment':'Equipamiento eléctrico','Diversified Financial Services':'Servicios financieros diversificados','Health Care Providers & Services':'Servicios sanitarios','Tobacco':'Tabaco','Household Products':'Productos del hogar'};
const suInd=x=>(!x||LANG==='en')?x:(SU_IND[x]||x);
/* --- Analistas --- */
function suAn(d,D){
 const A=D.an,s=d.stock,rows=A.gr||[];let h='';
 h+=`<div class="su-two">${suAnalyst(s,suCurPx(d))||suMsg('Sin objetivos de analistas.')}<div class="card"><div class="su-ph"><h3>Recomendaciones en el tiempo</h3><span class="muted">Últimos ${A.tr.length} meses</span></div>${A.tr.length?suStackCols(A.tr):'<p class="muted">Sin datos.</p>'}</div></div>`;
 if(rows.length)h+=`<div class="card"><div class="su-ph"><h3>Latest Analyst Ratings</h3>${suGrNote(rows)}</div>${suTbl(['Fecha','Entidad','Acción','Antes','Ahora'],rows.map(r=>`<tr><td>${suDate(r[0])}</td><td>${esc(r[1])}</td><td>${esc(SU_ACT[r[2]]||r[2])}</td><td>${esc(suGrd(r[3])||'—')}</td><td><b>${esc(suGrd(r[4]))}</b></td></tr>`))}</div>`;
 h+=suEstChg(d,D);
 return h;
}
function suGrNote(rows){const d=rows[0]&&rows[0][0];if(!d)return '';const days=Math.floor((Date.now()-new Date(d))/864e5);return `<span class="muted">Último: ${suDate(d)}${days>45?' · la fuente no registra cambios más recientes':''}</span>`}
/* Estimación de analistas como % de cambio (Net / YoY / CAGR), filas Low/Avg/High */
const SU_NM={eps:'BPA',revenue:'Ingresos',netIncome:'Beneficio neto',ebitda:'EBITDA',ebit:'EBIT',fcf:'Flujo de caja libre',ocf:'Flujo operativo',dps:'Dividendo por acción',capex:'Capex',grossIncome:'Beneficio bruto'};
function suEstChg(d,D){
 const E=D.an.est,s=d.stock;if(!E)return '';const keys=Object.keys(SU_NM).filter(k=>E[k]&&E[k].length);if(!keys.length)return '';
 const ccy=D.an.ccy||s.repCcy,k=keys.includes(SU.am)?SU.am:(keys.includes('revenue')?'revenue':keys[0]),m=SU.amode||'yoy',now=String(new Date().getFullYear());
 const all=E[k],ys=all.filter(x=>x[0]>=now);if(!ys.length)return '';
 const prev=x=>{const p=all.find(z=>+z[0]===+x[0]-1);return p};
 const money=k==='eps'||k==='dps'?v=>fmt(suCv(v,ccy),2):v=>suBig(v,ccy);
 const cell=(v,b,n)=>{if(v==null||b==null||!(b>0&&v>0)&&m!=='net')return '<td>—</td>';
  if(m==='net'){const x=v-b;return `<td class="${x>=0?'g':'r'}">${x>=0?'▲':'▼'} ${money(Math.abs(x))}</td>`}
  const x=m==='cagr'?(n>0?(Math.pow(v/b,1/n)-1)*100:null):(v/b-1)*100;if(x==null||!isFinite(x))return '<td>—</td>';
  return `<td class="${x>=0?'g':'r'}">${x>=0?'▲':'▼'} ${fmt(Math.abs(x),2)} %</td>`};
 const base0=prev(ys[0]),by=base0?+base0[0]:null,bv=(i)=>base0?(base0[5]!=null?base0[5]:base0[1]):null;
 const row=(lbl,i)=>`<tr><td><b>${lbl}</b></td>${ys.map((x,j)=>{const v=x[i];if(m==='cagr'){const b=base0?(base0[5]!=null?base0[5]:base0[i]):null;return cell(v,b,+x[0]-by)}
  const p=j?ys[j-1]:base0;const b=p?(j?p[i]:(p[5]!=null?p[5]:p[i])):null;return cell(v,b,1)}).join('')}</tr>`;
 const tb=[['pill','net','Neto'],['pill','yoy','YoY'],['pill','cagr','CAGR']].map(a=>`<button class="chip${m===a[1]?' on':''}" data-su="amode" data-k="${a[1]}">${a[2]}</button>`).join('');
 const help={net:'Net es el cambio absoluto de cada estimación respecto al año anterior.',yoy:'YoY es el % de cambio de cada estimación de analistas respecto al año anterior.',cagr:'CAGR es el crecimiento anual compuesto desde el último año con dato real.'}[m];
 return `<div class="card"><div class="su-ph"><h3>${esc(SU_NM[k])}: estimación de analistas como % de cambio</h3><span class="su-vbar" style="margin:0"><select class="su-in" style="width:auto" data-su="am">${keys.map(x=>`<option value="${x}"${x===k?' selected':''}>${SU_NM[x]}</option>`).join('')}</select>${tb}</span></div><p class="muted su-src">${help}</p>
 <div style="overflow-x:auto">${suTbl([''].concat(ys.map(x=>x[0])),[row('Mínimo',3),row('Media',1),row('Máximo',2)])}</div></div>`;
}
/* --- Insiders --- */
function suIns(d,D){
 const I=D.ins;let h='';const c=I.cur;
 h+=`<div class="card"><div class="su-ph"><h3>Quién posee la empresa</h3></div>${I.own.length?suTbl(['Tipo','% del capital','Valor de mercado'],I.own.map(o=>`<tr><td>${esc({Insider:'Insiders',Institutional:'Instituciones','Common & Other':'Resto'}[o[0]]||o[0])}</td><td>${suP(o[1])}</td><td>${suBig(o[2],c)}</td></tr>`)):'<p class="muted">Sin datos.</p>'}</div>
${I.tx.length?`<div class="card"><div class="su-ph"><h3>Operaciones de insiders</h3><span class="muted">${I.tx.length} más recientes</span></div><div class="su-scroll">${suTbl(['Fecha','Quién','Operación','Acciones','Precio','Importe'],I.tx.map(t=>`<tr><td>${suDate(t[0])}</td><td class="su-cl">${esc(t[1])}<br><span class="muted">${esc(suJob(t[2]))}</span></td><td class="${t[4]?'r':'g'}">${esc({Buy:'Compra',Sell:'Venta',Grant:'Concesión'}[t[3]]||t[3])}</td><td>${t[5]==null?'—':fmt(t[5],0)}</td><td>${t[6]==null?'—':suPrice(t[6],t[8])}</td><td>${t[7]==null?'—':suBig(t[7],t[8])}</td></tr>`))}</div></div>`:''}`;
 if(I.hold.length)h+=`<div class="card"><div class="su-ph"><h3>Mayores accionistas</h3></div>${suTbl(['Accionista','Acciones','Último movimiento','Fecha'],I.hold.map(x=>`<tr><td class="su-cl">${esc(x[0])}</td><td>${fmt(x[1],0)}</td><td class="${x[2]>0?'g':x[2]<0?'r':''}">${x[2]?(x[2]>0?'+':'')+fmt(x[2],0)+(x[3]!=null?' ('+suS(x[3],1)+')':''):esc({Hold:'Sin cambios'}[x[4]]||x[4]||'—')}</td><td>${suDate(x[5])}</td></tr>`))}</div>`;
 if(I.ex.length)h+=`<div class="card"><div class="su-ph"><h3>Directivos y remuneración</h3></div>${suTbl(['Nombre','Cargo','Remuneración','Desde'],I.ex.map(x=>`<tr><td><b>${esc(x[0])}</b></td><td class="su-cl">${esc(suJob(x[1]))}</td><td>${x[2]?suBig(x[2],x[3]):'—'}</td><td>${esc(x[4]||'—')}</td></tr>`))}</div>`;
 return h;
}
/* --- Novedades --- */
/* Noticias: primero las de Yahoo Finanzas en español (si hay al menos 2); si no, las de Stock Unlock */
function suNewsList(D){if(LANG==='en')return D.up.news;const y=(typeof remNewsEs!=='undefined'&&remNewsEs&&remNewsEs[D.t])||[];const es=y.map(n=>[n[0],n[1],n[2],n[3],n[4]?'Noticia general del mercado':'']);return es.length>=2?es:es.concat(D.up.news)}   // sin suficientes noticias en español se completan con las de Stock Unlock (inglés)
function suUp(d,D){
 const U=Object.assign({},D.up,{news:suNewsList(D),pr:D.up.pr.filter(n=>n[1])});
 const news=U.news.length?`<div class="su-news">${U.news.map(n=>`<a href="${suOk(n[3])}" target="_blank" rel="noopener noreferrer"><span class="muted">${esc(n[2])} · ${suAgo(n[0])}</span><b>${esc(n[1])}</b>${n[4]?`<small>${esc(n[4])}</small>`:''}</a>`).join('')}</div>`:'<p class="muted">Sin noticias.</p>';
 return `<div class="su-two su-novs"><div class="card"><div class="su-ph"><h3>Noticias</h3><span class="muted">${U.news.length}</span></div>${news}</div>
 <div style="display:grid;gap:16px;align-content:start"><div class="card"><div class="su-ph"><h3>Comunicados de prensa</h3><span class="muted">${U.pr.length}</span></div>${U.pr.length?`<div class="su-news">${U.pr.map(n=>`<a href="${suOk(n[2])}" target="_blank" rel="noopener noreferrer"><span class="muted">${suDate(new Date(n[0]*1000).toISOString().slice(0,10))}</span><b>${esc(n[1])}</b></a>`).join('')}</div>`:'<p class="muted">Sin comunicados.</p>'}</div>
${U.fil.length?`<div class="card"><div class="su-ph"><h3>Registros oficiales (SEC)</h3></div><div class="su-news">${U.fil.map(n=>`<a href="${suOk(n[2])}" target="_blank" rel="noopener noreferrer"><span class="muted">${suDate(n[0])}</span><b>${esc(n[1])}</b></a>`).join('')}</div></div>`:''}</div></div>`;
}
/* --- Previsiones --- */
function suFc(d,D){
 const A=D.an,E=A.est,s=d.stock,ccy=A.ccy||s.repCcy;if(!E||!Object.keys(E).length)return suMsg('No hay previsiones de analistas para este activo.');
 const NM={eps:'BPA',revenue:'Ingresos',netIncome:'Beneficio neto',ebitda:'EBITDA',fcf:'Flujo de caja libre',dps:'Dividendo por acción'},big=k=>k==='eps'||k==='dps'?x=>fmt(suCv(x,ccy),2):x=>suBig(x,ccy);
 const yrs=[...new Set(Object.values(E).flatMap(a=>a.map(x=>x[0])))].sort(),now=String(new Date().getFullYear());
 const row=k=>{const m=Object.fromEntries((E[k]||[]).map(x=>[x[0],x]));return `<tr><td><b>${NM[k]}</b></td>${yrs.map(y=>{const x=m[y];if(!x)return '<td>—</td>';const real=x[5]!=null&&y<now,fut=y>=now;return `<td>${big(k)(real?x[5]:x[1])}${real?'':' <span class="muted" title="Estimación media de analistas">e</span>'}${fut&&x[2]!=null?`<br><small class="muted">${big(k)(x[3])} – ${big(k)(x[2])}</small>`:''}</td>`}).join('')}</tr>`};
 const eps=(E.eps||[]).map(x=>{const r=x[5]!=null&&x[0]<now;return [x[0],r?x[5]:x[1],!r]});
 const e1=(E.eps||[]).filter(x=>x[0]>=now).map(x=>x),pe0=s.pe5||s.pe||15,lp=suCv(suCurPx(d),d.price.ccy);
 return `<div class="su-two"><div class="card"><div class="su-ph"><h3>BPA: real y previsto</h3><span class="muted">USD por acción</span></div>${suCols(eps.map(x=>[x[0],suCv(x[1],ccy),x[2]]),x=>fmt(x,2))}<p class="muted su-src">Barras tenues = estimación media de analistas.</p></div>
 <div class="card"><div class="su-ph"><h3>Claves</h3></div><div class="su-mg one">${suM('PER actual',suF(s.pe),'pe')}${suM('PER futuro',suF(s.fpe),'fpe')}${suM('PER medio 5 años',suF(s.pe5))}${suM('Rend. beneficios',suP(s.earnYield),'ey')}${suM('CAGR BPA 3 años',suP(s.eps3))}${suM('Rentab. dividendo',suP(s.divYield))}${suM('Rentab. dividendo media 5 años',suP(s.dy5))}</div></div></div>
 <div class="card"><div class="su-ph"><h3>Estimaciones de analistas</h3><span class="muted">USD · «e» = estimación (media, con rango mín–máx)</span></div>${suTbl([''].concat(yrs.map(esc)),Object.keys(NM).filter(k=>E[k]).map(row),'su-est')}</div>
 ${e1.length&&lp?`<div class="card" id="suPeBox"><div class="su-ph"><h3>¿Qué precio saldría con tu PER?</h3><span class="muted">Precio actual: ${suPrice(suCurPx(d),d.price.ccy)}</span></div>
 <label class="muted">PER objetivo <input type="number" step="0.5" min="1" value="${SU.pe&&SU.pe[d.t]!=null?esc(SU.pe[d.t]):fmt(pe0,1).replace(',','.')}" data-su="pe" class="su-in"></label>
 ${suTbl(['Año','BPA estimado','Precio implícito','Frente al precio actual'],e1.map(x=>`<tr data-eps="${suCv(x[1],ccy)}" data-lp="${lp}"><td>${esc(x[0])}</td><td>${fmt(suCv(x[1],ccy),2)}</td><td class="su-pi"></td><td class="su-pu"></td></tr>`))}</div>`:''}`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-su]');if(!b)return;const a=b.dataset.su;
 if(a==='tab'){SU.tab[b.dataset.t]=b.dataset.k;scheduleApp()}
 else if(a==='fsec'){SU.fsec=b.dataset.k;scheduleApp()}else if(a==='fper'){SU.fper=b.dataset.k;scheduleApp()}else if(a==='vsel'){const t=b.dataset.t,k=b.dataset.k,L=(SU.vsel[t]||[]).slice(),ix=L.indexOf(k);if(ix>=0){if(L.length>1)L.splice(ix,1)}else if(L.length<6)L.push(k);SU.vsel[t]=L;scheduleApp()}
 else if(a==='amode'){SU.amode=b.dataset.k;scheduleApp()}
 else if(a==='vrg'){SU.vr[b.dataset.t]={k:b.dataset.k};scheduleApp()}
});
function suPeCalc(){document.querySelectorAll('#suPeBox tr[data-eps]').forEach(tr=>{const i=document.querySelector('#suPeBox input[data-su="pe"]'),pe=Number(i&&i.value),eps=Number(tr.dataset.eps),lp=Number(tr.dataset.lp);if(!(pe>0)){tr.querySelector('.su-pi').textContent='—';tr.querySelector('.su-pu').textContent='—';return}const p=pe*eps,u=(p/lp-1)*100;tr.querySelector('.su-pi').textContent=fmt(p,2);const c=tr.querySelector('.su-pu');c.textContent=(u>=0?'+':'')+fmt(u,1)+' %';c.className='su-pu '+(u>=0?'g':'r')})}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-su="pe"]')){(SU.pe||(SU.pe={}))[curAsset]=e.target.value;suPeCalc()}});
const _renderAssetTabs=renderAsset;renderAsset=function(S){_renderAssetTabs(S);suPeCalc();suDrawVal();const b=document.querySelector('#assetBody .su-tabs'),o=b&&b.querySelector('.on');if(o)b.scrollLeft+=o.getBoundingClientRect().left-b.getBoundingClientRect().left-(b.clientWidth-o.offsetWidth)/2};
