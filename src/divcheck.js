// Segunda fuente para los dividendos: compara los pagos que da Stock Unlock (data/su/<T>.json) con los eventos de dividendo
// de Yahoo Finance y guarda el resultado en data/divcheck.json: node src/divcheck.js <carpeta data>
// (Seeking Alpha no tiene API pública gratuita y bloquea las lecturas automáticas, por eso se usa Yahoo.)
const fs=require('fs'),path=require('path');
const DAY=86400e3,WIN=730,TOL=5,AMT=0.06,RECENT=3;      // ventana de 2 años, ±5 días entre fechas, ±6 % en importes
const iso=ms=>new Date(ms).toISOString().slice(0,10),med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
function compare(pay,yh,yccy,now){
 // pay: [fechaPago, fechaExDiv, importe, divisa, frecuencia]; yh: [[fechaMs, importe]] (fecha ex-dividendo de Yahoo)
 const from=now-WIN*DAY,su=(pay||[]).map(p=>({d:Date.parse((p[1]||p[0])+'T00:00:00Z'),d2:Date.parse(p[0]+'T00:00:00Z'),a:Number(p[2]),c:String(p[3]||'')})).filter(p=>p.d>=from&&p.d<=now-RECENT*DAY);   // los pagos de los últimos días aún pueden no estar en Yahoo
 let ys=yh.filter(y=>y[0]>=from&&y[0]<=now+TOL*DAY).map(y=>({d:y[0],a:y[1],u:false}));
 if(!su.length&&!ys.length)return {s:'ok',n:0,of:0,x:0,note:'Sin dividendos en ambas fuentes'};
 let n=0;const ratios=[],bad=[];
 su.forEach(p=>{const m=ys.filter(y=>!y.u&&(Math.abs(y.d-p.d)<=TOL*DAY||Math.abs(y.d-p.d2)<=TOL*DAY)).sort((a,b)=>Math.abs(a.d-p.d)-Math.abs(b.d-p.d))[0];
  if(!m){bad.push('falta en Yahoo: '+iso(p.d));return}
  m.u=true;n++;if(p.a>0&&m.a>0)ratios.push([m.a/p.a,p.c===yccy?(Math.abs(m.a/p.a-1)>AMT?iso(p.d):null):null,p.c===yccy])});
 const extra=ys.filter(y=>!y.u&&y.d<=now-RECENT*DAY);extra.forEach(y=>bad.push('solo en Yahoo: '+iso(y.d)));
 let amt='ok';
 if(ratios.length){
  if(ratios.every(r=>r[2])){const o=ratios.filter(r=>r[1]);if(o.length){amt='diff';bad.push('importe distinto: '+o.map(r=>r[1]).join(', '))}}
  else{const m=med(ratios.map(r=>r[0]));if(ratios.some(r=>Math.abs(r[0]/m-1)>0.3)){amt='diff';bad.push('importes no proporcionales (divisas distintas)')}else amt='ccy'}
 }
 const ok=n===su.length&&!extra.length&&amt!=='diff';
 return {s:ok?'ok':'diff',n,of:su.length,x:extra.length,amt,note:ok?(amt==='ccy'?'Fechas coinciden; importes en otra divisa':'Fechas e importes coinciden'):bad.slice(0,3).join('; ')};
}
async function yahooDivs(sym,fetchImpl){
 const r=await fetchImpl('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range=5y&interval=1mo&events=div',{headers:{'user-agent':'Mozilla/5.0'}});
 if(!r.ok)throw new Error('HTTP '+r.status);
 const res=(await r.json()).chart.result[0],ev=(res.events&&res.events.dividends)||{},cur=String(res.meta.currency||''),k=cur==='GBp'?.01:1;
 return {yh:Object.values(ev).map(e=>[e.date*1000,e.amount*k]),ccy:cur==='GBp'?'GBP':cur};
}
async function run(out,fetchImpl=fetch,now=Date.now()){
 const rd=f=>{try{return JSON.parse(fs.readFileSync(path.join(out,f),'utf8'))}catch(e){return null}},S=rd('stockunlock.json');
 if(!S||!S.items)return console.error('divcheck: falta stockunlock.json');
 const items={};
 for(const t of Object.keys(S.items)){
  const D=rd('su/'+t+'.json');if(!D){items[t]={s:'na',note:'Sin ficha de Stock Unlock'};continue}
  try{const y=await yahooDivs(t,fetchImpl);items[t]=compare((D.div&&D.div.pay)||[],y.yh,y.ccy,now)}catch(e){items[t]={s:'na',note:'Yahoo no respondió ('+e.message+')'}}
  await new Promise(r=>setTimeout(r,250));
 }
 const old=rd('divcheck.json');
 // Si Yahoo falla para un activo, se conserva su último resultado conocido.
 if(old&&old.items)Object.keys(items).forEach(t=>{if(items[t].s==='na'&&old.items[t]&&old.items[t].s!=='na')items[t]={...old.items[t],stale:true}});
 fs.writeFileSync(path.join(out,'divcheck.json'),JSON.stringify({updated:new Date(now).toISOString(),src:'Yahoo Finance',items}));
 console.log('divcheck.json:',Object.entries(items).map(([t,v])=>t+'='+v.s).join(' '));
}
if(require.main===module)run(process.argv[2]||'data').catch(e=>{console.error('divcheck',e.message)});
module.exports={compare,run};
