// Posiciones reales de eToro (API pública, solo lectura) → data/posiciones.json.
// Lo ejecuta el workflow «Datos del panel»: node src/etoro-pos.js <carpeta data>. Sin claves no hace nada.
// Los registros de GitHub Actions de un repo público son públicos: aquí solo se imprimen recuentos y tickers.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=process.argv[2]||'data',K=process.env.ETORO_API_KEY,U=process.env.ETORO_USER_KEY;
if(!K||!U){console.log('posiciones: sin claves, se omite');process.exit(0)}
async function get(p){
 const r=await fetch('https://public-api.etoro.com'+p,{headers:{'x-api-key':K,'x-user-key':U,'x-request-id':crypto.randomUUID(),accept:'application/json'}});
 const t=await r.text();if(!r.ok)throw new Error(p.split('?')[0]+' → HTTP '+r.status+' '+t.slice(0,160));return JSON.parse(t);
}
(async()=>{
 const pf=(await get('/api/v1/trading/info/real/pnl')).clientPortfolio||{},pos=(pf.positions||[]).filter(p=>p.isBuy!==false);
 const ids=[...new Set(pos.map(p=>p.instrumentID))],meta={};
 for(let i=0;i<ids.length;i+=50){const j=await get('/api/v2/market-data/instruments?instrumentsIds='+ids.slice(i,i+50).join(',')+'&pageSize=100');(j.results||[]).forEach(x=>meta[x.instrumentId]=x)}
 const by={};
 pos.forEach(p=>{const m=meta[p.instrumentID]||{},k=p.instrumentID,o=by[k]||(by[k]={id:k,symbol:m.symbol||String(k),name:m.displayName||'',type:m.type||'',units:0,investedUsd:0,valueUsd:0,first:p.openDateTime});
  o.units+=Number(p.units)||0;o.investedUsd+=Number(p.amount)||0;if(p.openDateTime<o.first)o.first=p.openDateTime;
  const u=p.unrealizedPnL;if(u)o.valueUsd+=(Number(p.amount)||0)+(Number(u.pnL)||0)});
 let cash=null;try{const b=await get('/api/v1/balances/trading?expand=equityDetails&displayCurrency=USD');const t=(b.balances||[])[0]||{};console.log('saldo: moneda',t.currency,'| displayCurrency',b.displayCurrency);if(t.equityDetails)cash=Number(t.equityDetails.available)}catch(e){console.log('posiciones: saldo no disponible:',e.message)}
 // Unidades que ya tenías en cada fecha ex-dividendo (solo posiciones aún abiertas): el calendario de dividendos las usa.
 for(const o of Object.values(by)){
  let pay=[];try{pay=JSON.parse(fs.readFileSync(path.join(out,'su',o.symbol+'.json'),'utf8')).div.pay||[]}catch(e){}
  const today=new Date().toISOString().slice(0,10);
  for(const [,ex] of pay)if(ex&&ex>o.first.slice(0,10)&&ex<=today)(o.exu||(o.exu={}))[ex]=+pos.filter(p=>p.instrumentID===o.id&&p.openDateTime.slice(0,10)<ex).reduce((s,p)=>s+(Number(p.units)||0),0).toFixed(6);
 }
 // El archivo es público: solo se guarda lo que la web usa.
 const list=Object.values(by).map(({id,...o})=>({...o,first:String(o.first).slice(0,10),units:+o.units.toFixed(6),investedUsd:+o.investedUsd.toFixed(2),valueUsd:+o.valueUsd.toFixed(2)})).sort((a,b)=>b.valueUsd-a.valueUsd);
 if(!list.length||list.some(o=>/^\d+$/.test(o.symbol)))throw new Error('respuesta incompleta: se conserva el archivo anterior');
 console.log('moneda de la cuenta: accountCurrencyId =',pf.accountCurrencyId,'(1 = USD)');
 const R={updated:new Date().toISOString(),cashUsd:Number.isFinite(cash)?cash:Number(pf.credit)||0,assets:list};
 fs.writeFileSync(path.join(out,'posiciones.json'),JSON.stringify(R));
 console.log('posiciones:',pos.length,'operaciones en',list.length,'activos:',list.map(o=>o.symbol+' ('+o.type+')').join(', '),'| saldo',cash!=null?'ok':'no');
})().catch(e=>{console.error('posiciones:',e.message);process.exit(0)});
