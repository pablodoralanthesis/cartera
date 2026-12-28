// Posiciones reales de eToro (API pública, solo lectura) → data/posiciones.json.
// Lo ejecuta el workflow «Datos del panel»: node src/etoro-pos.js <carpeta data>. Sin claves no hace nada.
// Los registros de GitHub Actions de un repo público son públicos: aquí solo se imprimen recuentos y tickers.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=process.argv[2]||'data',K=process.env.ETORO_API_KEY,U=process.env.ETORO_USER_KEY;
if(!K||!U){console.log('posiciones: sin claves, se omite');process.exit(0)}
async function get(p){
 const r=await fetch('https://public-api.etoro.com'+p,{signal:AbortSignal.timeout(20000),headers:{'x-api-key':K,'x-user-key':U,'x-request-id':crypto.randomUUID(),accept:'application/json'}});
 const t=await r.text();if(!r.ok)throw new Error('HTTP '+r.status);return JSON.parse(t);
}
// Solo movimientos liquidados. Se guardan en posiciones.json dentro del paquete cifrado.
async function cashHistory(read,meta,previous){
 const attempt=new Date().toISOString();
 try{
  const {balances}=await read('/api/v1/balances/cash');
  const ids=[...new Set((balances||[]).map(b=>b.accountId).filter(Boolean))];
  if(!ids.length)throw Error('empty');
  const entries=new Map();let incomplete=false;
  for(const id of ids){
   let token='',pages=0;
   do{
    if(++pages>100)throw Error('limit');
    const page=await read('/api/v1/money/accounts/cash/'+encodeURIComponent(id)+'/transactions'+(token?'?pageToken='+encodeURIComponent(token):''));
    if(!Array.isArray(page.results)||!page.pagination)throw Error('format');
    for(const x of page.results){
     if(String(x.status).toLowerCase()!=='settled')continue;
     const dir=String(x.direction).toLowerCase(),amount=Math.abs(Number(x.amount)),ccy=String(x.currency).toUpperCase(),date=String(x.postedAt).slice(0,10);
     if(!x.id||!['credit','debit'].includes(dir)||!Number.isFinite(amount)||!/^\d{4}-\d\d-\d\d$/.test(date)||!/^[A-Z]{3}$/.test(ccy)){incomplete=true;continue}
     const kind=String(x.transactionSubtype||x.transactionType||'').replace(/[^a-z]/gi,'').toLowerCase();
     const dividend=/^(dividend|dividendpayment|cashdividend|dividendcredit)$/.test(kind)||String(x.transactionType).toLowerCase()==='dividend';
     const symbol=String(meta[x.instrumentId]?.symbol||x.instrumentSymbol||x.symbol||'').toUpperCase();
     const t=/^[A-Z0-9._-]{1,25}$/.test(symbol)?symbol:'';
     const key=crypto.createHash('sha256').update(JSON.stringify([id,x.id])).digest('hex');
     entries.set(key,{date,ccy,net:dir==='credit'?amount:-amount,dividend,t:dividend?t:'',kind:dividend?'dividend':/transfer/.test(kind)?'transfer':/deposit/.test(kind)?'deposit':/withdraw/.test(kind)?'withdrawal':'cash'});
    }
    token=page.pagination.nextPageToken||'';
    if(page.pagination.hasNext&&!token)throw Error('format');
   }while(token);
  }
  return {attempt,updated:attempt,state:incomplete?'partial':'ok',rows:[...entries.values()].sort((a,b)=>a.date.localeCompare(b.date))};
 }catch(e){
  return {attempt,updated:previous?.updated||null,rows:previous?.rows||[],state:e.message==='empty'?'empty':/HTTP (401|403)/.test(e.message)?'permission':'error'};
 }
}

