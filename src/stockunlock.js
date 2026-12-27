// Descarga de Stock Unlock (api.stockunlock.com, pública y sin clave) para los activos de la cartera.
// El navegador no puede llamarla directamente (CORS solo admite stockunlock.com), así que la lee el workflow
// «Datos del panel» y la guarda en data/stockunlock.json: node src/stockunlock.js <carpeta data>
const fs=require('fs'),path=require('path'),{suVac,suHash,suGtx,suFetchAll,suNormalize,suFetchDetail,suNormDetail,suFetchHist,suNormHist}=require('./su-core.js');
const out=process.argv[2]||'data',rd=f=>{try{return JSON.parse(fs.readFileSync(path.join(out,f),'utf8'))}catch(e){return null}};
const API='https://api.stockunlock.com/',sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){
 for(let i=0;i<3;i++){
  try{const r=await fetch(API+u,{headers:{'user-agent':'Mozilla/5.0','accept':'application/json'}});if(r.ok)return await r.json();if(r.status===429)await sleep(8000);else if(r.status>=400&&r.status<500)return null}catch(e){}
  await sleep(1500*(i+1));
 }
 return null;
}
(async()=>{
 const ST=JSON.parse(fs.readFileSync(path.join(__dirname,'statement.json'),'utf8'));
 const pos=rd('posiciones.json'),prev=rd('stockunlock.json')||{items:{}};
 const tickers=[...new Set([...(pos&&pos.assets||[]).map(a=>a.symbol),...ST.assets.map(a=>a.t)].filter(Boolean))];
 const items={};let ok=0;
 for(const t of tickers){
  try{const R=await suFetchAll(t,get),n=suNormalize(t,R);
   if(n){items[t]=n;ok++;try{const h=suNormHist(t,await suFetchHist(t,get));if(h){fs.mkdirSync(path.join(out,'su','h'),{recursive:true});fs.writeFileSync(path.join(out,'su','h',t+'.json'),JSON.stringify(h))}}catch(e){console.error('historial',t,e.message)}
   try{const dt=suNormDetail(t,await suFetchDetail(t,R.k,get,R));if(dt){fs.mkdirSync(path.join(out,'su'),{recursive:true});
    // si esta vez falta un bloque que antes estaba, se conserva el anterior
    const o=rd('su/'+t+'.json')||{};for(const k of ['div','fin','val','an','ins','up'])if(!suVac(o[k])&&(suVac(dt[k])||k==='div'&&suVac(dt.div.pay)))dt[k]=o[k];
    fs.writeFileSync(path.join(out,'su',t+'.json'),JSON.stringify(dt))}}catch(e){console.error('detalle',t,e.message)}}else{console.error('sin datos:',t);if(prev.items[t])items[t]=prev.items[t]}}
  catch(e){console.error(t,e.message);if(prev.items[t])items[t]=prev.items[t]}
  await sleep(400);
 }
// Tipos de cambio a USD para pasar a dólares los datos que Stock Unlock da en divisa local (Yahoo; si falla se conserva el archivo anterior).
 // Traducciones de descripciones y avisos al español (se guardan por hash del texto; solo se traduce lo nuevo; si el servicio falla se reintenta en la próxima ejecución)
 try{const tr=rd('desc-es.json')||{};let ch=0,fail=0;const want=[];Object.values(items).forEach(it=>{const d=it.stock&&it.stock.desc;if(d)want.push(d);Object.values((it.warn&&it.warn.txt)||{}).forEach(x=>want.push(x))});
  for(const t of want){const k=suHash(t);if(tr[k])continue;if(fail>=3)break;const o=await suGtx(t);if(o){tr[k]=o;ch++}else fail++;await sleep(600)}
  if(ch){fs.writeFileSync(path.join(out,'desc-es.json'),JSON.stringify(tr));console.log('desc-es.json:',ch,'textos traducidos')}else if(fail)console.log('desc-es.json: no se pudo traducir',fail,'textos (se reintenta)')}catch(e){console.error('traducción',e.message)}
 try{const old=rd('fx.json')||{usd:{}},cc=new Set(['EUR','GBP','TWD','JPY','CHF','HKD','CNY','CAD','AUD','KRW','INR','SEK','DKK','NOK']),walk=o=>{if(o&&typeof o==='object')for(const k in o){if(/ccy$/i.test(k)&&/^[A-Z]{3}$/.test(o[k]))cc.add(o[k]);else walk(o[k])}};walk(items);
  const usd={...old.usd};
  for(const c of cc){if(c==='USD')continue;try{const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+c+'USD=X?range=1d&interval=1d',{headers:{'user-agent':'Mozilla/5.0'}});if(!r.ok)continue;const j=await r.json(),p=Number(j.chart.result[0].meta.regularMarketPrice);if(p>0)usd[c]=p}catch(e){}await sleep(200)}
  fs.writeFileSync(path.join(out,'fx.json'),JSON.stringify({updated:new Date().toISOString(),usd}));console.log('fx.json:',Object.keys(usd).length,'divisas');
 }catch(e){console.error('fx',e.message)}
 if(!ok){console.error('Stock Unlock no respondió; se conserva el archivo anterior.');return}
 fs.writeFileSync(path.join(out,'stockunlock.json'),JSON.stringify({updated:new Date().toISOString(),items}));
 console.log('stockunlock.json:',ok+'/'+tickers.length,'activos');
})();
