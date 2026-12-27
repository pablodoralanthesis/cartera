/* ===== Stock Unlock: descarga y normaliza las fichas de activos (ETF y acciones).
   Se usa en el navegador (su.js) y en GitHub (stockunlock.js). La API es pública, sin clave. =====
   Los datos que la web muestra bloqueados (marcadores 420.69 / 42069) se descartan. */
function suCutTxt(t,n){t=String(t||'').replace(/\s+/g,' ').trim();if(t.length<=n)return t;const c=t.slice(0,n),i=c.lastIndexOf('. ');return i>n*.5?c.slice(0,i+1):c.slice(0,c.lastIndexOf(' '))+'…'}
const suHash=t=>{t=String(t);let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)+t.length};
// Traducción automática inglés→español (solo texto público de la empresa, sin datos personales). Devuelve null si falla.
async function suGtx(t){try{const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q='+encodeURIComponent(t));if(!r.ok)return null;const j=await r.json(),o=(j[0]||[]).map(x=>x[0]).join('');return o&&o.trim()?o.trim():null}catch(e){return null}}
const SU_API='https://api.stockunlock.com/';
const SU_EP={
 price:t=>'stockDetails/getTickerPriceData?ticker='+t,
 ov:t=>'stockDetails/getTickerOverviewNoAuthV2?ticker='+t,
 etf:t=>'etfDetails/getEtfOverview?etf='+t,
 score:t=>'stockUnlockScore/calculateTickerScoreNoAuth?isDataMasked=true&needAiSummaries=true&ticker='+t,
 an:t=>'stockDetails/getTickerAnalystNoAuth?ticker='+t,
 fin:t=>'stockDetails/getTickerFinancialsNoAuth?ticker='+t,
 peers:t=>'stockDetails/getTickerPeers?ticker='+t
};
const suN=v=>typeof v==='number'&&isFinite(v)&&v!==42069&&v!==420.69?v:null;
const suPos=v=>suN(v)>0?v:null;   // con pérdidas llegan PER y PEG a 0 o negativos: no significan nada
const suOr=(...a)=>{for(const v of a){const n=suN(v);if(n!=null)return n}return null};
function suLast(m){ // último valor real de una serie {ttm:{fecha:valor},yearly:{...}}
 if(!m)return null;
 for(const k of ['ttm','yearly']){const s=m[k];if(!s)continue;const ks=Object.keys(s).sort().reverse();for(const d of ks){const v=suN(s[d]);if(v!=null)return v}}
 return null;
}
function suYears(m,mult,n){ // [[año, valor]] ascendente, solo años con dato real
 const s=m&&m.yearly;if(!s)return [];
 return Object.keys(s).sort().reverse().map(d=>[d.slice(0,4),suN(s[d])]).filter(x=>x[1]!=null).slice(0,n||5).reverse().map(x=>[x[0],x[1]*(mult||1)]);
}
async function suFetchAll(t,get){
 t=encodeURIComponent(t);
 const price=await get(SU_EP.price(t)),ov=await get(SU_EP.ov(t));
 if(ov&&ov.companyData&&ov.companyData.name){
  const [score,an,fin,peers]=await Promise.all([get(SU_EP.score(t)),get(SU_EP.an(t)),get(SU_EP.fin(t)),get(SU_EP.peers(t))]);
  return {k:'stock',price,ov,score,an,fin,peers};
 }
 const etf=await get(SU_EP.etf(t));
 if(etf&&etf.etfData&&etf.etfData.name)return {k:'etf',price,etf};
 return null;
}
function suNormalize(t,R){
 if(!R)return null;
 const p=(R.price&&R.price.priceData)||{},pc=p.price||{},ch=p.change||{},tm=p.time||{};
 const out={t,k:R.k,at:new Date().toISOString(),
  price:{p:suN(pc.marketHours),ccy:pc.symbolPriceCurrency||'',chg:suN(ch.marketHoursAmount),pct:suN(ch.marketHoursPercent),ext:suN(pc.outsideMarketHours),extPct:suN(ch.outsideMarketHoursPercent),time:tm.lastUpdatedAt||'',live:!!tm.isPriceRealtime,mh:!!tm.isMarketHours,pre:!!tm.hasPreMarketTradeBeenExecuted}};
 if(R.k==='etf'){
  const e=R.etf.etfData,a=e.assets||{},r=e.ratios||{},h=e.holdings||{},d=e.diversification||{},dv=e.dividendData||{},is=e.insightScore||{};
  Object.assign(out,{name:e.name,logo:e.logoUrl||'',score:is.meetsThreshold===false?null:suN(is.generalScore),
   etf:{aum:suN(a.assetsUnderManagement),aumCcy:a.assetCurrency||'',nav:suN(a.netAssetValue),ter:suN(r.expenseRatio),terGrade:(r.expenseRatioGrade&&r.expenseRatioGrade.grade)||'',terLabel:(r.expenseRatioGrade&&r.expenseRatioGrade.label)||'',
    pe:suN(r.priceEarnings),pb:suN(r.priceBook),yield:suN(dv.yield),rate:suN(dv.rate),avgVol:suN(e.avgVolume),segment:e.investmentSegment||'',country:e.homeCountry||'',inception:e.inceptionDate||'',site:e.website||'',primary:e.primarySymbol||'',
    lev:!!e.isLeveraged,inv:!!e.isInverse,hCount:h.totalCount||0,hDate:h.lastUpdated||'',
    sectors:(d.sector||[]).map(x=>[x.name,x.percent]),countries:(d.country||[]).map(x=>[x.name,x.percent]),
    holdings:(h.holdings||[]).slice(0,100).map(x=>[x.symbol||'',x.name||'',suN(x.generalScore),suN(x.percent),suN(x.value),suN(x.share)])}});
  return out;
 }
 const o=R.ov,cd=o.companyData||{},cp=o.companyProfile||{},dv=o.dividendData||{},r=o.priceRatios||{},ss=o.shareStatsData||{};
 const an=R.an||{},pt=an.priceTargets||{},tr=(((an.recommendationTrendsGraph||{}).data)||[]).slice(-1)[0];
 const F=(R.fin&&R.fin.financials&&R.fin.financials.data)||{},IS=F.incomeStatement||{},CF=F.cashFlow||{},M=F.metrics||{},cur=cd.reportedCurrency||'';
 const md=(R.score&&R.score.metadata)||{};
 const cats=(()=>{const G=(R.score&&R.score.groupToInsightsData)||{},o={};Object.keys(G).forEach(k=>{const a=G[k]&&G[k].metadata&&G[k].metadata.averageScore;if(typeof a==='number'&&isFinite(a)&&a>0&&a<=5)o[k]=+a.toFixed(2)});return Object.keys(o).length?o:null})();
 // Avisos: Stock Unlock da gratis cuántos hay y el texto explicativo de cada uno (en inglés). La nota numérica asociada no se usa: sin cuenta llega enmascarada.
 const ai=(R.score&&R.score.aiData)||{},wtx={};Object.keys(ai.aiSummaries||{}).forEach(k=>{const v=ai.aiSummaries[k];if(typeof v==='string'&&v.trim())wtx[k]=v.trim()});
 const warn={n:Math.max(Number(ai.numWarnings)||0,Object.keys(wtx).length),txt:wtx};
 Object.assign(out,{name:cd.name||cp.name||t,logo:cp.logo||md.logoUrl||'',warn,score:md.isInsightsDataSufficient===false?null:suN(md.generalScore),cats:null,
  stock:{mcap:suN(ss.marketCapNew),mcapCcy:ss.marketCapCurrency||'',mcapUsd:suN(md.marketCap&&md.marketCap.marketCapUsd),size:(md.marketCap&&md.marketCap.size)||'',
   industry:cd.industry||'',sector:cp.gicsSector||'',gics:cp.gicsIndustry||'',exchange:cp.exchange||'',country:cp.country||'',primary:cd.primarySymbol||'',repCcy:cur,
   eps:suN(ss.earningsPerShareTtm),pe:suPos(r.priceEarningsTtm),fpe:suPos(r.forwardPe),peg:suPos(r.pegRatio),pb:suN(r.priceBook),ps:suN(r.priceSalesTtm),pfcf:suN(r.priceFreeCashflowTtm),
   fcfYield:suN(r.freeCashFlowYield),earnYield:suN(r.earningsYield),pe5:suPos(r.avgPriceToEarnings5yr),dy5:suN(r.avgDividendYield5yr),
   revYoy:suN(r.revenueYoyChange),rev3:suN(r.revenueThreeYearCagr),eps3:suN(r.epsThreeYearCagr)||null,fcf3:suN(r.fcfThreeYearCagr),
   divRate:suN(dv.rate),divYield:suN(dv.yield),payout:suN(dv.payoutRatio),fcfPayout:suN(dv.fcfPayoutRatio),freq:dv.frequency||'',exDiv:dv.exDividendDate||'',payDate:dv.payDate||'',
   nextEarn:ss.nextEarningsDate||'',lp:suN(ss.currentPrice),shares:suN(ss.dilutedAverageSharesOutstanding),
   hi52:suN(ss.ttmStockPriceHigh),lo52:suN(ss.ttmStockPriceLow),ch1:suN(ss.priceChange1Y),ch3:suN(ss.priceChange3Y),ch5:suN(ss.priceChange5Y),ch10:suN(ss.priceChange10Y),
   employees:suN(cp.totalEmployees),ipo:cp.ipoDate||'',site:cp.companyUrl||'',desc:suCutTxt(cp.description,700),
   gm:suLast(M.grossMargin),om:suLast(M.operatingMargin),nm:suLast(M.netMargin),fm:suLast(M.freeCashFlowMargin),roe:suLast(M.returnOnEquity),roic:suLast(M.returnOnInvestedCapital),cr:suLast(M.currentRatio),de:suLast(M.debtToEquityRatio),
   fin:{ccy:cur,rev:suYears(IS.revenue,1e6),ni:suYears(IS.netIncome,1e6),fcf:suYears(CF.freeCashFlow,1e6)},
   an:pt.mean!=null?{hi:suN(pt.high),lo:suN(pt.low),mean:suN(pt.mean),ccy:pt.toCurrency||'',date:pt.targetDate||'',cur:suN(an.currentStockPrice),
    tr:tr?[tr.numStrongBuys||0,tr.numBuys||0,tr.numHolds||0,tr.numSells||0,tr.numStrongSells||0]:null}:null,
   peers:((R.peers&&R.peers.peers)||[]).slice(0,10).map(x=>[x.ticker,x.name,suN(x.currentPrice),x.currency||'',suN(x.pricePercentChange),suN(x.insightsScore)])}});
 return out;
}


/* ---------- Detalle para las pestañas (financieros, valoración, dividendos, analistas, insiders, novedades, previsiones) ---------- */
const SU_EP2={
 div:t=>'stockDetails/getTickerDividendsNoAuth?ticker='+t,edv:t=>'etfDetails/getEtfDividendsNoAuth?etf='+t,
 ratios:t=>'freeForm/getDailyRatiosNoAuthFreemium?ticker='+t,ins:t=>'stockDetails/getTickerInsiderNoAuth?ticker='+t,
 news:t=>'stockDetails/getNews?ticker='+t,pr:t=>'stockDetails/getTickerPressReleases?ticker='+t,fil:t=>'stockDetails/getTickerFilings?ticker='+t
};
async function suFetchDetail(t,k,get,R0){
 const e=encodeURIComponent(t);
 if(k==='etf')return {k,div:await get(SU_EP2.edv(e))};
 const [div,ratios,ins,news,pr,fil]=await Promise.all([get(SU_EP2.div(e)),get(SU_EP2.ratios(e)),get(SU_EP2.ins(e)),get(SU_EP2.news(e)),get(SU_EP2.pr(e)),get(SU_EP2.fil(e))]);
 const g=R0||{};
 return {k,div,ratios,ins,news,pr,fil,ov:g.ov||await get(SU_EP.ov(e)),an:g.an||await get(SU_EP.an(e)),fin:g.fin||await get(SU_EP.fin(e))};
}
const SU_CP={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
const suFix=s=>{s=String(s==null?'':s);if(!/[\u00c2\u00c3]/.test(s))return s;try{return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(s,c=>{const k=c.charCodeAt(0);return SU_CP[k]||k}))}catch(e){return s}};
const suR=(v,d)=>v==null?null:Number(v.toPrecision(d||7));
const suSer=(m,key,n)=>{const s=m&&m[key];return s?Object.keys(s).sort().reverse().map(d=>[d,suN(s[d])]).filter(x=>x[1]!=null).slice(0,n).map(x=>[x[0],suR(x[1])]):[]};
function suFlat(nodes,data,dep,out){nodes.forEach(n=>{const m=data[n.kpi]||{},y=suSer(m,'yearly',5),q=suSer(m,'quarterly',6),t=suSer(m,'ttm',5);
 if(n.format==='displayOnly'||y.length||q.length||t.length)out.push([n.kpi,n.displayName,dep,n.bold?1:0,n.format,y,q,t]);suFlat(n.nestedKpis||[],data,dep+1,out)})}
const SU_VAL=['priceToEarnings','priceToEbitda','priceToFreeCashFlow','priceToOperatingCashFlow','priceToOperatingIncome','priceToSales','priceToBook','evToEarnings','evToEbit','evToEbitda','evToFreeCashFlow','evToOperatingCashFlow','evToSales','forwardPe'];
const SU_AVG5={priceToEarnings:'avgPriceToEarnings5yr',priceToEbitda:'avgPriceToEbitda5yr',priceToFreeCashFlow:'avgPriceToFcf5yr',priceToOperatingCashFlow:'avgPriceToOcf5yr',priceToOperatingIncome:'avgPriceToOi5yr',priceToSales:'avgPriceToSales5yr'};
const suTrim=a=>{if(a.length<3)return a;const i=a.findIndex(x=>x[1]!==a[0][1]);return i<2?a:a.slice(i)};
function suNormDiv(D){
 if(!D||!(D.allDividendPayments||[]).length&&!D.currentDividendData)return null;
 const c=D.currentDividendData;
 return {cur:c?{yield:suN(c.yield),rate:suN(c.rate),freq:c.frequency||'',exDiv:c.exDividendDate||'',payDate:c.payDate||'',payout:suN(c.payoutRatio),fcfPayout:suN(c.fcfPayoutRatio),ocfPayout:suN(c.ocfPayoutRatio),ebitdaPayout:suN(c.ebitdaPayoutRatio)}:null,
  cagr:(D.cagrs||[]).map(x=>[x.years,suR(suN(x.value),5)]).filter(x=>x[1]!=null),
  pay:(D.allDividendPayments||[]).map(x=>[x.payDate||'',x.exDividendDate||'',suR(suN(x.amount),6),x.currency||'',x.frequencyLabel||'']),   // todo el histórico: el gráfico de dividendos por año enseña todos los años disponibles
  dps:suTrim((D.historicalDividendPerShare||[]).map(x=>[x.date,suR(suN(x.value),5)]).filter(x=>x[1]!=null)),
  yld:suTrim((D.historicalDividendYields||[]).filter((x,i,a)=>i%3===0||i===a.length-1).map(x=>[x.date,suR(suN(x.value),4)]).filter(x=>x[1]!=null))};
}
function suNormDetail(t,R){
 if(!R)return null;const out={t,k:R.k,at:new Date().toISOString(),div:suNormDiv(R.div)};
 if(R.k==='etf')return out;
 const F=(R.fin&&R.fin.financials)||{},D=F.data||{},M=F.kpiMetadata||{},fin={ccy:F.reportedCurrency||'',sec:{}};
 [['incomeStatement','is'],['balanceSheet','bs'],['cashFlow','cf'],['metrics','mt']].forEach(([a,b])=>{const o=[];suFlat(M[a]||[],D[a]||{},0,o);fin.sec[b]=o});
 out.fin=fin;
 const RT=R.ratios;
 if(RT&&RT.seriesByKpi&&RT.dates){
  const S=RT.seriesByKpi,ref=S.priceToEarnings||S.priceToSales||[],i0=Math.max(0,ref.findIndex(x=>suN(x)!=null)),idx=[];
  for(let i=i0;i<RT.dates.length;i+=1)idx.push(i);   // diario: con saltos de 5 en 5 el gráfico salía sin picos
  const ser={},avg={};
  SU_VAL.forEach(k=>{const a=S[k];if(!a)return;const v=idx.map(i=>suR(suN(a[i]),5));if(v.some(x=>x!=null)){ser[k]=v;const w=v.filter(x=>x!=null);avg[k]=suR(w.reduce((x,y)=>x+y,0)/w.length,5)}});
  const pr=(R.ov&&R.ov.priceRatios)||{};Object.keys(SU_AVG5).forEach(k=>{const v=suN(pr[SU_AVG5[k]]);if(v!=null)avg[k+'5']=suR(v,5)});
  out.val={dates:idx.map(i=>RT.dates[i]),s:ser,avg};
 }
 const an=R.an||{},g=((an.recommendationTrendsGraph||{}).data)||[];
 const est={};['eps','revenue','netIncome','ebitda','ebit','fcf','ocf','dps','capex','grossIncome'].forEach(k=>{const e=an.estimates&&an.estimates[k];if(!e)return;
  const a=(e.annual||[]).filter(x=>!x.locked&&suN(x.avg)!=null).map(x=>[x.period.slice(0,4),suR(suN(x.avg)),suR(suN(x.high)),suR(suN(x.low)),x.numberAnalysts||null,suR(suN(x.actual))]);if(a.length)est[k]=a});
 const epsRow=(fin.sec.is||[]).find(r=>r[0]==='dilutedEps'),epsY=Object.fromEntries(((epsRow&&epsRow[5])||[]).map(x=>[x[0].slice(0,4),x[1]]));
 if(est.eps)est.eps.forEach(x=>{x[5]=epsY[x[0]]!=null?epsY[x[0]]:null});if(est.dps)est.dps.forEach(x=>{x[5]=null});
 out.an={ccy:an.reportedCurrency||'',tr:g.slice(-36).map(x=>[x.date,x.numStrongBuys||0,x.numBuys||0,x.numHolds||0,x.numSells||0,x.numStrongSells||0]),
  gr:(an.gradeChanges||[]).slice(0,30).map(x=>[x.date,x.institution||'',x.actionLabel||'',x.previousGrade||'',x.newGrade||'']),est};
 const I=R.ins||{},seen=new Set(),hold=[];
 (I.ownership||[]).slice().sort((a,b)=>(b.shareCount||0)-(a.shareCount||0)).forEach(x=>{const n=x.owner&&x.owner.name;if(!n||seen.has(n)||hold.length>=15)return;seen.add(n);hold.push([suFix(n),x.shareCount||0,x.change||0,suR(suN(x.percentChangeShares),4),x.transactionTypeLabel||'',x.filingDate||''])});
 out.ins={cur:I.symbolPriceCurrency||'',own:(I.ownershipBreakdown||[]).map(x=>[x.label,suR(suN(x.percentOwned),5),suN(x.marketValue)]),
  ex:(I.companyExecutives||[]).slice().sort((a,b)=>(b.compensation||0)-(a.compensation||0)).slice(0,12).map(x=>[suFix(String(x.name||'').trim()),suFix(x.position||''),x.compensation||null,x.compensationCurrency||'',x.yearAppointed||'',x.age||null]),
  hold,tx:(I.transactions||[]).slice(0,40).map(x=>[x.date,suFix((x.officer&&x.officer.name)||''),suFix((x.officer&&x.officer.positionTitle)||''),(x.transactionType&&x.transactionType.label)||'',(x.transactionType&&x.transactionType.isSale)?1:0,x.numShares||null,suN(x.price),suN(x.amount),x.currency||''])};
 out.up={news:((R.news&&R.news.news)||[]).slice(0,30).map(x=>[x.datetime,suFix(x.title),x.source||'',x.url||'',suFix(String(x.summary||'').slice(0,240))]),
  pr:(((R.pr&&R.pr.pressRelease)||{}).releases||[]).slice(0,25).map(x=>[x.datetime,suFix(x.title),x.url||'']),
  fil:(((R.fil&&R.fil.secFilings)||{}).filings||[]).slice(0,25).map(x=>[x.filedDate||x.date||x.datetime||'',x.form||x.type||'',x.url||x.reportUrl||''])};
 return out;
}
/* Historial de precios para el gráfico: diario (400 últimos días) + semanal (antes) + minuto a minuto de la última sesión */
const suFetchHist=(t,get)=>get('stockDetails/getTickerPriceHistory?ticker='+encodeURIComponent(t));
function suNormHist(t,R){
 const h=R&&R.priceHistoryData;if(!h||!(h.allEod||[]).length)return null;
 const a=h.allEod.filter(x=>suN(x.close)!=null),n=a.length,e=[];
 a.forEach((x,i)=>{if(i>=n-400||i%5===0||i===n-1)e.push([Math.round(x.timestamp/86400),suR(x.close,6)])});
 const l=(h.lastDay||[]).filter((x,i,b)=>suN(x.close)!=null&&(i%3===0||i===b.length-1)).map(x=>[x.timestamp,suR(x.close,6)]);
 return {t,ccy:h.currency||'',pc:suN(h.previousClose),d1:l,e};
}
// ¿Bloque sin ningún dato? (nulo, vacío o con todo lo de dentro vacío)
const suVac=x=>x==null||x===''||typeof x==='object'&&Object.values(x).every(suVac);
if(typeof module!=='undefined')module.exports={suVac,suHash,suGtx,suFetchAll,suNormalize,suFetchDetail,suNormDetail,suFetchHist,suNormHist};
