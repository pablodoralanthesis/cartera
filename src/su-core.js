/* ===== Stock Unlock: descarga y normaliza las fichas de activos (ETF y acciones).
   Se usa en el navegador (su.js) y en GitHub (stockunlock.js). La API es pública, sin clave. =====
   Los datos que la web muestra bloqueados (marcadores 420.69 / 42069) se descartan. */
const SU_API='https://api.stockunlock.com/';
const SU_EP={
 price:t=>'stockDetails/getTickerPriceData?ticker='+t,
 ov:t=>'stockDetails/getTickerOverviewNoAuthV2?ticker='+t,
 etf:t=>'etfDetails/getEtfOverview?etf='+t,
 score:t=>'stockUnlockScore/calculateTickerScoreNoAuth?isDataMasked=true&needAiSummaries=false&ticker='+t,
 an:t=>'stockDetails/getTickerAnalystNoAuth?ticker='+t,
 fin:t=>'stockDetails/getTickerFinancialsNoAuth?ticker='+t,
 peers:t=>'stockDetails/getTickerPeers?ticker='+t
};
const suN=v=>typeof v==='number'&&isFinite(v)&&v!==42069&&v!==420.69?v:null;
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
  price:{p:suN(pc.marketHours),ccy:pc.symbolPriceCurrency||'',chg:suN(ch.marketHoursAmount),pct:suN(ch.marketHoursPercent),ext:suN(pc.outsideMarketHours),extPct:suN(ch.outsideMarketHoursPercent),time:tm.lastUpdatedAt||'',live:!!tm.isPriceRealtime}};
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
 Object.assign(out,{name:cd.name||cp.name||t,logo:cp.logo||'',score:md.isInsightsDataSufficient===false?null:suN(md.generalScore),
  stock:{mcap:suN(ss.marketCapNew),mcapCcy:ss.marketCapCurrency||'',mcapUsd:suN(md.marketCap&&md.marketCap.marketCapUsd),size:(md.marketCap&&md.marketCap.size)||'',
   industry:cd.industry||'',sector:cp.gicsSector||'',gics:cp.gicsIndustry||'',exchange:cp.exchange||'',country:cp.country||'',primary:cd.primarySymbol||'',repCcy:cur,
   eps:suN(ss.earningsPerShareTtm),pe:suN(r.priceEarningsTtm),fpe:suN(r.forwardPe),peg:suN(r.pegRatio),pb:suN(r.priceBook),ps:suN(r.priceSalesTtm),pfcf:suN(r.priceFreeCashflowTtm),
   fcfYield:suN(r.freeCashFlowYield),earnYield:suN(r.earningsYield),pe5:suN(r.avgPriceToEarnings5yr),dy5:suN(r.avgDividendYield5yr),
   revYoy:suN(r.revenueYoyChange),rev3:suN(r.revenueThreeYearCagr),eps3:suN(r.epsThreeYearCagr),fcf3:suN(r.fcfThreeYearCagr),
   divRate:suN(dv.rate),divYield:suN(dv.yield),payout:suN(dv.payoutRatio),fcfPayout:suN(dv.fcfPayoutRatio),freq:dv.frequency||'',exDiv:dv.exDividendDate||'',payDate:dv.payDate||'',
   nextEarn:ss.nextEarningsDate||'',shares:suN(ss.dilutedAverageSharesOutstanding),
   hi52:suN(ss.ttmStockPriceHigh),lo52:suN(ss.ttmStockPriceLow),ch1:suN(ss.priceChange1Y),ch3:suN(ss.priceChange3Y),ch5:suN(ss.priceChange5Y),ch10:suN(ss.priceChange10Y),
   employees:suN(cp.totalEmployees),ipo:cp.ipoDate||'',site:cp.companyUrl||'',desc:String(cp.description||'').slice(0,700),
   gm:suLast(M.grossMargin),om:suLast(M.operatingMargin),nm:suLast(M.netMargin),fm:suLast(M.freeCashFlowMargin),roe:suLast(M.returnOnEquity),roic:suLast(M.returnOnInvestedCapital),cr:suLast(M.currentRatio),de:suLast(M.debtToEquityRatio),
   fin:{ccy:cur,rev:suYears(IS.revenue,1e6),ni:suYears(IS.netIncome,1e6),fcf:suYears(CF.freeCashFlow,1e6)},
   an:pt.mean!=null?{hi:suN(pt.high),lo:suN(pt.low),mean:suN(pt.mean),ccy:pt.toCurrency||'',date:pt.targetDate||'',cur:suN(an.currentStockPrice),
    tr:tr?[tr.numStrongBuys||0,tr.numBuys||0,tr.numHolds||0,tr.numSells||0,tr.numStrongSells||0]:null}:null,
   peers:((R.peers&&R.peers.peers)||[]).slice(0,10).map(x=>[x.ticker,x.name,suN(x.currentPrice),x.currency||'',suN(x.pricePercentChange),suN(x.insightsScore)])}});
 return out;
}
if(typeof module!=='undefined')module.exports={suFetchAll,suNormalize};
