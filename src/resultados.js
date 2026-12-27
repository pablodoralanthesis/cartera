// Próxima presentación de resultados de cada empresa, según Yahoo Finance. est:true = la empresa aún no la ha confirmado.
// Tus acciones: lo usa datos.js, de una en una. Las del buscador: «node src/resultados.js data» guarda las mayores empresas de cada bolsa en data/resultados.json.
// Si Yahoo falla, se conserva la fecha anterior de cada una y el panel avisa.
const UA='Mozilla/5.0 (cartera-panel)';
async function sesion(f){
 const go=(u,x={})=>f(u,{...x,headers:{'user-agent':UA,...x.headers},redirect:'manual',signal:AbortSignal.timeout(20000)});
 const cookie=((await go('https://fc.yahoo.com/')).headers.getSetCookie()||[]).map(x=>x.split(';')[0]).join('; ');
 const r=await go('https://query2.finance.yahoo.com/v1/test/getcrumb',{headers:{cookie}}),cr=r.ok?await r.text():'';if(!/^\S{5,20}$/.test(cr))throw new Error('sin permiso de Yahoo ('+r.status+')');
 return async(ruta,body)=>{const r=await go('https://query2.finance.yahoo.com/'+ruta+(ruta.includes('?')?'&':'?')+'crumb='+encodeURIComponent(cr),{headers:{cookie,...(body?{'content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});if(!r.ok)throw new Error(r.status);return r.json()};
}
async function resultados(tickers,prev={},f=fetch,now=Date.now(),espera=600){
 const out={};let y;for(const t of tickers)if(prev[t])out[t]=prev[t];
 try{y=await sesion(f)}catch(e){console.error('resultados',e.message);return out}
 for(const t of tickers){
  try{const e=(await y(`v10/finance/quoteSummary/${encodeURIComponent(t)}?modules=calendarEvents`)).quoteSummary.result[0].calendarEvents.earnings||{},d=(e.earningsDate||[]).map(x=>dia(x.raw)).sort();
   out[t]={at:new Date(now).toISOString(),d:d[0]||null,est:d.length>1||e.isEarningsDateEstimate!==false}}
  catch(e){console.error('resultados',t,e.message)}
  await new Promise(z=>setTimeout(z,espera));
 }
 return out;
}
// Bolsa → páginas de 250 empresas, de mayor a menor tamaño.
const BOLSAS={us:16,gb:4,de:4,jp:4,fr:3,nl:2,it:2,ch:2,hk:3,ca:3,au:3,in:2,tw:2,kr:2,se:2,dk:1,no:1,fi:1,be:1,es:1,pt:1,ie:1,at:1,sg:1,br:1,mx:1};
const dia=ts=>new Date(ts*1000).toISOString().slice(0,10);
// {fecha:'AAPL~ TSM …'}; ~ = sin confirmar. Lo que no se lee esta vez conserva su fecha.
async function todas(prev={},f=fetch,now=Date.now(),espera=400,bolsas=BOLSAS){
 const hoy=new Date(now).toISOString().slice(0,10),M=new Map();let n=0;
 for(const d in prev.d||{})if(d>=hoy)prev.d[d].split(' ').forEach(x=>M.set(x.replace('~',''),[d,x.endsWith('~')]));
 try{const y=await sesion(f);
  for(const b in bolsas)for(let p=0;p<bolsas[b];p++){
   const body={size:250,offset:p*250,sortField:'intradaymarketcap',sortType:'DESC',quoteType:'EQUITY',query:{operator:'AND',operands:[{operator:'eq',operands:['region',b]}]},userId:'',userIdType:'guid'},pide=()=>y('v1/finance/screener',body).then(j=>j.finance.result[0].quotes||[]);let Q;
   try{Q=await pide().catch(async()=>{await new Promise(z=>setTimeout(z,espera*10));return pide()})}catch(e){console.error('resultados',b,p,e.message);continue}
   for(const q of Q){if(!/^[\w.&-]+$/.test(q.symbol||''))continue;const d=[q.earningsTimestampStart,q.earningsTimestamp].filter(x=>x>0).map(x=>dia(x)).filter(x=>x>=hoy).sort()[0];
    if(d){M.set(q.symbol,[d,q.isEarningsDateEstimate!==false]);n++}else M.delete(q.symbol)}
   if(Q.length<250)break;await new Promise(z=>setTimeout(z,espera));
  }}catch(e){console.error('resultados',e.message)}
 const d={};[...M].sort((a,b)=>a[0]<b[0]?-1:1).forEach(([t,[x,est]])=>(d[x]||(d[x]=[])).push(t+(est?'~':'')));
 return {n,updated:n>=1000||!prev.updated?new Date(now).toISOString():prev.updated,d:Object.fromEntries(Object.keys(d).sort().map(k=>[k,d[k].join(' ')]))};
}
module.exports={resultados,todas};
if(require.main===module)(async()=>{const fs=require('fs'),p=require('path').join(process.argv[2]||'data','resultados.json');let prev={};try{prev=JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){}
 const {n,...R}=await todas(prev);if(Object.keys(R.d).length)fs.writeFileSync(p,JSON.stringify(R));console.log('resultados: leídas',n,'guardadas',Object.values(R.d).join(' ').split(' ').length)})();