// Solo dentro del paquete privado. Una variación del saldo no identifica su origen.
function cashChanges(old,current){
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date(current.updated));
 const days=(old?.cashDays||[]).filter(x=>Date.parse(day)-Date.parse(x.date)<400*864e5);
 const hours=(Date.parse(current.updated)-Date.parse(old?.updated))/36e5;
 if(!(hours>0&&hours<=24)||!current.cashVerified||!old?.cashVerified||!Number.isFinite(old.cashUsd)||!old.cashSource||current.cashSource!==old.cashSource)return days;
 const cents=Math.round(current.cashUsd*100)-Math.round(old.cashUsd*100);
 const stable=old.assets?.length===current.assets.length&&current.assets.every(a=>old.assets.some(b=>a.symbol===b.symbol&&a.units===b.units&&a.investedUsd===b.investedUsd));
 if(!cents&&stable)return days;
 let item=days.find(x=>x.date===day);
 if(!item)days.push(item={date:day,cents:0});
 if(!stable||cents<0)item.mixed=true;
 item.cents+=cents;
 return days;
}
(async()=>{
 const pf=(await get('/api/v1/trading/info/real/pnl')).clientPortfolio||{},pos=(pf.positions||[]).filter(p=>p.isBuy!==false);
 const ids=[...new Set(pos.map(p=>p.instrumentID))],meta={};
 for(let i=0;i<ids.length;i+=50){const j=await get('/api/v2/market-data/instruments?instrumentsIds='+ids.slice(i,i+50).join(',')+'&pageSize=100');(j.results||[]).forEach(x=>meta[x.instrumentId]=x)}
 const by={};
 pos.forEach(p=>{const m=meta[p.instrumentID]||{},k=p.instrumentID,o=by[k]||(by[k]={id:k,symbol:m.symbol||String(k),name:m.displayName||'',type:m.type||'',units:0,investedUsd:0,valueUsd:0,first:p.openDateTime});
  o.units+=Number(p.units)||0;o.investedUsd+=Number(p.amount)||0;if(p.openDateTime<o.first)o.first=p.openDateTime;
  const u=p.unrealizedPnL;if(u)o.valueUsd+=(Number(p.amount)||0)+(Number(u.pnL)||0)});
 let cash=null;try{const b=await get('/api/v1/balances/trading?expand=equityDetails&displayCurrency=USD');const t=(b.balances||[])[0]||{};console.log('saldo: moneda',t.currency,'| displayCurrency',b.displayCurrency);const v=t.equityDetails?.available;if(t.currency==='USD'&&v!=null&&String(v).trim()!=='')cash=Number(v)}catch(e){console.log('posiciones: saldo no disponible:',e.message)}
 // Unidades que ya tenías en cada fecha ex-dividendo (solo posiciones aún abiertas): el calendario de dividendos las usa.
 for(const o of Object.values(by)){
  let pay=[];try{pay=JSON.parse(fs.readFileSync(path.join(out,'su',o.symbol+'.json'),'utf8')).div.pay||[]}catch(e){}
  const today=new Date().toISOString().slice(0,10);
  for(const [,ex] of pay)if(ex&&ex>o.first.slice(0,10)&&ex<=today)(o.exu||(o.exu={}))[ex]=+pos.filter(p=>p.instrumentID===o.id&&p.openDateTime.slice(0,10)<ex).reduce((s,p)=>s+(Number(p.units)||0),0).toFixed(6);
 }
 // Solo se guarda lo que la web usa.
 const list=Object.values(by).map(({id,...o})=>({...o,first:String(o.first).slice(0,10),units:+o.units.toFixed(6),investedUsd:+o.investedUsd.toFixed(2),valueUsd:+o.valueUsd.toFixed(2)})).sort((a,b)=>b.valueUsd-a.valueUsd);
 if(!list.length||list.some(o=>/^\d+$/.test(o.symbol)))throw new Error('respuesta incompleta: se conserva el archivo anterior');
 console.log('moneda de la cuenta: accountCurrencyId =',pf.accountCurrencyId,'(1 = USD)');
 const credit=Number(pf.accountCurrencyId)===1&&pf.credit!=null&&String(pf.credit).trim()!==''?Number(pf.credit):NaN;
 const cashUsd=Number.isFinite(cash)?cash:Number.isFinite(credit)?credit:null;
 const R={updated:new Date().toISOString(),cashUsd,cashVerified:cashUsd!==null,assets:list};
 if(fs.existsSync(path.join(out,'privado.json'))){
  let old;try{old=JSON.parse(fs.readFileSync(path.join(out,'posiciones.json'),'utf8'))}catch{}
  if(old?.cashVerified===true&&Number.isFinite(old.cashUsd)&&Date.parse(old.updated)<Date.parse(R.updated))R.previousCash={at:old.updated,usd:old.cashUsd};
  else if(old?.previousCash)R.previousCash=old.previousCash;
  R.cashSource=Number.isFinite(cash)?'available':'credit';
  R.cashDays=cashChanges(old,R);
  R.ledger=await cashHistory(get,meta,old?.ledger);
  console.log('Sincronización de efectivo:',R.ledger.state);
 }
 fs.writeFileSync(path.join(out,'posiciones.json'),JSON.stringify(R));
 console.log('posiciones:',pos.length,'operaciones en',list.length,'activos:',list.map(o=>o.symbol+' ('+o.type+')').join(', '),'| saldo',cash!=null?'ok':'no');
})().catch(e=>{console.error('posiciones:',e.message);process.exit(0)});
