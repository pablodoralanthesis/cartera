// Compras mensuales (DCA) e índices de referencia calculados en GitHub, para que todos los navegadores vean lo mismo.
// Lo ejecuta el workflow «Datos del panel» después de datos.js: node src/nube.js <carpeta data>
// Usa la misma fórmula que dca.js: unidades = importe USD / precio en USD del primer cierre desde el día 2.
const fs=require('fs'),path=require('path');
const out=process.argv[2]||'data',src=__dirname;
const ST=JSON.parse(fs.readFileSync(path.join(src,'statement.json'),'utf8'));
const orig=fs.readFileSync(path.join(src,'original.html'),'utf8');
const PLAN=eval(orig.match(/PLAN=(\[\[[\s\S]*?\]\]);/)[1]).map(p=>({t:p[0].split(' ')[0],usd:Number(p[1])||0})).filter(l=>l.usd>0&&ST.assets.some(a=>a.t===l.t));
const DCA_DAY=2;
const rd=f=>{try{return JSON.parse(fs.readFileSync(path.join(out,f),'utf8'))}catch(e){return null}};
const dk=ts=>new Date(ts*1000).toISOString().slice(0,10);
async function chart(sym,range){
 const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range='+range+'&interval=1d',{headers:{'user-agent':'Mozilla/5.0'}});if(!r.ok)throw new Error(sym+' '+r.status);
 const res=(await r.json()).chart.result[0],cl=res.indicators.quote[0].close,c=[],t=[];res.timestamp.forEach((ts,i)=>{if(cl[i]>0){c.push(cl[i]);t.push(ts)}});
 return {c,t,cur:String(res.meta.currency||''),price:Number(res.meta.regularMarketPrice),mtime:Number(res.meta.regularMarketTime)};
}
const on=(h,day)=>{for(let i=0;i<h.t.length;i++)if(dk(h.t[i])>=day)return {price:h.c[i],when:dk(h.t[i])};return null};
(async()=>{
 const H={};for(const a of ST.assets){try{H[a.t]=await chart(a.quote||a.t,'3mo')}catch(e){console.error(e.message)}}
 const fx=await chart('EURUSD=X','3mo');
 // --- DCA: un registro por mes posterior al extracto; una vez calculado no se recalcula ---
 const D=rd('dca.json')||{list:[]};D.list=D.list.filter(e=>e.ym>ST.ym);
 const now=new Date();let [y,m]=ST.ym.split('-').map(Number);m++;if(m>12){m=1;y++}
 while(y<now.getUTCFullYear()||(y===now.getUTCFullYear()&&m<=now.getUTCMonth()+1)){
  const ym=y+'-'+String(m).padStart(2,'0'),day=ym+'-'+String(DCA_DAY).padStart(2,'0');
  if(day<=now.toISOString().slice(0,10)&&!D.list.some(e=>e.ym===ym)){
   const f=on(fx,day),legs=[];let ok=!!f;
   for(const l of PLAN){const h=H[l.t],p=h&&on(h,day);if(!p||!f){ok=false;break}
    const c=h.cur.toUpperCase(),priceUsd=c==='USD'?p.price:c==='EUR'?p.price*f.price:null;if(!priceUsd){ok=false;break}
    legs.push({t:l.t,usd:l.usd,price:+p.price.toFixed(4),cur:h.cur,when:p.when,units:+(l.usd/priceUsd).toFixed(6)})}
   if(ok){const usd=+legs.reduce((s,l)=>s+l.usd,0).toFixed(2);D.list.push({ym,day,usd,fx:+f.price.toFixed(4),eur:+(usd/f.price).toFixed(2),legs,applied:now.toISOString().slice(0,10),src:'github'})}
  }
  m++;if(m>12){m=1;y++}
 }
 D.list.sort((a,b)=>a.ym<b.ym?-1:1);D.statementYm=ST.ym;D.updated=now.toISOString();
 fs.writeFileSync(path.join(out,'dca.json'),JSON.stringify(D));
 // --- Índices de referencia: rentabilidad mensual con dividendos (cierre ajustado diario, último cierre de cada mes), en dólares.
 // EURUSD=X se guarda igual para poder pasar todo a euros en el panel.
 const IDX={URTH:'MSCI World',SPY:'S&P 500'},I={updated:now.toISOString(),names:IDX,m:{}};
 for(const sym of Object.keys(IDX).concat('EURUSD=X')){try{
  const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range=10y&interval=1d',{headers:{'user-agent':'Mozilla/5.0'}});if(!r.ok)throw new Error(sym+' '+r.status);
  const res=(await r.json()).chart.result[0],adj=(res.indicators.adjclose&&res.indicators.adjclose[0].adjclose)||res.indicators.quote[0].close,last={};
  res.timestamp.forEach((ts,i)=>{const v=Number(adj[i]);if(v>0)last[new Date(ts*1000).toISOString().slice(0,7)]=v});
  const ks=Object.keys(last).sort(),M={};
  for(let k=1;k<ks.length;k++){const [y,mo]=ks[k].split('-').map(Number);(M[y]||(M[y]=Array(12).fill(null)))[mo-1]=+((last[ks[k]]/last[ks[k-1]]-1)*100).toFixed(3)}
  I.m[sym]=M;
 }catch(e){console.error('indices',e.message)}}
 if(I.m.URTH||I.m.SPY)fs.writeFileSync(path.join(out,'indices.json'),JSON.stringify(I));
 console.log('dca',D.list.map(e=>e.ym).join(','));
})();
